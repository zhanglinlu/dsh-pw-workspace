import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  BUNDLED_PW_SCRIPT,
  buildCreateArgs,
  collectState,
  parsePwAddSummary,
  parseWorktreeList,
  readPwConfig,
  renderTemplate,
  validateCreateRequest,
  workspaceDirectory,
} from "../lib/pw.js";
import { previewBranch } from "../src/client/logic.js";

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

test("parseWorktreeList reads normal, detached and locked worktrees", () => {
  const output = [
    "worktree C:/src/repo",
    "HEAD aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    "branch refs/heads/main",
    "",
    "worktree C:/src/group/repo",
    "HEAD bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
    "branch refs/heads/feature/x",
    "locked initializing",
    "",
    "worktree C:/src/peek",
    "HEAD cccccccccccccccccccccccccccccccccccccccc",
    "detached",
    "",
  ].join("\n");
  const records = parseWorktreeList(output);
  assert.equal(records.length, 3);
  assert.equal(records[0].branch, "main");
  assert.equal(records[1].branch, "feature/x");
  assert.equal(records[1].lockedReason, "initializing");
  assert.equal(records[2].detached, true);
  assert.equal(records[2].branch, null);
});

test("renderTemplate mirrors pw's {date} and {name} replacement", () => {
  assert.equal(
    renderTemplate("feature/aries/{date}/{name}", "pay-review", new Date(2026, 11, 25)),
    "feature/aries/20261225/pay-review",
  );
});

test("previewBranch predicts new, existing and occupied branches", () => {
  const repo = {
    path: "C:/src/repo",
    localBranches: ["main", "feature/local"],
    remoteBranches: ["feature/remote"],
    worktrees: [{ path: "C:/src/repo", branch: "main", main: true, detached: false }],
    defaultBase: "main",
  };
  assert.deepEqual(previewBranch(repo, "feature/new", "main"), {
    kind: "new",
    branch: "feature/new",
    base: "main",
  });
  assert.equal(previewBranch(repo, "feature/local", "main").kind, "checkout");
  assert.equal(previewBranch(repo, "feature/remote", "main").kind, "checkoutRemote");
  assert.equal(previewBranch(repo, "main", "main").kind, "occupied");
  assert.equal(previewBranch(repo, "", "main").kind, "missingBranch");
  assert.equal(previewBranch(repo, "feature/new", "does-not-exist").kind, "missingBase");
  assert.equal(previewBranch(repo, "feature/local", "does-not-exist").kind, "checkout");
  assert.equal(previewBranch(repo, "feature/new", "origin/feature/remote").kind, "new");
  assert.equal(previewBranch(repo, "bad name", "main").kind, "invalidBranch");
  assert.equal(previewBranch(repo, "a..b", "main").kind, "invalidBranch");
});

test("validateCreateRequest normalizes repos and rejects malformed plans", () => {
  const ok = validateCreateRequest(
    {
      name: " pay-review ",
      repos: ["alpha", "beta"],
      branchByRepo: { alpha: "feature/a", beta: "feature/b" },
      baseByRepo: { alpha: "main", beta: "main", gamma: "ignored" },
    },
    ["alpha", "beta"],
  );
  assert.deepEqual(ok, {
    name: "pay-review",
    repos: ["alpha", "beta"],
    branchByRepo: { alpha: "feature/a", beta: "feature/b" },
    baseByRepo: { alpha: "main", beta: "main" },
  });

  const bad = (patch) => () =>
    validateCreateRequest(
      {
        name: "ok",
        repos: ["alpha"],
        branchByRepo: { alpha: "feature/a" },
        ...patch,
      },
      ["alpha"],
    );
  assert.throws(bad({ name: "a/b" }), /不能包含/u);
  assert.throws(bad({ name: "." }), /不能以点/u);
  assert.throws(bad({ name: "-oops" }), /不能以 - 开头/u);
  assert.throws(bad({ name: "x".repeat(61) }), /不能超过/u);
  assert.throws(bad({ repos: ["missing"] }), /不存在/u);
  assert.throws(bad({ repos: ["alpha", "alpha"] }), /重复/u);
  assert.throws(bad({ branchByRepo: { alpha: "" } }), /没有填写分支名/u);
  assert.throws(bad({ branchByRepo: { alpha: "a,b" } }), /逗号/u);
});

