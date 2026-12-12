"use strict";

const byId = id => document.getElementById(id);
const editor = byId("editor");
const fields = ["caption", "payload"];
let stops;
let currentStop;
let noticeTimer;

function showTool(name) {
  for (const tool of ["trail", "single"]) {
    byId(tool).hidden = name !== tool;
    byId(tool + "-tab").setAttribute("aria-pressed", String(name === tool));
  }
  byId("notice").textContent = "";
}
byId("trail-tab").onclick = () => showTool("trail");
byId("single-tab").onclick = () => showTool("single");

function notify(message) {
  const notice = byId("notice");
  notice.textContent = message;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => notice.textContent = "", 2600);
}

// Each sign carries the same four-module white margin on screen and paper.
function makeCode({ id, payload }) {
  const qr = qrcodegen.QrCode.encodeText(payload, qrcodegen.QrCode.Ecc.MEDIUM);
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  const size = qr.size + 8;
  svg.setAttribute("viewBox", `0 0 ${size} ${size}`);
  svg.setAttribute("shape-rendering", "crispEdges");
  svg.setAttribute("xmlns", ns);
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", "QR code for " + id);
  const white = document.createElementNS(ns, "rect");
  white.setAttribute("width", "100%");
  white.setAttribute("height", "100%");
  white.setAttribute("fill", "white");
  const modules = document.createElementNS(ns, "path");
  let path = "";
  for (let y = 0; y < qr.size; y++) {
    for (let x = 0; x < qr.size; x++) {
      if (qr.getModule(x, y)) path += `M${x + 4} ${y + 4}h1v1h-1z`;
    }
  }
  modules.setAttribute("d", path);
  modules.setAttribute("fill", "black");
  svg.append(white, modules);
  return svg;
}

function updateSign(stop, code) {
  const article = byId("sign-" + stop.id);
  article.querySelector(".code").replaceChildren(code);
  article.querySelector("h2").textContent = stop.caption;
  article.querySelector(".payload").textContent = stop.payload;
}

function addSign(stop) {
  const item = byId("sign-template").content.firstElementChild.cloneNode(true);
  const article = item.querySelector("article");
  article.id = "sign-" + stop.id;
  article.setAttribute("aria-labelledby", "marker-" + stop.id + " title-" + stop.id);
  const marker = article.querySelector(".marker");
  marker.id = "marker-" + stop.id;
  marker.textContent = stop.id;
  article.querySelector("h2").id = "title-" + stop.id;
  const edit = article.querySelector(".edit");
  edit.setAttribute("aria-label", "Edit " + stop.id);
  edit.addEventListener("click", () => {
    currentStop = stop;
    byId("edit-title").textContent = "Edit sign " + stop.id;
    for (const key of fields) {
      byId(key).value = stop[key];
      fieldError(key, "");
    }
    editor.showModal();
    byId("caption").select();
  });
  byId("signs").append(item);
  updateSign(stop, makeCode(stop));
}

function fieldError(key, message) {
  byId(key).setAttribute("aria-invalid", String(Boolean(message)));
  byId(key + "-error").textContent = message;
}

for (const key of fields) {
  byId(key).oninput = () => fieldError(key, "");
}
byId("cancel").onclick = () => editor.close();

const storageKey = id => "heron-marsh/sign/" + id;

byId("edit-form").onsubmit = event => {
  event.preventDefault();
  const caption = byId("caption").value;
  const payload = byId("payload").value;
  fieldError("caption", caption.trim() ? "" : "Enter a caption.");
  fieldError("payload", payload.trim() ? "" : "Enter a link or field note.");
  const invalid = editor.querySelector('[aria-invalid="true"]');
  if (invalid) {
    invalid.focus();
    return;
  }
  const draft = { id: currentStop.id, caption, payload };
  let code;
  try {
    code = makeCode(draft);
  } catch {
    fieldError("payload", "Shorten this text to fit one QR code.");
    byId("payload").focus();
    return;
  }
  try {
    localStorage.setItem(storageKey(draft.id), JSON.stringify({ caption, payload }));
  } catch {
    fieldError("payload", "Allow browser storage for this page and save again.");
    return;
  }
  Object.assign(currentStop, draft);
  updateSign(currentStop, code);
  editor.close();
  notify(draft.id + " saved");
};

const paperStyles = `
  @page { size: A4 portrait; margin: 10mm; }
  * { box-sizing: border-box; }
  body { margin: 0; background: #ddeae8; color: #103f3d; font-family: Arial,sans-serif; }
  main { background: white; margin: 0 auto; display: grid; width: min(100%, 189mm);
    grid-template-columns: repeat(2, minmax(0, 1fr)); }
  article { display: flex; flex-direction: column; align-items: center; justify-content: center;
    padding: 6mm; border: .25mm dashed #98aaa7; min-width: 0; min-height: 132mm; break-inside: avoid; }
  header { width: 100%; display: flex; align-items: center; justify-content: space-between; font-size: 13pt; }
  strong { font-size: 17pt; }
  h2 { margin: 5mm 0 1mm; text-align: center; font: bold 20pt/1.18 Georgia,serif;
    width: 100%; overflow-wrap: anywhere; white-space: pre-wrap; }
  svg { width: min(100%, 68mm); height: auto; display: block; flex: none; }
  @media screen and (max-width: 620px) { main { grid-template-columns: 100%; } }
  @media print {
    body { background: white; }
    main { width: 100%; grid-template-rows: 137mm 137mm; }
    article { min-height: 0; }
  }
`;

function downloadSigns() {
  const sheet = document.implementation.createHTMLDocument("Heron Marsh trail signs");
  sheet.documentElement.lang = "en";
  const charset = sheet.createElement("meta");
  charset.setAttribute("charset", "utf-8");
  const viewport = sheet.createElement("meta");
  viewport.name = "viewport";
  viewport.content = "width=device-width,initial-scale=1";
  const style = sheet.createElement("style");
  style.textContent = paperStyles;
  sheet.head.prepend(charset, viewport);
  sheet.head.append(style);
  const main = sheet.createElement("main");
  for (const stop of stops) {
    const sign = sheet.createElement("article");
    const heading = sheet.createElement("header");
    const marker = sheet.createElement("strong");
    marker.textContent = stop.id;
    heading.append(marker, byId("trail-name").textContent);
    const title = sheet.createElement("h2");
    title.textContent = stop.caption;
    if (stop.caption.length > 40 || stop.caption.split("\n").length > 2) title.style.fontSize = "14pt";
    const code = byId("sign-" + stop.id).querySelector(".code svg").cloneNode(true);
    sign.append(heading, title, code);
    main.append(sign);
  }
  sheet.body.append(main);
  const html = new Blob(["<!doctype html>\n", sheet.documentElement.outerHTML], {type: "text/html;charset=utf-8"});
  const link = document.createElement("a");
  link.download = "heron-marsh-signs.html";
  link.href = URL.createObjectURL(html);
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}

async function loadSigns() {
  const response = await fetch("signs.json");
  const trail = await response.json();
  byId("trail-name").textContent = trail.trail;
  stops = trail.stops;
  for (const stop of stops) {
    const saved = localStorage.getItem(storageKey(stop.id));
    if (saved) Object.assign(stop, JSON.parse(saved));
    addSign(stop);
  }
  byId("loading-signs").hidden = true;
  byId("export").onclick = downloadSigns;
  byId("export").disabled = false;
}

loadSigns().catch(() => {
  byId("loading-signs").textContent = "Couldn’t load the signs. Check signs.json and reload this page.";
});
