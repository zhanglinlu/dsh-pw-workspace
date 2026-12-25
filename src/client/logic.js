/** Pure helpers shared by the pw workspace page (also unit-tested with Node). */

/** Format yyyyMMdd from a Date. */
export function ymd(date) {
  return `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, "0")}${String(date.getDate()).padStart(2, "0")}`;
}

/** Render pw's branch template exactly like .worktrees/pw.mjs. */
export function renderTemplate(template, name, date = new Date()) {
  return String(template).split("{name}").join(name).split("{date}").join(ymd(date));
}

/** All local + origin branch names (without the origin/ prefix), de-duplicated. */
export function candidateBranches(repo) {
  return [...new Set([...(repo.localBranches ?? []), ...(repo.remoteBranches ?? [])])].sort((a, b) =>
    a.localeCompare(b),
  );
}

/**
 * A conservative client-side mirror of the common `git check-ref-format --branch` rules.
 * It catches the usual typo cases early; pw still runs git's own check on create.
 */
export function isValidBranchName(value) {
  const name = String(value ?? "");
  if (name === "" || name === "@") return false;
  if (name.startsWith("-")) return false;
  if (/[\u0000-\u0020\u007f~^:?*\[\\]/.test(name)) return false;
  if (name.startsWith("/") || name.endsWith("/") || name.endsWith(".")) return false;
  if (name.includes("//") || name.includes("..") || name.includes("@{")) return false;
  if (name.endsWith(".lock")) return false;
  for (const component of name.split("/")) {
    if (component === "" || component.startsWith(".") || component.endsWith(".lock")) return false;
  }
  return true;
}

/** pw's branch-by-repo resolves a bare branch through local first, then origin. */
export function branchExists(repo, branch) {
  return (repo.localBranches ?? []).includes(branch) || (repo.remoteBranches ?? []).includes(branch);
}

/** pw's resolveBase tries the literal ref, then origin/<ref>. */
export function sourceExists(repo, source) {
  const value = String(source ?? "").trim();
  if (value === "") return false;
  if (value.startsWith("origin/")) return (repo.remoteBranches ?? []).includes(value.slice("origin/".length));
  return (repo.localBranches ?? []).includes(value) || (repo.remoteBranches ?? []).includes(value);
}

/** What the source ref will resolve to, or null when pw cannot resolve it. */
export function resolveSourceLabel(repo, source) {
  const value = String(source ?? "").trim();
  if (value === "") return null;
  if (value.startsWith("origin/")) {
    return (repo.remoteBranches ?? []).includes(value.slice("origin/".length)) ? value : null;
  }
  if ((repo.localBranches ?? []).includes(value)) return value;
  if ((repo.remoteBranches ?? []).includes(value)) return `origin/${value}`;
  return null;
}

/**
 * Predict what pw add will do for one repo.
 * @returns {{kind: string, branch?: string, base?: string, path?: string}}
 */
export function previewBranch(repo, branch, source) {
  const target = String(branch ?? "").trim();
  if (target === "") return { kind: "missingBranch" };
  if (!isValidBranchName(target)) return { kind: "invalidBranch", branch: target };

  const occupied = (repo.worktrees ?? []).find((worktree) => worktree.branch === target);
  if (occupied !== undefined) return { kind: "occupied", branch: target, path: occupied.path };

  if (branchExists(repo, target)) {
    return {
      kind: (repo.localBranches ?? []).includes(target) ? "checkout" : "checkoutRemote",
      branch: target,
    };
  }

  const base = String(source ?? "").trim() || String(repo.defaultBase ?? "").trim();
  if (base === "" || !sourceExists(repo, base))
    return { kind: "missingBase", branch: target, base: base === "" ? "(未设置)" : base };
  return { kind: "new", branch: target, base };
}

/** Whether a preview result prevents creating the group. */
export function previewHasError(preview) {
  return (
    preview.kind === "missingBranch" ||
    preview.kind === "invalidBranch" ||
    preview.kind === "occupied" ||
    preview.kind === "missingBase"
  );
}

/** Branch names present in every selected repo (for the unified source hint list). */
export function commonBranches(repos) {
  if (!Array.isArray(repos) || repos.length === 0) return [];
  const [first, ...rest] = repos;
  const restSets = rest.map((repo) => new Set(candidateBranches(repo)));
  return candidateBranches(first).filter((branch) => restSets.every((set) => set.has(branch)));
}

/** Client-side name check matching pw's validateName rules; null means valid. */
export function validateName(value) {
  const name = String(value ?? "").trim();
  if (name === "") return "empty";
  if (name.length > 60) return "tooLong";
  if (name.startsWith("-")) return "dash";
  if (/[\\/:*?"<>|\x00-\x1f]/.test(name)) return "characters";
  if (/^[.\s]/.test(name) || /[.\s]$/.test(name)) return "edges";
  return null;
}

/** Default branch name for a group, using pw's branchTemplate. */
export function defaultBranchName(config, name) {
  if (!config || typeof config.branchTemplate !== "string") return "";
  if (String(name ?? "").trim() === "") return "";
  return renderTemplate(config.branchTemplate, String(name).trim());
}
