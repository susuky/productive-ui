// Selection changes accompany real edits, but selecting/deselecting alone should
// not consume a user's next Undo. Store still advances its native snapshot.
export function isSelectionOnlyChange(elementsChange, appStateChange) {
  if (!elementsChange.isEmpty()) return false;
  const keys = [...Object.keys(appStateChange.delta.deleted), ...Object.keys(appStateChange.delta.inserted)];
  return keys.length > 0 && keys.every(key =>
    ["selectedElementIds", "selectedGroupIds", "selectedLinearElementId"].includes(key));
}

// Excalidraw 0.18.1: history already contains exact coordinates for a local
// move or rotation. Re-solving its unchanged text boxes and bound arrows after applying
// those deltas introduces a new layout during Undo. Keep native history and its
// conflict resolution; skip only that redundant layout for a complete rigid transform.
export function hasCompleteRigidTransform(previous, next, changed, change) {
  if (change.added.size || change.removed.size || !changed.size) return false;
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const geometry = new Set(["x", "y", "width", "height", "angle", "points",
    "startBinding", "endBinding", "containerId", "boundElements", "text", "originalText"]);
  for (const [id, delta] of change.updated) {
    const current = previous.get(id);
    if (!current || Object.keys(delta.deleted).some(key =>
      geometry.has(key) && !same(current[key], delta.deleted[key]))) return false;
  }
  const transformed = new Set();
  const position = new Set(["x", "y", "angle", "version", "versionNonce", "updated"]);
  const arrowPosition = new Set([...position, "width", "height", "points", "startBinding", "endBinding"]);
  for (const [id, element] of changed) {
    const before = previous.get(id);
    if (!before || element.isDeleted || before.isDeleted) return false;
    // A bound arrow label can rewrap when a moved endpoint changes its available
    // width. Its complete local delta already retains the prior wrap and box.
    const arrowLabel = element.type === "text" && changed.has(element.containerId) &&
      next.get(element.containerId)?.type === "arrow" &&
      next.get(element.containerId)?.boundElements?.some(binding => binding.id === id && binding.type === "text");
    const allowed = element.type === "arrow" ? arrowPosition :
      arrowLabel ? new Set([...position, "width", "height", "text"]) : position;
    if (Object.keys(element).some(key => !allowed.has(key) && !same(before[key], element[key]))) return false;
    if (element.type !== "arrow" && (before.x !== element.x || before.y !== element.y || before.angle !== element.angle)) transformed.add(id);
  }
  if (!transformed.size) return false;
  for (const id of transformed) {
    const element = next.get(id), before = previous.get(id);
    for (const binding of element.boundElements || []) {
      if (!changed.has(binding.id)) return false;
      const bound = next.get(binding.id), oldBound = previous.get(binding.id);
      if (!bound || !oldBound) return false;
      if (bound.type === "text" && (
        Math.abs((bound.x - oldBound.x) - (element.x - before.x)) > 1e-7 ||
        Math.abs((bound.y - oldBound.y) - (element.y - before.y)) > 1e-7 ||
        Math.abs((bound.angle - oldBound.angle) - (element.angle - before.angle)) > 1e-7)) return false;
    }
  }
  for (const element of changed.values()) {
    if (element.type === "arrow" &&
      !transformed.has(element.startBinding?.elementId) &&
      !transformed.has(element.endBinding?.elementId)) return false;
  }
  return true;
}

// A centered text edit inside an unchanged container already records its exact
// wrapped text and box. Reapplying that local delta should not measure it again.
// Container resize, typography changes and partial/conflicting deltas stay native.
export function hasCompleteCenteredTextEdit(previous, next, changed, change) {
  if (change.added.size || change.removed.size || changed.size !== 1 || change.updated.size !== 1) return false;
  const [id, element] = [...changed][0], before = previous.get(id), delta = change.updated.get(id);
  if (!before || !delta || element.type !== "text" || !element.containerId ||
      element.isDeleted || before.isDeleted || before.originalText === element.originalText) return false;
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const metadata = new Set(["version", "versionNonce", "updated"]);
  const editable = new Set(["x", "y", "width", "height", "text", "originalText", ...metadata]);
  if (Object.keys(element).some(key => !editable.has(key) && !same(before[key], element[key]))) return false;
  if (Object.keys(delta.deleted).some(key => !metadata.has(key) && !same(before[key], delta.deleted[key])) ||
      Object.keys(delta.inserted).some(key => !metadata.has(key) && !same(element[key], delta.inserted[key]))) return false;
  const container = next.get(element.containerId), oldContainer = previous.get(element.containerId);
  if (!container || container.isDeleted || !same(container, oldContainer) ||
      !container.boundElements?.some(binding => binding.id === id && binding.type === "text")) return false;
  const centered = text => text.textAlign === "center" && text.verticalAlign === "middle" &&
    text.angle === container.angle && Math.abs(text.x + text.width / 2 - container.x - container.width / 2) < 1e-7 &&
    Math.abs(text.y + text.height / 2 - container.y - container.height / 2) < 1e-7;
  return centered(before) && centered(element);
}

