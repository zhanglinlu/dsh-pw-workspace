import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

const here = path.dirname(fileURLToPath(import.meta.url));
const entry = path.join(here, "..", "src", "client", "page.jsx");
const outfile = path.join(here, `.ssr-page-${process.pid}.mjs`);

const fixture = {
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
      dirty: true,
      localBranches: ["daily", "master"],
      remoteBranches: ["feature/remote"],
      worktrees: [
        {
          path: "C:\\Users\\Admin\\IdeaProjects\\distribution-core",
          branch: "daily",
          detached: false,
          locked: false,
          lockedReason: null,
          main: true,
        },
      ],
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
  groups: [
    {
      name: "demo",
      path: "C:\\Users\\Admin\\IdeaProjects\\.worktrees\\workspace\\demo",
      items: [
        {
          repo: "distribution-core",
          path: "C:\\Users\\Admin\\IdeaProjects\\.worktrees\\workspace\\demo\\distribution-core",
          branch: "feature/aries/20261225/demo",
          incomplete: false,
        },
      ],
      workspace: { workspaceId: "ws-1", title: "demo", sessionCount: 1 },
    },
  ],
  workspaces: [{ workspaceId: "ws-1", title: "demo", path: "C:\\Users\\Admin\\IdeaProjects\\.worktrees\\workspace\\demo", sessionCount: 1 }],
  generatedAt: Date.now(),
};

test("the main panel renders its loaded state without throwing", async (t) => {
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
  t.after(() => {
    fs.rmSync(outfile, { force: true });
  });
  const { PwWorkspacesPage } = await import(`${pathToFileURL(outfile).href}?v=${Date.now()}`);
  const tFn = (key) => key;
  const ctx = { layout: { selectPanel() {} }, uiWorkspace: { openWorkspace() {} } };
  const html = renderToStaticMarkup(
    React.createElement(PwWorkspacesPage, { ctx, t: tFn, initialData: fixture }),
  );
  assert.match(html, /nameLabel/u);
  assert.match(html, /distribution-core/u);
  assert.match(html, /demo/u);
  assert.match(html, /badgeRegistered/u);

  const loading = renderToStaticMarkup(React.createElement(PwWorkspacesPage, { ctx, t: tFn }));
  assert.match(loading, /loading/u);
});
