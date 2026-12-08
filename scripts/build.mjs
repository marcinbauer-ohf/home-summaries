// Builds dist/home-summaries.js from src/*.js, in file-name order, as one module.
// No dependencies: runs with `node scripts/build.mjs` or `bun scripts/build.mjs`.
//   --watch   rebuild whenever a file in src/ changes
//   --serve   also serve dist/ on http://localhost:5173 (or PORT) for a dev Home Assistant to load
import { readFileSync, writeFileSync, readdirSync, watch, mkdirSync } from "node:fs";
import { createServer } from "node:http";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "src"), out = join(root, "dist", "home-summaries.js");
const { version } = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const args = new Set(process.argv.slice(2));

function build() {
  const files = readdirSync(src).filter((f) => f.endsWith(".js")).sort();
  const body = files.map((f) => `// ---- src/${f}\n` + readFileSync(join(src, f), "utf8")).join("\n");
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, `// Home Summaries ${version} (github.com/marcinbauer-ohf/home-summaries). Built file: edit src/, not this.\nconst HSC_VERSION = ${JSON.stringify(version)};\n${body}`);
  console.log(`[${new Date().toLocaleTimeString()}] built dist/home-summaries.js from ${files.length} files`);
}

build();
if (args.has("--watch") || args.has("--serve")) {
  let t;
  watch(src, () => { clearTimeout(t); t = setTimeout(build, 50); });
  console.log("watching src/ for changes");
}
if (args.has("--serve")) {
  const port = Number(process.env.PORT) || 5173;
  createServer((req, res) => {
    const file = join(root, "dist", (req.url || "/").split("?")[0].replace(/^\/+/, "") || "home-summaries.js");
    try {
      const data = readFileSync(file);
      res.writeHead(200, { "Content-Type": "text/javascript; charset=utf-8", "Cache-Control": "no-store", "Access-Control-Allow-Origin": "*" });
      res.end(data);
    } catch {
      res.writeHead(404); res.end("not found");
    }
  }).listen(port, () => console.log(`serving dist/ on http://localhost:${port}/home-summaries.js`));
}
