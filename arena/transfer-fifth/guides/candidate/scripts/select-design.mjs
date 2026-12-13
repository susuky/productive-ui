/**
 * Temporary, page-local design picker. Pass the exported function directly to
 * Playwright page.evaluate(selectDesign, { variants: [...] }).
 *
 * Each variant is { id, label, css }; CSS uses $target for the selected element.
 * window.__puiDesign exposes getState(), preview(id), original(), accept(),
 * selectParent(), pickAgain(), cancel(), and dispose().
 * Acceptance returns a decision. The agent writes source with its normal editor,
 * disposes the preview, then reloads. This helper performs no file writes.
 */
export function selectDesign(options = {}) {
  const variants = (options.variants || []).map(v => ({ id: v.id, label: v.label, css: v.css }));
  if (!variants.length) throw new Error("Supply at least one real CSS variant.");
  const ids = new Set();
  for (const variant of variants) {
    if (typeof variant.id !== "string" || !variant.id || ids.has(variant.id))
      throw new Error("Variant ids must be non-empty and unique.");
    if (typeof variant.label !== "string" || !variant.label.trim())
      throw new Error("Each variant needs a visible label.");
    if (typeof variant.css !== "string" || !variant.css.includes("$target"))
      throw new Error("Each variant CSS must use $target.");
    ids.add(variant.id);
  }
  window.__puiDesign?.dispose();
  const previousFocus = document.activeElement;
  const marker = "data-pui-design-selected";
  const markerValue = "active";
  let selected = null, hovered = null, oldMarker = null, previewStyle = null;
  let phase = "picking", selection = null, previewId = null, decision = null, disposed = false, applyError = null;
  const host = document.createElement("div");
  host.dataset.puiDesignOverlay = "";
  host.style.cssText = "all:initial!important;position:fixed!important;right:12px!important;bottom:12px!important;z-index:2147483647!important;max-width:calc(100vw - 24px)!important;";
  const shadow = host.attachShadow({ mode: "open" });
  shadow.innerHTML = `
    <style>
      :host{color-scheme:light}
      *{box-sizing:border-box}
      .outline{position:fixed;pointer-events:none;border:2px solid #2456e8;background:#2456e80b;z-index:-1;display:none}
      .panel{width:480px;max-width:calc(100vw - 24px);max-height:calc(100dvh - 24px);overflow:auto;padding:12px;background:#fff;color:#182334;border:1px solid #b7c4d5;border-radius:12px;box-shadow:0 10px 40px #14223530;font:14px/1.45 system-ui,sans-serif}
      .status{margin:0 0 10px;overflow-wrap:anywhere;font-weight:600}
      .choices,.actions{display:flex;gap:6px;flex-wrap:wrap}
      .actions{margin-top:8px}
      button{min-height:44px;padding:9px 12px;font:inherit;color:#243448;background:#f4f7fb;border:1px solid #c3cddb;border-radius:7px;cursor:pointer}
      button:hover{background:#e9eef9}button:focus-visible{outline:3px solid #db9a00;outline-offset:2px}
      button[aria-pressed="true"]{background:#e5edff;border-color:#2456e8;color:#163b9d}
      button:disabled{opacity:.5;cursor:default}
      .accept{background:#234dbe;color:#fff;border-color:#234dbe;margin-left:auto}.accept:hover{background:#163b9d}
      .cancel{background:white}
    </style>
    <div class="outline"></div>
    <section class="panel" role="region" aria-label="Design comparison">
      <p class="status" role="status" aria-live="polite"></p>
      <div class="choices" aria-label="Layout variants"></div>
      <div class="actions"></div>
    </section>`;
  document.documentElement.append(host);
  const outline = shadow.querySelector(".outline");
  const status = shadow.querySelector(".status");
  const choices = shadow.querySelector(".choices");
  const actions = shadow.querySelector(".actions");
  const buttons = new Map();
  const button = (label, action, parent, className = "") => {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = label; b.className = className;
    b.addEventListener("click", action); parent.append(b); return b;
  };
  const originalButton = button("Original", () => original(), choices);
  for (const variant of variants) buttons.set(variant.id, button(variant.label, () => preview(variant.id), choices));
  const parentButton = button("Parent", () => selectParent(), actions);
  const pickButton = button("Pick again", () => pickAgain(), actions);
  const closeButton = button("Cancel", () => phase === "applied" ? dispose() : cancel(), actions, "cancel");
  const acceptButton = button("Accept", () => accept(), actions, "accept");

  function localSelector(element) {
    const root = element.getRootNode();
    if (element.id) {
      const selector = "#" + CSS.escape(element.id);
      if (root.querySelectorAll(selector).length === 1) return selector;
    }
    const testId = element.getAttribute("data-testid");
    if (testId) {
      const selector = '[data-testid="' + CSS.escape(testId) + '"]';
      if (root.querySelectorAll(selector).length === 1) return selector;
    }
    const parts = [];
    let current = element;
    while (current && current instanceof Element) {
      let part = current.localName;
      const siblings = current.parentElement ? [...current.parentElement.children].filter(e => e.localName === current.localName) : [];
      if (siblings.length > 1) part += ":nth-of-type(" + (siblings.indexOf(current) + 1) + ")";
      parts.unshift(part);
      const selector = parts.join(" > ");
      if (root.querySelectorAll(selector).length === 1) return selector;
      current = current.parentElement;
    }
    return parts.join(" > ");
  }
  function describe(element) {
    const bounds = element.getBoundingClientRect(), computed = getComputedStyle(element);
    const roots = [];
    let root = element.getRootNode();
    while (root instanceof ShadowRoot) {
      roots.unshift(localSelector(root.host));
      root = root.host.getRootNode();
    }
    return {
      selector: localSelector(element), shadowHosts: roots, tag: element.localName,
      id: element.id || null, classes: [...element.classList],
      ariaLabel: element.getAttribute("aria-label"), name: element.getAttribute("name"),
      text: (element.innerText || element.textContent || "").trim().replace(/\s+/g, " ").slice(0, 240),
      bounds: { x: bounds.x, y: bounds.y, width: bounds.width, height: bounds.height },
      computed: { display: computed.display, gridTemplateColumns: computed.gridTemplateColumns,
                  flexDirection: computed.flexDirection, gap: computed.gap, fontSize: computed.fontSize }
    };
  }
  function withinOverlay(event) { return event.composedPath().includes(host); }
  function candidate(event) { return event.composedPath().find(node => node instanceof Element && node !== host); }
  function draw(element) {
    if (!element?.isConnected) { outline.style.display = "none"; return; }
    const box = element.getBoundingClientRect();
    Object.assign(outline.style, { display: "block", left: box.left + "px", top: box.top + "px",
                                  width: box.width + "px", height: box.height + "px" });
  }
  function refresh() {
    for (const b of shadow.querySelectorAll("button")) b.disabled = false;
    closeButton.textContent = phase === "applied" ? "Close" : "Cancel";
    status.textContent = phase === "picking" ? "Click an element. Tab + Enter also selects." :
      phase === "applying" ? "Applying source…" :
      phase === "applied" ? "Applied to source · " + decision.source.files.join(", ") :
      applyError ? applyError :
      phase === "accepted" ? "Accepted: " + variants.find(v => v.id === previewId).label + " · " + selection.selector :
      selection.selector;
    status.title = selection?.selector || "";
    originalButton.disabled = !selected;
    originalButton.setAttribute("aria-pressed", String(!!selected && !previewId));
    for (const [id, b] of buttons) { b.disabled = !selected; b.setAttribute("aria-pressed", String(id === previewId)); }
    parentButton.disabled = !selected || !(selected.parentElement || selected.getRootNode().host);
    pickButton.disabled = !selected;
    acceptButton.disabled = !previewId || phase === "applying" || phase === "applied";
    if (phase === "applying") for (const b of shadow.querySelectorAll("button")) b.disabled = true;
    if (phase === "applied") { for (const b of shadow.querySelectorAll("button")) b.disabled = true; closeButton.disabled = false; }
    draw(selected || hovered);
  }
  function signalPreview(variantId) {
    if (options.previewEvent && selection?.id) {
      window.dispatchEvent(new CustomEvent(options.previewEvent, {
        detail: {elementId: selection.id, variantId}
      }));
    }
  }
  function removePreview() {
    previewStyle?.remove(); previewStyle = null;
    if (selected) {
      if (oldMarker === null) selected.removeAttribute(marker);
      else selected.setAttribute(marker, oldMarker);
    }
    previewId = null;
  }
  function select(element) {
    if (!(element instanceof Element) || element === host) throw new Error("Select a page element.");
    signalPreview(null); removePreview();
    selected = element; hovered = null; oldMarker = element.getAttribute(marker);
    selection = describe(element); decision = null; phase = "selected";
    refresh();
    return getState();
  }
  function ensureSelection() {
    if (disposed) throw new Error("This comparison has been disposed.");
    if (!selected?.isConnected) throw new Error("Select an element that is still in the page.");
  }
  function preview(id) {
    ensureSelection();
    const variant = variants.find(v => v.id === id);
    if (!variant) throw new Error("Unknown variant: " + id);
    removePreview();
    selected.setAttribute(marker, markerValue);
    previewStyle = document.createElement("style");
    previewStyle.dataset.puiDesignPreview = "";
    const previewSelector = selection.selector + "[" + marker + '="' + markerValue + '"]';
    previewStyle.textContent = variant.css.replaceAll("$target", previewSelector);
    const root = selected.getRootNode();
    (root instanceof ShadowRoot ? root : document.head || document.documentElement).append(previewStyle);
    signalPreview(id);
    previewId = id; decision = null; applyError = null; phase = "preview";
    refresh(); requestAnimationFrame(() => draw(selected));
    return getState();
  }
  function original() {
    ensureSelection(); signalPreview(null); removePreview(); decision = null; phase = "selected"; refresh(); return getState();
  }
  function selectParent() {
    ensureSelection();
    const parent = selected.parentElement || selected.getRootNode().host;
    if (!parent) throw new Error("The selected element has no selectable parent.");
    return select(parent);
  }
  function pickAgain() {
    if (disposed) throw new Error("This comparison has been disposed.");
    signalPreview(null); removePreview(); selected = null; selection = null; decision = null;
    phase = "picking"; refresh(); return getState();
  }
  function accept() {
    ensureSelection();
    if (!previewId) throw new Error("Preview a variant before accepting it.");
    const variant = variants.find(v => v.id === previewId);
    decision = { action: "accepted", at: new Date().toISOString(), selection, variant: { ...variant },
                 previewBounds: describe(selected).bounds };
    phase = "accepted"; applyError = null;
    if (options.sourceBinding) {
      phase = "applying"; refresh();
      return window[options.sourceBinding](decision).then(result => {
        decision.source = result; phase = "applied"; refresh();
        return JSON.parse(JSON.stringify(decision));
      }).catch(error => {
        applyError = error.message; phase = "preview"; refresh();
        return {action: "source-error", error: applyError};
      });
    }
    refresh(); return JSON.parse(JSON.stringify(decision));
  }
  function getState() {
    return JSON.parse(JSON.stringify({ phase, selection, previewId, decision,
      variants: variants.map(v => ({ id: v.id, label: v.label })) }));
  }
  function dispose() {
    if (disposed) return getState();
    if (phase !== "applied") signalPreview(null);
    removePreview();
    document.removeEventListener("pointermove", onMove, true);
    document.removeEventListener("pointerdown", onPointer, true);
    document.removeEventListener("pointerup", onPointer, true);
    document.removeEventListener("click", onClick, true);
    document.removeEventListener("keydown", onKey, true);
    window.removeEventListener("scroll", onPosition, true);
    window.removeEventListener("resize", onPosition);
    host.remove(); disposed = true; phase = "disposed";
    if (window.__puiDesign === api) delete window.__puiDesign;
    if (previousFocus?.isConnected && previousFocus !== document.body) previousFocus.focus({ preventScroll: true });
    return getState();
  }
  function cancel() {
    decision = { action: "cancelled", at: new Date().toISOString(), selection };
    return dispose();
  }
  function onMove(event) {
    if (phase === "picking" && !withinOverlay(event)) { hovered = candidate(event); draw(hovered); }
  }
  function onPointer(event) {
    if (phase === "picking" && !withinOverlay(event)) { event.preventDefault(); event.stopImmediatePropagation(); }
  }
  function onClick(event) {
    if (phase !== "picking" || withinOverlay(event)) return;
    event.preventDefault(); event.stopImmediatePropagation(); select(candidate(event));
  }
  function onKey(event) {
    if (event.key === "Escape") { event.preventDefault(); event.stopImmediatePropagation(); cancel(); }
    else if (phase === "picking" && event.key === "Enter" && !withinOverlay(event)) {
      event.preventDefault(); event.stopImmediatePropagation(); select(candidate(event));
    }
  }
  function onPosition() { draw(selected || hovered); }
  const api = { getState, preview, original, selectParent, pickAgain, accept, cancel, dispose };
  window.__puiDesign = api;
  document.addEventListener("pointermove", onMove, true);
  document.addEventListener("pointerdown", onPointer, true);
  document.addEventListener("pointerup", onPointer, true);
  document.addEventListener("click", onClick, true);
  document.addEventListener("keydown", onKey, true);
  window.addEventListener("scroll", onPosition, true);
  window.addEventListener("resize", onPosition);
  refresh();
  return getState();
}