test("buildCreateArgs carries per-repo branch and source pairs", () => {
  const args = buildCreateArgs({
    name: "demo",
    repos: ["alpha", "beta"],
    branchByRepo: { alpha: "feature/a", beta: "feature/b" },
    baseByRepo: { alpha: "main", beta: "develop" },
  });
  assert.deepEqual(args, [
    "add",
    "demo",
    "--repos",
    "alpha,beta",
    "--branch-by-repo",
    "alpha=feature/a,beta=feature/b",
    "--base-by-repo",
    "alpha=main,beta=develop",
  ]);
  assert.equal(args.includes("--dry-run"), false);
});

test("parsePwAddSummary reads pw's final completion count", () => {
  assert.deepEqual(parsePwAddSummary("...\n完成 3/3\n"), { completed: 3, total: 3 });
  assert.deepEqual(parsePwAddSummary("完成 2/3"), { completed: 2, total: 3 });
  assert.deepEqual(parsePwAddSummary("postCreate 日志: 完成 2/2\n最后: 完成 1/2\n"), {
    completed: 1,
    total: 2,
  });
  assert.equal(parsePwAddSummary("没有完成行"), null);
});

test("the bundled pw CLI accepts --root for a repository root outside its package", (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "dsh-pw-cli-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }));
  initRepo(path.join(root, "alpha"));
  const output = execFileSync(process.execPath, [BUNDLED_PW_SCRIPT, "--root", root, "repos"], {
    cwd: process.cwd(),
    encoding: "utf8",
  });
  assert.match(output, /发现 1 个 git 仓库/u);
  assert.match(output, /alpha/u);
});

test("collectState scans repos, worktrees and links a matching DSH workspace", async (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "dsh-pw-state-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));

  fs.mkdirSync(path.join(root, ".worktrees", "workspace"), { recursive: true });
  fs.writeFileSync(
    path.join(root, ".worktrees", "pw.config.json"),
    JSON.stringify(
      {
        baseBranch: "main",
        branchTemplate: "feature/aries/{date}/{name}",
        worktreeDir: "workspace",
        bases: { beta: "main" },
        groups: { demo: ["alpha"] },
      },
      null,
      2,
    ),
  );

  initRepo(path.join(root, "alpha"));
  initRepo(path.join(root, "beta"));
  git(path.join(root, "alpha"), ["branch", "feature/a"]);
  git(path.join(root, "alpha"), ["worktree", "add", "-q", path.join(root, ".worktrees", "workspace", "group-1", "alpha"), "feature/a"]);

  const config = await readPwConfig(root);
  assert.equal(config.baseBranch, "main");
  assert.deepEqual(config.groups, { demo: ["alpha"] });

  const groupPath = path.join(root, ".worktrees", "workspace", "group-1");
  const registry = {
    list: () => [
      { id: "ws-1", title: "group-1", defaultEnvironmentId: "env-1", sessionIds: ["s1", "s2"] },
      { id: "ws-2", title: "same directory", defaultEnvironmentId: "env-2", sessionIds: [] },
    ],
    environments: {
      mainDirectory: (id) => ({ "env-1": groupPath, "env-2": groupPath })[id],
    },
  };
  const state = await collectState(root, config, registry);

  assert.deepEqual(
    state.repos.map((repo) => repo.name),
    ["alpha", "beta"],
  );
  const alpha = state.repos[0];
  assert.ok(alpha.localBranches.includes("main"));
  assert.ok(alpha.localBranches.includes("feature/a"));
  assert.equal(alpha.currentBranch, "main");
  assert.equal(alpha.dirty, false);
  assert.ok(alpha.worktrees.some((worktree) => worktree.branch === "feature/a" && !worktree.main));
  assert.deepEqual(state.groups.map((group) => group.name), ["group-1"]);
  assert.deepEqual(state.groups[0].items, [
    { repo: "alpha", path: path.join(groupPath, "alpha"), branch: "feature/a", incomplete: false },
  ]);
  assert.equal(state.groups[0].workspace.workspaceId, "ws-1");
  assert.equal(state.groups[0].workspace.sessionCount, 2);
  assert.equal(state.workspaces.length, 2);
  assert.equal(state.worktreeBase, path.join(root, ".worktrees", "workspace"));
});

test("workspaceDirectory reads DSH 0.4 environments and keeps the 0.3 path shape", () => {
  const environments = {
    mainDirectory(id) {
      assert.equal(id, "env-1");
      return "/repo/main";
    },
  };
  assert.equal(workspaceDirectory({ environments }, { defaultEnvironmentId: "env-1" }), "/repo/main");
  assert.equal(workspaceDirectory({}, { path: "/repo/legacy" }), "/repo/legacy");
  assert.throws(() => workspaceDirectory({}, { id: "missing" }), /主目录/u);
  assert.throws(() => workspaceDirectory({}, { defaultEnvironmentId: "env-1" }), /mainDirectory/u);
});
