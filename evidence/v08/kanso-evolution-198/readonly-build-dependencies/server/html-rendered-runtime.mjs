import { installRenderedEvents } from "./html-rendered-events.mjs";

// Persistent visual edits for elements produced by lesson scripts.
// The same runtime runs in the editor, saved lessons, and exported HTML.
export function installRenderedEditing() {
  if (window.__kansoRendered) return window.__kansoRendered;
  const keyAttr = "data-kanso-visual-key", createdAttr = "data-kanso-visual-created";
  const bindings = new Map(), locators = new Map(), applied = new WeakMap();
  let records = [], sequence = 0, queued = false;
  const imageChanges = new WeakMap(), controlText = new WeakMap();
  const rememberControls = root => {
    for (const el of root.querySelectorAll("button,[role=button]"))
      if (!controlText.has(el)) controlText.set(el, el.textContent);
  };
  if (document.body) rememberControls(document.body);
  // A counter label can change before editing starts. Its saved selector must
  // refer to the label rendered by the lesson, before the first interaction.
  document.addEventListener("pointerdown", () => rememberControls(document.body), true);
  const css = value => CSS.escape(String(value));
  const remember = locator => {
    if (!locator) return;
    if (locator.anchor) remember(locator.anchor);
    locators.set(locator.key, locator);
    sequence = Math.max(sequence, Number(locator.key.replace(/^v/, "")) || 0);
  };
  const resolve = locator => {
    if (!locator) return null;
    remember(locator);
    const known = bindings.get(locator.key);
    if (known?.isConnected) return known;
    const scope = locator.anchor ? resolve(locator.anchor) : document;
    if (!scope) return null;
    let el = document.querySelector("[" + keyAttr + '="' + css(locator.key) + '"]');
    if (!el && locator.selector) {
      try { el = scope.querySelector(locator.selector); } catch {}
    }
    // Match the authored content when a renderer reuses a path for another chapter.
    if (el && locator.context) {
      const scope = document.querySelector(locator.context.selector);
      if (scope?.querySelector("h1,h2,h3")?.textContent !== locator.context.heading) el = null;
    }
    if (el && locator.view && location.hash.split("/")[0] !== locator.view) el = null;
    if (el && !el.closest("[" + createdAttr + "]") && locator.text !== undefined && el.textContent !== locator.text) el = null;
    if (el && locator.src !== undefined && el.getAttribute("src") !== locator.src) el = null;
    if (el) { el.setAttribute(keyAttr, locator.key); bindings.set(locator.key, el); }
    return el;
  };
  const identify = el => {
    const known = el.getAttribute(keyAttr);
    if (known && locators.has(known)) return locators.get(known);
    const parts = [];
    let anchor;
    for (let current = el; current && current !== document.documentElement; current = current.parentElement) {
      if (current.hasAttribute(createdAttr)) {
        const name = "[" + createdAttr + '="' + css(current.getAttribute(createdAttr)) + '"]';
        const roots = [...document.querySelectorAll(name)];
        parts.unshift(name + (roots.length > 1 ? ":nth-of-type(" + ([...current.parentElement.children].filter(node => node.localName === current.localName).indexOf(current) + 1) + ")" : "")); break;
      }
      const existing = current !== el && current.getAttribute(keyAttr);
      if (existing && locators.has(existing)) { anchor = locators.get(existing); break; }
      if (current.id && document.querySelectorAll("#" + css(current.id)).length === 1) {
        parts.unshift("#" + css(current.id)); break;
      }
      const siblings = [...(current.parentElement?.children || [])].filter(node => node.localName === current.localName);
      parts.unshift(current.localName + ":nth-of-type(" + (siblings.indexOf(current) + 1) + ")");
    }
    const scope = el.parentElement?.closest("section[id],article[id],main[id],div[id]");
    const heading = scope?.querySelector("h1,h2,h3");
    const context = heading ? {selector: "#" + css(scope.id), heading: heading.textContent} : undefined;
    const locator = { ...(context ? {context} : {}), ...(location.hash ? {view: location.hash.split("/")[0]} : {}), key: "v" + (++sequence), after: records.at(-1)?.id || "", ...(!el.closest("[" + createdAttr + "]") ? {text: controlText.get(el) ?? el.textContent} : {}), ...(el.localName === "img" ? {src: el.getAttribute("src")} : {}), selector: (anchor ? ":scope > " : "") + parts.join(" > "), ...(anchor ? {anchor} : {}) };
    el.setAttribute(keyAttr, locator.key); bindings.set(locator.key, el); locators.set(locator.key, locator);
    return locator;
  };
  const stripEditor = root => {
    for (const el of [root, ...root.querySelectorAll("*")]) {
      for (const attr of [...el.attributes]) if (/^data-kanso-(node|editable|empty|editing|source)$/.test(attr.name)) el.removeAttribute(attr.name);
      el.removeAttribute("contenteditable");
    }
    return root;
  };
  const fragment = html => {
    const template = document.createElement("template"); template.innerHTML = html;
    for (const el of template.content.children) stripEditor(el);
    return template.content;
  };
  // Reuse unchanged element objects so lesson event listeners survive wording edits.
  const syncChildren = (parent, desired) => {
    let cursor = parent.firstChild;
    for (const next of [...desired.childNodes]) {
      let current = cursor;
      if (next.nodeType === 1 && next.id) current = [...parent.children].find(el => el.id === next.id) || cursor;
      if (current && current.nodeType === next.nodeType && (next.nodeType !== 1 || current.localName === next.localName)) {
        if (current !== cursor) parent.insertBefore(current, cursor);
        if (next.nodeType === 1) {
          for (const attr of [...current.attributes]) if (!next.hasAttribute(attr.name) && !attr.name.startsWith("data-kanso-")) current.removeAttribute(attr.name);
          for (const attr of next.attributes) if (current.getAttribute(attr.name) !== attr.value) current.setAttribute(attr.name, attr.value);
          syncChildren(current, next);
        } else if (current.nodeValue !== next.nodeValue) current.nodeValue = next.nodeValue;
        cursor = current.nextSibling;
      } else {
        parent.insertBefore(next, cursor);
      }
    }
    while (cursor) { const next = cursor.nextSibling; cursor.remove(); cursor = next; }
  };
  const adjacent = (el, direction) => {
    let next = el[direction];
    while (next?.matches("template,script,style,[data-kanso-overlay]")) next = next[direction];
    return next;
  };
  const cloneWithProperties = el => {
    const copy = el.cloneNode(true);
    const originals = [el, ...el.querySelectorAll("*")], copies = [copy, ...copy.querySelectorAll("*")];
    originals.forEach((original, index) => {
      for (const name in original) if (name.startsWith("on") && typeof original[name] === "function") copies[index][name] = original[name];
      if ("value" in original) copies[index].value = original.value;
      if ("checked" in original) copies[index].checked = original.checked;
    });
    return copy;
  };
  const captionNodes = caption => {
    if (!caption) return [];
    const walker = document.createTreeWalker(caption, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) if (!walker.currentNode.parentElement.closest("a,.source")) nodes.push(walker.currentNode);
    // A figure's title remains formatted above its editable description.
    const title = caption.querySelector(":scope > strong");
    const description = title ? nodes.filter(node => !title.contains(node)) : nodes;
    return title && description.length ? description : nodes;
  };
  const rememberImage = image => {
    if (imageChanges.has(image)) return;
    const figure = image.closest("figure"), caption = figure?.querySelector("figcaption");
    imageChanges.set(image, {src: image.getAttribute("src"), absolute: image.src, alt: image.alt,
      title: caption?.querySelector("strong")?.textContent || image.alt,
      caption: captionNodes(caption).map(node => node.nodeValue).join("").trim()});
  };
  // Refresh the lesson's own lightbox after its click handler has populated it.
  document.addEventListener("click", event => {
    const trigger = event.target.closest?.("button,a,[role=button],figure") || event.target;
    const image = event.target.localName === "img" ? event.target : trigger?.querySelector?.("img");
    const original = image && imageChanges.get(image);
    if (!original) return;
    setTimeout(() => {
      for (const dialog of document.querySelectorAll("dialog[open],[role=dialog][aria-modal=true]")) {
        const enlarged = [...dialog.querySelectorAll("img")].find(item => item.src === original.absolute || item.getAttribute("src") === original.src);
        if (!enlarged) continue;
        enlarged.src = image.src; enlarged.removeAttribute("srcset"); enlarged.alt = image.alt;
        const caption = image.closest("figure")?.querySelector("figcaption");
        const description = captionNodes(caption).map(node => node.nodeValue).join("").trim();
        for (const id of (dialog.getAttribute("aria-describedby") || "").split(/\s+/)) {
          const target = id && document.getElementById(id);
          if (target && dialog.contains(target) && description) target.textContent = description;
        }
        const title = caption?.querySelector("strong")?.textContent;
        for (const id of (dialog.getAttribute("aria-labelledby") || "").split(/\s+/)) {
          const target = id && document.getElementById(id);
          if (target && dialog.contains(target) && title) target.textContent = title;
        }
      }
    });
  }, true);
  const run = () => {
    queued = false;
    if (!document.body) return;
    observer.disconnect();
    try {
      // Bind at the point where each locator was selected, after any earlier moves.
      let stage = "";
      for (const record of records) {
        for (const locator of locators.values()) if ((locator.after || "") === stage) resolve(locator);
        stage = record.id;
        let el = resolve(record.target);
        if (!el || el.closest("[data-kanso-editing],[data-kanso-text-root]")) continue;
        let done = applied.get(el);
        if (!done) { done = new Set(); applied.set(el, done); }
        const op = record.operation;
        if (done.has(record.id)) {
          // A renderer may recreate a sibling consumed by a text-range merge
          // while leaving the surviving (often authored) paragraph untouched.
          if(op.kind==="text-range"){
            const kept=new Set((op.blocks||[]).map(block=>block.key).filter(Boolean));
            for(const target of op.targets||[])if(!kept.has(target.key)){
              const revived=resolve(target);
              if(revived && revived!==el && !revived.closest("[data-kanso-editing],[data-kanso-text-root]") &&
                !revived.getAttribute(createdAttr)?.startsWith(record.id+"-") &&
                (target.text===undefined || revived.textContent===target.text))revived.remove();
            }
          }
          continue;
        }
        if (el.hasAttribute("data-kanso-visual-removed")) { done.add(record.id); continue; }
        switch (op.kind) {
          case "rich-text": syncChildren(el, fragment(op.value)); break;
          case "text-range": {
            const originals=(op.targets || [record.target]).map(resolve).filter(Boolean);
            if(!originals.length)break;
            const parent=originals[0].parentNode, after=originals.at(-1).nextSibling, kept=new Set();
            for(let index=0;index<(op.blocks||[]).length;index++) {
              const block=op.blocks[index], desired=fragment(block.html).firstElementChild;
              if(!desired)continue;
              let current=block.key && bindings.get(block.key);
              if(!current || !originals.includes(current) || current.localName!==desired.localName)current=desired;
              else {
                for(const attr of [...current.attributes])if(!attr.name.startsWith("data-kanso-")&&!desired.hasAttribute(attr.name))current.removeAttribute(attr.name);
                for(const attr of desired.attributes)current.setAttribute(attr.name,attr.value);
                syncChildren(current,desired);
              }
              if(!current.hasAttribute(createdAttr))current.setAttribute(createdAttr,record.id+"-"+index);
              parent.insertBefore(current,after);kept.add(current);
            }
            for(const original of originals)if(!kept.has(original))original.remove();
            break;
          }
          case "split": {
            if (!/^(p|h[1-6]|blockquote|li)$/.test(el.localName)) break;
            syncChildren(el, fragment(op.value));
            if (document.querySelector("[" + createdAttr + '="' + css(record.id) + '"]')) break;
            const next = document.createElement(el.localName === "li" ? "li" : "p");
            for (const name of ["class", "style", "lang", "dir"]) if (el.hasAttribute(name)) next.setAttribute(name, el.getAttribute(name));
            next.append(fragment(op.after));
            next.setAttribute(createdAttr, record.id);
            el.after(next);
            break;
          }
          case "text": el.textContent = op.value; break;
          case "style":
            for (const [name, value] of Object.entries(op.values || {})) value ? el.style.setProperty(name, value) : el.style.removeProperty(name);
            break;
          case "image": {
            const image = el.localName === "img" ? el : el.querySelector("img");
            if (image) {
              rememberImage(image);
              const previous = image.getAttribute("src");
              image.setAttribute("src", op.src); image.removeAttribute("srcset");
              if (op.alt != null) image.setAttribute("alt", op.alt);
              const link = image.closest("a[href]");
              if (link && link.getAttribute("href") === previous) link.setAttribute("href", op.src);
            }
            break;
          }
          case "caption": {
            const image = el.localName === "img" ? el : el.querySelector("img");
            if (!image) break;
            rememberImage(image);
            let figure = image.closest("figure");
            if (!figure) { figure = document.createElement("figure"); image.replaceWith(figure); figure.append(image); }
            let caption = figure.querySelector("figcaption");
            if (!caption) { caption = document.createElement("figcaption"); figure.append(caption); }
            const texts = captionNodes(caption);
            if (texts.length) { texts[0].nodeValue = op.value; for (const text of texts.slice(1)) text.nodeValue = ""; }
            else caption.insertBefore(document.createTextNode(op.value), caption.querySelector("a"));
            break;
          }
          case "interaction-default":
          case "interaction-range": {
            const values = op.kind === "interaction-default" ? {value: op.value} : op.values;
            for (const name of ["min", "max", "step", "value"]) if (Object.hasOwn(values, name)) {
              const value = String(values[name]).trim();
              value ? el.setAttribute(name, value) : el.removeAttribute(name);
            }
            if (Object.hasOwn(values, "value")) el.value = String(values.value);
            el.dispatchEvent(new Event("input", {bubbles:true}));
            el.dispatchEvent(new Event("change", {bubbles:true}));
            break;
          }
          case "attribute":
          case "attributes":
            if (el.localName === "img") rememberImage(el);
            for (const [name, value] of Object.entries(op.kind === "attribute" ? {[op.name]:op.value} : op.values || {}))
              value == null ? el.removeAttribute(name) : el.setAttribute(name, String(value));
            break;
          case "remove": {
            const placeholder = document.createElement("template");
            placeholder.setAttribute(keyAttr, record.target.key); placeholder.setAttribute("data-kanso-visual-removed", "");
            el.replaceWith(placeholder); bindings.set(record.target.key, placeholder); applied.set(placeholder, done); el = placeholder;
            break;
          }
          case "move-up": { const previous = adjacent(el, "previousElementSibling"); if (previous) previous.before(el); break; }
          case "move-down": { const next = adjacent(el, "nextElementSibling"); if (next) next.after(el); break; }
          case "move": {
            const target = resolve(record.destination);
            if (!target) continue;
            if (target !== el && !el.contains(target)) (op.position === "after" ? target.after(el) : op.position === "inside" ? target.append(el) : target.before(el));
            break;
          }
          case "duplicate":
          case "insert": {
            if (document.querySelector("[" + createdAttr + '="' + css(record.id) + '"]')) break;
            const nodes = op.kind === "duplicate" ? document.createDocumentFragment() : fragment(op.html);
            if (op.kind === "duplicate") nodes.append(stripEditor(window.__kansoEvents?.clone(el) || cloneWithProperties(el)));
            if (op.kind === "duplicate") {
              const ids = new Map();
              for (const node of nodes.querySelectorAll("[id]")) { const old = node.id; node.id = old + "-copy-" + record.id; ids.set(old, node.id); }
              for (const node of nodes.querySelectorAll("*")) {
                node.removeAttribute(keyAttr);
                for (const name of ["for", "aria-controls", "aria-labelledby", "aria-describedby"]) {
                  const value = node.getAttribute(name);
                  if (value) node.setAttribute(name, value.split(/\s+/).map(id => ids.get(id) || id).join(" "));
                }
                const href = node.getAttribute("href"); if (href?.startsWith("#") && ids.has(href.slice(1))) node.setAttribute("href", "#" + ids.get(href.slice(1)));
              }
            }
            for (const node of nodes.children) node.setAttribute(createdAttr, record.id);
            const position = op.kind === "duplicate" ? "after" : op.position || "after";
            if (position === "inside") el.append(nodes); else if (position === "before") el.before(nodes); else el.after(nodes);
            break;
          }
          case "widget":
          case "formula": {
            const replacement = fragment(op.value).firstElementChild;
            if (replacement) {
              replacement.setAttribute(keyAttr, record.target.key);
              if (el.hasAttribute(createdAttr)) replacement.setAttribute(createdAttr, el.getAttribute(createdAttr));
              el.replaceWith(replacement); bindings.set(record.target.key, replacement); applied.set(replacement, done); el = replacement;
            }
            break;
          }
          case "tag": {
            if (!/^(p|h[1-6]|blockquote|pre|div)$/.test(op.value)) break;
            const replacement = document.createElement(op.value);
            for (const attr of el.attributes) replacement.setAttribute(attr.name, attr.value);
            replacement.append(...el.childNodes); el.replaceWith(replacement);
            bindings.set(record.target.key, replacement); applied.set(replacement, done); el = replacement;
            break;
          }
          case "unlink": {
            const replacement = document.createElement("span");
            replacement.setAttribute(keyAttr, record.target.key); replacement.append(...el.childNodes);
            el.replaceWith(replacement); bindings.set(record.target.key, replacement); applied.set(replacement, done); el = replacement;
            break;
          }
        }
        done.add(record.id);
      }
    } finally {
      observer.observe(document.body, {subtree:true, childList:true, characterData:true});
    }
  };
  const schedule = () => { if (!queued) { queued = true; queueMicrotask(run); } };
  const observer = new MutationObserver(changes => {
    rememberControls(document.body);
    for (const change of changes) {
      // A lesson may render new children into an existing target container.
      const target = change.target.nodeType === 1 ? change.target : change.target.parentElement;
      if (target?.closest("[data-kanso-editing]")) continue;
      if (applied.has(target)) {
        applied.delete(target);
        const key = target.getAttribute(keyAttr);
        if (key) { bindings.delete(key); target.removeAttribute(keyAttr); }
      }
    }
    schedule();
  });
  const set = next => {
    let stage = "";
    const stages = new Map();
    const restoreLocator = locator => {
      if (!locator) return locator;
      const after = locator.after ?? locators.get(locator.key)?.after ?? stages.get(locator.key) ?? stage;
      stages.set(locator.key, after);
      return {...locator, after, ...(locator.anchor ? {anchor:restoreLocator(locator.anchor)} : {})};
    };
    records = next.map(record => {
      const restored = {...record,target:restoreLocator(record.target),...(record.destination ? {destination:restoreLocator(record.destination)} : {})};
      stage = record.id; return restored;
    });
    for (const record of records) { remember(record.target); remember(record.destination); for(const target of record.operation.targets||[])remember(target); }
    run();
  };
  const api = {identify, resolve, set, caption: el => captionNodes(el.closest("figure")?.querySelector("figcaption")).map(node => node.nodeValue).join("").trim(), has: locator => records.some(record => record.target.key === locator?.key)};
  window.__kansoRendered = api;
  const load = () => {
    rememberControls(document.body);
    const data = document.getElementById("kanso-visual-edits");
    if (data) { try { set(JSON.parse(data.textContent)); } catch (error) { console.error("無法讀取教材編輯", error); } }
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", load, {once:true}); else load();
  return api;
}


// Saved lessons contain a standalone runtime. Serve the current implementation
// when reopening or exporting an older lesson, before its scripts execute.
export function refreshRenderedRuntime(source) {
  const runtime = /(<script\b[^>]*\bid=["']kanso-visual-runtime["'][^>]*>)[\s\S]*?(<\/script\s*>)/i;
  if (!runtime.test(source)) return source;
  let next = source.replace(runtime, (_, open, close) => open + "(" + installRenderedEditing.toString() + ")();" + close);
  const events = /(<script\b[^>]*\bid=["']kanso-visual-events["'][^>]*>)[\s\S]*?(<\/script\s*>)/i;
  const code = "(" + installRenderedEvents.toString() + ")();";
  if (events.test(next)) next = next.replace(events, (_, open, close) => open + code + close);
  else if (next.includes('"kind":"duplicate"')) {
    const at = next.search(/<script\b/i);
    if (at >= 0) next = next.slice(0,at) + '<script id="kanso-visual-events">' + code + '</script>' + next.slice(at);
  }
  return next;
}