// A complete local resize records the container, its text and every attached
// arrow. Their historical geometry must survive Undo/Redo without another
// binding solve. Partial changes, new bindings and conflicting deltas stay native.
export function hasCompleteContainerResize(previous, next, changed, change) {
  if (change.added.size || change.removed.size || !changed.size ||
      changed.size !== change.updated.size) return false;
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const metadata = new Set(["version", "versionNonce", "updated"]);
  const boxes = new Set(["rectangle", "ellipse", "diamond"]);
  const containers = [...changed.values()].filter(element => {
    const before = previous.get(element.id);
    return boxes.has(element.type) && before &&
      (before.width !== element.width || before.height !== element.height);
  });
  if (containers.length !== 1) return false;
  const container = containers[0], oldContainer = previous.get(container.id);
  if (container.angle !== 0 || oldContainer.angle !== 0 ||
      !same(container.boundElements, oldContainer.boundElements)) return false;
  const participants = new Set([container.id]);
  for (const binding of container.boundElements || []) {
    const bound = next.get(binding.id);
    if (!bound || !changed.has(binding.id)) return false;
    if (binding.type === "text") {
      if (bound.type !== "text" || bound.containerId !== container.id) return false;
    } else if (binding.type === "arrow") {
      if (bound.type !== "arrow" || bound.elbowed ||
          (bound.startBinding?.elementId !== container.id &&
           bound.endBinding?.elementId !== container.id)) return false;
      for (const label of bound.boundElements || []) {
        const text = next.get(label.id);
        if (label.type !== "text" || text?.type !== "text" ||
            text.containerId !== bound.id) return false;
        participants.add(label.id);
      }
    } else return false;
    participants.add(binding.id);
  }
  if (participants.size === 1) return false;
  for (const [id, element] of changed) {
    const before = previous.get(id), delta = change.updated.get(id);
    if (!participants.has(id) || !before || !delta ||
        before.isDeleted || element.isDeleted) return false;
    const allowed = new Set(["x", "y", "width", "height", ...metadata]);
    if (element.type === "arrow") allowed.add("points");
    else if (element.type === "text") allowed.add("text");
    else if (id !== container.id) return false;
    if (Object.keys(element).some(key => !allowed.has(key) &&
        !same(before[key], element[key]))) return false;
    if (Object.keys(delta.deleted).some(key => !metadata.has(key) &&
        !same(before[key], delta.deleted[key])) ||
        Object.keys(delta.inserted).some(key => !metadata.has(key) &&
        !same(element[key], delta.inserted[key]))) return false;
  }
  return true;
}

export function excalidrawHistory() {
  return {
    name: "kanso-excalidraw-rigid-history",
    enforce: "pre",
    transform(code, id) {
      if (!id.includes("@excalidraw/excalidraw/dist/")) return null;
      const record = code.includes("record(elementsChange, appStateChange) {")
        ? ["record(elementsChange, appStateChange) {",
           "record(elementsChange, appStateChange) { if (isSelectionOnlyChange(elementsChange, appStateChange)) return;"]
        : code.includes("record(o,t){let r=Pu.create(t,o);")
        ? ["record(o,t){let r=Pu.create(t,o);",
           "record(o,t){if(isSelectionOnlyChange(o,t))return;let r=Pu.create(t,o);"]
        : null;
      if (record) return { code: isSelectionOnlyChange.toString() + "\n" + code.replace(record[0], record[1]), map: null };
      if (!code.includes("redrawTextBoundingBoxes")) return null;
      const minified = "Ue.redrawTextBoundingBoxes(r,o),r=Ue.reorderElements(r,o,i),Ue.redrawBoundArrows(r,o)";
      const readable = "_ElementsChange.redrawTextBoundingBoxes(nextElements, changedElements);";
      let result = code;
      if (code.includes(minified)) {
        result = code.replace(minified,
          "(()=>{const keep=hasCompleteRigidTransform(t,r,o,this)||hasCompleteCenteredTextEdit(t,r,o,this)||hasCompleteContainerResize(t,r,o,this);if(!keep)Ue.redrawTextBoundingBoxes(r,o);r=Ue.reorderElements(r,o,i);if(!keep)Ue.redrawBoundArrows(r,o)})()");
      } else if (code.includes(readable)) {
        result = code.replace(readable,
          "const keep = hasCompleteRigidTransform(elements, nextElements, changedElements, this) || hasCompleteCenteredTextEdit(elements, nextElements, changedElements, this) || hasCompleteContainerResize(elements, nextElements, changedElements, this);\nif (!keep) " + readable)
          .replace("_ElementsChange.redrawBoundArrows(nextElements, changedElements);",
            "if (!keep) _ElementsChange.redrawBoundArrows(nextElements, changedElements);");
      } else {
        this.error("Excalidraw history changed; review the 0.18.1 rigid-transform patch before updating the dependency.");
      }
      return {code: hasCompleteRigidTransform.toString() + "\n" + hasCompleteCenteredTextEdit.toString() + "\n" + hasCompleteContainerResize.toString() + "\n" + result, map: null};
    },
  };
}
