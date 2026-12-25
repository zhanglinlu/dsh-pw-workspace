import { build } from "esbuild";

const banner = [
  "window.__ModuleLoader__.load({",
  '  id: "@local/dsh-pw-workspace",',
  "  factory(require) {",
  "    const module = { exports: {} };",
  "    const exports = module.exports;",
].join("\n");

const footer = ["    return module.exports;", "  },", "});"].join("\n");

await build({
  entryPoints: ["src/client/index.jsx"],
  bundle: true,
  format: "cjs",
  platform: "browser",
  target: "es2022",
  jsx: "automatic",
  external: ["react", "react/jsx-runtime", "react-dom", "react-dom/client"],
  loader: { ".css": "text" },
  banner: { js: banner },
  footer: { js: footer },
  outfile: "client.js",
  logLevel: "info",
});
