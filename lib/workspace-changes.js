/**
 * Multi-repository working-tree changes for one pw group.
 *
 * The built-in @deepseek-ai/dsh-workspace-changes records one Git repository
 * enclosed by a Session's single working directory. A pw group is a folder of
 * separate worktrees, so this adapter runs the SAME built-in snapshot, tree
 * diff, blob and text-comparison helpers once per worktree, plus the same
 * WorkspaceChangedFile / WorkspaceFileDiff shapes, and keeps the multi-repo
 * grouping in dsh-pw-workspace.
 */
import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const MAX_FILE_BYTES = 2 * 1024 * 1024;
const DIFF_TIMEOUT_MS = 100;

let builtinPromise = null;

/**
 * Load the built-in workspace-changes implementation shipped with this DSH.
 * The package's source exports are TS, so use its packaged JS type modules.
 */
export function loadWorkspaceChangesBuiltin() {
  if (builtinPromise !== null) return builtinPromise;
  builtinPromise = (async () => {
    const installDir = process.env.DSH_INSTALL_DIR;
    if (typeof installDir !== "string" || installDir === "") {
      throw new Error("找不到 DSH_INSTALL_DIR，无法加载 DSH 内置 workspace-changes");
    }
    const dir = path.resolve(installDir, "..", "dsh-workspace-changes", "lib", "types");
    const [git, compare, numstat] = await Promise.all([
      import(pathToFileURL(path.join(dir, "git.js")).href),
      import(pathToFileURL(path.join(dir, "compare.js")).href),
      import(pathToFileURL(path.join(dir, "numstat.js")).href),
    ]);
    if (
      typeof git.snapshotTree !== "function" ||
      typeof git.diffTrees !== "function" ||
      typeof git.treeBlob !== "function" ||
      typeof git.blobText !== "function" ||
      typeof git.locateGitWorkspace !== "function" ||
      typeof compare.compareText !== "function"
    ) {
      throw new Error("DSH 内置 workspace-changes 导出不完整");
    }
    return { ...git, ...compare, ...numstat };
  })();
  builtinPromise.catch(() => {
    builtinPromise = null;
  });
  return builtinPromise;
}

/**
 * Build the built-in GitRunner with the Host's subprocess capability.
 * @param subprocess - ctx.subprocess from a DSH Host.
 * @param signal - cancellation for resolving the git executable.
 */
export async function createChangesGit(subprocess, signal) {
  const builtin = await loadWorkspaceChangesBuiltin();
  if (subprocess === undefined || subprocess === null) {
    throw new Error("DSH Host 缺少 subprocess 服务，无法运行内置 workspace-changes");
  }
  const executable = await subprocess.resolveExecutable("git", undefined, signal);
  if (typeof executable !== "string" || executable === "") throw new Error("找不到 git 可执行文件");
  const git = new builtin.GitRunner(subprocess, executable, {
    timeoutMs: 15_000,
    outputMaxBytes: 8 * 1024 * 1024,
  });
  return { git, builtin };
}

/** Throw a useful error for a failed built-in GitRunner call. */
function gitFailure(what, result) {
  const detail = [result.stderr, result.stdout]
    .map((value) => String(value ?? "").trim())
    .filter(Boolean)
    .join("\n");
  return new Error(`${what} 失败：${detail === "" ? `Git 退出码 ${result.exitCode}` : detail}`);
}

/** Read the commit tree that is the baseline of the uncommitted changes. */
async function readHeadTree(git, workspace, signal) {
  const head = await git.run(["rev-parse", "--verify", "--quiet", "HEAD^{tree}"], {
    cwd: workspace.root,
    env: workspace.env,
    signal,
  });
  if (head.exitCode !== 0) throw gitFailure("读取 HEAD 失败（仓库可能还没有提交）", head);
  return head.stdout.trim();
}

/**
 * Run a callback with a read-only snapshot of one worktree's whole working tree.
 * The temporary object store is removed afterwards and never writes to the repo.
 */
