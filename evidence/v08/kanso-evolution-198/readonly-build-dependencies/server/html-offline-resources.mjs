import { parse, serialize } from "parse5";

export const offlineProjectOrigin = "https://kanso-offline.invalid";
const htmlFile = /\.html?(?:[?#]|$)/i;
const cssFile = /\.css(?:[?#]|$)/i;
const scriptFile = /\.[cm]?[jt]sx?(?:[?#]|$)/i;
export function offlineResourceUrl(value, filename = "index.html") {
  if (typeof value !== "string" || !value.trim() || /^(?:#|data:|blob:|javascript:|mailto:|tel:)/i.test(value.trim())) return "";
  try {
    const base = new URL(filename, offlineProjectOrigin + "/");
    const url = new URL(value, base); url.hash = "";
    if (url.origin === offlineProjectOrigin) url.search = "";
    return ["http:", "https:"].includes(url.protocol) ? url.href : "";
  } catch { return ""; }
}
const visit = (node, action) => {
  action(node);
  for (const child of [...(node.childNodes || [])]) visit(child, action);
  if (node.content) visit(node.content, action);
};
const attr = (node, name) => node.attrs?.find(item => item.name === name)?.value || "";
// Relative HTML resources use the first authored base, as the browser does.
// Template contents do not participate in the document's base URL.
function documentResourceBase(doc, filename) {
  let first;
  const find = node => {
    if (first) return;
    if (node.tagName === "base" && node.attrs?.some(item => item.name === "href")) { first = node; return; }
    for (const child of node.childNodes || []) find(child);
  };
  find(doc);
  const fallback = new URL(filename, offlineProjectOrigin + "/");
  if (!first) return fallback.href;
  try { return new URL(attr(first, "href"), fallback).href; } catch { return fallback.href; }
}
const setAttr = (node, name, value) => {
  node.attrs ||= [];
  const item = node.attrs.find(item => item.name === name);
  if (item) item.value = value; else node.attrs.push({ name, value });
};
const nodeText = node => (node.childNodes || []).filter(child => child.nodeName === "#text").map(child => child.value).join("");
const setText = (node, value) => { node.childNodes = [{ nodeName: "#text", value, parentNode: node }]; };
const srcsetUrls = value => [...value.matchAll(/(?:^|,)\s*(\S+)(?:\s+[^,]*)?/g)].map(match => match[1]);
const cssUrls = value => [...value.matchAll(/url\(\s*(?:(["'])(.*?)\1|([^)]*))\s*\)|@import\s+(["'])(.*?)\4/gi)].map(match => match[2] ?? match[3]?.trim() ?? match[5]);
const scriptUrls = value => [...value.matchAll(/\b(?:import|export)\s+(?:[^;\n]*?\s+from\s*)?["']([^"']+)["']|\b(?:import|fetch)\s*\(\s*["']([^"']+)["']|\bnew\s+URL\s*\(\s*["']([^"']+)["']\s*,\s*import\.meta\.url/g)].map(match => match[1] || match[2] || match[3]);
export function htmlResourceReferences(source, filename, mime = "") {
  const refs = new Set();
  let base = filename;
  const add = value => { const url = offlineResourceUrl(value, base); if (url) refs.add(url); };
  const css = value => cssUrls(value).forEach(add);
  const scripts = value => scriptUrls(value).filter(value => !/^[\w@][^:/]*$/.test(value) || value.startsWith(".")).forEach(add);
  if (htmlFile.test(filename) || /text\/html/.test(mime)) {
    const doc = parse(source);
    base = documentResourceBase(doc, filename);
    visit(doc, node => {
      if (["img", "source", "video", "audio", "track", "script", "iframe", "input", "embed"].includes(node.tagName)) add(attr(node, "src"));
      if (node.tagName === "video") add(attr(node, "poster"));
      if (node.tagName === "object") add(attr(node, "data"));
      if (node.tagName === "link" && /(?:stylesheet|icon|preload|modulepreload)/.test(attr(node, "rel"))) add(attr(node, "href"));
      if (["img", "source"].includes(node.tagName)) srcsetUrls(attr(node, "srcset")).forEach(add);
      if (node.tagName === "style") css(nodeText(node));
      if (node.tagName === "script") {
        if (attr(node, "type") === "importmap") {
          try { const map = JSON.parse(nodeText(node)); Object.values(map.imports || {}).forEach(add); for (const scope of Object.values(map.scopes || {})) Object.values(scope).forEach(add); } catch {}
        } else scripts(nodeText(node));
      }
      css(attr(node, "style"));
    });
  } else if (cssFile.test(filename) || /text\/css/.test(mime)) css(source);
  else if (scriptFile.test(filename) || /(?:java|ecma)script/.test(mime)) scripts(source);
  return [...refs];
}

const dataUrl = (mime, value) => "data:" + mime + ";charset=utf-8," + encodeURIComponent(value);
const fileMime = name => htmlFile.test(name) ? "text/html" : cssFile.test(name) ? "text/css" : scriptFile.test(name) ? "application/javascript" : /\.svg(?:[?#]|$)/i.test(name) ? "image/svg+xml" : /\.json(?:[?#]|$)/i.test(name) ? "application/json" : "text/plain";

function offlineRuntime(resources, base, parentOrigin) {
  const resolve = value => {
    if (typeof value !== "string" || /^(?:#|data:|blob:)/.test(value)) return value;
    try {
      const url = new URL(value, base), fragment = url.hash; url.hash = "";
      if (url.origin === new URL(base).origin) url.search = "";
      return resources[url.href] ? resources[url.href] + fragment : value;
    } catch { return value; }
  };
  const originalFetch = window.fetch.bind(window);
  window.fetch = (input, options) => originalFetch(typeof input === "string" || input instanceof URL ? resolve(String(input)) : input, options);
  const open = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (method, url, ...rest) { return open.call(this, method, resolve(String(url)), ...rest); };
  const setAttribute = Element.prototype.setAttribute;
  Element.prototype.setAttribute = function (name, value) {
    if (["src", "poster", "data"].includes(name) || name === "href" && this.tagName === "LINK") value = resolve(String(value));
    return setAttribute.call(this, name, value);
  };
  for (const [type, properties] of [[HTMLImageElement, ["src"]], [HTMLScriptElement, ["src"]], [HTMLMediaElement, ["src"]], [HTMLVideoElement, ["poster"]], [HTMLSourceElement, ["src"]], [HTMLLinkElement, ["href"]]]) {
    for (const property of properties) {
      const descriptor = Object.getOwnPropertyDescriptor(type.prototype, property);
      if (descriptor?.set) Object.defineProperty(type.prototype, property, { ...descriptor, set(value) { descriptor.set.call(this, resolve(String(value))); } });
    }
  }
  document.addEventListener("click", event => {
    const link = event.target.closest?.("a[data-kanso-offline-path]");
    if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    parent.postMessage({ type: "kanso-offline-navigate", path: link.dataset.kansoOfflinePath, fragment: link.dataset.kansoOfflineFragment || "" }, parentOrigin);
  });
}

export async function renderOfflineHtml({ files, assets = [], resources = {} }, filename, parentOrigin, { instrument, transformScript } = {}) {
  const entries = new Map();
  for (const [name, text] of Object.entries(files)) entries.set(offlineResourceUrl(name), { mime: fileMime(name), text, path: name });
  for (const asset of assets) entries.set(offlineResourceUrl(asset.path), { mime: asset.mime, base64: asset.base64, path: asset.path });
  for (const [address, resource] of Object.entries(resources)) entries.set(offlineResourceUrl(address), resource);
  const addresses = new Map(), moduleId = url => "kanso-offline:" + encodeURIComponent(url);
  const rewriteScript = (source, path) => source
    .replace(/(\b(?:import|export)\s+(?:[^;\n]*?\s+from\s*)?)(["'])([^"']+)\2|(\bimport\s*\(\s*)(["'])([^"']+)\5/g, (whole, prefix, quote, value, dynamic, dynamicQuote, dynamicValue) => {
      const ref = value || dynamicValue;
      if (/^[\w@][^:/]*$/.test(ref) && !ref.startsWith(".")) return whole;
      const url = offlineResourceUrl(ref, path);
      return entries.has(url) ? (prefix || dynamic) + (quote || dynamicQuote) + moduleId(url) + (quote || dynamicQuote) : whole;
    })
    .replace(/\bimport\.meta\.url\b/g, JSON.stringify(offlineResourceUrl(path)));
  for (const [url, entry] of entries) {
    if (entry.base64 != null) addresses.set(url, "data:" + entry.mime + ";base64," + entry.base64);
    else if (scriptFile.test(url) || /(?:java|ecma)script/.test(entry.mime)) {
      const text = transformScript ? await transformScript(entry.text, entry.path || url) : entry.text;
      addresses.set(url, dataUrl("application/javascript", rewriteScript(text, entry.base || url)));
    } else if (!cssFile.test(url) && !/text\/css/.test(entry.mime)) addresses.set(url, dataUrl(entry.mime, entry.text));
  }
  const building = new Set();
  const resource = (value, path) => {
    const url = offlineResourceUrl(value, path);
    if (!url || !entries.has(url)) return value;
    const fragment = (() => { try { return new URL(value, new URL(path, offlineProjectOrigin + "/")).hash; } catch { return ""; } })();
    if (addresses.has(url)) return addresses.get(url) + fragment;
    if (building.has(url)) return "data:text/css,";
    building.add(url);
    const entry = entries.get(url), css = rewriteCss(entry.text, entry.base || url);
    const result = dataUrl(entry.mime, css);
    addresses.set(url, result); building.delete(url);
    return result + fragment;
  };
  const rewriteCss = (source, path) => source.replace(/url\(\s*(?:(["'])(.*?)\1|([^)]*))\s*\)|(@import\s+)(["'])(.*?)\5/gi, (whole, _quote, quoted, plain, imported, importQuote, importValue) => {
    const value = quoted ?? plain?.trim() ?? importValue;
    const replacement = resource(value, path);
    return imported ? imported + importQuote + replacement + importQuote : 'url("' + replacement.replaceAll('"', "%22") + '")';
  });
  for (const [url] of entries) resource(url, filename);
  const original = files[filename];
  if (typeof original !== "string") throw new Error("找不到 HTML 檔案：" + filename);
  const source = instrument ? instrument(original, filename) : original;
  const doc = parse(source);
  const base = documentResourceBase(doc, filename);
  const imports = Object.fromEntries([...addresses].map(([url, address]) => [moduleId(url), address]));
  visit(doc, node => {
    if (!node.tagName) return;
    if (node.tagName === "base" || node.tagName === "meta" && /^(?:content-security-policy|refresh)$/i.test(attr(node, "http-equiv"))) {
      node.parentNode.childNodes = node.parentNode.childNodes.filter(child => child !== node); return;
    }
    for (const attribute of node.attrs || []) {
      if (["src", "poster", "data"].includes(attribute.name) || attribute.name === "href" && node.tagName === "link")
        attribute.value = resource(attribute.value, base);
      else if (attribute.name === "srcset") attribute.value = attribute.value.replace(/(^|,)\s*(\S+)(\s+[^,]*)?/g, (whole, comma, url, descriptor) => comma + resource(url, base) + (descriptor || ""));
      else if (attribute.name === "style") attribute.value = rewriteCss(attribute.value, base);
    }
    if (node.tagName === "style") setText(node, rewriteCss(nodeText(node), base));
    if (node.tagName === "script" && !node.attrs.some(item => item.name === "data-kanso-bridge")) {
      if (attr(node, "type") === "importmap") {
        try {
          const map = JSON.parse(nodeText(node));
          for (const [name, target] of Object.entries(map.imports || {})) imports[name] = resource(target, base);
        } catch {}
        node.parentNode.childNodes = node.parentNode.childNodes.filter(child => child !== node);
      } else if (!attr(node, "src")) setText(node, rewriteScript(nodeText(node), base));
    }
    if (node.tagName === "a") {
      const target = offlineResourceUrl(attr(node, "href"), base), entry = entries.get(target);
      if (entry?.path && htmlFile.test(entry.path)) {
        const url = new URL(attr(node, "href"), base);
        setAttr(node, "data-kanso-offline-path", entry.path); setAttr(node, "data-kanso-offline-fragment", url.hash);
        setAttr(node, "href", url.hash || "#");
      }
    }
  });
  let head;
  visit(doc, node => { if (node.tagName === "head") head = node; });
  const script = (text, type) => { const node = { nodeName: "script", tagName: "script", namespaceURI: "http://www.w3.org/1999/xhtml", attrs: type ? [{ name: "type", value: type }] : [], childNodes: [], parentNode: head }; setText(node, text); return node; };
  const csp = { nodeName: "meta", tagName: "meta", namespaceURI: "http://www.w3.org/1999/xhtml", attrs: [{ name: "http-equiv", value: "Content-Security-Policy" }, { name: "content", value: "default-src 'none'; script-src 'unsafe-inline' data: blob:; style-src 'unsafe-inline' data: blob:; img-src data: blob:; font-src data: blob:; media-src data: blob:; connect-src data: blob:; frame-src data: blob:; worker-src data: blob:; object-src 'none'; form-action 'none'; base-uri 'none'" }], childNodes: [], parentNode: head };
  const safeJson = value => JSON.stringify(value).replaceAll("<", "\\u003c");
  head.childNodes.unshift(csp, script(safeJson({ imports }), "importmap"), script("(" + offlineRuntime.toString() + ")(" + safeJson(Object.fromEntries(addresses)) + "," + safeJson(base) + "," + safeJson(parentOrigin) + ");"));
  return { srcDoc: serialize(doc), assetUrls: Object.fromEntries([...entries].filter(([, entry]) => entry.path).map(([url, entry]) => [entry.path, addresses.get(url)])) };
}
