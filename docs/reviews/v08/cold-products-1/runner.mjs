import { chromium } from "/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs";
import fs from "node:fs";
import readline from "node:readline";
const out = "docs/reviews/v08/cold-products-1";
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--no-sandbox"] });
const atlasContext = await browser.newContext({ storageState: "/home/nvidia/ping/productive-ui/.artifacts/v08/cold/atlas-session.json", viewport: { width: 1440, height: 960 }, locale: "zh-TW", timezoneId: "Asia/Taipei" });
const atlas = await atlasContext.newPage();
await atlas.clock.install({ time: new Date("2026-12-04T12:00:00Z") });
const kansoContext = await browser.newContext({ viewport: { width: 1440, height: 960 }, locale: "en-US" });
const kanso = await kansoContext.newPage();
const errors = [];
for (const [name, page] of [["atlas", atlas], ["kanso", kanso]]) {
 page.on("pageerror", e => errors.push({ product: name, error: e.message }));
 page.on("console", msg => { if (msg.type() === "error") errors.push({ product: name, console: msg.text() }); });
}
const snap = async (page, name, fullPage = false) => { await page.screenshot({ path: out + "/" + name + ".png", fullPage }); return out + "/" + name + ".png"; };
const inspect = async page => ({
 url: page.url(),
 text: (await page.locator("body").innerText()).slice(0, 22000),
 controls: await page.locator("button,a,input,textarea,select,[contenteditable=true],[role=tab]").evaluateAll(nodes => nodes.map(n => ({
   tag: n.tagName, role:n.getAttribute("role"), text: (n.innerText || n.textContent || "").trim().slice(0,160), aria:n.getAttribute("aria-label"), title:n.getAttribute("title"), placeholder:n.getAttribute("placeholder"), value:n.value, href:n.getAttribute("href"), type:n.getAttribute("type")
 })).filter(n => n.text || n.aria || n.title || n.placeholder || n.value).slice(0,150))
});
await atlas.goto("http://127.0.0.1:3015/#/overview", {waitUntil:"networkidle"});
await kanso.goto("http://127.0.0.1:4330/?view=home", {waitUntil:"networkidle"});
await snap(atlas, "atlas-01-entry-desktop");
await snap(kanso, "kanso-01-entry-desktop");
console.log(JSON.stringify({ ready: true, atlas: await inspect(atlas), kanso: await inspect(kanso) }));
const bootstrap = fs.readFileSync(import.meta.filename, "utf8").split("const bootstrap =")[0];
fs.writeFileSync(out + "/replay.mjs", bootstrap + "\n// Recorded browser interactions follow.\n");
const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
for await (const line of rl) {
 if (!line.trim()) continue;
 fs.appendFileSync(out + "/commands.ndjson", JSON.stringify({at:new Date().toISOString(),code:line})+"\n");
 try { const result = await eval(line); fs.appendFileSync(out + "/replay.mjs", line + ";\n"); console.log(JSON.stringify({ok:true, result})); }
 catch(e) { console.log(JSON.stringify({ok:false,error:e.message,stack:e.stack})); fs.appendFileSync(out + "/interaction-errors.txt", e.stack+"\n"); }
}
await browser.close();
