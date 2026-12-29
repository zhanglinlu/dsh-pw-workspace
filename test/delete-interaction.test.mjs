import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";
import React, { act } from "react";
import { JSDOM } from "jsdom";

const here = path.dirname(fileURLToPath(import.meta.url));
const entry = path.join(here, "..", "src", "client", "page.jsx");
const outfile = path.join(here, `.delete-interaction-${process.pid}.mjs`);

const root = "C:\\work\\repos";
const worktreeBase = "C:\\work\\repos\\.worktrees\\workspace";
const demoPath = path.join(worktreeBase, "demo");
const unregisteredPath = path.join(worktreeBase, "unregistered");
const plainPath = "C:\\work\\plain-workspace";

function makeState() {
  return {
    root,
    worktreeBase,
    pwScript: "C:\\work\\repos\\.worktrees\\pw.mjs",
    pwReady: true,
    config: {
      baseBranch: "main",
      branchTemplate: "feature/{name}",
      worktreeDir: "workspace",
      bases: {},
      groups: {},
    },
    repos: [
      {
        name: "distribution-core",
        path: "C:\\work\\repos\\distribution-core",
        currentBranch: "main",
        detached: false,
        dirty: false,
        localBranches: ["main", "feature/demo"],
        remoteBranches: [],
        worktrees: [],
        defaultBase: "main",
      },
    ],
    groups: [
      {
        name: "demo",
        path: demoPath,
        items: [
          {
            repo: "distribution-core",
            path: path.join(demoPath, "distribution-core"),
            branch: "feature/demo",
            incomplete: false,
          },
        ],
        workspace: { workspaceId: "ws-demo", title: "demo", sessionCount: 2 },
      },
      {
        name: "unregistered",
        path: unregisteredPath,
        items: [
          {
            repo: "distribution-core",
            path: path.join(unregisteredPath, "distribution-core"),
            branch: "feature/unregistered",
            incomplete: false,
          },
        ],
        workspace: null,
      },
    ],
    workspaces: [
      { workspaceId: "ws-demo", title: "demo", path: demoPath, sessionCount: 2 },
      { workspaceId: "ws-plain", title: "plain", path: plainPath, sessionCount: 1 },
    ],
    generatedAt: Date.now(),
  };
}

function response(value, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => JSON.stringify(value),
  };
}

