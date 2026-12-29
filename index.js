/**
 * Host half of dsh-pw-workspace.
 *
 * Routes (same-origin, under the DSH web server):
 *   GET  /dsh-pw-workspace/api/state    -> pw repos, groups, and DSH workspaces
 *   POST /dsh-pw-workspace/api/create   -> start a pw add job
 *   GET  /dsh-pw-workspace/api/job?id=  -> poll that job
 *   POST /dsh-pw-workspace/api/register -> register an existing pw group as a DSH workspace
 *
 * Creating worktrees goes through the bundled vendor/pw.mjs CLI (with PW_ROOT
 * pointing at the user's chosen root), so the visual flow shares pw's
 * validation, branch rules, and cleanup semantics.
 */
import fs from "node:fs";
import path from "node:path";
import {
  BUNDLED_PW_SCRIPT,
  buildCreateArgs,
  collectState,
  discoverRepos,
  execResult,
  parsePwAddSummary,
  pathKey,
  readPwConfig,
  validateCreateRequest,
  workspaceDirectory,
  worktreeBaseOf,
} from "./lib/pw.js";
import {
  collectWorkingTreeChanges,
  createChangesGit,
  normalizeTreePath,
  readWorkingTreeFileDiff,
} from "./lib/workspace-changes.js";

export const inject = ["webServer", "workspaceRegistry", "subprocess"];

const API = "/dsh-pw-workspace/api";
const MAX_BODY_BYTES = 64 * 1024;
const MAX_LOG_CHARS = 24_000;
const ADD_TIMEOUT_MS = 10 * 60 * 1000;
const JOB_RETENTION_MS = 30 * 60 * 1000;

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function sendJson(res, status, value) {
  if (res.headersSent) return;
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
  });
  res.end(JSON.stringify(value));
}

async function respond(res, produce) {
  try {
    sendJson(res, 200, await produce());
  } catch (error) {
    const status = error instanceof HttpError ? error.status : 500;
    sendJson(res, status, { error: error instanceof Error ? error.message : String(error) });
  }
}

/** Read a bounded JSON request body. */
async function readJsonBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw new HttpError(413, "请求体过大");
    chunks.push(chunk);
  }
  if (chunks.length === 0) throw new HttpError(400, "缺少请求体");
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new HttpError(400, "请求体不是合法 JSON");
  }
}

function methodOf(req) {
  return String(req.method ?? "GET").toUpperCase();
}

function tail(value, limit) {
  const text = String(value ?? "");
  return text.length > limit ? `…${text.slice(text.length - limit)}` : text;
}

function firstLine(text, fallback) {
  const line = String(text ?? "")
    .split(/\r?\n/)
    .map((value) => value.trim())
    .filter(Boolean)[0];
  return line ?? fallback;
}

/**
 * @param ctx - Cordis host context with webServer and workspaceRegistry.
 * @param config - the row config: { root?: string }.
 */
