// Runs inside the preview iframe. Geometry and pointer positions use the selected object's SVG coordinate system.
export function installSvgEditing({ current, enabled, hitTest, select, redraw, commit, openInspector }) {
  const parts = "text,tspan,rect,image,use,circle,ellipse,line,polyline,polygon,path,g";
  const isPart = el => el instanceof SVGGraphicsElement && el.hasAttribute("data-kanso-node") && el.matches(parts);
  const isText = el => el?.localName === "text" || el?.localName === "tspan";
  const handle = document.createElement("button");
  handle.type = "button";
  handle.setAttribute("data-kanso-overlay", "");
  handle.setAttribute("aria-label", "調整圖形大小");
  handle.title = "拖曳或用方向鍵調整大小，Shift 加快";
  handle.setAttribute("aria-description", handle.title);
  handle.style.cssText = "all:initial;position:fixed;z-index:2147483646;display:none;box-sizing:border-box;width:16px;height:16px;background:white;border:3px solid #526b45;border-radius:3px;transform:translate(-50%,-50%);touch-action:none;cursor:nwse-resize";
  if (matchMedia("(pointer:coarse)").matches) handle.style.width = handle.style.height = "26px";
  handle.addEventListener("focus", () => { if (handle.matches(":focus-visible")) handle.style.outline = "3px solid Highlight"; });
  handle.addEventListener("blur", () => { handle.style.outline = ""; });
  document.documentElement.append(handle);

  let gesture = null, focusTarget = null, originalTabIndex = null;
  const round = value => String(Math.round(value * 1000) / 1000);
  const point = (x, y, matrix) => new DOMPoint(x, y).matrixTransform(matrix);
  const length = (el, name) => el[name]?.baseVal?.value || 0;
  const corner = el => {
    if (el.localName === "line") return { x: length(el, "x2"), y: length(el, "y2") };
    const box = el.getBBox();
    return { x: box.x + box.width, y: box.y + box.height };
  };
  function refresh() {
    const el = enabled() && isPart(current()) && current().isConnected ? current() : null;
    if (el !== focusTarget) {
      if (focusTarget) {
        if (originalTabIndex == null) focusTarget.removeAttribute("tabindex");
        else focusTarget.setAttribute("tabindex", originalTabIndex);
      }
      focusTarget = el;
      originalTabIndex = el?.getAttribute("tabindex");
      if (el) el.setAttribute("tabindex", "0");
    }
    const matrix = el?.getScreenCTM();
    if (!matrix) { handle.style.display = "none"; return; }
    const { x, y } = corner(el);
    const end = point(x, y, matrix);
    Object.assign(handle.style, { display: end.x >= 0 && end.x <= innerWidth && end.y >= 0 && end.y <= innerHeight ? "block" : "none", left: end.x + "px", top: end.y + "px" });
  }

  // Preserve the author's length units when shifting SVGLength values and per-character text positions.
  const shifted = (item, delta) => {
    if (!item) return round(delta);
    if (!delta) return item.valueAsString;
    const unit = item.valueAsString.match(/[a-z%]+$/i)?.[0] || "";
    return unit && item.value ? round(item.valueInSpecifiedUnits + delta * item.valueInSpecifiedUnits / item.value) + unit : round(item.value + delta);
  };
  function geometry(el, resize) {
    const tag = el.localName, box = el.getBBox();
    const attrs = ["x","y","cx","cy","width","height","r","rx","ry","x1","x2","y1","y2"];
    const lengths = Object.fromEntries(attrs.map(name => {
      const v = el[name]?.baseVal;
      return [name, typeof v?.value === "number" ? { value: v.value, valueInSpecifiedUnits: v.valueInSpecifiedUnits, valueAsString: v.valueAsString } : null];
    }));
    const pair = (x, y, dx, dy) => ({ [x]: shifted(lengths[x], dx), [y]: shifted(lengths[y], dy) });
    if (isText(el)) {
      if (resize) {
        const size = parseFloat(getComputedStyle(el).fontSize) || 16;
        return (dx, dy) => ({ kind: "style", values: { "font-size": round(Math.max(1, size * uniformScale(box, dx, dy))) + "px" } });
      }
      const axes = ["x", "y"].map(axis => {
        const absolute = el[axis].baseVal.numberOfItems > 0;
        const name = absolute ? axis : "d" + axis;
        const list = el[name].baseVal;
        const items = Array.from({ length: list.numberOfItems }, (_, i) => {
          const v = list.getItem(i);
          return { value: v.value, valueInSpecifiedUnits: v.valueInSpecifiedUnits, valueAsString: v.valueAsString };
        });
        return (delta) => [name, items.length ? items.map((v, i) => shifted(v, absolute || !i ? delta : 0)).join(" ") : round(delta)];
      });
      return (dx, dy) => ({ kind: "attributes", values: Object.fromEntries([axes[0](dx), axes[1](dy)]) });
    }
    const calculate = (() => {
      if (!resize) {
        if (["rect","image","use"].includes(tag)) return (dx, dy) => pair("x", "y", dx, dy);
        if (tag === "circle" || tag === "ellipse") return (dx, dy) => pair("cx", "cy", dx, dy);
        if (tag === "line") return (dx, dy) => ({ ...pair("x1","y1",dx,dy), ...pair("x2","y2",dx,dy) });
      } else {
        if (tag === "line") return (dx, dy) => pair("x2", "y2", dx, dy);
        if (tag === "rect" || tag === "image") return (dx, dy) => pair("width", "height", Math.max(.1 - box.width, dx), Math.max(.1 - box.height, dy));
        if (tag === "circle") return (dx, dy) => {
          const dr = Math.max(.05, box.width / 2 * uniformScale(box, dx, dy)) - box.width / 2;
          return { ...pair("cx","cy",dr,dr), r: shifted(lengths.r, dr) };
        };
        if (tag === "ellipse") return (dx, dy) => {
          const rx = Math.max(.1 - box.width, dx) / 2, ry = Math.max(.1 - box.height, dy) / 2;
          return { ...pair("cx","cy",rx,ry), ...pair("rx","ry",rx,ry) };
        };
      }
      // Paths, polygons, groups and referenced drawings retain their vector data.
      const list = el.transform.baseVal;
      let base = new DOMMatrix();
      for (let i = 0; i < list.numberOfItems; i++) base = base.multiply(list.getItem(i).matrix);
      return (dx, dy) => {
        const sx = box.width ? Math.max(.01, 1 + dx / box.width) : 1;
        const sy = box.height ? Math.max(.01, 1 + dy / box.height) : 1;
        const m = resize ? base.translate(box.x, box.y).scale(sx, sy).translate(-box.x, -box.y) : base.translate(dx, dy);
        return { transform: "matrix(" + [m.a,m.b,m.c,m.d,m.e,m.f].map(round).join(" ") + ")" };
      };
    })();
    return (dx, dy) => ({ kind: "attributes", values: calculate(dx, dy) });
  }
  function uniformScale(box, dx, dy) {
    return 1 + (box.width * dx + box.height * dy) / (box.width ** 2 + box.height ** 2 || 1);
  }
  function paint(el, { kind, values }) {
    for (const [name, value] of Object.entries(values)) {
      if (kind === "style") value ? el.style.setProperty(name, value) : el.style.removeProperty(name);
      else if (value == null) el.removeAttribute(name);
      else el.setAttribute(name, value);
    }
    redraw(el);
  }
  function cancel() {
    if (gesture?.original) paint(gesture.el, gesture.original);
    gesture = null;
  }
  document.addEventListener("pointerdown", event => {
    if (!enabled() || !event.isPrimary || event.button !== 0) return;
    const resize = event.target === handle;
    const el = resize ? current() : hitTest(event.target);
    if (!isPart(el)) return;
    const matrix = el.getScreenCTM();
    if (!matrix || !(matrix.a * matrix.d - matrix.b * matrix.c)) return;
    select(el);
    (resize ? handle : el).focus({ preventScroll: true });
    const inverse = el.getScreenCTM().inverse();
    gesture = { el, resize, pointer: event.pointerId, inverse, start: point(event.clientX, event.clientY, inverse), x: event.clientX, y: event.clientY, calculate: geometry(el, resize) };
    (resize ? handle : el).setPointerCapture(event.pointerId);
    event.preventDefault(); event.stopImmediatePropagation();
  }, true);
  function drag(event) {
    const g = gesture;
    if (!g || event.pointerId !== g.pointer) return;
    if (!g.original && Math.hypot(event.clientX - g.x, event.clientY - g.y) < 3) return;
    const now = point(event.clientX, event.clientY, g.inverse);
    g.operation = g.calculate(now.x - g.start.x, now.y - g.start.y);
    if (!g.original) {
      const { kind, values } = g.operation;
      g.original = { kind, values: Object.fromEntries(Object.keys(values).map(k => [k, kind === "style" ? g.el.style.getPropertyValue(k) : g.el.getAttribute(k)])) };
    }
    paint(g.el, g.operation);
    event.preventDefault(); event.stopImmediatePropagation();
  }
  document.addEventListener("pointermove", drag, true);
  document.addEventListener("pointerup", event => {
    if (!gesture || event.pointerId !== gesture.pointer) return;
    drag(event);
    const { el, operation } = gesture;
    gesture = null;
    if (operation) commit(el, operation);
    event.preventDefault(); event.stopImmediatePropagation();
  }, true);
  for (const type of ["pointercancel", "lostpointercapture"]) document.addEventListener(type, event => {
    if (gesture?.pointer === event.pointerId) cancel();
  }, true);
  document.addEventListener("dblclick", event => {
    const el = hitTest(event.target);
    if (!enabled() || !isPart(el)) return;
    event.preventDefault(); event.stopImmediatePropagation();
    select(el); openInspector(el);
  }, true);
  document.addEventListener("keydown", event => {
    if (!enabled()) return;
    if (gesture && event.key === "Escape") { cancel(); event.preventDefault(); event.stopImmediatePropagation(); return; }
    const el = current(), resize = event.target === handle;
    if (!isPart(el) || (!resize && event.target !== el) || event.ctrlKey || event.altKey || event.metaKey) return;
    if (event.key === "Enter") { event.preventDefault(); event.stopImmediatePropagation(); openInspector(el); return; }
    const direction = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
    if (!direction) return;
    event.preventDefault(); event.stopImmediatePropagation();
    const step = event.shiftKey ? 10 : 1;
    const operation = geometry(el, resize)(direction[0] * step, direction[1] * step);
    paint(el, operation); commit(el, operation);
  }, true);
  return { isPart, isText, refresh, cancel, dragging: () => Boolean(gesture) };
}
