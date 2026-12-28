import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { Readable } from "node:stream";
import { apply } from "../index.js";

function git(cwd, args) {
  return execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
}

function initRepo(dir, branch = "main") {
  fs.mkdirSync(dir, { recursive: true });
  git(dir, ["init", "-q", "-b", branch]);
  git(dir, ["config", "user.email", "pw-plugin-test@example.invalid"]);
  git(dir, ["config", "user.name", "pw plugin test"]);
  fs.writeFileSync(path.join(dir, "README.md"), `# ${path.basename(dir)}\n`, "utf8");
  git(dir, ["add", "README.md"]);
  git(dir, ["commit", "-q", "-m", "init"]);
}

function makeResponse() {
  let resolveDone;
  const done = new Promise((resolve) => {
    resolveDone = resolve;
  });
  const res = {
    statusCode: 200,
    headers: {},
    headersSent: false,
    body: "",
    writeHead(status, headers) {
      this.statusCode = status;
      this.headers = headers ?? {};
      this.headersSent = true;
    },
    end(text) {
      if (text !== undefined) this.body = String(text);
      resolveDone(this);
    },
  };
  return { res, done };
}

function makeFakeContext() {
  const routes = new Map();
  const workspaces = [];
  const directories = new Map();
  let nextId = 1;
  const ctx = {
    webServer: {
      register(route) {
        routes.set(route.path, route.handler);
        return () => routes.delete(route.path);
      },
    },
    workspaceRegistry: {
      list: () => workspaces,
      environments: {
        mainDirectory: (id) => directories.get(id),
      },
      delete: async (id) => {
        const index = workspaces.findIndex((item) => item.id === id);
        if (index === -1) return false;
        workspaces.splice(index, 1);
        return true;
      },
      create: async (dir, title) => {
        let workspace = workspaces.find(
          (item) => path.resolve(directories.get(item.defaultEnvironmentId)) === path.resolve(dir),
        );
        if (workspace === undefined) {
          const id = nextId++;
          workspace = {
            id: `ws-${id}`,
            title: title ?? path.basename(dir),
            defaultEnvironmentId: `env-${id}`,
            sessionIds: [],
          };
          directories.set(workspace.defaultEnvironmentId, dir);
          workspaces.push(workspace);
        }
        return workspace;
      },
    },
    effect(fn) {
      return fn();
    },
  };
  const cleanup = apply(ctx, {});

  async function call(urlPath, method = "GET", body) {
    const parsed = new URL(urlPath, "http://localhost");
    const handler = routes.get(parsed.pathname);
    assert.ok(handler, `missing route ${urlPath}`);
    const req = Readable.from(body === undefined ? [] : [Buffer.from(JSON.stringify(body), "utf8")]);
    req.method = method;
    req.url = urlPath;
    const { res, done } = makeResponse();
    const handlerResult = handler(req, res);
    if (handlerResult && typeof handlerResult.catch === "function") await handlerResult;
    await done;
    let json = null;
    try {
      json = res.body === "" ? null : JSON.parse(res.body);
    } catch {
      json = null;
    }
    return { status: res.statusCode, json };
  }

  return { ctx, routes, workspaces, call, cleanup };
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

test("state -> create job -> register flow on a temporary pw root", async (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "dsh-pw-routes-"));
  t.after(() => {
    fs.rmSync(root, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  });

  fs.mkdirSync(path.join(root, ".worktrees", "workspace"), { recursive: true });
  fs.writeFileSync(
    path.join(root, ".worktrees", "pw.config.json"),
    JSON.stringify(
      {
        baseBranch: "main",
        branchTemplate: "feature/aries/{date}/{name}",
        worktreeDir: "workspace",
        bases: {},
        groups: {},
      },
      null,
      2,
    ),
  );
  initRepo(path.join(root, "alpha"));
  initRepo(path.join(root, "beta"));

  const fake = makeFakeContext();
  t.after(() => {
    try {
      fake.cleanup?.();
    } catch {
      // best effort for the fake context
    }
  });

  const noRoot = await fake.call("/dsh-pw-workspace/api/state");
  assert.equal(noRoot.status, 400);
  assert.match(noRoot.json.error, /尚未选择仓库根目录/u);

  const stateUrl = `/dsh-pw-workspace/api/state?root=${encodeURIComponent(root)}`;
  const initial = await fake.call(stateUrl);
  assert.equal(initial.status, 200);
  assert.equal(initial.json.repos.length, 2);
  assert.equal(initial.json.groups.length, 0);
  assert.equal(initial.json.pwReady, true);

  const bad = await fake.call("/dsh-pw-workspace/api/create", "POST", {
    root,
    name: "demo",
    repos: ["alpha"],
    branchByRepo: { alpha: "feature/new" },
  });
  assert.equal(bad.status, 202);
  assert.equal(bad.json.plan.name, "demo");

  const deleteWhileCreating = await fake.call("/dsh-pw-workspace/api/delete", "POST", {
    root,
    name: "demo",
  });
  assert.equal(deleteWhileCreating.status, 409, "deletion must wait for a running create job");
  assert.equal(fake.workspaces.length, 0);

  const whileRunning = await fake.call("/dsh-pw-workspace/api/create", "POST", {
    root,
    name: "second",
    repos: ["beta"],
    branchByRepo: { beta: "feature/second" },
  });
  assert.equal(whileRunning.status, 409, "a second create must be rejected while one is running");

  let job = bad.json;
  const deadline = Date.now() + 60_000;
  while (job.state === "running" && Date.now() < deadline) {
    await sleep(200);
    const polled = await fake.call(`/dsh-pw-workspace/api/job?id=${encodeURIComponent(job.id)}`);
    assert.equal(polled.status, 200);
    job = polled.json;
  }
  assert.equal(job.state, "done", job.error ?? JSON.stringify(job));
  assert.equal(job.result.name, "demo");
  assert.equal(job.result.workspace.created, true);
  assert.equal("path" in fake.workspaces[0], false);
  assert.ok(fake.workspaces[0].defaultEnvironmentId);
  assert.ok(fs.existsSync(path.join(job.result.path, "alpha", ".git")));

  const after = await fake.call(stateUrl);
  assert.equal(after.json.groups.length, 1);
  assert.equal(after.json.groups[0].name, "demo");
  assert.equal(after.json.groups[0].items.length, 1);
  assert.equal(after.json.groups[0].items[0].repo, "alpha");
  assert.equal(after.json.groups[0].items[0].branch, "feature/new");
  assert.equal(after.json.groups[0].workspace.workspaceId, job.result.workspace.workspaceId);
  assert.equal(after.json.workspaces.length, 1);

  // /register is idempotent for an already registered group.
  const again = await fake.call("/dsh-pw-workspace/api/register", "POST", { root, name: "demo" });
  assert.equal(again.status, 200);
  assert.equal(again.json.created, false);

  // If the DSH registration is gone while the worktree group still exists, /register restores it.
  fake.workspaces.length = 0;
  const restored = await fake.call("/dsh-pw-workspace/api/register", "POST", { root, name: "demo" });
  assert.equal(restored.status, 200);
  assert.equal(restored.json.created, true);
  assert.equal(fake.workspaces.length, 1);

  const restoredId = restored.json.workspace.workspaceId;
  const groupPath = job.result.path;
  assert.ok(git(path.join(root, "alpha"), ["branch", "--list", "feature/new"]).includes("feature/new"));
  const deleted = await fake.call("/dsh-pw-workspace/api/delete", "POST", {
    root,
    name: "demo",
    workspaceId: restoredId,
  });
  assert.equal(deleted.status, 200);
  assert.equal(deleted.json.removedWorktrees, true);
  assert.equal(deleted.json.removedWorkspace, true);
  assert.equal(fs.existsSync(groupPath), false, "the pw worktree directory is deleted");
  assert.ok(
    git(path.join(root, "alpha"), ["branch", "--list", "feature/new"]).includes("feature/new"),
    "the git branch is kept",
  );
  assert.equal(fake.workspaces.length, 0);
  const afterDelete = await fake.call(stateUrl);
  assert.equal(afterDelete.json.groups.length, 0);
  assert.equal(afterDelete.json.workspaces.length, 0);

  // A plain DSH workspace is not a pw group: deletion only removes its registration.
  const plainPath = path.join(root, "plain-workspace");
  fs.mkdirSync(plainPath, { recursive: true });
  const marker = path.join(plainPath, "keep-me.txt");
  fs.writeFileSync(marker, "keep", "utf8");
  const plain = await fake.ctx.workspaceRegistry.create(plainPath, "plain");
  assert.equal(fake.workspaces.length, 1);
  const plainDelete = await fake.call("/dsh-pw-workspace/api/delete", "POST", {
    root,
    workspaceId: plain.id,
  });
  assert.equal(plainDelete.status, 200);
  assert.equal(plainDelete.json.removedWorktrees, false);
  assert.equal(plainDelete.json.removedWorkspace, true);
  assert.equal(fs.existsSync(marker), true, "a non-pw workspace directory is never deleted");
  assert.equal(fake.workspaces.length, 0);
});

