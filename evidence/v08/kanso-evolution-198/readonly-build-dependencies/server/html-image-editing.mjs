export function installImageEditing({ current, enabled, commit, changed }) {
  const host = document.createElement("div");
  host.setAttribute("data-kanso-overlay", "");
  host.setAttribute("data-kanso-image-handles", "");
  host.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:2147483647;display:none";
  const root = host.attachShadow({ mode: "open" });
  const style = document.createElement("style");
  style.textContent = "button{position:absolute;width:12px;height:12px;min-width:0;padding:0;border:2px solid #49643e;border-radius:3px;background:#fff;pointer-events:auto;touch-action:none;transform:translate(-50%,-50%)}button:focus-visible{outline:2px solid #49643e;outline-offset:3px}@media(pointer:coarse){button{width:24px;height:24px;border:7px solid transparent;background:#49643e;background-clip:padding-box}}";
  root.append(style); document.documentElement.append(host);
  let gesture = null;
  const corners = [["nw", "左上角"], ["ne", "右上角"], ["sw", "左下角"], ["se", "右下角"]];
  const availableWidth = image => {
    const parent = image.parentElement, css = getComputedStyle(parent);
    return parent.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight);
  };
  const refresh = () => {
    const image = current();
    if (!enabled() || !(image instanceof HTMLImageElement) || !image.isConnected) { host.style.display = "none"; return; }
    host.style.display = "block";
    const rect = image.getBoundingClientRect();
    for (const button of root.querySelectorAll("button")) {
      const corner = button.dataset.corner;
      button.style.left = (corner.endsWith("w") ? rect.left : rect.right) + "px";
      button.style.top = (corner.startsWith("n") ? rect.top : rect.bottom) + "px";
    }
  };
  const resize = (image, percent) => {
    image.style.width = Math.max(1, Math.min(100, percent)).toFixed(2) + "%";
    image.style.maxWidth = "100%"; image.style.height = "auto";
    refresh();
  };
  const save = image => {
    commit(image, { kind: "style", historyBoundary: true, values: { width: image.style.width, "max-width": "100%", height: "auto" } });
    changed(image);
  };
  const cancel = () => {
    if (!gesture) return;
    const { image, original, button, pointerId } = gesture;
    gesture = null;
    if (button.hasPointerCapture(pointerId)) button.releasePointerCapture(pointerId);
    if (original == null) image.removeAttribute("style"); else image.setAttribute("style", original);
    refresh(); changed(image);
  };
  for (const [corner, label] of corners) {
    const button = document.createElement("button");
    button.type = "button"; button.dataset.corner = corner;
    button.setAttribute("aria-label", "調整圖片大小（" + label + "）");
    button.style.cursor = corner === "nw" || corner === "se" ? "nwse-resize" : "nesw-resize";
    button.addEventListener("pointerdown", event => {
      if (event.button !== 0) return;
      event.preventDefault(); event.stopPropagation();
      const image = current(); if (!(image instanceof HTMLImageElement)) return;
      const rect = image.getBoundingClientRect(), available = availableWidth(image);
      if (available <= 0) return;
      gesture = { image, original: image.getAttribute("style"), x: event.clientX, y: event.clientY, width: rect.width, height: rect.height, available, corner, button, pointerId: event.pointerId };
      button.setPointerCapture(event.pointerId);
      button.focus({ preventScroll: true });
    });
    button.addEventListener("pointermove", event => {
      if (!gesture || !button.hasPointerCapture(event.pointerId)) return;
      const g = gesture, dx = (event.clientX - g.x) * (corner.endsWith("w") ? -1 : 1), dy = (event.clientY - g.y) * (corner.startsWith("n") ? -1 : 1);
      const change = Math.abs(dx) >= Math.abs(dy * g.width / g.height) ? dx : dy * g.width / g.height;
      resize(g.image, (g.width + change) / g.available * 100);
      changed(g.image);
    });
    button.addEventListener("pointerup", event => {
      if (!gesture || !button.hasPointerCapture(event.pointerId)) return;
      const g = gesture; gesture = null; button.releasePointerCapture(event.pointerId);
      if (g.image.getAttribute("style") !== g.original) save(g.image);
    });
    button.addEventListener("pointercancel", cancel);
    button.addEventListener("keydown", event => {
      if (event.key === "Escape" && gesture) { event.preventDefault(); event.stopPropagation(); cancel(); return; }
      if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
      event.preventDefault(); event.stopPropagation();
      const image = current(); if (!(image instanceof HTMLImageElement)) return;
      const step = event.shiftKey ? 10 : 1, direction = ["ArrowRight", "ArrowUp"].includes(event.key) ? 1 : -1;
      resize(image, image.getBoundingClientRect().width / availableWidth(image) * 100 + direction * step);
      save(image);
    });
    root.append(button);
  }
  // Settings and sidebars reflow the iframe before its resize event arrives.
  // Align the handles with that layout before the next paint.
  new ResizeObserver(refresh).observe(document.documentElement);
  return { refresh, cancel, dragging: () => Boolean(gesture) };
}
