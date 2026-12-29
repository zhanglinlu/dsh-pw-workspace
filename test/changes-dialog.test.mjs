import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";
import React, { act } from "react";
import { JSDOM } from "jsdom";

const here = path.dirname(fileURLToPath(import.meta.url));
const entry = path.join(here, "..", "src", "client", "WorkspaceChangesDialog.jsx");
const outfile = path.join(here, `.changes-dialog-${process.pid}.mjs`);

function response(value) {
  return { ok: true, status: 200, text: async () => JSON.stringify(value) };
}

test("changed-files dialog groups by repository and opens the shared diff shape", async (t) => {
  await build({
    entryPoints: [entry],
    outfile,
    bundle: true,
    format: "esm",
    platform: "node",
    target: "es2022",
    jsx: "automatic",
    external: ["react", "react/jsx-runtime"],
    logLevel: "silent",
  });

  const dom = new JSDOM("<!doctype html><html><body><div id='root'></div></body></html>", {
    url: "http://localhost/",
    pretendToBeVisual: true,
  });
  const previous = {
    window: globalThis.window,
    document: globalThis.document,
    navigator: globalThis.navigator,
    fetch: globalThis.fetch,
    actEnv: globalThis.IS_REACT_ACT_ENVIRONMENT,
  };
  globalThis.window = dom.window;
  globalThis.document = dom.window.document;
  Object.defineProperty(globalThis, "navigator", { value: dom.window.navigator, configurable: true });
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const { createRoot } = await import("react-dom/client");
  const { WorkspaceChangesDialog } = await import(`${pathToFileURL(outfile).href}?v=${Date.now()}`);

  const root = "C:\\work\\repos";
  const groupName = "demo";
  const summary = {
    root,
    name: groupName,
    path: "C:\\work\\repos\\.worktrees\\workspace\\demo",
    repositories: [
      {
        name: "repo-a",
        path: "C:\\work\\repos\\.worktrees\\workspace\\demo\\repo-a",
        files: [
          { path: "src/a.js", display: "src/a.js", added: 2, deleted: 1 },
          { path: "renamed.js", display: "renamed.js", added: 1, deleted: 0, oldPath: "old.js" },
          { path: "logo.png", display: "logo.png", added: 0, deleted: 0, binary: true },
        ],
        total: 3,
        added: 3,
        deleted: 1,
        error: null,
      },
      {
        name: "repo-b",
        path: "C:\\work\\repos\\.worktrees\\workspace\\demo\\repo-b",
        files: [],
        total: 0,
        added: 0,
        deleted: 0,
        error: null,
      },
    ],
    generatedAt: Date.now(),
  };
  const calls = [];
  globalThis.fetch = async (url) => {
    const text = String(url);
    calls.push(text);
    if (text.startsWith("/dsh-pw-workspace/api/changes?")) return response(summary);
    if (text.startsWith("/dsh-pw-workspace/api/changes/diff?")) {
      const query = new URL(text, "http://localhost").searchParams;
      if (query.get("path") === "logo.png") {
        return response({ kind: "binary", path: "logo.png", display: "logo.png" });
      }
      if (query.get("path") === "renamed.js") {
        return response({
          kind: "text",
          path: "renamed.js",
          display: "renamed.js",
          before: true,
          after: true,
          hunks: [{ oldStart: 1, oldLines: 1, newStart: 1, newLines: 2, lines: [" same", "+extra"] }],
          coarse: false,
        });
      }
      return response({
        kind: "text",
        path: "src/a.js",
        display: "src/a.js",
        before: true,
        after: true,
        hunks: [
          {
            oldStart: 1,
            oldLines: 2,
            newStart: 1,
            newLines: 3,
            lines: ["-old", "+new", "+added", " same"],
          },
        ],
        coarse: false,
      });
    }
    throw new Error(`unexpected fetch: ${text}`);
  };

  const translate = (key) => key;
  let closed = 0;
  const container = dom.window.document.getElementById("root");
  const rootNode = createRoot(container);
  t.after(async () => {
    try {
      await act(async () => rootNode.unmount());
    } catch {
      // best effort; the DOM may already be closed by a failed assertion path
    }
    dom.window.close();
    fs.rmSync(outfile, { force: true });
    globalThis.window = previous.window;
    globalThis.document = previous.document;
    Object.defineProperty(globalThis, "navigator", { value: previous.navigator, configurable: true });
    globalThis.fetch = previous.fetch;
    globalThis.IS_REACT_ACT_ENVIRONMENT = previous.actEnv;
  });
  const flush = async (ms = 20) => {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, ms));
    });
  };
  const waitFor = async (predicate) => {
    const deadline = Date.now() + 8000;
    for (;;) {
      if (predicate()) return;
      if (Date.now() > deadline) throw new Error("timed out waiting for changes dialog state");
      await flush(50);
    }
  };
  const fileButtons = () => [...container.querySelectorAll(".dspw-change-file")];
  const findFile = (display) => fileButtons().find((button) => button.textContent.includes(display));
  const backButton = () => [...container.querySelectorAll("button")].find((button) => button.textContent === "changesBack");

  await act(async () => {
    rootNode.render(
      React.createElement(WorkspaceChangesDialog, {
        root,
        groupName,
        onClose: () => {
          closed += 1;
        },
        t: translate,
      }),
    );
  });
  await waitFor(() => fileButtons().length === 3);
  assert.match(container.textContent, /repo-a/u);
  assert.match(container.textContent, /repo-b/u);
  assert.match(container.textContent, /changesRepoEmpty/u);
  assert.match(container.textContent, /changesCount/u);
  assert.equal(fileButtons()[0].getAttribute("aria-label"), "changesOpenFile");
  assert.match(fileButtons()[0].textContent, /\+2/u);
  assert.match(fileButtons()[0].textContent, /-1/u);
  const initialQuery = new URL(calls[0], "http://localhost").searchParams;
  assert.equal(initialQuery.get("root"), root);
  assert.equal(initialQuery.get("name"), groupName);

  await act(async () => {
    fileButtons()[0].click();
  });
  await waitFor(() => container.querySelector(".dspw-diff") !== null);
  assert.match(container.textContent, /@@ -1,2 \+1,3 @@/u);
  assert.deepEqual(
    [...container.querySelectorAll(".dspw-diff-row")].map((row) => row.getAttribute("data-kind")),
    ["del", "add", "add", "context"],
  );
  assert.match(container.querySelector(".dspw-diff").textContent, /same/u);
  const firstDiffQuery = new URL(calls.find((call) => call.includes("/changes/diff?")), "http://localhost").searchParams;
  assert.equal(firstDiffQuery.get("repo"), "repo-a");
  assert.equal(firstDiffQuery.get("path"), "src/a.js");
  assert.equal(firstDiffQuery.has("oldPath"), false);

  await act(async () => {
    backButton().click();
  });
  await waitFor(() => fileButtons().length === 3);
  assert.ok(container.textContent.includes("changesRenamedFrom"));

  await act(async () => {
    findFile("renamed.js").click();
  });
  await waitFor(() => container.querySelector(".dspw-diff") !== null);
  const renamedQuery = new URL(calls[calls.length - 1], "http://localhost").searchParams;
  assert.equal(renamedQuery.get("path"), "renamed.js");
  assert.equal(renamedQuery.get("oldPath"), "old.js");

  await act(async () => {
    backButton().click();
  });
  await waitFor(() => fileButtons().length === 3);
  await act(async () => {
    findFile("logo.png").click();
  });
  await waitFor(() => container.textContent.includes("changesDiffBinary"));
  assert.equal(container.querySelector(".dspw-diff"), null);

  await act(async () => {
    dom.window.document.dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  });
  assert.equal(closed, 1);
});
