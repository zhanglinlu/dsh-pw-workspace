import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";
import React, { act } from "react";
import { JSDOM } from "jsdom";

const here = path.dirname(fileURLToPath(import.meta.url));
const entry = path.join(here, "..", "src", "client", "BranchCombobox.jsx");
const outfile = path.join(here, `.combo-interaction-${process.pid}.mjs`);

test("BranchCombobox opens a dropdown, fuzzy-filters, selects, and accepts a new name", async (t) => {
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
    actEnv: globalThis.IS_REACT_ACT_ENVIRONMENT,
  };
  globalThis.window = dom.window;
  globalThis.document = dom.window.document;
  Object.defineProperty(globalThis, "navigator", { value: dom.window.navigator, configurable: true });
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const { createRoot } = await import("react-dom/client");
  const { BranchCombobox } = await import(`${pathToFileURL(outfile).href}?v=${Date.now()}`);

  const options = ["feature/login", "fix/login", "main", "master", "release/2026"];
  const tFn = (key) => key;
  let latest = null;
  function Harness() {
    const [value, setValue] = React.useState("");
    latest = value;
    return React.createElement(BranchCombobox, {
      id: "branch",
      value,
      onChange: setValue,
      options,
      placeholder: "e.g. feature/xxx",
      t: tFn,
    });
  }

  const container = dom.window.document.getElementById("root");
  const root = createRoot(container);
  t.after(async () => {
    try {
      await act(async () => root.unmount());
    } catch {
      // best effort; the DOM may already be closed by a failed assertion path
    }
    dom.window.close();
    fs.rmSync(outfile, { force: true });
    globalThis.window = previous.window;
    globalThis.document = previous.document;
    Object.defineProperty(globalThis, "navigator", { value: previous.navigator, configurable: true });
    globalThis.IS_REACT_ACT_ENVIRONMENT = previous.actEnv;
  });

  const input = () => container.querySelector('[role="combobox"]');
  const toggle = () => container.querySelector(".dspw-combo-toggle");
  const optionTexts = () => [...container.querySelectorAll('[role="option"]')].map((node) => node.textContent);
  const setInput = (element, value) => {
    const setter = Object.getOwnPropertyDescriptor(dom.window.HTMLInputElement.prototype, "value").set;
    setter.call(element, value);
    element.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
  };

  await act(async () => {
    root.render(React.createElement(Harness));
  });
  assert.ok(input(), "the combobox input is rendered");
  assert.equal(input().getAttribute("aria-expanded"), "false");

  await act(async () => {
    toggle().click();
  });
  assert.equal(input().getAttribute("aria-expanded"), "true");
  assert.deepEqual(optionTexts(), options, "the dropdown arrow lists every candidate");

  await act(async () => {
    setInput(input(), "mstr");
  });
  assert.equal(input().value, "mstr");
  assert.deepEqual(optionTexts(), ["master"], "typing fuzzy-matches a branch subsequence");
  assert.match(input().getAttribute("aria-activedescendant"), /option-0$/u);

  await act(async () => {
    container.querySelector('[role="option"]').click();
  });
  assert.equal(latest, "master");
  assert.equal(input().value, "master");
  assert.equal(input().getAttribute("aria-expanded"), "false");

  await act(async () => {
    input().click();
  });
  assert.equal(input().getAttribute("aria-expanded"), "true");
  await act(async () => {
    input().dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
  });
  assert.match(input().getAttribute("aria-activedescendant"), /option-0$/u);
  await act(async () => {
    input().dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
  });
  assert.equal(latest, "feature/login", "keyboard selection chooses the active option");

  await act(async () => {
    setInput(input(), "brand-new");
  });
  assert.equal(latest, "brand-new");
  assert.equal(optionTexts().length, 0);
  assert.match(container.textContent, /branchNoMatches/u);
  await act(async () => {
    input().dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  });
  assert.equal(input().getAttribute("aria-expanded"), "false");
  assert.equal(latest, "brand-new", "an arbitrary new branch name stays usable");
});
