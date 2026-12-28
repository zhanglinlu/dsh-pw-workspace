/**
 * pw 工作区插件的 Host 侧只读辅助。
 *
 * 这里只读取 pw.config.json、扫描仓库并调用只读 git 命令，不创建分支、
 * 不写 worktree。真正的写入统一由 index.js 通过随包分发的 vendor/pw.mjs 完成。
 */
import { execFile } from "node:child_process";
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

/** The pw CLI bundled inside this package; it does not live in the user's project. */
export const BUNDLED_PW_SCRIPT = fileURLToPath(new URL("../vendor/pw.mjs", import.meta.url));

const CONFIG_DEFAULTS = {
  baseBranch: "main",
  branchTemplate: "feature/{date}/{name}",
  worktreeDir: "workspace",
};

/** Resolve the pw files belonging to a repository root. */
export function pwPaths(root) {
  const home = path.join(root, ".worktrees");
  return {
    home,
    script: BUNDLED_PW_SCRIPT,
    config: path.join(home, "pw.config.json"),
  };
}

/** Read the relevant subset of the pw config, tolerating a missing file. */
export async function readPwConfig(root) {
  const file = pwPaths(root).config;
  let raw = {};
  try {
    const text = await fsp.readFile(file, "utf8");
    raw = JSON.parse(text);
  } catch (error) {
    if (error?.code !== "ENOENT") {
      throw new Error(`读取 pw 配置失败：${file}：${error instanceof Error ? error.message : String(error)}`);
    }
  }
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) raw = {};
  const bases = raw.bases !== null && typeof raw.bases === "object" && !Array.isArray(raw.bases) ? raw.bases : {};
  const groups =
    raw.groups !== null && typeof raw.groups === "object" && !Array.isArray(raw.groups) ? raw.groups : {};
  return {
    baseBranch: typeof raw.baseBranch === "string" && raw.baseBranch !== "" ? raw.baseBranch : CONFIG_DEFAULTS.baseBranch,
    branchTemplate:
      typeof raw.branchTemplate === "string" && raw.branchTemplate !== ""
        ? raw.branchTemplate
        : CONFIG_DEFAULTS.branchTemplate,
    worktreeDir:
      typeof raw.worktreeDir === "string" && raw.worktreeDir !== "" ? raw.worktreeDir : CONFIG_DEFAULTS.worktreeDir,
    bases,
    groups,
  };
}

/** The directory containing pw's group folders (same rule as pw.mjs). */
export function worktreeBaseOf(root, config) {
  const home = pwPaths(root).home;
  const dir = config.worktreeDir;
  return !dir || dir === "." ? home : path.join(home, dir);
}

/**
 * Run a child process and report its exit status without rejecting.
 * @returns {Promise<{code:number, stdout:string, stderr:string, timedOut:boolean, spawnError:string}>}
 */
export function execResult(file, args, options = {}) {
  return new Promise((resolve) => {
    execFile(
      file,
      args,
      {
        cwd: options.cwd,
        env: options.env,
        encoding: "utf8",
        windowsHide: true,
        timeout: options.timeoutMs ?? 15000,
        maxBuffer: options.maxBuffer ?? 2 * 1024 * 1024,
      },
      (error, stdout, stderr) => {
        const code = error === null ? 0 : typeof error.code === "number" ? error.code : 1;
        resolve({
          code,
          stdout: stdout ?? "",
          stderr: stderr ?? "",
          timedOut: Boolean(error && error.killed === true),
          spawnError: error && typeof error.code === "string" ? error.message : error?.message ?? "",
        });
      },
    );
  });
}

/** Run a read-only git command in a checkout. */
export function runGit(cwd, args, options = {}) {
  return execResult("git", ["-c", "core.quotepath=false", ...args], {
    cwd,
    timeoutMs: options.timeoutMs ?? 15000,
  });
}