test("deleting a dirty pw worktree needs force and then removes its registration", async (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "dsh-pw-delete-"));
  t.after(() => {
    fs.rmSync(root, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  });
  fs.mkdirSync(path.join(root, ".worktrees", "workspace"), { recursive: true });
  fs.writeFileSync(
    path.join(root, ".worktrees", "pw.config.json"),
    JSON.stringify({ worktreeDir: "workspace" }, null, 2),
  );
  initRepo(path.join(root, "alpha"));
  const fake = makeFakeContext();
  t.after(() => {
    try {
      fake.cleanup?.();
    } catch {
      // best effort for the fake context
    }
  });

  const created = await fake.call("/dsh-pw-workspace/api/create", "POST", {
    root,
    name: "dirty",
    repos: ["alpha"],
    branchByRepo: { alpha: "feature/dirty" },
  });
  assert.equal(created.status, 202);
  let job = created.json;
  const deadline = Date.now() + 60_000;
  while (job.state === "running" && Date.now() < deadline) {
    await sleep(200);
    job = (await fake.call(`/dsh-pw-workspace/api/job?id=${encodeURIComponent(job.id)}`)).json;
  }
  assert.equal(job.state, "done", job.error ?? JSON.stringify(job));
  const workspaceId = job.result.workspace.workspaceId;
  const groupPath = job.result.path;
  fs.writeFileSync(path.join(groupPath, "alpha", "dirty.txt"), "uncommitted\n", "utf8");

  const refused = await fake.call("/dsh-pw-workspace/api/delete", "POST", {
    root,
    name: "dirty",
    workspaceId,
    force: false,
  });
  assert.equal(refused.status, 409);
  assert.match(refused.json.error, /删除 worktree 失败/u);
  assert.equal(fake.workspaces.length, 1, "the registration remains after a refused worktree removal");
  assert.equal(fs.existsSync(groupPath), true);

  const forced = await fake.call("/dsh-pw-workspace/api/delete", "POST", {
    root,
    name: "dirty",
    workspaceId,
    force: true,
  });
  assert.equal(forced.status, 200);
  assert.equal(forced.json.removedWorktrees, true);
  assert.equal(forced.json.removedWorkspace, true);
  assert.equal(fs.existsSync(groupPath), false);
  assert.equal(fake.workspaces.length, 0);
  assert.ok(git(path.join(root, "alpha"), ["branch", "--list", "feature/dirty"]).includes("feature/dirty"));
});