async function withSnapshot(git, repoDir, builtin, signal, run) {
  const tempRoot = await fsp.mkdtemp(path.join(os.tmpdir(), "dsh-pw-workspace-changes-"));
  try {
    const workspace = await builtin.locateGitWorkspace(
      git,
      repoDir,
      () => fsp.mkdtemp(path.join(tempRoot, "repo-")),
      signal,
    );
    if (workspace === null) throw new Error("该目录不在 Git 仓库内");
    const before = await readHeadTree(git, workspace, signal);
    const after = await builtin.snapshotTree(git, workspace, signal);
    if (after === null) throw new Error("无法生成 worktree 快照（Git filter 配置不受支持）");
    return await run(workspace, before, after);
  } finally {
    await fsp
      .rm(tempRoot, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })
      .catch(() => {});
  }
}

/** Structural validation for a Git tree path coming back from the browser. */
export function normalizeTreePath(value) {
  const text = typeof value === "string" ? value : "";
  if (text === "" || text.startsWith("/") || text.includes("\0")) {
    throw new Error("变更文件路径无效");
  }
  if (text.split("/").some((part) => part === "" || part === "." || part === "..")) {
    throw new Error("变更文件路径无效");
  }
  return text;
}

/**
 * List uncommitted changes of one worktree versus its current HEAD.
 * Uses the built-in package's snapshotTree + diffTrees, so line counts,
 * rename detection, binary classification and ignored-file rules are shared.
 */
export async function collectWorkingTreeChanges(git, repoDir, builtin, signal) {
  return await withSnapshot(git, repoDir, builtin, signal, async (workspace, before, after) => {
    const entries = await builtin.diffTrees(git, workspace, before, after, signal);
    const files = entries
      .map((entry) => ({
        path: entry.path,
        display: entry.path,
        added: entry.added,
        deleted: entry.deleted,
        ...(entry.binary === true ? { binary: true } : {}),
        ...(entry.oldPath !== undefined ? { oldPath: entry.oldPath } : {}),
      }))
      .sort((left, right) => (left.display < right.display ? -1 : left.display > right.display ? 1 : 0));
    return {
      files,
      total: files.length,
      added: files.reduce((sum, file) => sum + file.added, 0),
      deleted: files.reduce((sum, file) => sum + file.deleted, 0),
    };
  });
}

/**
 * Read the complete before/after text of one changed worktree file from the
 * built-in snapshot trees and compare it with the built-in compareText.
 * @returns a WorkspaceFileDiff-shaped object, or null when neither side exists.
 */
export async function readWorkingTreeFileDiff(git, repoDir, file, builtin, signal) {
  const relPath = normalizeTreePath(file?.path);
  const beforePath = file?.oldPath === undefined ? relPath : normalizeTreePath(file.oldPath);
  return await withSnapshot(git, repoDir, builtin, signal, async (workspace, beforeTree, afterTree) => {
    const beforeBlob = await builtin.treeBlob(git, workspace, beforeTree, beforePath, signal);
    const afterBlob = await builtin.treeBlob(git, workspace, afterTree, relPath, signal);
    if (beforeBlob === null && afterBlob === null) return null;
    if (
      (beforeBlob !== null && beforeBlob.size > MAX_FILE_BYTES) ||
      (afterBlob !== null && afterBlob.size > MAX_FILE_BYTES)
    ) {
      return { kind: "oversized", path: relPath, display: relPath };
    }
    const read = async (blob) =>
      blob === null ? null : await builtin.blobText(git, workspace, blob.oid, MAX_FILE_BYTES, signal);
    const [beforeText, afterText] = await Promise.all([read(beforeBlob), read(afterBlob)]);
    if ((beforeText ?? "").includes("\0") || (afterText ?? "").includes("\0")) {
      return { kind: "binary", path: relPath, display: relPath };
    }
    const comparison = builtin.compareText(beforeText, afterText, DIFF_TIMEOUT_MS);
    return {
      kind: "text",
      path: relPath,
      display: relPath,
      before: beforeBlob !== null,
      after: afterBlob !== null,
      hunks: comparison.hunks,
      coarse: comparison.coarse,
    };
  });
}
