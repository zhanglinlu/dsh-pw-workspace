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
const outfile = path.join(here, `.ssr-interaction-${process.pid}.mjs`);

const state = {
  root: "C:\\Users\\Admin\\IdeaProjects",
  worktreeBase: "C:\\Users\\Admin\\IdeaProjects\\.worktrees\\workspace",
  pwScript: "C:\\Users\\Admin\\IdeaProjects\\.worktrees\\pw.mjs",
  pwReady: true,
  config: {
    baseBranch: "master",
    branchTemplate: "feature/aries/{date}/{name}",
    worktreeDir: "workspace",
    bases: {},
    groups: {},
  },
  repos: [
    {
      name: "distribution-core",
      path: "C:\\Users\\Admin\\IdeaProjects\\distribution-core",
      currentBranch: "daily",
      detached: false,
      dirty: false,
      localBranches: ["daily", "master"],
      remoteBranches: [],
      worktrees: [],
      defaultBase: "master",
    },
    {
      name: "distribution-user-center",
      path: "C:\\Users\\Admin\\IdeaProjects\\distribution-user-center",
      currentBranch: "master",
      detached: false,
      dirty: false,
      localBranches: ["master"],
      remoteBranches: [],
      worktrees: [],
      defaultBase: "master",
    },
  ],
  groups: [],
  workspaces: [],
  generatedAt: Date.now(),
};

function response(value) {
  return {
    ok: true,
    status: 200,
    text: async () => JSON.stringify(value),
  };
}

test("the page selects a repo, creates a job, polls it twice and shows success", async (t) => {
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
  // react-dom decides whether a DOM is available when the module is first evaluated.
  const { createRoot } = await import("react-dom/client");

  let polls = 0;
  let createPayload = null;
  const jobRunning = {
    id: "job-1",
    state: "running",
    phase: "check",
    logs: "",
    error: null,
    result: null,
    plan: { name: "my-test", repos: ["distribution-core"], branchByRepo: {} },
  };
  globalThis.fetch = async (url, init) => {
    const text = String(url);
    if (text.endsWith("/dsh-pw-workspace/api/state")) return response(state);
    if (text.endsWith("/dsh-pw-workspace/api/create")) {
      createPayload = JSON.parse(init.body);
      return response(jobRunning);
    }
    if (text.includes("/dsh-pw-workspace/api/job?")) {
      polls += 1;
      if (polls === 1) return response({ ...jobRunning, phase: "create" });
      if (polls === 2) throw new Error("simulated transient network failure");
      return response({
        ...jobRunning,
        state: "done",
        phase: "done",
        result: {
          name: "my-test",
          path: "C:\\Users\\Admin\\IdeaProjects\\.worktrees\\workspace\\my-test",
          repos: ["distribution-core"],
          workspace: { workspaceId: "ws-new", title: "my-test" },
        },
      });
    }
    throw new Error(`unexpected fetch: ${text}`);
  };

  const ctx = { layout: { selectPanel() {} }, uiWorkspace: { openWorkspace() {} } };
  const translate = (key) => key;
  const container = dom.window.document.getElementById("root");
  const root = createRoot(container);
  t.after(async () => {
    try {
      await act(async () => {
        root.unmount();
      });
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

  const { PwWorkspacesPage } = await import(`${pathToFileURL(outfile).href}?v=${Date.now()}`);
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

  await act(async () => {
    root.render(React.createElement(PwWorkspacesPage, { ctx, t: translate }));
  });
  await waitFor(() => container.textContent.includes("repoSection"));

  const createButton = () => container.querySelector(".dspw-btn-create");
  assert.equal(createButton().disabled, true, "create is disabled before name and repo are set");

  const nameInput = container.querySelector('input[id^="dspw-name-"]');
  const setInput = (element, value) => {
    const setter = Object.getOwnPropertyDescriptor(dom.window.HTMLInputElement.prototype, "value").set;
    setter.call(element, value);
    element.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
  };
  await act(async () => {
    setInput(nameInput, "my-test");
  });

  const firstCheckbox = container.querySelector('input[type="checkbox"]');
  await act(async () => {
    firstCheckbox.click();
  });
  await flush(30);

  assert.equal(createButton().disabled, false, "create is enabled after name and repo are set");
  assert.match(container.textContent, /distribution-core/u);

  await act(async () => {
    createButton().click();
  });
  await waitFor(() => polls >= 1);
  assert.equal(dom.window.localStorage.getItem("dsh-pw-workspace:active-job"), "job-1");
  await waitFor(() => polls >= 3);
  await waitFor(() => container.textContent.includes("successCreated"));
  await flush(80);

  assert.equal(polls >= 3, true);
  assert.equal(dom.window.localStorage.getItem("dsh-pw-workspace:active-job"), null);
  assert.equal(createPayload.name, "my-test");
  assert.deepEqual(createPayload.repos, ["distribution-core"]);
  assert.match(createPayload.branchByRepo["distribution-core"], /^feature\/aries\/\d{8}\/my-test$/u);
  assert.equal(createPayload.baseByRepo["distribution-core"], "master");
  assert.equal(nameInput.value, "", "the form is reset after success");
  assert.equal(createButton().disabled, true, "create is disabled again after the reset");
});