test("delete buttons open a confirmed dialog and call the delete API with the chosen mode", async (t) => {
  await build({
    entryPoints: [entry],
    outfile,
    bundle: true,
    format: "esm",
    platform: "node",
    target: "es2022",
    jsx: "automatic",
    loader: { ".css": "text" },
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
  const { PwWorkspacesPage } = await import(`${pathToFileURL(outfile).href}?v=${Date.now()}`);

  const current = makeState();
  const deleteCalls = [];
  const snapshot = () => JSON.parse(JSON.stringify(current));
  globalThis.fetch = async (url, init = {}) => {
    const text = String(url);
    if (text.startsWith("/dsh-pw-workspace/api/state?root=")) return response(snapshot());
    if (text.endsWith("/dsh-pw-workspace/api/delete")) {
      const body = JSON.parse(init.body);
      deleteCalls.push(body);
      if (body.name === "demo") {
        current.groups = current.groups.filter((group) => group.name !== "demo");
        current.workspaces = current.workspaces.filter((workspace) => workspace.workspaceId !== "ws-demo");
        return response({
          ok: true,
          name: "demo",
          workspaceId: "ws-demo",
          path: demoPath,
          removedWorktrees: true,
          removedWorkspace: true,
          warning: null,
        });
      }
      if (body.name === "unregistered") {
        current.groups = current.groups.filter((group) => group.name !== "unregistered");
        return response({
          ok: true,
          name: "unregistered",
          workspaceId: null,
          path: unregisteredPath,
          removedWorktrees: true,
          removedWorkspace: false,
          warning: null,
        });
      }
      if (body.workspaceId === "ws-plain") {
        current.workspaces = current.workspaces.filter((workspace) => workspace.workspaceId !== "ws-plain");
        return response({
          ok: true,
          name: "plain",
          workspaceId: "ws-plain",
          path: plainPath,
          removedWorktrees: false,
          removedWorkspace: true,
          warning: null,
        });
      }
    }
    throw new Error(`unexpected fetch: ${text}`);
  };

  const ctx = {
    layout: { selectPanel() {} },
    uiWorkspace: { openWorkspace() {}, pickDirectory: async () => root },
  };
  const translate = (key) => key;
  dom.window.localStorage.setItem("dsh-pw-workspace:root", root);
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
      if (Date.now() > deadline) throw new Error("timed out waiting for UI state");
      await flush(50);
    }
  };
  const dialog = () => container.querySelector('[role="alertdialog"]');
  const confirmButton = () => [...dialog().querySelectorAll("button")].find((button) => button.textContent === "deleteConfirm");

  await act(async () => {
    rootNode.render(React.createElement(PwWorkspacesPage, { ctx, t: translate }));
  });
  await waitFor(() => container.querySelectorAll(".dspw-group").length === 2);

  // A registered pw group: deletion includes worktrees and registration, with an opt-in force checkbox.
  await act(async () => {
    container.querySelector('[data-delete-group="demo"]').click();
  });
  await waitFor(() => dialog() !== null);
  assert.match(dialog().textContent, /deletePwDesc/u);
  assert.equal(dom.window.document.activeElement.textContent, "cancel", "the cancel button receives focus");
  await act(async () => {
    [...dialog().querySelectorAll("button")].find((button) => button.textContent === "cancel").click();
  });
  assert.equal(dialog(), null);
  assert.equal(deleteCalls.length, 0);

  await act(async () => {
    container.querySelector('[data-delete-workspace="ws-demo"]').click();
  });
  await waitFor(() => dialog() !== null);
  assert.match(dialog().textContent, /deletePwDesc/u, "the all-workspaces list also treats the pw group as a worktree group");
  await act(async () => {
    dialog().querySelector('input[type="checkbox"]').click();
  });
  assert.equal(dialog().querySelector('input[type="checkbox"]').checked, true);
  await act(async () => {
    confirmButton().click();
  });
  await waitFor(() => dialog() === null && deleteCalls.length === 1);
  assert.deepEqual(deleteCalls[0], { name: "demo", workspaceId: "ws-demo", force: true, root });
  await waitFor(() => container.querySelectorAll(".dspw-group").length === 1);
  assert.match(container.textContent, /deletedPwNotice/u);
  assert.equal(container.querySelectorAll(".dspw-all-item").length, 1);

  // The all-workspaces list can remove a plain DSH workspace without touching its directory.
  await act(async () => {
    container.querySelector('[data-delete-workspace="ws-plain"]').click();
  });
  await waitFor(() => dialog() !== null);
  assert.match(dialog().textContent, /deleteRegistrationDesc/u);
  assert.equal(dialog().querySelector('input[type="checkbox"]'), null, "no force option for non-pw directories");
  await act(async () => {
    [...dialog().querySelectorAll("button")].find((button) => button.textContent === "cancel").click();
  });
  assert.equal(dialog(), null, "cancel closes without calling the API");
  assert.equal(deleteCalls.length, 1);

  await act(async () => {
    container.querySelector('[data-delete-workspace="ws-plain"]').click();
  });
  await waitFor(() => dialog() !== null);
  await act(async () => {
    confirmButton().click();
  });
  await waitFor(() => dialog() === null && deleteCalls.length === 2);
  assert.deepEqual(deleteCalls[1], { workspaceId: "ws-plain", force: false, root });
  await waitFor(() => container.querySelectorAll(".dspw-all-item").length === 0);
  assert.match(container.textContent, /deletedWorkspaceNotice/u);

  // An unregistered pw group can still be cleaned up; its dialog has no workspace id to unregister.
  await act(async () => {
    container.querySelector('[data-delete-group="unregistered"]').click();
  });
  await waitFor(() => dialog() !== null);
  assert.match(dialog().textContent, /deletePwUnregisteredDesc/u);
  assert.ok(dialog().querySelector('input[type="checkbox"]'));
  await act(async () => {
    confirmButton().click();
  });
  await waitFor(() => dialog() === null && deleteCalls.length === 3);
  assert.deepEqual(deleteCalls[2], { name: "unregistered", force: false, root });
  await waitFor(() => container.querySelectorAll(".dspw-group").length === 0);
  assert.match(container.textContent, /deletedPwNotice/u);
});

test("the danger solid hover rule restores its error background and text color", () => {
  const css = fs.readFileSync(path.join(here, "..", "src", "client", "styles.css"), "utf8");
  const rule = css.match(/\.dspw-btn-danger-solid:hover:not\(:disabled\)\s*\{([^}]+)\}/u);
  assert.ok(rule, "the danger solid hover rule exists");
  assert.match(rule[1], /background:\s*var\(--dsw-alias-state-error-primary/u);
  assert.match(rule[1], /color:\s*#fff/u);
});
