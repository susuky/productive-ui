import {
  applyEdits, clonedInitializers, duplicateHtmlFragment, duplicateStyleEdits, removedInitializers, sourceTree,
} from "./html-source.mjs";

export const exerciseSection = (question) => question.section_id || question.section || "";

export function assignExerciseSection(question, sectionId) {
  const next = { ...question };
  const fields = ["section_id", "section"].filter((field) => field in question);
  for (const field of fields.length ? fields : ["section_id"]) {
    if (sectionId) next[field] = sectionId;
    else delete next[field];
  }
  return next;
}

function sectionTargets(section) {
  const ids = new Set(["section-" + section.id]), exercises = new Set(), names = new Set();
  for (const { attrs } of sourceTree(section.html || "").nodes) {
    if (attrs.id) ids.add(attrs.id);
    if (attrs["data-exercise"]) exercises.add(attrs["data-exercise"]);
    if (attrs.type === "radio" && attrs.name) names.add(attrs.name);
  }
  return { ids, exercises, names };
}

function inheritedCopies(section, ids, exercises) {
  const local = { ids: { ...ids }, exercises: { ...exercises } };
  const copies = [];
  for (const prior of section.kansoBindings || []) {
    const inherited = {};
    for (const key of ["ids", "exercises"]) {
      const mapped = {};
      for (const [original, value] of Object.entries(prior[key] || {})) if (Object.hasOwn(local[key], value)) {
        mapped[original] = local[key][value];
        delete local[key][value];
      }
      if (Object.keys(mapped).length) inherited[key] = mapped;
    }
    if (Object.keys(inherited).length) copies.push(inherited);
  }
  const authored = Object.fromEntries(Object.entries(local).filter(([, map]) => Object.keys(map).length));
  if (Object.keys(authored).length) copies.push(authored);
  return copies;
}

export function courseReservedIds(lesson) {
  const used = new Set([...(lesson.kansoRemovedBindings?.ids || []), ...(lesson.kansoRemovedBindings?.exercises || [])]);
  for (const section of lesson.sections) {
    const { ids, names, exercises } = sectionTargets(section);
    for (const value of [...ids, ...names, ...exercises]) used.add(value);
  }
  for (const question of lesson.exercises || []) if (question.id != null) used.add(String(question.id));
  return used;
}

export function duplicateCourseSection(lesson, sectionId, newId, resourceOptions = {}) {
  const at = lesson.sections.findIndex((section) => section.id === sectionId);
  if (at < 0) return lesson;
  const source = lesson.sections[at];
  const used = courseReservedIds(lesson);
  used.add("section-" + newId);
  const questions = lesson.exercises || [];
  let nextNumericId = Math.max(0, ...questions.map(({ id }) => typeof id === "number" ? id : 0)) + 1;
  const exerciseIds = new Map();
  const exercises = questions.flatMap((question) => {
    if (exerciseSection(question) !== sectionId) return [question];
    const copy = assignExerciseSection(structuredClone(question), newId);
    if (typeof question.id === "number") copy.id = nextNumericId++;
    else if (typeof question.id === "string" && question.id) {
      let value = question.id + "-copy", number = 2;
      while (used.has(value)) value = question.id + "-copy-" + number++;
      copy.id = value;
    } else copy.id = crypto.randomUUID();
    used.add(String(copy.id));
    if (question.id != null) exerciseIds.set(String(question.id), String(copy.id));
    return [question, copy];
  });
  const cloned = duplicateHtmlFragment(source.html || "", {
    ...resourceOptions, preserveExternalScripts: true, reservedIds: used, idMap: { ["section-" + sectionId]: "section-" + newId },
    exerciseIds: Object.fromEntries(exerciseIds),
  });
  const copy = {
    ...source, id: newId, title: source.title + "（副本）", html: cloned.html,
    kansoBindings: inheritedCopies(source, cloned.ids, cloned.exerciseIds),
  };
  return {
    ...lesson, sections: [...lesson.sections.slice(0, at + 1), copy, ...lesson.sections.slice(at + 1)],
    ...(lesson.exercises ? { exercises } : {}),
  };
}

export function removeCourseSection(lesson, sectionId) {
  const section = lesson.sections.find((item) => item.id === sectionId);
  if (!section) return lesson;
  const sections = lesson.sections.filter((item) => item !== section);
  const removed = sectionTargets(section);
  for (const question of lesson.exercises || [])
    if (exerciseSection(question) === sectionId && question.id != null) removed.exercises.add(String(question.id));
  // Shared IDs in older handouts still refer to their surviving element.
  for (const other of sections) {
    const remaining = sectionTargets(other);
    for (const key of ["ids", "exercises"]) for (const value of remaining[key]) removed[key].delete(value);
  }
  for (const key of ["ids", "exercises"]) {
    for (const copy of section.kansoBindings || [])
      for (const value of Object.values(copy[key] || {})) removed[key].delete(value);
    for (const value of lesson.kansoRemovedBindings?.[key] || []) removed[key].add(value);
  }
  return { ...lesson, sections,
    ...(lesson.exercises ? { exercises: lesson.exercises.filter((question) => exerciseSection(question) !== sectionId) } : {}),
    ...(removed.ids.size || removed.exercises.size ? { kansoRemovedBindings: {
      ...(removed.ids.size ? { ids: [...removed.ids] } : {}), ...(removed.exercises.size ? { exercises: [...removed.exercises] } : {}),
    } } : {}),
  };
}

