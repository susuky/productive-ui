import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "../input/inputs/asciiflow-deps/node_modules/esbuild/lib/main.js";

// Run from the distribution with node output/asciiflow-build.mjs.
// The offline dependencies in input/ are read-only. The editable source,
// including the two licensed fonts, lives beside this recipe.
const here = path.dirname(fileURLToPath(import.meta.url));
const source = path.join(here, "asciiflow-upstream");
const destination = path.resolve(here, "../site");
process.chdir(source);
const { default: config } = await import(pathToFileURL(path.join(source, "client/esbuild.config.mjs")));
fs.mkdirSync(destination, { recursive: true });
await build({
  ...config,
  absWorkingDir: source,
  entryPoints: ["client/app.tsx"],
  outfile: path.join(destination, "bundle.js"),
  bundle: true,
  minify: true,
  sourcemap: "linked",
  platform: "browser",
  target: ["es2020"],
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
  loader: { ".woff2": "dataurl", ".md": "text" },
  nodePaths: [path.join(here, "../input/inputs/asciiflow-deps/node_modules")],
});
fs.cpSync(path.join(source, "client/public"), path.join(destination, "public"), { recursive: true });
const html = fs.readFileSync(path.join(source, "client/index.html"), "utf8");
fs.writeFileSync(path.join(destination, "index.html"), html.replaceAll('"/public/', '"./public/'));
fs.copyFileSync(path.join(source, "LICENSE"), path.join(destination, "LICENSE"));
fs.copyFileSync(path.join(here, "../input/inputs/third-party.txt"), path.join(destination, "third-party.txt"));
console.log("Built ASCIIFlow in site/");