/** Split command output into non-empty, trimmed lines. */
export function splitLines(text) {
  return String(text ?? "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

/** Parse `git worktree list --porcelain` output into records. */
export function parseWorktreeList(stdout) {
  const records = [];
  let current = null;
  const flush = () => {
    if (current !== null) records.push(current);
  };
  for (const rawLine of String(stdout ?? "").split(/\r?\n/)) {
    const line = rawLine.trimEnd();
    if (line.startsWith("worktree ")) {
      flush();
      current = {
        path: path.resolve(line.slice("worktree ".length).trim()),
        branch: null,
        head: null,
        detached: false,
        locked: false,
        lockedReason: null,
        bare: false,
      };
      continue;
    }
    if (current === null) continue;
    if (line.startsWith("HEAD ")) current.head = line.slice(5).trim();
    else if (line.startsWith("branch ")) current.branch = line.slice(7).trim().replace(/^refs\/heads\//, "");
    else if (line === "detached") current.detached = true;
    else if (line === "bare") current.bare = true;
    else if (line === "locked" || line.startsWith("locked ")) {
      current.locked = true;
      current.lockedReason = line.length > 6 ? line.slice(7).trim() || null : null;
    }
  }
  flush();
  return records;
}

/** Repositories discovered under the root, in pw's own sort order. */
export function discoverRepos(root) {
  let entries;
  try {
    entries = fs.readdirSync(root, { withFileTypes: true });
  } catch {
    return [];
  }
  const skipped = new Set([".worktrees", ".git", "node_modules"]);
  const names = [];
  for (const entry of entries) {
    if (!entry.isDirectory() || skipped.has(entry.name)) continue;
    if (fs.existsSync(path.join(root, entry.name, ".git"))) names.push(entry.name);
  }
  return names.sort((left, right) => left.localeCompare(right));
}

/** A case-normalized, realpath-resolved key for comparing two directories. */
export function pathKey(value) {
  let resolved = path.resolve(String(value));
  try {
    resolved = fs.realpathSync.native(resolved);
  } catch {
    // A deleted directory still has a stable logical path for comparisons.
  }
  return process.platform === "win32" ? resolved.toLowerCase() : resolved;
}

/**
 * Read the directory where a DSH workspace starts new sessions.
 * DSH 0.4 moved directories to the workspace's default environment; 0.3
 * exposed the directory directly as `workspace.path`.
 * @param registry - ctx.workspaceRegistry.
 * @param workspace - a workspace entity returned by registry.list().
 */
export function workspaceDirectory(registry, workspace) {
  if (typeof workspace?.defaultEnvironmentId === "string") {
    const environments = registry?.environments;
    if (typeof environments?.mainDirectory !== "function") {
      throw new TypeError("DSH 工作区缺少 environments.mainDirectory，无法读取主目录");
    }
    return environments.mainDirectory(workspace.defaultEnvironmentId);
  }
  if (typeof workspace?.path === "string") return workspace.path;
  throw new TypeError("DSH 工作区没有可用的主目录");
}

function samePath(left, right) {
  return pathKey(left) === pathKey(right);
}

/** Read one source repository's branch and worktree state. */
export async function readRepoState(root, name, config) {
  const repoPath = path.join(root, name);
  const [head, status, worktreeList, local, remote] = await Promise.all([
    runGit(repoPath, ["rev-parse", "--abbrev-ref", "HEAD"]),
    runGit(repoPath, ["status", "--porcelain", "--untracked-files=no"]),
    runGit(repoPath, ["worktree", "list", "--porcelain"]),
    runGit(repoPath, ["for-each-ref", "--format=%(refname:short)", "refs/heads"]),
    runGit(repoPath, ["for-each-ref", "--format=%(refname:short)", "refs/remotes/origin"]),
  ]);

  const failed = [
    ["status", status],
    ["worktree list", worktreeList],
    ["for-each-ref refs/heads", local],
    ["for-each-ref refs/remotes/origin", remote],
  ].find(([, result]) => result.code !== 0);
  if (failed !== undefined) {
    const [label, result] = failed;
    const detail = splitLines(result.stderr)[0] ?? result.spawnError ?? "";
    throw new Error(`git ${label} 失败：${detail || `退出码 ${result.code}`}`);
  }

  const headName = head.code === 0 ? head.stdout.trim() : "";
  const detached = headName === "HEAD";
  const localBranches = [...new Set(splitLines(local.stdout))].sort((left, right) => left.localeCompare(right));
  const remoteBranches = [
    ...new Set(
      splitLines(remote.stdout)
        .filter((value) => value !== "origin" && value !== "origin/HEAD" && !value.endsWith("/HEAD"))
        .map((value) => value.replace(/^origin\//, "")),
    ),
  ].sort((left, right) => left.localeCompare(right));
  const currentBranch = headName !== "" && !detached ? headName : null;
  const configuredBase = config.bases[name] ?? config.baseBranch;
  const configuredBaseAvailable =
    typeof configuredBase === "string" &&
    configuredBase !== "" &&
    (configuredBase.startsWith("origin/")
      ? remoteBranches.includes(configuredBase.slice("origin/".length))
      : localBranches.includes(configuredBase) || remoteBranches.includes(configuredBase));
  // A shipped default such as "main" may not exist in someone else's repo.
  // Fall back to the checked-out branch (then any local branch) instead of
  // showing a missing-base error before the user has touched anything.
  const defaultBase = configuredBaseAvailable
    ? configuredBase
    : (currentBranch ?? localBranches[0] ?? remoteBranches[0] ?? "");
  const worktrees = parseWorktreeList(worktreeList.stdout).map((record) => ({
    path: record.path,
    branch: record.branch,
    detached: record.detached,
    locked: record.locked,
    lockedReason: record.lockedReason,
    main: samePath(record.path, repoPath),
  }));

  return {
    name,
    path: repoPath,
    currentBranch,
    detached,
    dirty: status.code === 0 && status.stdout.trim() !== "",
    localBranches,
    // Only origin matters: pw resolves a bare ref through the origin remote.
    remoteBranches,
    worktrees,
    defaultBase,
  };
}

/**
 * Build the full state the client needs: repos, pw groups, and DSH workspaces.
 * @param root - repository root.
 * @param config - result of readPwConfig.
 * @param registry - ctx.workspaceRegistry (list() plus its environments store on DSH 0.4).
 */
export async function collectState(root, config, registry) {
  const worktreeBase = worktreeBaseOf(root, config);
  const repoNames = discoverRepos(root);
  const repos = await Promise.all(
    repoNames.map(async (name) => {
      try {
        return await readRepoState(root, name, config);
      } catch (error) {
        return {
          name,
          path: path.join(root, name),
          currentBranch: null,
          detached: false,
          dirty: false,
          localBranches: [],
          remoteBranches: [],
          worktrees: [],
          defaultBase: config.bases[name] ?? config.baseBranch,
          error: error instanceof Error ? error.message : String(error),
        };
      }
    }),
  );

  const workspaces = (registry?.list?.() ?? []).map((workspace) => ({
    workspaceId: String(workspace.id),
    title: workspace.title,
    path: workspaceDirectory(registry, workspace),
    sessionCount: Array.isArray(workspace.sessionIds) ? workspace.sessionIds.length : 0,
  }));
  // DSH 0.4 allows several workspaces to share a main directory. Its create()
  // and resolveByPath() pick the first in registry order, so match that order.
  const workspaceByPath = new Map();
  for (const workspace of workspaces) {
    const key = pathKey(workspace.path);
    if (!workspaceByPath.has(key)) workspaceByPath.set(key, workspace);
  }

  const groupMap = new Map();
  for (const repo of repos) {
    for (const worktree of repo.worktrees) {
      const relative = path.relative(worktreeBase, worktree.path);
      if (!relative || relative.startsWith("..") || path.isAbsolute(relative)) continue;
      const groupName = relative.split(path.sep)[0];
      if (!fs.existsSync(path.join(worktreeBase, groupName))) continue;
      let group = groupMap.get(groupName);
      if (group === undefined) {
        group = { name: groupName, path: path.join(worktreeBase, groupName), items: [] };
        groupMap.set(groupName, group);
      }
      group.items.push({
        repo: repo.name,
        path: worktree.path,
        branch: worktree.detached || !worktree.branch ? "(detached)" : worktree.branch,
        incomplete: worktree.lockedReason === "initializing",
      });
    }
  }

  const groups = [...groupMap.values()]
    .sort((left, right) => left.name.localeCompare(right.name))
    .map((group) => {
      group.items.sort((left, right) => left.repo.localeCompare(right.repo));
      const workspace = workspaceByPath.get(pathKey(group.path));
      return {
        name: group.name,
        path: group.path,
        items: group.items,
        workspace: workspace
          ? { workspaceId: workspace.workspaceId, title: workspace.title, sessionCount: workspace.sessionCount }
          : null,
      };
    });

  return {
    root,
    worktreeBase,
    pwScript: pwPaths(root).script,
    pwReady: fs.existsSync(pwPaths(root).script),
    config: {
      baseBranch: config.baseBranch,
      branchTemplate: config.branchTemplate,
      worktreeDir: config.worktreeDir,
      bases: config.bases,
      groups: config.groups,
    },
    repos,
    groups,
    workspaces,
    generatedAt: Date.now(),
  };
}

/** Render pw's branchTemplate the same way pw.mjs does. */
export function renderTemplate(template, name, date = new Date()) {
  const ymd = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, "0")}${String(date.getDate()).padStart(2, "0")}`;
  return String(template).split("{name}").join(name).split("{date}").join(ymd);
}

/** Validate and normalize the create payload. Throws with a user-facing message. */
export function validateCreateRequest(body, knownRepos) {
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    throw new Error("请求体必须是对象");
  }
  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!name.trim()) throw new Error("组名不能为空");
  if (name.length > 60) throw new Error("组名不能超过 60 个字符");
  if (name.startsWith("-")) throw new Error("组名不能以 - 开头");
  if (/[\\/:*?"<>|\x00-\x1f]/.test(name)) throw new Error("组名不能包含 \\ / : * ? \" < > | 或控制字符");
  if (/^[.\s]/.test(name) || /[.\s]$/.test(name)) throw new Error("组名不能以点或空格开头或结尾");

  if (!Array.isArray(body.repos) || body.repos.length === 0) throw new Error("至少选择一个仓库");
  const repos = [...new Set(body.repos.map((value) => String(value)))];
  if (repos.length !== body.repos.length) throw new Error("仓库列表包含重复项");
  const unknown = repos.filter((repo) => !knownRepos.includes(repo));
  if (unknown.length > 0) throw new Error(`仓库不存在或不是 git 仓库：${unknown.join(", ")}`);

  const rawBranches = body.branchByRepo;
  const rawBases = body.baseByRepo ?? {};
  if (rawBranches === null || typeof rawBranches !== "object" || Array.isArray(rawBranches)) {
    throw new Error("branchByRepo 必须是仓库到分支的对象");
  }
  if (rawBases === null || typeof rawBases !== "object" || Array.isArray(rawBases)) {
    throw new Error("baseByRepo 必须是仓库到源分支的对象");
  }

  const branchByRepo = {};
  const baseByRepo = {};
  for (const repo of repos) {
    const branch = typeof rawBranches[repo] === "string" ? rawBranches[repo].trim() : "";
    if (branch === "") throw new Error(`仓库 ${repo} 没有填写分支名`);
    if (/[,\r\n]/.test(branch)) throw new Error(`仓库 ${repo} 的分支名不能包含逗号或换行`);
    branchByRepo[repo] = branch;
    const base = typeof rawBases[repo] === "string" ? rawBases[repo].trim() : "";
    if (base !== "") {
      if (/[,\r\n]/.test(base)) throw new Error(`仓库 ${repo} 的源分支不能包含逗号或换行`);
      baseByRepo[repo] = base;
    }
  }

  return { name, repos, branchByRepo, baseByRepo };
}

/** Map a validated request to pw.mjs `add` arguments (without --dry-run). */
export function buildCreateArgs(request) {
  const args = [
    "add",
    request.name,
    "--repos",
    request.repos.join(","),
    "--branch-by-repo",
    request.repos.map((repo) => `${repo}=${request.branchByRepo[repo]}`).join(","),
  ];
  const basePairs = request.repos
    .filter((repo) => request.baseByRepo[repo] !== undefined)
    .map((repo) => `${repo}=${request.baseByRepo[repo]}`);
  if (basePairs.length > 0) args.push("--base-by-repo", basePairs.join(","));
  return args;
}

/** Parse the final "完成 n/m" line printed by pw add. */
export function parsePwAddSummary(stdout) {
  const matches = [...String(stdout ?? "").matchAll(/完成\s+(\d+)\s*\/\s*(\d+)/g)];
  if (matches.length === 0) return null;
  const match = matches[matches.length - 1];
  return { completed: Number(match[1]), total: Number(match[2]) };
}
