/** Same-origin Host calls for dsh-pw-workspace. */
const BASE = "/dsh-pw-workspace/api";

async function call(path, init) {
  let response;
  try {
    response = await fetch(`${BASE}${path}`, init);
  } catch (error) {
    throw new Error(`无法连接 DSH Host：${error instanceof Error ? error.message : String(error)}`);
  }
  const text = await response.text();
  let data = null;
  try {
    data = text === "" ? null : JSON.parse(text);
  } catch {
    data = null;
  }
  if (!response.ok) {
    const error = new Error(data?.error ?? `HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }
  if (data !== null && typeof data.error === "string") throw new Error(data.error);
  return data;
}

/** Current repos, pw groups, and DSH workspaces. */
export function getState(root) {
  return call(`/state?root=${encodeURIComponent(root)}`);
}

/** Start a pw add job; resolves with the initial job snapshot. */
export function createJob(root, payload) {
  return call("/create", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ...payload, root }),
  });
}

/** Poll one create job. */
export function getJob(id) {
  return call(`/job?id=${encodeURIComponent(id)}`);
}

/** Register an already existing pw group directory as a DSH workspace. */
export function registerGroup(root, name) {
  return call("/register", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ root, name }),
  });
}

/** Delete a DSH workspace, plus its pw worktrees when it belongs to a pw group. */
export function deleteWorkspace(root, target) {
  return call("/delete", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ...target, root }),
  });
}

/** List uncommitted working-tree changes of every repository in one pw group. */
export function getGroupChanges(root, name) {
  const query = new URLSearchParams({ root, name });
  return call(`/changes?${query.toString()}`);
}

/** Read one changed file's before/after diff using the built-in workspace-changes data shape. */
export function getChangeDiff(root, name, repo, path, oldPath) {
  const query = new URLSearchParams({ root, name, repo, path });
  if (typeof oldPath === "string" && oldPath !== "") query.set("oldPath", oldPath);
  return call(`/changes/diff?${query.toString()}`);
}
