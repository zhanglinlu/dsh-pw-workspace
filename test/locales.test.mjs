import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const clientDir = path.join(here, "..", "src", "client");

function extractObject(source, name) {
  const start = source.indexOf(`const ${name} = {`);
  assert.notEqual(start, -1, `dictionary ${name} not found`);
  const open = source.indexOf("{", start);
  const close = source.indexOf("\n};", open);
  assert.notEqual(close, -1, `dictionary ${name} is not terminated`);
  return new Function(`return (${source.slice(open, close + 2)})`)();
}

test("both locale dictionaries cover every key referenced by the page", () => {
  const indexSource = fs.readFileSync(path.join(clientDir, "index.jsx"), "utf8");
  const pageSource = fs.readFileSync(path.join(clientDir, "page.jsx"), "utf8");
  const zh = extractObject(indexSource, "zh");
  const en = extractObject(indexSource, "en");

  const used = new Set([...pageSource.matchAll(/t\(\s*"([^"]+)"/g)].map((match) => match[1]));
  for (const key of ["nameEmpty", "nameTooLong", "nameDash", "nameCharacters", "nameEdges", "phaseCheck", "phaseCreate", "phaseWorkspace"]) {
    used.add(key);
  }

  for (const key of used) {
    assert.equal(typeof zh[key], "string", `zh is missing ${key}`);
    assert.equal(typeof en[key], "string", `en is missing ${key}`);
    assert.notEqual(zh[key], "", `zh.${key} is empty`);
    assert.notEqual(en[key], "", `en.${key} is empty`);
  }
  assert.deepEqual(Object.keys(zh).sort(), Object.keys(en).sort());

  // Every interpolation variable the page passes must appear in the translated template.
  const calls = [...pageSource.matchAll(/t\(\s*"([^"]+)"\s*,\s*\{([^}]+)\}/g)];
  for (const [, key, vars] of calls) {
    const flat = vars.replace(/\([^()]*\)/g, "()");
    for (const part of flat.split(",")) {
      const name = part.split(":")[0].trim();
      if (name !== "") {
        assert.match(zh[key], new RegExp(`\\{${name}\\}`), `zh.${key} misses {${name}}`);
        assert.match(en[key], new RegExp(`\\{${name}\\}`), `en.${key} misses {${name}}`);
      }
    }
  }
});