export function apply(ctx, config) {
  const configuredRoot = typeof config?.root === "string" ? config.root.trim() : "";
  const script = BUNDLED_PW_SCRIPT;

  /** Resolve the per-request root, falling back to the optional config root. */
  function resolveRoot(value) {
    const raw = typeof value === "string" && value.trim() !== "" ? value.trim() : configuredRoot;
    if (raw === "") throw new HttpError(400, "尚未选择仓库根目录");
    if (!path.isAbsolute(raw)) throw new HttpError(400, "仓库根目录必须是绝对路径");
    try {
      if (!fs.statSync(raw).isDirectory()) throw new HttpError(400, `仓库根目录不是文件夹：${raw}`);
      return fs.realpathSync.native(raw);
    } catch (error) {
      if (error instanceof HttpError) throw error;
      throw new HttpError(400, `仓库根目录不存在：${raw}`);
    }
  }

  /** @type {Map<string, any>} */
  const jobs = new Map();
  let jobSeq = 0;
  let activeJobId = null;
  let createStartInFlight = false;
  let deleteInFlight = false;
  let changesGitPromise = null;
  const changesLifetime = new AbortController();

  const snap = (job) => ({
    id: job.id,
    state: job.state,
    phase: job.phase,
    logs: job.logs,
    error: job.error,
    result: job.result,
    startedAt: job.startedAt,
    finishedAt: job.finishedAt,
    plan: job.plan,
  });

  function appendLog(job, text) {
    if (!text) return;
    job.logs = tail(`${job.logs}${job.logs && !job.logs.endsWith("\n") ? "\n" : ""}${text}`, MAX_LOG_CHARS);
  }

  function pruneJobs() {
    const cutoff = Date.now() - JOB_RETENTION_MS;
    for (const [id, job] of jobs) {
      if (job.state !== "running" && job.startedAt < cutoff) jobs.delete(id);
    }
  }

  function nodeExecutable() {
    const candidate = process.env.DSH_NODE_EXECUTABLE;
    if (typeof candidate === "string" && candidate !== "" && fs.existsSync(candidate)) return candidate;
    return process.execPath;
  }

  /** Run the bundled pw CLI against one user root. */
  function runPw(root, args, timeoutMs) {
    return execResult(nodeExecutable(), [script, ...args], {
      cwd: root,
      env: { ...process.env, ELECTRON_RUN_AS_NODE: "1", PW_ROOT: root },
      timeoutMs,
      maxBuffer: 4 * 1024 * 1024,
    });
  }

  function failureText(result) {
    const text = `${result.stderr ?? ""}\n${result.stdout ?? ""}`.trim();
    if (text !== "") return firstLine(text.replace(/^错误[:：]\s*/, ""), `pw 退出码 ${result.code}`);
    return result.timedOut ? "pw 执行超时" : `pw 退出码 ${result.code}`;
  }

  function failJob(job, message, extra = {}) {
    job.state = "error";
    job.error = message;
    job.result = job.result ?? extra.result ?? null;
    job.finishedAt = Date.now();
  }

  async function runCreateJob(job, prepared) {
    try {
      const dry = await runPw(prepared.root, [...prepared.args, "--dry-run"], 120_000);
      appendLog(job, dry.stdout);
      appendLog(job, dry.stderr);
      if (dry.timedOut) {
        failJob(job, "创建前校验超时");
        return;
      }
      if (dry.code !== 0) {
        failJob(job, `创建前校验未通过：${failureText(dry)}`);
        return;
      }

      job.phase = "create";
      const add = await runPw(prepared.root, prepared.args, ADD_TIMEOUT_MS);
      appendLog(job, add.stdout);
      appendLog(job, add.stderr);
      if (add.timedOut) {
        failJob(
          job,
          `pw add 超时；请检查组目录 ${prepared.groupPath} 与 pw list 的状态。旧的 git 子进程可能仍在运行，请稍后再试。`,
        );
        return;
      }
      if (add.code !== 0) {
        failJob(job, `pw add 失败：${failureText(add)}`);
        return;
      }

      const summary = parsePwAddSummary(add.stdout);
      if (summary === null || summary.total !== prepared.repos.length || summary.completed !== summary.total) {
        const detail = summary === null ? "未找到完成统计" : `完成 ${summary.completed}/${summary.total}`;
        failJob(
          job,
          `部分或未确认创建成功（${detail}）；可用 pw remove ${prepared.name} 清理后重试`,
          { result: { name: prepared.name, path: prepared.groupPath, repos: prepared.repos } },
        );
        return;
      }

      job.phase = "workspace";
      const alreadyRegistered = ctx.workspaceRegistry
        .list()
        .some(
          (workspace) =>
            pathKey(workspaceDirectory(ctx.workspaceRegistry, workspace)) === pathKey(prepared.groupPath),
        );
      let workspace;
      try {
        const entity = await ctx.workspaceRegistry.create(prepared.groupPath, prepared.name);
        workspace = { workspaceId: String(entity.id), title: entity.title };
      } catch (error) {
        failJob(
          job,
          `worktree 已创建，但登记 DSH 工作区失败：${error instanceof Error ? error.message : String(error)}。` +
            `可稍后在列表中对该组点击「登记为 DSH 工作区」重试。`,
          { result: { name: prepared.name, path: prepared.groupPath, repos: prepared.repos } },
        );
        return;
      }

      job.result = {
        name: prepared.name,
        path: prepared.groupPath,
        repos: prepared.repos,
        branchByRepo: prepared.branchByRepo,
        workspace: { ...workspace, created: !alreadyRegistered },
      };
      job.phase = "done";
      job.state = "done";
      job.finishedAt = Date.now();
    } catch (error) {
      failJob(job, error instanceof Error ? error.message : String(error));
    } finally {
      if (activeJobId === job.id) activeJobId = null;
    }
  }

  async function startCreate(body) {
    pruneJobs();
    if (createStartInFlight) {
      throw new HttpError(409, "已有创建任务正在进行，请等待其完成");
    }
    if (deleteInFlight) {
      throw new HttpError(409, "已有删除任务正在进行，请等待其完成");
    }
    if (activeJobId !== null) {
      const active = jobs.get(activeJobId);
      if (active !== undefined && active.state === "running") {
        throw new HttpError(409, "已有创建任务正在进行，请等待其完成");
      }
      activeJobId = null;
    }

    // Set this before the first await so two near-simultaneous POSTs cannot
    // both pass the check while config/repository discovery is in flight.
    createStartInFlight = true;
    try {
      const root = resolveRoot(body?.root);
      const configValue = await readPwConfig(root);
      const knownRepos = discoverRepos(root);
      const request = validateCreateRequest(body, knownRepos);
      if (!fs.existsSync(script)) {
        throw new HttpError(500, `找不到 pw 入口：${script}`);
      }

      const prepared = {
        ...request,
        root,
        args: buildCreateArgs(request),
        groupPath: path.join(worktreeBaseOf(root, configValue), request.name),
        worktreeBase: worktreeBaseOf(root, configValue),
      };

      const job = {
        id: `pw-${Date.now()}-${++jobSeq}`,
        state: "running",
        phase: "check",
        logs: "",
        error: null,
        result: null,
        startedAt: Date.now(),
        finishedAt: null,
        plan: { name: request.name, repos: request.repos, branchByRepo: request.branchByRepo, root },
      };
      jobs.set(job.id, job);
      activeJobId = job.id;
      void runCreateJob(job, prepared);
      return job;
    } finally {
      createStartInFlight = false;
    }
  }

  async function registerExisting(body) {
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    if (name === "") throw new HttpError(400, "缺少组名");
    const root = resolveRoot(body?.root);
    const configValue = await readPwConfig(root);
    const state = await collectState(root, configValue, ctx.workspaceRegistry);
    const group = state.groups.find((value) => value.name === name);
    if (group === undefined) throw new HttpError(404, `未找到 pw 工作区组：${name}`);
    if (group.items.some((item) => item.incomplete === true)) {
      throw new HttpError(
        409,
        `pw 组 ${name} 的 worktree 初始化未完成；请先执行 pw remove ${name} 清理后重建。`,
      );
    }
    if (group.workspace !== null) {
      return { workspace: group.workspace, created: false };
    }
    const entity = await ctx.workspaceRegistry.create(group.path, group.name);
    return {
      workspace: { workspaceId: String(entity.id), title: entity.title, sessionCount: entity.sessionIds.length },
      created: true,
    };
  }

  async function deleteEntry(body) {
    if (createStartInFlight) throw new HttpError(409, "已有创建任务正在进行，请等待其完成");
    if (deleteInFlight) throw new HttpError(409, "已有删除任务正在进行，请等待其完成");
    if (activeJobId !== null) {
      const active = jobs.get(activeJobId);
      if (active !== undefined && active.state === "running") {
        throw new HttpError(409, "已有创建任务正在进行，请等待其完成");
      }
      activeJobId = null;
    }
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const workspaceId = typeof body?.workspaceId === "string" ? body.workspaceId.trim() : "";
    if (name === "" && workspaceId === "") throw new HttpError(400, "缺少工作区 ID 或 pw 组名");
    const force = body?.force === true;
    deleteInFlight = true;
    try {
      const root = resolveRoot(body?.root);
      const configValue = await readPwConfig(root);
      const state = await collectState(root, configValue, ctx.workspaceRegistry);
      const group = name === "" ? undefined : state.groups.find((value) => value.name === name);
      if (name !== "" && group === undefined) throw new HttpError(404, `未找到 pw 工作区组：${name}`);
      if (name !== "" && workspaceId !== "" && group?.workspace?.workspaceId !== workspaceId) {
        throw new HttpError(409, "工作区登记已发生变化，请刷新后重试");
      }
      if (group === undefined) {
        const workspace = state.workspaces.find((value) => value.workspaceId === workspaceId);
        if (workspace === undefined) throw new HttpError(404, "DSH 工作区不存在或已删除");
        const removed = await ctx.workspaceRegistry.delete(workspaceId);
        return {
          ok: true,
          name: workspace.title,
          workspaceId,
          path: workspace.path,
          removedWorktrees: false,
          removedWorkspace: removed,
          warning: null,
        };
      }

      // Remove the worktrees first: if git refuses (for example, a dirty
      // worktree without --force), the DSH registration stays usable for a
      // retry. Then drop the registration while keeping its session logs.
      const remove = await runPw(root, ["remove", group.name, ...(force ? ["--force"] : [])], 120_000);
      if (remove.timedOut) {
        throw new HttpError(504, `pw remove 超时；请检查 ${group.path} 是否仍有 worktree，稍后刷新再重试。`);
      }
      if (remove.code !== 0 && remove.code !== 3) {
        const detail = `${remove.stderr ?? ""}\n${remove.stdout ?? ""}`.trim();
        throw new HttpError(409, `删除 worktree 失败：${detail === "" ? `pw 退出码 ${remove.code}` : tail(detail, 4000)}`);
      }

      let warning =
        remove.code === 3
          ? `worktree 已移除，但组目录未能删除：${group.path}。请关闭占用该目录的程序后手动删除该目录。`
          : null;
      const targetWorkspaceId = group.workspace?.workspaceId ?? null;
      let removedWorkspace = false;
      if (targetWorkspaceId !== null) {
        try {
          removedWorkspace = await ctx.workspaceRegistry.delete(targetWorkspaceId);
        } catch (error) {
          const reason = error instanceof Error ? error.message : String(error);
          warning = `${warning === null ? "" : `${warning}\n`}worktree 已删除，但移除 DSH 工作区登记失败：${reason}。请刷新后在“全部 DSH 工作区”列表重试删除该登记。`;
        }
      }
      return {
        ok: true,
        name: group.name,
        workspaceId: targetWorkspaceId,
        path: group.path,
        removedWorktrees: true,
        removedWorkspace,
        warning,
      };
    } finally {
      deleteInFlight = false;
    }
  }

  async function changesRuntime() {
    if (changesGitPromise === null) {
      changesGitPromise = createChangesGit(ctx.subprocess, changesLifetime.signal).catch((error) => {
        changesGitPromise = null;
        const reason = error instanceof Error ? error.message : String(error);
        throw new HttpError(503, `DSH 内置 workspace-changes 暂不可用：${reason}`);
      });
    }
    return await changesGitPromise;
  }

  async function changeGroupFor(value) {
    const root = resolveRoot(value?.root);
    const name = typeof value?.name === "string" ? value.name.trim() : "";
    if (name === "" || name === "." || name === ".." || /[\\/]/.test(name)) {
      throw new HttpError(400, "pw 组名无效");
    }
    const configValue = await readPwConfig(root);
    const base = path.resolve(worktreeBaseOf(root, configValue));
    const groupPath = path.resolve(base, name);
    if (path.dirname(groupPath) !== base) throw new HttpError(400, "pw 组名无效");
    let stat;
    try {
      stat = fs.statSync(groupPath);
    } catch {
      throw new HttpError(404, `未找到 pw 工作区组：${name}`);
    }
    if (!stat.isDirectory()) throw new HttpError(404, `未找到 pw 工作区组：${name}`);
    return { root, name, groupPath };
  }

  function changeRepoFor(groupPath, value) {
    const repo = typeof value === "string" ? value.trim() : "";
    if (repo === "" || repo === "." || repo === ".." || /[\\/]/.test(repo)) {
      throw new HttpError(400, "仓库名无效");
    }
    const repoPath = path.resolve(groupPath, repo);
    if (path.dirname(repoPath) !== groupPath) throw new HttpError(400, "仓库名无效");
    if (!fs.existsSync(repoPath)) throw new HttpError(404, `未找到 group 下的仓库：${repo}`);
    return { name: repo, path: repoPath };
  }

  async function readGroupChanges(query) {
    const target = await changeGroupFor(query);
    const runtime = await changesRuntime();
    let entries;
    try {
      entries = fs.readdirSync(target.groupPath, { withFileTypes: true });
    } catch (error) {
      throw new HttpError(500, `读取 pw 工作区目录失败：${error instanceof Error ? error.message : String(error)}`);
    }
    const repoNames = entries
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort((left, right) => left.localeCompare(right));
    const repositories = [];
    for (const repo of repoNames) {
      const repoPath = path.join(target.groupPath, repo);
      try {
        const changes = await collectWorkingTreeChanges(
          runtime.git,
          repoPath,
          runtime.builtin,
          changesLifetime.signal,
        );
        repositories.push({ name: repo, path: repoPath, ...changes, error: null });
      } catch (error) {
        repositories.push({
          name: repo,
          path: repoPath,
          files: [],
          total: 0,
          added: 0,
          deleted: 0,
          error: error instanceof Error ? error.message : String(error),
        });
      }
    }
    return {
      root: target.root,
      name: target.name,
      path: target.groupPath,
      repositories,
      generatedAt: Date.now(),
    };
  }

  async function readFileChangeDiff(query) {
    const target = await changeGroupFor(query);
    const repo = changeRepoFor(target.groupPath, query?.repo);
    let pathValue;
    let oldPath;
    try {
      pathValue = normalizeTreePath(query?.path);
      if (typeof query?.oldPath === "string" && query.oldPath !== "") {
        oldPath = normalizeTreePath(query.oldPath);
      }
    } catch (error) {
      throw new HttpError(400, error instanceof Error ? error.message : String(error));
    }
    const runtime = await changesRuntime();
    let diff;
    try {
      diff = await readWorkingTreeFileDiff(
        runtime.git,
        repo.path,
        { path: pathValue, ...(oldPath === undefined ? {} : { oldPath }) },
        runtime.builtin,
        changesLifetime.signal,
      );
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      throw new HttpError(500, `读取文件差异失败：${reason}`);
    }
    if (diff === null) throw new HttpError(404, "该文件已不在当前变更中，请刷新变更列表");
    return diff;
  }

  const routes = [
    ctx.webServer.register({
      kind: "exact",
      path: `${API}/state`,
      handler: (req, res) => {
        if (methodOf(req) !== "GET") return sendJson(res, 405, { error: "只支持 GET" });
        return respond(res, async () => {
          const url = new URL(req.url ?? "/", "http://localhost");
          const root = resolveRoot(url.searchParams.get("root"));
          const configValue = await readPwConfig(root);
          const state = await collectState(root, configValue, ctx.workspaceRegistry);
          const active = activeJobId === null ? undefined : jobs.get(activeJobId);
          return { ...state, root, activeJob: active === undefined ? null : snap(active) };
        });
      },
    }),
    ctx.webServer.register({
      kind: "exact",
      path: `${API}/create`,
      handler: (req, res) => {
        if (methodOf(req) !== "POST") return sendJson(res, 405, { error: "只支持 POST" });
        return respond(res, async () => {
          const job = await startCreate(await readJsonBody(req));
          res.writeHead(202, {
            "content-type": "application/json; charset=utf-8",
            "cache-control": "no-store",
          });
          res.end(JSON.stringify(snap(job)));
          return undefined;
        });
      },
    }),
    ctx.webServer.register({
      kind: "exact",
      path: `${API}/job`,
      handler: (req, res) => {
        if (methodOf(req) !== "GET") return sendJson(res, 405, { error: "只支持 GET" });
        const url = new URL(req.url ?? "/", "http://localhost");
        const job = jobs.get(url.searchParams.get("id") ?? "");
        if (job === undefined) return sendJson(res, 404, { error: "任务不存在或已过期" });
        return sendJson(res, 200, snap(job));
      },
    }),
    ctx.webServer.register({
      kind: "exact",
      path: `${API}/register`,
      handler: (req, res) => {
        if (methodOf(req) !== "POST") return sendJson(res, 405, { error: "只支持 POST" });
        return respond(res, async () => registerExisting(await readJsonBody(req)));
      },
    }),
    ctx.webServer.register({
      kind: "exact",
      path: `${API}/delete`,
      handler: (req, res) => {
        if (methodOf(req) !== "POST") return sendJson(res, 405, { error: "只支持 POST" });
        return respond(res, async () => deleteEntry(await readJsonBody(req)));
      },
    }),
    ctx.webServer.register({
      kind: "exact",
      path: `${API}/changes`,
      handler: (req, res) => {
        if (methodOf(req) !== "GET") return sendJson(res, 405, { error: "只支持 GET" });
        return respond(res, async () => {
          const url = new URL(req.url ?? "/", "http://localhost");
          return await readGroupChanges({
            root: url.searchParams.get("root"),
            name: url.searchParams.get("name"),
          });
        });
      },
    }),
    ctx.webServer.register({
      kind: "exact",
      path: `${API}/changes/diff`,
      handler: (req, res) => {
        if (methodOf(req) !== "GET") return sendJson(res, 405, { error: "只支持 GET" });
        return respond(res, async () => {
          const url = new URL(req.url ?? "/", "http://localhost");
          return await readFileChangeDiff({
            root: url.searchParams.get("root"),
            name: url.searchParams.get("name"),
            repo: url.searchParams.get("repo"),
            path: url.searchParams.get("path"),
            oldPath: url.searchParams.get("oldPath") ?? undefined,
          });
        });
      },
    }),
  ];

  return ctx.effect(() => () => {
    changesLifetime.abort();
    for (const dispose of routes) dispose();
    activeJobId = null;
    deleteInFlight = false;
    jobs.clear();
  }, "dsh-pw-workspace: web routes");
}