export function sectionStructure(lesson, sectionId) {
  return {
    bindings: lesson.sections.find((section) => section.id === sectionId)?.kansoBindings,
    removed: lesson.kansoRemovedBindings,
    exercises: lesson.exercises,
  };
}

// The record undo stack and the HTML editor's Yjs undo share these three values.
export function applySectionDraft(lesson, sectionId, html, state) {
  const sections = lesson.sections.map((section) => {
    if (section.id !== sectionId) return section;
    const next = { ...section, html };
    if (state.bindings?.length) next.kansoBindings = state.bindings;
    else delete next.kansoBindings;
    return next;
  });
  const next = { ...lesson, sections };
  if (state.removed) next.kansoRemovedBindings = state.removed;
  else delete next.kansoRemovedBindings;
  if (state.exercises) next.exercises = state.exercises;
  else delete next.exercises;
  return next;
}

export function courseBlockStructure(lesson, sectionId, after, change) {
  const section = lesson.sections.find((item) => item.id === sectionId);
  const state = sectionStructure(lesson, sectionId);
  const { ids, exerciseIds } = change;
  if (change.kind === "duplicate") {
    state.bindings = [...(state.bindings || []), ...inheritedCopies(section, ids, exerciseIds)];
    if (Object.keys(exerciseIds).length && state.exercises) {
      state.exercises = state.exercises.flatMap((question) => {
        const next = exerciseIds[question.id];
        if (!next || exerciseSection(question) && exerciseSection(question) !== sectionId) return [question];
        return [question, { ...assignExerciseSection(structuredClone(question), sectionId), id: next }];
      });
    }
    return state;
  }
  const removed = { ids: new Set(Object.keys(ids)), exercises: new Set(Object.keys(exerciseIds)) };
  // Keep a shared target alive if another chapter or another form still defines it.
  for (const other of lesson.sections) {
    const targets = sectionTargets(other.id === sectionId ? { ...other, html: after } : other);
    for (const key of ["ids", "exercises"]) for (const value of targets[key]) removed[key].delete(value);
  }
  if (state.exercises && removed.exercises.size)
    state.exercises = state.exercises.filter((q) => !removed.exercises.has(String(q.id)) || exerciseSection(q) && exerciseSection(q) !== sectionId);
  const authored = { ids: new Set(removed.ids), exercises: new Set(removed.exercises) };
  if (state.bindings) state.bindings = state.bindings.flatMap((prior) => {
    const copy = {};
    for (const key of ["ids", "exercises"]) {
      const keep = Object.entries(prior[key] || {}).filter(([, value]) => {
        authored[key].delete(value);
        return !removed[key].has(value);
      });
      if (keep.length) copy[key] = Object.fromEntries(keep);
    }
    return Object.keys(copy).length ? [copy] : [];
  });
  if (authored.ids.size || authored.exercises.size) {
    state.removed = {};
    for (const key of ["ids", "exercises"]) {
      for (const value of lesson.kansoRemovedBindings?.[key] || []) authored[key].add(value);
      if (authored[key].size) state.removed[key] = [...authored[key]];
    }
  }
  return state;
}

export function hasCourseStructure(lesson) {
  return Boolean(lesson.kansoRemovedBindings || lesson.sections?.some((section) => section.kansoBindings?.length));
}

export function courseProjection(lesson, sectionId) {
  const sections = lesson.sections || [];
  const selected = sectionId ? sections.find((section) => section.id === sectionId) : null;
  const removed = { ids: new Set(lesson.kansoRemovedBindings?.ids), exercises: new Set(lesson.kansoRemovedBindings?.exercises) };
  let visible;
  if (selected) {
    const targets = sectionTargets(selected);
    visible = { ids: [...targets.ids], exercises: [...targets.exercises] };
    // Full reader scripts may also initialize controls belonging to another chapter.
    for (const section of sections) if (section !== selected) {
      const other = sectionTargets(section);
      for (const key of ["ids", "exercises"])
        for (const value of other[key]) if (!targets[key].has(value)) removed[key].add(value);
    }
    for (const key of ["ids", "exercises"])
      for (const value of targets[key]) removed[key].delete(value);
  }
  return {
    copies: (selected ? [selected] : sections).flatMap((section) => section.kansoBindings || []),
    removed: { ids: [...removed.ids], exercises: [...removed.exercises] },
    ...(visible ? { visible } : {}),
  };
}

const entries = (value) => new Map(Object.entries(value || {}));
const identity = (values) => new Map((values || []).map((value) => [value, value]));
const deleted = (values) => new Map((values || []).map((value) => [value, value + "-removed"]));

export function courseAssetSource(source, kind, projection, fragmentInitializer = false) {
  if (!projection) return source;
  const { copies = [], removed = {}, visible = {} } = projection;
  if (kind === "css") {
    let css = source;
    for (const copy of copies)
      css = applyEdits(css, duplicateStyleEdits(css, entries(copy.ids), entries(copy.exercises)));
    return css;
  }
  let code;
  if (fragmentInitializer) {
    // Reader setup creates the full page. The chapter preview already supplies its own reader.
    code = clonedInitializers(source, identity(visible.ids), identity(visible.exercises), false, true);
  } else {
    code = removed.ids?.length || removed.exercises?.length
      ? applyEdits(source, removedInitializers(source, deleted(removed.ids), deleted(removed.exercises))) : source;
  }
  for (const copy of copies) {
    const extra = clonedInitializers(source, entries(copy.ids), entries(copy.exercises));
    if (extra) code += "\n;(()=>{\n" + extra + "\n})();";
  }
  return code;
}
