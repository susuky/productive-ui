import { Fragment, useRef, type CSSProperties, type ReactNode } from "react";
import { Columns2, FileText, Focus, GitCompareArrows, Network, PanelLeft, PanelRight } from "lucide-react";
import type { EditorPane, WorkspaceMode } from "../lib/useWorkspaceLayout";
import "./workspace-layout.css";

export function WorkspaceModeMenu({ mode, onSelect, navHidden, listHidden, onNav, onList, onSave, embedded = false }: {
  mode: WorkspaceMode; onSelect: (mode: WorkspaceMode) => void; navHidden: boolean; listHidden: boolean;
  onNav: () => void; onList: () => void; onSave: () => void; embedded?: boolean;
}) {
  const modes = [
    { id: "browse" as const, label: "瀏覽", icon: Columns2 },
    { id: "write" as const, label: "專注寫作", icon: Focus },
    { id: "research" as const, label: "研究", icon: PanelRight },
    { id: "compare" as const, label: "並排比較", icon: GitCompareArrows },
    { id: "graph" as const, label: "圖譜探索", icon: Network },
  ];
  const current = modes.find(item => item.id === mode)!;
  return <details className={"workspace-mode-menu" + (embedded ? " is-embedded" : "")}>
    <summary aria-label="工作模式" title="工作模式"><current.icon size={16}/><span>{embedded ? "工作模式" : current.label}</span>{embedded && <small>{current.label}</small>}</summary>
    <div className="workspace-mode-options" role="menu" aria-label="工作模式" onClick={event => {
      if ((event.target as HTMLElement).closest("button")) event.currentTarget.closest("details")?.removeAttribute("open");
    }}>
      {modes.map(item => <button key={item.id} role="menuitemradio" aria-checked={mode === item.id} onClick={() => onSelect(item.id)}><item.icon size={16}/>{item.label}</button>)}
      <hr/>
      <button role="menuitem" onClick={onNav}><PanelLeft size={16}/>{navHidden ? "顯示導覽" : "隱藏導覽"}</button>
      <button role="menuitem" onClick={onList}><FileText size={16}/>{listHidden ? "顯示筆記清單" : "隱藏筆記清單"}</button>
      <button role="menuitem" onClick={onSave}><Columns2 size={16}/>儲存與開啟排列</button>
    </div>
  </details>;
}

export default function WorkspaceEditors({ children, panes, direction, sizes, onSizes, compact, selected, onSelect, title, paneTitle, renderPane, hidden = false, focusMode = false }: {
  children: ReactNode; panes: EditorPane[]; direction: "horizontal" | "vertical"; sizes: number[];
  onSizes: (value: number[]) => void; compact: boolean; selected: string; onSelect: (key: string) => void;
  title: string; paneTitle: (pane: EditorPane) => string; renderPane: (pane: EditorPane) => ReactNode;
  hidden?: boolean; focusMode?: boolean;
}) {
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef<{index:number;start:number;total:number;values:number[]} | null>(null);
  const values = panes.length && sizes.length === panes.length + 1 ? sizes : Array.from({length:panes.length+1}, () => 100/(panes.length+1));
  const mobileSelected = !focusMode && panes.some(pane => pane.key === selected) ? selected : "primary";
  function resize(index: number, delta: number, source = values) {
    const next = [...source], sum = next[index]+next[index+1], minimum = Math.min(12,sum/3);
    next[index] = Math.max(minimum,Math.min(sum-minimum,next[index]+delta));
    next[index+1] = sum-next[index]; onSizes(next);
  }
  const columns = focusMode ? "minmax(0,1fr)" : values.map((value,index) => (index ? "7px " : "") + "minmax(0,"+value+"fr)").join(" ");
  return <div className={"workspace-editors " + direction + (compact ? " compact" : "")} hidden={hidden} style={hidden ? {display:"none"} : undefined}>
    {compact && !focusMode && panes.length > 0 && <nav className="workspace-pane-tabs" aria-label="開啟的窗格">
      <button aria-pressed={mobileSelected === "primary"} onClick={() => onSelect("primary")}>{title}</button>
      {panes.map(pane => <button key={pane.key} aria-pressed={mobileSelected === pane.key} onClick={() => onSelect(pane.key)}>{paneTitle(pane)}</button>)}
    </nav>}
    <div ref={track} className="workspace-editor-track" style={{ [direction === "horizontal" ? "gridTemplateColumns" : "gridTemplateRows"]: columns } as CSSProperties}>
      <div className="workspace-editor-slot" hidden={compact && mobileSelected !== "primary"}>{children}</div>
      {panes.map((pane,index) => <Fragment key={pane.key}>
        <div className="split-divider" hidden={focusMode} style={focusMode ? {display:"none"} : undefined} role="separator" tabIndex={0} aria-label={"調整窗格 " + (index+1) + " 大小"}
          aria-orientation={direction === "horizontal" ? "vertical" : "horizontal"} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(values[index])}
          onDoubleClick={() => onSizes([])}
          onPointerDown={event => { event.preventDefault(); const rect=track.current!.getBoundingClientRect(); drag.current={index,start:direction==="horizontal"?event.clientX:event.clientY,total:direction==="horizontal"?rect.width:rect.height,values}; event.currentTarget.setPointerCapture(event.pointerId); }}
          onPointerMove={event => { if(!drag.current||!event.currentTarget.hasPointerCapture(event.pointerId))return; const d=drag.current;resize(d.index,((direction==="horizontal"?event.clientX:event.clientY)-d.start)/d.total*100,d.values); }}
          onPointerUp={event => { drag.current=null;event.currentTarget.releasePointerCapture(event.pointerId); }}
          onPointerCancel={() => {drag.current=null;}}
          onKeyDown={event => {if(["ArrowLeft","ArrowUp","ArrowRight","ArrowDown"].includes(event.key)){event.preventDefault();resize(index,["ArrowLeft","ArrowUp"].includes(event.key)?-3:3);}}}/>
        <div className="workspace-editor-slot" hidden={focusMode || (compact && mobileSelected !== pane.key)}>{renderPane(pane)}</div>
      </Fragment>)}
    </div>
  </div>;
}
