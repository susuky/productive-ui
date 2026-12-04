import { setLocalPreference } from "./localPreference";
import { useEffect, useRef, useState } from "react";
import { tabSummary, type NoteTab } from "./workspaceNotes";

export type OpenMode = "current" | "new" | "initial" | "history" | "replace";
type Session = {
  tabs: NoteTab[];
  recent: NoteTab[];
  closed?: NoteTab[];
  current: string;
};
const storageKey = "kanso-workspace-tabs";

function restoreSession(): Session {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
    if (saved && Array.isArray(saved.tabs) && Array.isArray(saved.recent))
      return saved;
  } catch {
    /* An earlier session may have ended before the write completed. */
  }
  return { tabs: [], recent: [], current: "" };
}

function browserStep() {
  return typeof history.state?.kansoStep === "number"
    ? history.state.kansoStep
    : 0;
}

export function useWorkspaceTabs() {
  const [session, setSession] = useState<Session>(restoreSession);
  const currentSession = useRef(session);
  const [step, setStep] = useState(browserStep);
  const [lastStep, setLastStep] = useState(() =>
    history.state?.kansoStep == null
      ? 0
      : Number(sessionStorage.getItem("kanso-last-step") || browserStep()),
  );
  useEffect(() => {
    setLocalPreference(storageKey, JSON.stringify(session));
  }, [session]);

  function save(next: Session) {
    currentSession.current = next;
    setSession(next);
  }

  function visit(note: NoteTab, mode: OpenMode) {
    note = tabSummary(note);
    const old = currentSession.current;
    const tabs = [...old.tabs];
    const position = tabs.findIndex((tab) => tab.id === note.id);
    const activeIndex = tabs.findIndex((tab) => tab.id === old.current);
    if (position >= 0) tabs[position] = note;
    else if (activeIndex >= 0 && mode !== "new" && mode !== "initial")
      tabs[activeIndex] = note;
    else tabs.splice(activeIndex < 0 ? tabs.length : activeIndex + 1, 0, note);
    const recent = [
      note,
      ...old.recent.filter((tab) => tab.id !== note.id),
    ].slice(0, 36);
    const closed = old.closed?.filter((tab) => tab.id !== note.id);
    save({ tabs, recent, closed, current: note.id });
  }

  function updateNote(note: NoteTab) {
    const { id, title, notebook_id, kind } = note;
    const old = currentSession.current;
    const update = (tab: NoteTab) =>
      tab.id === id &&
      (tab.title !== title ||
        tab.notebook_id !== notebook_id ||
        tab.kind !== kind ||
        tab.trashed !== note.trashed ||
        tab.favorite !== note.favorite ||
        tab.icon !== note.icon ||
        tab.updated_at !== note.updated_at)
        ? tabSummary(note)
        : tab;
    const tabs = old.tabs.map(update);
    const recent = old.recent.map(update);
    if (
      tabs.some((tab, i) => tab !== old.tabs[i]) ||
      recent.some((tab, i) => tab !== old.recent[i])
    )
      save({ ...old, tabs, recent });
  }

  function close(id: string) {
    const old = currentSession.current;
    const i = old.tabs.findIndex((tab) => tab.id === id);
    if (i === -1 || old.tabs.length === 1) return;
    const tabs = old.tabs.filter((tab) => tab.id !== id);
    const current =
      old.current === id ? tabs[Math.min(i, tabs.length - 1)].id : old.current;
    const closed = [...(old.closed || []), old.tabs[i]].slice(-12);
    save({ ...old, tabs, current, closed });
    return old.current === id ? current : undefined;
  }

  function closeMany(ids: string[]) {
    const old = currentSession.current, removing = new Set(ids);
    let tabs = old.tabs.filter(tab => !removing.has(tab.id));
    if (!tabs.length) tabs = old.tabs.filter(tab => tab.id === old.current);
    const removed = old.tabs.filter(tab => !tabs.some(remaining => remaining.id === tab.id));
    if (!removed.length) return;
    const current = tabs.some(tab => tab.id === old.current) ? old.current : tabs[0].id;
    save({ ...old, tabs, current, closed: [...(old.closed || []), ...removed].slice(-12) });
    return current === old.current ? undefined : current;
  }

  function forget(ids: Set<string>) {
    const old = currentSession.current;
    const keep = (tab: NoteTab) => !ids.has(tab.id);
    const tabs = old.tabs.filter(keep), recent = old.recent.filter(keep), closed = old.closed?.filter(keep);
    const current = ids.has(old.current) ? "" : old.current;
    if (tabs.length !== old.tabs.length || recent.length !== old.recent.length || closed?.length !== old.closed?.length || current !== old.current)
      save({ tabs, recent, closed, current });
  }

  function address(url: string, mode: OpenMode) {
    const previous = browserStep();
    if (mode === "history") {
      setStep(previous);
      return;
    }
    if (
      mode === "initial" ||
      mode === "replace" ||
      history.state?.kansoStep == null
    ) {
      history.replaceState({ ...history.state, kansoStep: previous }, "", url);
      setStep(previous);
    } else if (location.pathname + location.search !== url) {
      const next = previous + 1;
      const fromList =
        new URLSearchParams(location.search).get("view") === "list";
      const previousAddress = new URLSearchParams(location.search);
      const fromDesk = previousAddress.get("view") === "home";
      const fromNote = !previousAddress.has("view") ? previousAddress.get("note") : null;
      history.pushState({ kansoStep: next, fromList, fromDesk, fromNote }, "", url);
      setStep(next);
      setLastStep(next);
      sessionStorage.setItem("kanso-last-step", String(next));
    }
  }

  return {
    ...session,
    visit,
    restore: (tabs: NoteTab[], current: string) => save({ ...currentSession.current, tabs: tabs.map(tabSummary), current }),
    updateNote,
    close,
    closeMany,
    forget,
    lastClosed: session.closed?.at(-1),
    address,
    canBack: step > 0,
    canForward: step < lastStep,
  };
}
