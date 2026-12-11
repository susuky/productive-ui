import { useCallback, useEffect, useMemo, useState, type SetStateAction } from "react";
import { setLocalPreference } from "./localPreference";
import type { SecondaryState } from "../components/SecondaryNote";

export type EditorPane = SecondaryState & { key: string; pinned: boolean };
export type WorkspaceMode = "browse" | "write" | "research" | "compare" | "graph";
export interface WorkspaceLayout {
  navHidden: boolean; listHidden: boolean; focusMode: boolean;
  navWidth: number; listWidth: number; headerCollapsed: boolean;
  splitDirection: "horizontal" | "vertical"; paneSizes: number[];
  editorPanes: EditorPane[]; mobilePane: string;
  panel: string; panelWidth: number; sidePeekWidth: number | null; pinnedContext: { id: string; title: string } | null;
}
const key = "kanso-workspace-layout";
function readLayout(): WorkspaceLayout {
  const defaults: WorkspaceLayout = {
    navHidden: localStorage.getItem("kanso-nav-hidden") === "true",
    listHidden: localStorage.getItem("kanso-list-hidden") !== "false",
    focusMode: false, headerCollapsed: localStorage.getItem("kanso-header-collapsed") === "true",
    navWidth: Number(localStorage.getItem("kanso-nav-width")) || 216,
    listWidth: Number(localStorage.getItem("kanso-list-width")) || 352,
    splitDirection: localStorage.getItem("kanso-split-direction") === "vertical" ? "vertical" : "horizontal",
    paneSizes: [], editorPanes: [], mobilePane: "primary", panel: "", panelWidth: 340, sidePeekWidth: null, pinnedContext: null,
  };
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "null");
    if (saved) return { ...defaults, ...saved, editorPanes: (saved.editorPanes || []).filter((pane: EditorPane) => pane.id && pane.key) };
    const secondary = JSON.parse(localStorage.getItem("kanso-secondary-pane") || "null");
    if (secondary?.id && secondary.mode === "split") defaults.editorPanes = [{ ...secondary, key: "reference-1", pinned: true }];
  } catch { /* Empty preferences start with the standard reading layout. */ }
  return defaults;
}
export function useWorkspaceLayout() {
  const [layout, setLayout] = useState(readLayout);
  const setField = useCallback(<K extends keyof WorkspaceLayout>(field: K, action: SetStateAction<WorkspaceLayout[K]>) => {
    setLayout(previous => ({ ...previous, [field]: typeof action === "function" ? (action as (value: WorkspaceLayout[K]) => WorkspaceLayout[K])(previous[field]) : action }));
  }, []);
  useEffect(() => { setLocalPreference(key, JSON.stringify(layout)); }, [layout]);
  const setters = useMemo(() => ({
    setNavHidden: (value: SetStateAction<boolean>) => setField("navHidden", value),
    setListHidden: (value: SetStateAction<boolean>) => setField("listHidden", value),
    setFocusMode: (value: SetStateAction<boolean>) => setField("focusMode", value),
    setHeaderCollapsed: (value: SetStateAction<boolean>) => setField("headerCollapsed", value),
    setNavWidth: (value: SetStateAction<number>) => setField("navWidth", value),
    setListWidth: (value: SetStateAction<number>) => setField("listWidth", value),
    setSplitDirection: (value: SetStateAction<"horizontal" | "vertical">) => setField("splitDirection", value),
    setEditorPanes: (value: SetStateAction<EditorPane[]>) => setField("editorPanes", value),
    setPaneSizes: (value: SetStateAction<number[]>) => setField("paneSizes", value),
    setMobilePane: (value: SetStateAction<string>) => setField("mobilePane", value),
    setPanel: (value: SetStateAction<string>) => setField("panel", value),
    setPanelWidth: (value: SetStateAction<number>) => setField("panelWidth", value),
    setSidePeekWidth: (value: SetStateAction<number | null>) => setField("sidePeekWidth", value),
    setPinnedContext: (value: SetStateAction<WorkspaceLayout["pinnedContext"]>) => setField("pinnedContext", value),
  }), [setField]);
  return { ...layout, ...setters, layout, setLayout };
}
