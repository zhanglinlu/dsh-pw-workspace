import test from "node:test";
import assert from "node:assert/strict";
import {
  candidateBranches,
  changeDiffRows,
  commonBranches,
  defaultBranchName,
  filterBranchCandidates,
  fuzzyBranchScore,
  isValidBranchName,
  resolveSourceLabel,
  sourceExists,
  validateName,
} from "../src/client/logic.js";

const repoA = { localBranches: ["main", "feat/a"], remoteBranches: ["feat/shared", "only/a"] };
const repoB = { localBranches: ["main"], remoteBranches: ["feat/shared", "only/b"] };

test("candidateBranches merges local and origin names without duplicates", () => {
  assert.deepEqual(candidateBranches({ localBranches: ["b", "a"], remoteBranches: ["a", "c"] }), ["a", "b", "c"]);
});

test("commonBranches intersects all selected repos", () => {
  assert.deepEqual(commonBranches([repoA, repoB]), ["feat/shared", "main"]);
  assert.deepEqual(commonBranches([]), []);
});

test("filterBranchCandidates fuzzy-matches names and ranks direct matches first", () => {
  const branches = ["main", "master", "feature/payments", "fix/payment-timeout", "payments/api", "main"];
  assert.deepEqual(filterBranchCandidates(branches, ""), [
    "main",
    "master",
    "feature/payments",
    "fix/payment-timeout",
    "payments/api",
  ]);
  assert.deepEqual(filterBranchCandidates(branches, "  MSTR  "), ["master"]);
  assert.deepEqual(filterBranchCandidates(branches, "feat pay"), ["feature/payments"]);
  assert.deepEqual(
    filterBranchCandidates(branches, "pay").slice(0, 3),
    ["payments/api", "fix/payment-timeout", "feature/payments"],
    "prefix matches outrank later or boundary matches",
  );
  assert.deepEqual(filterBranchCandidates(branches, "zzzz"), []);
  assert.equal(fuzzyBranchScore("master", "mstr") > 0, true);
  assert.equal(fuzzyBranchScore("master", "zzzz"), null);
});

test("changeDiffRows advances old and new line numbers with the hunk prefixes", () => {
  const hunk = {
    oldStart: 3,
    oldLines: 3,
    newStart: 3,
    newLines: 4,
    lines: [" alpha", "-beta", "+beta changed", "+delta", " gamma"],
  };
  assert.deepEqual(changeDiffRows(hunk), [
    { kind: "context", oldLine: 3, newLine: 3, sign: " ", text: "alpha" },
    { kind: "del", oldLine: 4, newLine: null, sign: "-", text: "beta" },
    { kind: "add", oldLine: null, newLine: 4, sign: "+", text: "beta changed" },
    { kind: "add", oldLine: null, newLine: 5, sign: "+", text: "delta" },
    { kind: "context", oldLine: 5, newLine: 6, sign: " ", text: "gamma" },
  ]);
});

test("source resolution follows local first, then origin", () => {
  assert.equal(sourceExists(repoA, "main"), true);
  assert.equal(sourceExists(repoA, "feat/shared"), true);
  assert.equal(sourceExists(repoA, "origin/feat/shared"), true);
  assert.equal(sourceExists(repoA, "nope"), false);
  assert.equal(resolveSourceLabel(repoA, "main"), "main");
  assert.equal(resolveSourceLabel(repoA, "feat/shared"), "origin/feat/shared");
  assert.equal(resolveSourceLabel(repoA, "origin/main"), null);
});

test("validateName mirrors pw's group name rules", () => {
  assert.equal(validateName(""), "empty");
  assert.equal(validateName("   "), "empty");
  assert.equal(validateName(".hidden"), "edges");
  // The page and the Host trim names before validation, so outer spaces are normalized away.
  assert.equal(validateName("name "), null);
  assert.equal(validateName(" .. "), "edges");
  assert.equal(validateName("-oops"), "dash");
  assert.equal(validateName("a/b"), "characters");
  assert.equal(validateName("x".repeat(61)), "tooLong");
  assert.equal(validateName("pay-review"), null);
});

test("isValidBranchName rejects the common git ref-format mistakes", () => {
  assert.equal(isValidBranchName("feature/ok"), true);
  assert.equal(isValidBranchName("feature/中文-1"), true);
  assert.equal(isValidBranchName("bad name"), false);
  assert.equal(isValidBranchName("a..b"), false);
  assert.equal(isValidBranchName("a.lock"), false);
  assert.equal(isValidBranchName("feature/.hidden"), false);
  assert.equal(isValidBranchName("a@{b"), false);
  assert.equal(isValidBranchName("-dash"), false);
  assert.equal(isValidBranchName("a//b"), false);
  assert.equal(isValidBranchName("a."), false);
  assert.equal(isValidBranchName("@"), false);
});

test("defaultBranchName applies the configured branch template", () => {
  const config = { branchTemplate: "feature/{date}/{name}" };
  const expected = defaultBranchName(config, "pay-review");
  assert.match(expected, /^feature\/\d{8}\/pay-review$/u);
  assert.equal(defaultBranchName(config, "  "), "");
});
