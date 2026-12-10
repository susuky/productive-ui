import { flushSync } from "react-dom";
import ActiveSuggestionMenu from "./ActiveSuggestionMenu";
import { retainDocumentUndo, runDocumentHistory } from "../lib/documentUndo";
import { Paperclip, Film, Music } from "lucide-react";
import LocalizedSuggestionMenu, { groupSuggestions } from "./LocalizedSuggestionMenu";
import { getFormatLocale } from "../lib/i18n";
import { useAnchoredPopover } from "../lib/useAnchoredPopover";
import { t as uiText, useLocale } from "../lib/i18n";
import GraphLinkForm from "./GraphLinkForm";
import { relationLabels } from "../lib/knowledgeRelations";
import { StructuredDialog } from "./StructuredDialog";
import { listExcerpt } from "../lib/workspaceNotes";
import { legacyBlockId } from "../../shared/block-identity.mjs";
import { embeddedNoteCache, freshEmbeddedNote, rememberEmbeddedNote, preparedDatabaseEditor, loadDatabaseEditor } from "../lib/workspaceOpening";
import FormattingMore from "./FormattingMore";
import { downloadFileAttachment, fileAttachmentSpec, imageAttachmentSpec } from "./FileAttachment";
import { checklistItemSpec } from "./ChecklistItem";
import DatabaseCreate from "./DatabaseCreate";
import { useEditorActions, dateFromQuery } from "./EditorActions";
import { EditorContentContext as Context, BlockReferenceTrail, type MathCursor, type EditorContextValue as EditorContext } from "./EditorContentContext";
import { richInlineSpecs, richBlockSpecs, richCodeBlockSpec, EditableReference } from "./EditorRichContent";
import { codeSyntaxHighlighting } from "../lib/codeLanguages";
import { notionInputRules, pasteMath, installEditorParity, selectEditorBlocks, selectedEditorBlocks, convertEditorBlocks, duplicateEditorBlocks, editorColors } from "../lib/editorParity";
import { uuidv4 } from "lib0/random";
import {
  useEffect,
  useLayoutEffect,
  useId,
  lazy,
  useMemo,
  useRef,
  useState,
  createContext,
  useContext,
} from "react";
import {
  BlockNoteEditor,
  BlockNoteSchema,
  blockHasType,
  createExtension,
  defaultBlockSpecs,
  defaultInlineContentSpecs,
  filterSuggestionItems,
  insertOrUpdateBlockForSlashMenu,
} from "@blocknote/core";
import { isComposingKey } from "../lib/keyboard";
import { AllSelection, Plugin, TextSelection } from "@tiptap/pm/state";
import { absolutePositionToRelativePosition, initProseMirrorDoc, relativePositionToAbsolutePosition, ySyncPlugin, ySyncPluginKey } from "y-prosemirror";
import type { RelativePosition, XmlFragment } from "yjs";
import { getDefaultSlashMenuItems, SideMenuExtension, SuggestionMenu } from "@blocknote/core/extensions";
import { editorStyleSpecs } from "../../server/block-styles.mjs";
import { createEditorDictionary } from "../lib/i18n-editors";
import { blocksToYXmlFragment, withCollaboration, yXmlFragmentToBlocks } from "@blocknote/core/yjs";
import {
  createReactBlockSpec,
  EmojiPickerController,
  useCreateBlockNote,
  getDefaultReactSlashMenuItems,
  FormattingToolbar,
  FormattingToolbarController,
  SideMenuController, SideMenu, AddBlockButton, DragHandleMenu, RemoveBlockItem, BlockColorsItem, TableRowHeaderItem, TableColumnHeaderItem, useBlockNoteEditor, useExtensionState, useComponentsContext, useExtension, useDictionary, usePortalElement,
  getFormattingToolbarItems,
  useSelectedBlocks,
} from "@blocknote/react";
import { BlockNoteView } from "@blocknote/mantine";
import HtmlPreview from "./HtmlPreview";
import DocumentConflicts from "./DocumentConflicts";
import FeatureBoundary from "./FeatureBoundary";
import { ColumnsMarker, ColumnMarker, moveLayoutBlock } from "./ColumnLayout";
import { columnStructureExtension, parallelBlock } from "../lib/columnLayout";
import { documentTaskLinks } from "../lib/documentTaskLinks";
import ReferencePicker, { BlockTargetPicker } from "./ReferencePicker";
import ReferenceBlocks from "./ReferenceBlocks";
import NoteIcon from "./NoteIcon";
import { ContextMenu, useContextMenu, type ContextMenuItem } from "./ContextMenu";
import { copyText } from "../lib/copyText";
import { copyEditorContent, pasteEditorHTML, pasteEditorFiles, pasteEditorPlainText, copyEditorPlainText, pasteEditorRichTextIntoEmptyDocument } from "../lib/editorClipboard";
import { useTextPaste } from "./TextPasteDialog";
import "./editor-context-menus.css";
import { blockText as textOf, documentBlocks, documentHeadingEvent } from "../lib/documentOutline";
import "./Knowledge.css";
import "./MarkdownEditor.css";
import {
  ExternalLink,
  Download,
  Link2,
  Braces,
  Sigma,
  Network,
  Lightbulb,
  Table2,
  ArrowUpRight,
  Hash, Presentation,
  ChevronDown,
  List, Pilcrow, Heading1, Heading2, Heading3, Heading4,
  FileText as FileTextIcon, Sparkles, GripVertical, Columns2, Bold, Italic, ListTodo, Quote, Image, Undo2, Redo2, Plus, X, MoreHorizontal, Copy, Clipboard, Scissors, Trash2, ArrowUp, ArrowDown,
} from "lucide-react";
import { api, type Note } from "../lib/api";
import { currentMember, mentionMember, type WorkspaceMember } from "../lib/workspaceMembers";
import { internalNoteLink } from "../lib/internalNoteLinks";
import { resolveBlockTarget, copyBlocksWithNewIds } from "../lib/blockIdentity";
import { setLocalPreference } from "../lib/localPreference";
import { colorForName, getCollab, retainCollab, useCollabSession } from "../lib/collab";
import { uploadNoteAttachment } from "../lib/noteAttachment";
import "@blocknote/core/fonts/inter.css";
import "@blocknote/mantine/style.css";
import "katex/dist/katex.min.css";

// Keep statistics available without making selection tools depend on text length.
function SelectionStatistics({ text }: { text: string }) {
  const id = useId(), trigger = useRef<HTMLButtonElement>(null), panel = useRef<HTMLDivElement>(null);
  const popover = useAnchoredPopover(trigger, panel, 260);
  const words = Array.from(new Intl.Segmenter(getFormatLocale(), { granularity: "word" }).segment(text)).filter(part => part.isWordLike).length;
  const count = words + " " + uiText("字詞 ·") + " " + Array.from(text).length + " " + uiText("字元");
  return <div className="kanso-selection-stats">
    <button type="button" ref={trigger} className="kanso-selection-stats-button" aria-label={count} title={count}
      popoverTarget={id} onMouseDown={event => event.preventDefault()}><Hash size={17} aria-hidden="true"/></button>
    <div ref={panel} id={id} popover="auto" className="kanso-selection-count" role="status" onToggle={popover.onToggle}>{count}</div>
  </div>;
}

function DownloadSelectedFile({ onError }: { onError: (message: string) => void }) {
  useLocale();
  const editor = useBlockNoteEditor(), selected = useSelectedBlocks(editor);
  const Components = useComponentsContext()!, dictionary = useDictionary();
  const [busy, setBusy] = useState(false);
  const block = selected.length === 1 ? selected[0] : undefined;
  if (!block || !blockHasType(block, editor, block.type, { url: "string" }) || !block.props.url) return null;
  const file = block.props as { url: string; name?: string };
  const labels = dictionary.formatting_toolbar.file_download.tooltip as Record<string, string>;
  const label = labels[block.type] || labels.file;
  async function download() {
    setBusy(true);
    try {
      editor.focus();
      await downloadFileAttachment(file.url, file.name, editor.resolveFileUrl ? source => editor.resolveFileUrl!(source) : undefined);
    } catch (reason) { onError(reason instanceof Error ? reason.message : String(reason)); }
    finally { setBusy(false); }
  }
  return <Components.FormattingToolbar.Button className="bn-button" label={label} mainTooltip={label}
    icon={<Download size={16}/>} isDisabled={busy} onClick={() => { void download(); }}/>;
}

// ProseMirror keeps its hidden node-selection guard on the owner document.
function releaseDocumentSelection(view: any) {
  const input = view.input as { hideSelectionGuard?: EventListener | null };
  if (input.hideSelectionGuard) {
    view.dom.ownerDocument.removeEventListener("selectionchange", input.hideSelectionGuard);
    input.hideSelectionGuard = null;
  }
}
const releaseSelectionGuard = createExtension({
  key: "releaseSelectionGuard",
  prosemirrorPlugins: [new Plugin({
    view(view) { return { destroy() { releaseDocumentSelection(view); } }; },
  })],
});

// Seed the Yjs mapping and choose an actual text/node position before mounting
// sync. Its default first render copies the placeholder paragraph's raw cursor
// offset into the loaded document, which can land outside image-first text.
function documentYSync(fragment: XmlFragment) {
  const mapping = new Map();
  const sync: Plugin = ySyncPlugin(fragment, { mapping });
  const mount = sync.spec.view!;
  sync.spec.view = view => {
    const initial = initProseMirrorDoc(fragment, view.state.schema);
    mapping.clear();
    initial.mapping.forEach((node, type) => mapping.set(type, node));
    const { anchor, head } = view.state.selection;
    const tr = view.state.tr.replaceWith(0, view.state.doc.content.size, initial.doc.content);
    const position = (offset: number) => tr.doc.resolve(Math.min(offset, tr.doc.content.size));
    tr.setSelection(TextSelection.between(position(anchor), position(head)));
    view.dispatch(tr.setMeta("addToHistory", false).setMeta(ySyncPluginKey, { isChangeOrigin: true }));
    return mount(view);
  };
  return createExtension({
    key: "ySync",
    runsBefore: ["default"],
    prosemirrorPlugins: [sync],
  });
}

function stableBlockIdentity(noteId: string, aliases: Record<string,string> = {}) {
  return createExtension({
    key: "stableBlockIdentity",
    prosemirrorPlugins: [new Plugin({
      appendTransaction(transactions, previous, state) {
        if (!transactions.some(transaction => transaction.docChanged)) return null;
        const tr = state.tr;
        let hadRealBlock = false;
        previous.doc.descendants(node => { if (node.type.name === "blockContainer" && node.attrs.id && node.attrs.id !== "initialBlockId") hadRealBlock = true; });
        const loadingLegacy = !hadRealBlock && transactions.some(transaction => transaction.getMeta(ySyncPluginKey)) && !!state.doc.textContent;
        state.doc.descendants((node, position) => {
          if (node.type.name === "blockContainer" && node.attrs.id === "initialBlockId") {
            const id = !hadRealBlock && (aliases.initialBlockId || loadingLegacy)
              ? aliases.initialBlockId || legacyBlockId(noteId, "initialBlockId") : uuidv4();
            tr.setNodeMarkup(position, undefined, { ...node.attrs, id });
          }
        });
        return tr.steps.length ? tr.setMeta("addToHistory", false) : null;
      },
    })],
  });
}

const layoutPointerGuard = createExtension({
  key: "layoutPointerGuard",
  prosemirrorPlugins: [new Plugin({
    props: { handleDOMEvents: { mousedown(_view, event) {
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest("[data-kanso-layout-control]")) return true;
      if (!target || target.closest(".bn-inline-content,input,textarea,button,a,.database-embed")) return false;
      const container = target.matches(".bn-block-outer") ? target.querySelector(":scope > .bn-block") : target.closest(".bn-block");
      const type = container?.querySelector(":scope > .bn-react-node-view-renderer > .bn-block-content")?.getAttribute("data-content-type");
      if (type !== "column" && type !== "columns") return false;
      if (!target.matches(".bn-block-group,.bn-block,.bn-block-outer,.bn-react-node-view-renderer,[data-content-type=column],[data-content-type=columns]")) return false;
      event.preventDefault();
      return true;
    } } },
  })],
});

function LayoutDragMenu() {
  useLocale();
  const editor = useBlockNoteEditor<any, any, any>();
  const block = useExtensionState(SideMenuExtension, { editor, selector: state => state?.block });
  const C = useComponentsContext()!, dict = useDictionary();
  return <DragHandleMenu>
    <RemoveBlockItem>{dict.drag_handle.delete_menuitem}</RemoveBlockItem>
    {block && <><C.Generic.Menu.Item onClick={() => parallelBlock(editor, block.id, "left")}>{uiText("在左側新增並排")}</C.Generic.Menu.Item>
      <C.Generic.Menu.Item onClick={() => parallelBlock(editor, block.id, "right")}>{uiText("在右側新增並排")}</C.Generic.Menu.Item></>}
    {block?.type==="codeBlock"&&<>
      <C.Generic.Menu.Item onClick={()=>void copyText(textOf(block.content))}>{uiText("複製程式碼")}</C.Generic.Menu.Item>
      <C.Generic.Menu.Item onClick={()=>editor.updateBlock(block,{props:{wrap:!block.props.wrap}})}>{block.props.wrap?uiText("關閉自動換行"):uiText("自動換行")}</C.Generic.Menu.Item>
      <C.Generic.Menu.Item onClick={()=>editor.domElement.querySelector('[data-id="'+CSS.escape(block.id)+'"] .kanso-code-block')?.dispatchEvent(new Event("kanso:code-caption"))}>{uiText("說明文字")}</C.Generic.Menu.Item>
    </>}
    <BlockColorsItem>{dict.drag_handle.colors_menuitem}</BlockColorsItem>
    <TableRowHeaderItem>{dict.drag_handle.header_row_menuitem}</TableRowHeaderItem>
    <TableColumnHeaderItem>{dict.drag_handle.header_column_menuitem}</TableColumnHeaderItem>
  </DragHandleMenu>;
}
let activeBlockDrag: { editor: any; id: string; copy?: boolean } | null = null;
function LayoutSideMenu() {
  useLocale();
  const editor = useBlockNoteEditor<any, any, any>();
  const sideMenu = useExtension(SideMenuExtension);
  const block = useExtensionState(SideMenuExtension, { editor, selector: state => state?.block });
  const C = useComponentsContext()!;
  const dict = useDictionary(), portal = usePortalElement();
  return <SideMenu><AddBlockButton/>{block && <span className="layout-block-drag" data-block-id={block.id}>
    <C.Generic.Menu.Root position="left" portalElement={portal} onOpenChange={open => open ? sideMenu.freezeMenu() : sideMenu.unfreezeMenu()}>
      <C.Generic.Menu.Trigger>
        <C.SideMenu.Button label={dict.side_menu.drag_handle_label} draggable className="bn-button"
          icon={<GripVertical size={21} data-test="dragHandle"/>}
          onDragStart={event => {
            const selected=editor.getSelection()?.blocks;
            sideMenu.blockDragStart(event,block);
            if (!["column","columns"].includes(block.type) && !(selected && selected.length>1 && selected.some(item=>item.id===block.id))) {
              activeBlockDrag={editor,id:block.id,copy:event.altKey};
              event.dataTransfer.setData("kanso/block",block.id);
              event.dataTransfer.effectAllowed="copyMove";
            }
          }}
          onDragEnd={() => { activeBlockDrag=null; sideMenu.blockDragEnd(); }}/>
      </C.Generic.Menu.Trigger>
      <LayoutDragMenu/>
    </C.Generic.Menu.Root>
  </span>}</SideMenu>;
}

function findBlock(blocks: any[], id: string): any {
  for (const b of blocks || []) {
    if (b.id === id) return b;
    const found = findBlock(b.children, id);
    if (found) return found;
  }
  return undefined;
}
function MathRender({ block, editor }: any) {
  useLocale();
  const { mathCursor } = useContext(Context);
  const [edit, setEdit] = useState(() => !block.props.formula || mathCursor.current?.id === block.id);
  const [render, setRender] = useState("");
  const input = useRef<HTMLTextAreaElement>(null);
  function remember(field: HTMLTextAreaElement) {
    mathCursor.current = { id: block.id, start: field.selectionStart ?? 0, end: field.selectionEnd ?? 0 };
  }
  function finish() {
    if (mathCursor.current?.id === block.id) mathCursor.current = null;
    setEdit(false);
  }
  useLayoutEffect(() => {
    const cursor = mathCursor.current;
    const field = input.current;
    if (field) {
      field.style.height = "auto";
      field.style.height = Math.max(36, field.scrollHeight) + "px";
    }
    if (edit && field && cursor?.id === block.id && field !== document.activeElement) {
      field.focus({ preventScroll: true });
      field.setSelectionRange(cursor.start, cursor.end);
      remember(field);
    } else if (edit && block.props.formula && cursor?.id !== block.id && field !== document.activeElement) {
      setEdit(false);
    }
  }, [edit, block.id, block.props.formula, mathCursor]);
  useEffect(() => {
    if (!edit) return;
    const leave = (event: PointerEvent) => {
      if (mathCursor.current?.id === block.id && !input.current?.parentElement?.contains(event.target as Node)) finish();
    };
    document.addEventListener("pointerdown", leave, true);
    return () => document.removeEventListener("pointerdown", leave, true);
  }, [edit, block.id, mathCursor]);
  useEffect(() => {
    import("katex").then((k) =>
      setRender(
        k.default.renderToString(block.props.formula || "x^2", {
          throwOnError: false,
          displayMode: true,
          trust: false,
        }),
      ),
    );
  }, [block.props.formula]);
  return (
    <div
      className="math-block"
      contentEditable={false}
      onDoubleClick={() => {
        const end = block.props.formula.length;
        mathCursor.current = { id: block.id, start: end, end };
        setEdit(true);
      }}
    >
      {edit ? (
        <textarea
          ref={input}
          rows={1}
          aria-label={uiText("LaTeX 公式")}
          placeholder={uiText("輸入 LaTeX 公式，Enter 完成，Shift+Enter 換行")}
          value={block.props.formula}
          onFocus={(e) => remember(e.currentTarget)}
          onSelect={(e) => remember(e.currentTarget)}
          onChange={(e) => {
            remember(e.currentTarget);
            editor.updateBlock(block, { props: { formula: e.currentTarget.value } });
          }}
          onBlur={(e) => {
            if (e.relatedTarget) {
              finish();
              return;
            }
            const field = e.currentTarget;
            const cursor = mathCursor.current;
            // A remote BlockNote redraw can move the input and leave focus on <body>.
            requestAnimationFrame(() => {
              if (field.isConnected && cursor?.id === block.id && mathCursor.current?.id === block.id && document.activeElement === document.body) {
                field.focus({ preventScroll: true });
                field.setSelectionRange(cursor.start, cursor.end);
              }
            });
          }}
          onKeyDown={(e) => {
            if ((e.key === "Enter" && !e.shiftKey) || e.key === "Escape") {
              e.preventDefault();
              finish();
            }
          }}
        />
      ) : (
        <div dangerouslySetInnerHTML={{ __html: render }} />
      )}
    </div>
  );
}
function MermaidRender({ block, editor }: any) {
  useLocale();
  const { theme } = useContext(Context);
  const [edit, setEdit] = useState(!block.props.code),
    [svg, setSvg] = useState(""),
    [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    import("mermaid").then(async ({ default: m }) => {
      m.initialize({
        startOnLoad: false,
        securityLevel: "strict",
        theme: theme === "dark" ? "dark" : "neutral",
      });
      try {
        const rendered = await m.render(
          "mermaid-" + uuidv4(),
          block.props.code || "flowchart LR\n A[想法] --> B[筆記]",
        );
        if (active) {
          setSvg(rendered.svg);
          setError("");
        }
      } catch (e: any) {
        if (active) setError(e.message.split("\n")[0]);
      }
    });
    return () => {
      active = false;
    };
  }, [block.props.code, theme]);
  return (
    <div className="mermaid-block" contentEditable={false}>
      {edit ? (
        <textarea
          aria-label={uiText("Mermaid 原始碼")}
          value={block.props.code}
          autoFocus
          onChange={(e) =>
            editor.updateBlock(block, { props: { code: e.target.value } })
          }
          onBlur={(e) => { if (!e.relatedTarget?.closest(".mermaid-block")) setEdit(false); }}
        />
      ) : (
        <div
          onDoubleClick={() => setEdit(true)}
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      )}
      {error && (
        <button className="inline-error" onClick={() => setEdit(true)}>
          {error}
        </button>
      )}
      <button className="block-edit-button" onMouseDown={e => e.preventDefault()} onClick={() => setEdit(value => !value)}>
        {edit ? uiText("預覽") : uiText("編輯")}
      </button>
    </div>
  );
}
function keepBlockPointer(node: HTMLElement | null) {
  const content = node?.closest("[data-content-type]");
  if (!content) return;
  // Native controls handle the press before ProseMirror can select the entire block.
  const stop = (event: Event) => event.stopPropagation();
  content.addEventListener("mousedown", stop);
  return () => content.removeEventListener("mousedown", stop);
}

function ReferenceRender({ block, editor }: any) {
  useLocale();
  const { note: currentNote, notes, open } = useContext(Context);
  const trail = useContext(BlockReferenceTrail);
  const [edit, setEdit] = useState(!block.props.noteId);
  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [blocks, setBlocks] = useState<any[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");
  const { noteId, blockId: referenceBlockId } = block.props;
  const [source, setSource] = useState({ noteId, blockId: referenceBlockId });
  const sourceId = source.noteId, blockId = source.blockId;
  const ownerUpdated = notes.find(note => note.id === sourceId)?.updated_at;
  useEffect(() => {
    let active = true;
    const resolve = () => {
      if (!referenceBlockId) { setSource({noteId,blockId:referenceBlockId}); return; }
      void resolveBlockTarget(noteId, referenceBlockId).then(target => {
        if (active) setSource(target);
      }).catch(() => { if (active) setSource({noteId,blockId:referenceBlockId}); });
    };
    resolve();
    window.addEventListener("kanso:notes-changed", resolve);
    return () => { active = false; window.removeEventListener("kanso:notes-changed", resolve); };
  }, [noteId, referenceBlockId, ownerUpdated]);
  useEffect(() => {
    let active = true, hasLiveContent = false;
    setBlocks([]); setLoaded(false); setExcerpt(""); setTitle(""); setError("");
    if (!sourceId) return;
    const release = retainCollab(sourceId);
    const session = getCollab(sourceId);
    const fragment = session.doc.getXmlFragment("document");
    const update = () => {
      if (!active) return;
      const content = fragment.length ? yXmlFragmentToBlocks(editor, fragment) : [];
      hasLiveContent = true;
      setBlocks(content); setLoaded(true); setError("");
      if (blockId && !findBlock(content, blockId)) {
        void resolveBlockTarget(sourceId, blockId).then(target => {
          if (active && (target.noteId !== sourceId || target.blockId !== blockId)) setSource(target);
        }).catch(() => {});
      }
    };
    api<Note>("/notes/" + encodeURIComponent(sourceId))
      .then(note => {
        if (!active) return;
        setTitle(note.title); setExcerpt(listExcerpt(note));
        if (!hasLiveContent) { setBlocks(note.content?.blocks || []); setLoaded(true); }
      })
      .catch(reason => { if (active && !hasLiveContent) { setError(reason.message); setLoaded(true); } });
    void session.ready.then(update);
    fragment.observeDeep(update);
    return () => { active = false; fragment.unobserveDeep(update); release(); };
  }, [sourceId, blockId, editor]);
  const noteTitle = notes.find(note => note.id === sourceId)?.title || title || uiText("引用筆記");
  if (edit || !noteId) return <ReferencePicker
    notes={notes} noteId={sourceId} title={noteTitle} blockId={blockId} blocks={blocks}
    onPick={id => editor.updateBlock(block, { props: { noteId: id, blockId: "" } })}
    onBlock={id => editor.updateBlock(block, { props: { blockId: id } })}
    onDone={() => setEdit(false)} />;
  const selectedBlock = blockId && findBlock(blocks, blockId);
  const referencedBlocks = blockId ? (selectedBlock ? [selectedBlock] : []) : blocks;
  const key = sourceId + ":" + (blockId || "*");
  const circular = trail.includes(key) || (!blockId && sourceId === currentNote?.id);
  const emptyText = blockId && loaded ? "原區塊已移除" : !loaded ? "載入引用…" : "這篇筆記還沒有內容";
  return <div className="synced-reference ks-reference" contentEditable={false} ref={keepBlockPointer}>
    <button type="button" className="ks-reference-open" onClick={() => open(sourceId, blockId)}>
      <Link2 size={15} aria-hidden="true" /><span>{noteTitle}</span><ArrowUpRight size={14} aria-hidden="true" />
    </button>
    <BlockReferenceTrail.Provider value={[...trail, key]}>
      {circular ? <div className="ks-reference-excerpt">{uiText("循環引用，請開啟來源編輯。")}</div>
        : block.props.editable && !blockId && referencedBlocks.length
          ? <EditableReference noteId={sourceId} blockId={blockId} blocks={blocks} sourceEditor={editor}/>
          : referencedBlocks.length
            ? <div className="ks-reference-rich"><ReferenceBlocks blocks={referencedBlocks} onOpen={open}
                names={new Map(notes.map(note => [note.id, note.title]))}/></div>
            : <div className="ks-reference-excerpt" role={error ? "alert" : undefined}>{error || (!blockId && excerpt) || emptyText}</div>}
    </BlockReferenceTrail.Provider>
    <div className="ks-reference-controls">
      {!circular && <button type="button" aria-pressed={Boolean(block.props.editable)}
        disabled={!referencedBlocks.length} onClick={() => blockId ? open(sourceId, blockId) : editor.updateBlock(block, {props:{editable:!block.props.editable}})}>
        {block.props.editable && !blockId ? uiText("完成編輯") : uiText("編輯來源")}
      </button>}
      <button type="button" aria-label={uiText("編輯引用")} onClick={() => setEdit(true)}>{uiText("更換引用")}</button>
      <button type="button" disabled={!referencedBlocks.length} onClick={() => {
        editor.replaceBlocks([block], copyBlocksWithNewIds(referencedBlocks));
      }}>{uiText("轉為獨立副本")}</button>
    </div>
  </div>;
}
function EmbedRender({ block, editor }: any) {
  useLocale();
  const { notes, open } = useContext(Context);
  const noteId: string = block.props.noteId;
  const target = notes.find((note) => note.id === noteId);
  return (
    <div className="html-embed-block" contentEditable={false}>
      {noteId ? <HtmlPreview key={noteId} noteId={noteId} title={target?.title} revision={target?.updated_at}
        onOpen={() => open(noteId)} />
        : <BlockTargetPicker kind="html" notes={notes}
            onPick={(id) => editor.updateBlock(block, { props: { noteId: id } })} />}
    </div>
  );
}
const LazyDatabaseEditor = lazy(loadDatabaseEditor);
const EmbeddedDatabaseEditor = preparedDatabaseEditor() || LazyDatabaseEditor;
function DatabaseEmbed({ block, editor }: any) {
  useLocale();
  const { note: parent, notes, open } = useContext(Context);
  const [newTitle,setNewTitle] = useState("未命名資料庫"), [creating,setCreating] = useState(false);
  const [data, setData] = useState<Note | null>(() => embeddedNoteCache.get(block.props.noteId) || null);
  const [visible, setVisible] = useState(() => embeddedNoteCache.has(block.props.noteId)), [active, setActive] = useState(() => embeddedNoteCache.has(block.props.noteId)), [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      const inView = entries.some((entry) => entry.isIntersecting);
      setActive(inView);
      if (inView) setVisible(true);
    }, { rootMargin: "240px" });
    const embed = host.current;
    const releasePointer = keepBlockPointer(embed);
    if (embed) observer.observe(embed);
    return () => {
      observer.disconnect();
      releasePointer?.();
    };
  }, []);
  useEffect(() => {
    if (!visible || !block.props.noteId) return;
    const controller = new AbortController();
    const cached = embeddedNoteCache.get(block.props.noteId);
    if (cached) setData(cached);
    else setData(null);
    setError("");
    if (!attempt && cached && freshEmbeddedNote(block.props.noteId)) return;
    const params = new URLSearchParams({ yjs: "1" });
    if (cached?.updated_at && cached.yjs_state) params.set("known", cached.updated_at);
    api<Note & { unchanged?: boolean }>("/notes/" + block.props.noteId + "?" + params, { signal: controller.signal })
      .then((next) => {
        const merged = next.unchanged && cached ? { ...cached, ...next, unchanged: undefined } : next;
        rememberEmbeddedNote(merged);
        setData(merged);
      })
      .catch((error) => { if (error.name !== "AbortError") setError(error.message); });
    return () => controller.abort();
  }, [visible, block.props.noteId, attempt]);
  const sourceLink = <button className="embed-title" type="button" onClick={() => open(block.props.noteId)}>
    <Table2 size={15}/>{data?.title || notes.find((note) => note.id === block.props.noteId)?.title || uiText("資料庫")}<ArrowUpRight size={14}/>
  </button>;
  return <div className="database-embed database-embed-editable" contentEditable={false} ref={host}>
    {block.props.noteId ? <>
      {error ? <>{sourceLink}<div role="alert" className="inline-error">{error} <button onClick={() => setAttempt((value) => value + 1)}>{uiText("重試")}</button></div></> : data && data.id === block.props.noteId
        ? <div className="database-embed-editor"><FeatureBoundary key={data.id} label={uiText("嵌入資料庫")} fallback={<>{sourceLink}<div className="loading-surface">{uiText("開啟資料庫…")}</div></>} wrapError={message=><>{sourceLink}{message}</>}>
          <EmbeddedDatabaseEditor note={data} notes={notes} active={active} embedBlockId={block.id} onOpenNote={open} />
        </FeatureBoundary></div>
        : <>{sourceLink}<div className="database-embed-loading">{visible ? uiText("開啟資料庫…") : uiText("資料庫")}</div></>}
    </> : <>
      {creating ? <DatabaseCreate parentPageId={parent?.id} notebookId={(parent as any)?.notebook_id}
        onCancel={()=>setCreating(false)} onCreated={created=>{
          setData(created);setVisible(true);setCreating(false);
          editor.updateBlock(block,{props:{noteId:created.id}});
          window.dispatchEvent(new CustomEvent("kanso:notes-changed"));
        }}/>
        : <div className="database-create-inline"><button onClick={()=>setCreating(true)}>{uiText("新增資料庫")}</button></div>}
      {error && <div className="inline-error" role="alert">{error}</div>}
      <BlockTargetPicker kind="database" notes={notes}
        onPick={(id) => editor.updateBlock(block, { props: { noteId: id } })} />
    </>}
  </div>;
}
function BookmarkRender({ block, editor }: any) {
  useLocale();
  const [edit, setEdit] = useState(!block.props.url);
  const safe = /^https?:\/\//i.test(block.props.url);
  return (
    <div className="bookmark-block" contentEditable={false}>
      {edit ? (
        <input
          autoFocus
          aria-label={uiText("網址")}
          value={block.props.url}
          onChange={(e) =>
            editor.updateBlock(block, { props: { url: e.target.value } })
          }
          onBlur={() => setEdit(false)}
          onKeyDown={(e) => e.key === "Enter" && setEdit(false)}
        />
      ) : (
        <a
          href={safe ? block.props.url : undefined}
          target="_blank"
          rel="noreferrer"
        >
          <ExternalLink size={17} />
          <span>{block.props.label || block.props.url || uiText("加入網址")}</span>
        </a>
      )}
      <button className="block-edit-button" onClick={() => setEdit(true)}>{uiText("編輯")}</button>
    </div>
  );
}
export const schema = BlockNoteSchema.create({
  inlineContentSpecs: { ...defaultInlineContentSpecs, ...richInlineSpecs },
  styleSpecs: editorStyleSpecs,
  blockSpecs: {
    ...defaultBlockSpecs,
    ...richBlockSpecs,
    file: fileAttachmentSpec,
    image: imageAttachmentSpec,
    checkListItem: checklistItemSpec,
    codeBlock: richCodeBlockSpec as typeof defaultBlockSpecs.codeBlock,
    columns: createReactBlockSpec(
      { type: "columns", propSchema: {}, content: "none" },
      { render: ColumnsMarker },
    )(),
    column: createReactBlockSpec(
      { type: "column", propSchema: { width: { default: 1 } }, content: "none" },
      { render: ColumnMarker },
    )(),
    callout: createReactBlockSpec(
      {
        type: "callout",
        propSchema: { tone: { default: "info" }, icon: { default: "💡" } },
        content: "inline",
      },
      {
        render: ({ block, editor, contentRef }) => {
          const tones: { id: string; label: string; icon: string }[] = [
            { id: "info", label: uiText("資訊"), icon: "💡" },
            { id: "tip", label: uiText("提示"), icon: "✅" },
            { id: "warning", label: uiText("注意"), icon: "⚠️" },
            { id: "danger", label: uiText("警告"), icon: "🚨" },
          ];
          const [pickerOpen, setPickerOpen] = useState(false);
          return (
            <aside className={"callout-block tone-" + block.props.tone}>
              <div className="callout-icon-wrap" contentEditable={false}>
                <button
                  type="button"
                  className="callout-icon-btn"
                  aria-label={uiText("切換提示樣式")}
                  title={uiText("切換提示樣式")}
                  aria-expanded={pickerOpen}
                  onMouseDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    setPickerOpen((v) => !v);
                  }}
                >
                  <NoteIcon icon={block.props.icon} />
                </button>
                {pickerOpen && (
                  <div className="callout-tone-picker" role="menu" aria-label={uiText("提示樣式")} onMouseDown={(e) => e.stopPropagation()}>
                    {tones.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        role="menuitem"
                        aria-pressed={block.props.tone === t.id}
                        onClick={() => {
                          editor.updateBlock(block, { props: { tone: t.id, icon: t.icon } });
                          setPickerOpen(false);
                        }}
                      >
                        <span>{t.icon}</span>
                        <span>{t.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div ref={contentRef} />
            </aside>
          );
        },
      },
    )(),
    math: createReactBlockSpec(
      {
        type: "math",
        propSchema: { formula: { default: "" } },
        content: "none",
      },
      { render: MathRender },
    )(),
    mermaid: createReactBlockSpec(
      {
        type: "mermaid",
        propSchema: { code: { default: "" } },
        content: "none",
      },
      { render: MermaidRender },
    )(),
    blockReference: createReactBlockSpec(
      {
        type: "blockReference",
        propSchema: { noteId: { default: "" }, blockId: { default: "" }, editable: { default: false } },
        content: "none",
      },
      { render: ReferenceRender },
    )(),
    htmlEmbed: createReactBlockSpec(
      {
        type: "htmlEmbed",
        propSchema: { noteId: { default: "" } },
        content: "none",
      },
      { render: EmbedRender },
    )(),
    databaseView: createReactBlockSpec(
      {
        type: "databaseView",
        propSchema: { noteId: { default: "" } },
        content: "none",
      },
      { render: DatabaseEmbed, meta: { selectable: false } },
    )(),
    bookmark: createReactBlockSpec(
      {
        type: "bookmark",
        propSchema: { url: { default: "" }, label: { default: "" } },
        content: "none",
      },
      { render: BookmarkRender },
    )(),
  },
});
export function offlineDocumentBlocks(fragment: XmlFragment) {
  const editor = BlockNoteEditor.create({ schema });
  try { return fragment.length ? yXmlFragmentToBlocks(editor, fragment) : []; }
  finally { editor._tiptapEditor.destroy(); }
}
export function initializeLocalBlocks(fragment: XmlFragment, blocks: any[]) {
  const editor = BlockNoteEditor.create({ schema });
  try { blocksToYXmlFragment(editor, blocks, fragment); }
  finally { editor._tiptapEditor.destroy(); }
}

type Props = {
  note: Note;
  blockId?: string;
  notes: Note[];
  theme?: "light" | "dark";
  previewOrigin: string;
  onOpenNote: (id: string, block?: string) => void;
  onBlocksChange?: (blocks: any[]) => void;
  onAskAgent?: (selection: string) => void;
};
function ReadyEditor({
  note,
  blockId,
  notes,
  theme = "light",
  previewOrigin,
  onOpenNote,
  onBlocksChange,
  onAskAgent,
}: Props) {
  useLocale();
  const session = useMemo(() => getCollab(note.id), [note.id]);
  const saved = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mathCursor = useRef<MathCursor | null>(null);
  const onChangeRef = useRef(onBlocksChange);
  onChangeRef.current = onBlocksChange;
  const displayName = localStorage.getItem("kanso-name") || "使用者";
  const editor = useCreateBlockNote(
    withCollaboration({
      schema,
      domAttributes: { editor: { "aria-label": uiText("筆記內容") } },
      dictionary: createEditorDictionary(),
      extensions: [documentYSync(session.doc.getXmlFragment("document")), stableBlockIdentity(note.id, note.content?.blockIdAliases), notionInputRules, codeSyntaxHighlighting, releaseSelectionGuard, layoutPointerGuard, columnStructureExtension, documentTaskLinks(note.id)],
      pasteHandler: ({ editor, event, defaultPasteHandler }) => pasteEditorFiles(editor, event) || pasteMath(editor, event) || pasteEditorPlainText(editor, event) || pasteEditorRichTextIntoEmptyDocument(editor, event) || defaultPasteHandler({ plainTextAsMarkdown: false, prioritizeMarkdownOverHTML: false }),
      links: {
        // DOM click capture below handles links after touch and mouse input alike.
        // ProseMirror's earlier mouseup handler must not open a second window.
        onClick() { return true; },
      },
      collaboration: {
        provider: session.provider,
        fragment: session.doc.getXmlFragment("document"),
        user: {
          id: currentMember().id,
          name: displayName,
          color: colorForName(displayName),
        } as any,
        showCursorLabels: "activity",
      },
      uploadFile: async (file: File) => (await uploadNoteAttachment(note.id, file)).url,
    }),
    [note.id],
  );
  useEffect(() => {
    const dom = editor.prosemirrorView.dom;
    // BlockNote fills native HTML first; ordinary text keeps the selected characters.
    const copy = (event: ClipboardEvent) => { copyEditorPlainText(editor, event); };
    dom.addEventListener("copy", copy);
    return () => dom.removeEventListener("copy", copy);
  }, [editor]);
  useEffect(() => retainDocumentUndo(editor,session.persistence), [editor,session]);
  const actions = useEditorActions(editor, note, notes, session, onOpenNote);
  const openDate = actions.openDate;
  // Focusing the writing surface is selection only. Create the next paragraph
  // when an actual keyboard, paste or composition input starts.
  useLayoutEffect(() => {
    const view = editor.prosemirrorView;
    let after: string | null = null;
    const clear = () => { after = null; delete view.dom.dataset.writeAfter; };
    const begin = () => {
      const id = after; clear();
      if (!id || !editor.getBlock(id)) return false;
      editor.transact(() => {
        const paragraph = editor.insertBlocks([{ type: "paragraph" }], id, "after")[0];
        editor.setTextCursorPosition(paragraph, "start");
      });
      return true;
    };
    const input = (event: Event) => {
      if (!after) return;
      if (!view.state.selection.empty) { clear(); return; }
      if (event instanceof InputEvent && !event.inputType.startsWith("insert")) return;
      if (begin() && event instanceof InputEvent && ["insertParagraph", "insertLineBreak"].includes(event.inputType))
        event.preventDefault();
    };
    const key = (event: KeyboardEvent) => {
      if (!after) return;
      if (event.key === "Enter") { event.preventDefault(); begin(); }
      else if (event.key === "Backspace" || event.key === "Delete") { event.preventDefault(); clear(); }
      else if (!event.ctrlKey && !event.metaKey && !event.altKey && (event.key.length === 1 || event.key === "Process")) begin();
      else if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "Tab", "Escape"].includes(event.key)) clear();
    };
    function clickTail(event: MouseEvent) {
      clear();
      if (event.button !== 0 || event.shiftKey || event.ctrlKey || event.metaKey || event.altKey || !editor.isEditable || view.isDestroyed || !view.dom.isConnected) return;
      const target = event.target instanceof Element ? event.target : null;
      const surface = view.dom.closest(".note-workspace");
      if (!target || !surface || target.closest(".note-workspace") !== surface || target.closest("button,a,input,textarea,select,dialog,[role=menu],.database-embed")) return;
      const root = view.dom.querySelector(":scope > .bn-block-group");
      if (!root) return;
      const parentEditor = target.closest(".bn-editor");
      if (parentEditor && parentEditor !== view.dom) return;
      const tail = root.lastElementChild?.matches(".bn-trailing-block") ? root.lastElementChild : null;
      const last = tail ? tail.previousElementSibling : root.lastElementChild;
      const lastBlock = view.state.doc.firstChild?.lastChild;
      if (!last || !lastBlock?.attrs.id) return;
      const empty = lastBlock.type.name === "blockContainer" && lastBlock.childCount === 1 && lastBlock.firstChild?.type.name === "paragraph" && lastBlock.firstChild.content.size === 0;
      const directTail = !!tail && tail.contains(target);
      const bare = target === root || target === view.dom || target === surface || target.matches(".bn-container,.block-context-surface,.editor-region,.retained-document-editor,.document-editor-host");
      if (!directTail && !(empty && last.contains(target)) && !(bare && event.clientY >= last.getBoundingClientRect().bottom - 1)) return;
      event.preventDefault(); event.stopPropagation();
      editor.setTextCursorPosition(lastBlock.attrs.id, empty ? "start" : "end");
      view.focus();
      if (!empty) { after = lastBlock.attrs.id; view.dom.dataset.writeAfter = "true"; }
    }
    document.addEventListener("mousedown", clickTail, true);
    view.dom.addEventListener("beforeinput", input, true);
    view.dom.addEventListener("paste", input, true);
    view.dom.addEventListener("compositionstart", input, true);
    view.dom.addEventListener("keydown", key, true);
    view.dom.addEventListener("blur", clear);
    return () => {
      clear();
      document.removeEventListener("mousedown", clickTail, true);
      view.dom.removeEventListener("beforeinput", input, true);
      view.dom.removeEventListener("paste", input, true);
      view.dom.removeEventListener("compositionstart", input, true);
      view.dom.removeEventListener("keydown", key, true);
      view.dom.removeEventListener("blur", clear);
    };
  }, [editor]);
  useLayoutEffect(() => {
    const view = editor.prosemirrorView;
    const binding = ySyncPluginKey.getState(view.state)?.binding;
    if (!binding) return;
    const key = "kanso-document-selection-" + note.id;
    const saved = localStorage.getItem(key);
    if (saved) {
      try {
        const range = JSON.parse(saved);
        const resolve = (end: RelativePosition) =>
          relativePositionToAbsolutePosition(binding.doc, binding.type, end, binding.mapping);
        const anchor = resolve(range.anchor), head = resolve(range.head);
        if (anchor !== null && head !== null) {
          const { doc, tr } = view.state;
          view.dispatch(tr.setSelection(TextSelection.between(doc.resolve(anchor), doc.resolve(head))));
        }
      } catch { /* A replacement revision can have different Yjs item IDs. */ }
    }
    let used = view.hasFocus();
    const onFocus = () => {
      used = true;
      view.focus(); // Sync the DOM selection before the next keyboard input.
    };
    const save = () => {
      if (!used || view.isDestroyed || !(view.state.selection instanceof TextSelection)) return;
      let { anchor, head } = view.state.selection;
      const native = view.dom.ownerDocument.getSelection();
      // A final Shift+Arrow can precede ProseMirror's selectionchange event.
      if (view.hasFocus() && native && view.dom.contains(native.anchorNode) && view.dom.contains(native.focusNode)) {
        anchor = view.posAtDOM(native.anchorNode, native.anchorOffset);
        head = view.posAtDOM(native.focusNode, native.focusOffset);
      }
      const relative = (pos: number) => absolutePositionToRelativePosition(pos, binding.type, binding.mapping);
      setLocalPreference(key, JSON.stringify({ anchor: relative(anchor), head: relative(head) }));
    };
    const retainedHost = view.dom.closest(".retained-document-editor");
    const suspend = () => {
      save();
      releaseDocumentSelection(view);
      editor._tiptapEditor.commands.blur();
      const debug = window as Window & { ProseMirror?: typeof editor._tiptapEditor };
      if (debug.ProseMirror === editor._tiptapEditor) delete debug.ProseMirror;
    };
    view.dom.addEventListener("focus", onFocus);
    retainedHost?.addEventListener("kanso:editor-suspend", suspend);
    window.addEventListener("pagehide", save);
    return () => {
      save();
      view.dom.removeEventListener("focus", onFocus);
      retainedHost?.removeEventListener("kanso:editor-suspend", suspend);
      window.removeEventListener("pagehide", save);
    };
  }, [editor, note.id]);
  useLayoutEffect(() => {
    const view = editor.prosemirrorView;
    const surface = view.dom.closest<HTMLElement>(".note-workspace");
    if (!surface) return;
    const viewport = window.visualViewport;
    let frame = 0, caretWasVisible = false;
    const caret = () => {
      const selection = view.dom.ownerDocument.getSelection();
      if (view.isDestroyed || !view.hasFocus() || !selection?.focusNode || !view.dom.contains(selection.focusNode)) return null;
      return view.coordsAtPos(view.posAtDOM(selection.focusNode, selection.focusOffset));
    };
    const visibleBounds = () => {
      const box = surface.getBoundingClientRect();
      const top = viewport?.offsetTop || 0;
      const toolbar = surface.querySelector<HTMLElement>(".block-formatting")?.getBoundingClientRect();
      const toolbarBottom = toolbar?.height && toolbar.bottom > top && toolbar.top < box.bottom ? toolbar.bottom : top;
      return {
        top: Math.max(box.top, top, toolbarBottom) + 8,
        bottom: Math.min(box.bottom, top + (viewport?.height || window.innerHeight)) - 16,
      };
    };
    const rememberVisibility = () => {
      if (frame) return;
      const rect = caret(), bounds = visibleBounds();
      caretWasVisible = Boolean(rect && rect.top >= bounds.top && rect.bottom <= bounds.bottom);
    };
    const follow = (followCaret: boolean) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          frame = 0;
          const rect = followCaret && caret();
          if (rect) {
            const bounds = visibleBounds();
            const delta = rect.bottom > bounds.bottom ? rect.bottom - bounds.bottom
              : rect.top < bounds.top ? rect.top - bounds.top : 0;
            if (delta) surface.scrollTop += delta;
          }
          rememberVisibility();
        });
      });
    };
    const resized = () => follow(caretWasVisible);
    const navigated = (event: KeyboardEvent) => {
      if (["Home", "End", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "PageUp", "PageDown"].includes(event.key)) follow(true);
    };
    rememberVisibility();
    view.dom.addEventListener("keydown", navigated);
    view.dom.addEventListener("focus", rememberVisibility);
    view.dom.ownerDocument.addEventListener("selectionchange", rememberVisibility);
    surface.addEventListener("scroll", rememberVisibility, { passive: true });
    window.addEventListener("resize", resized);
    viewport?.addEventListener("resize", resized);
    return () => {
      cancelAnimationFrame(frame);
      view.dom.removeEventListener("keydown", navigated);
      view.dom.removeEventListener("focus", rememberVisibility);
      view.dom.ownerDocument.removeEventListener("selectionchange", rememberVisibility);
      surface.removeEventListener("scroll", rememberVisibility);
      window.removeEventListener("resize", resized);
      viewport?.removeEventListener("resize", resized);
    };
  }, [editor]);
  useLayoutEffect(() => {
    const block = blockId && editor.getBlock(blockId);
    if (block && editor.schema.blockSchema[block.type].content === "inline")
      editor.setTextCursorPosition(block, "start");
  }, [blockId, editor]);
  useEffect(() => {
    const notify = () => {
      if (!editor.domElement.isConnected) return;
      (window as Window & { ProseMirror?: typeof editor._tiptapEditor }).ProseMirror = editor._tiptapEditor;
      onChangeRef.current?.(editor.document);
    };
    onChangeRef.current?.(editor.document);
    const host = editor.domElement.closest(".retained-document-editor");
    host?.addEventListener("kanso:editor-resume", notify);
    return () => {
      host?.removeEventListener("kanso:editor-resume", notify);
      if (saved.current) clearTimeout(saved.current);
      mathCursor.current = null;
      const tiptap = editor._tiptapEditor;
      const debug = window as Window & { ProseMirror?: typeof tiptap };
      if (debug.ProseMirror === tiptap) delete debug.ProseMirror;
    };
  }, [editor]);
  useEffect(() => {
    const revealHeading = (event: Event) => {
      if (!editor.domElement.isConnected) return;
      const id = (event as CustomEvent<string>).detail;
      if (!editor.getBlock(id)) return;
      editor.setTextCursorPosition(id, "start");
      editor.focus();
    };
    window.addEventListener(documentHeadingEvent, revealHeading);
    return () => window.removeEventListener(documentHeadingEvent, revealHeading);
  }, [editor]);
  useEffect(() => {
    const host = editor.domElement;
    const indicator = document.createElement("div");
    indicator.className = "layout-drop-indicator"; indicator.setAttribute("aria-hidden", "true"); indicator.hidden = true; document.body.appendChild(indicator);
    const clear = () => { indicator.hidden = true; };
    const clearNative = () => host.dispatchEvent(new DragEvent("dragleave", {bubbles:false}));
    type Destination = { node: HTMLElement; side: "before" | "after" | "left" | "right" };
    const outerOf = (element: Element | null) => element?.closest<HTMLElement>(".bn-block-outer[data-id]") || null;
    const parentOuter = (node: HTMLElement) => outerOf(node.parentElement);
    const blockType = (node: HTMLElement) => editor.getBlock(node.dataset.id!)?.type;
    const rootBlock = (node: HTMLElement) => { let parent; while ((parent=parentOuter(node))) node=parent; return node; };
    const vertical = (node: HTMLElement, event: DragEvent): Destination => {
      const box=node.getBoundingClientRect();
      return {node,side:event.clientY < box.top + box.height/2 ? "before" : "after"};
    };
    const destination = (event: DragEvent, sourceId: string, wholeLayout = false): Destination | undefined => {
      let node=outerOf(event.target instanceof Element ? event.target : null);
      if (node && !host.contains(node)) return;
      if (!node) {
        const roots=Array.from(host.querySelectorAll<HTMLElement>(":scope > .bn-block-group > .bn-block-outer"));
        if (!roots.length) return;
        node=roots.find(item=>event.clientY<item.getBoundingClientRect().bottom) || roots[roots.length-1];
      }
      if (wholeLayout) return vertical(rootBlock(node),event);
      const sourceType=editor.getBlock(sourceId)?.type;
      if (!sourceType || node.dataset.id===sourceId) return;
      // A column header or gutter targets the whole layout, not its internal wrapper.
      const type=blockType(node);
      if (type==="column") { const group=parentOuter(node); return group ? vertical(group,event) : undefined; }
      if (type==="columns") return vertical(node,event);
      // Horizontal rules remain full-width when moving them around a column layout.
      if (sourceType==="divider") return vertical(rootBlock(node),event);
      const box=node.getBoundingClientRect();
      const edge=Math.min(55,Math.max(18,box.width*.15));
      const verticalBand=Math.min(7,box.height*.2);
      const inside=event.clientY>box.top+verticalBand && event.clientY<box.bottom-verticalBand;
      if (type!=="divider" && inside && box.width>100) {
        const side=event.clientX<box.left+edge?"left":event.clientX>box.right-edge?"right":null;
        if(side) return {node,side};
      }
      return vertical(node,event);
    };
    const show = ({node,side}:Destination) => {
      const box=node.getBoundingClientRect();
      indicator.hidden=false;
      indicator.style.cssText=side==="left"||side==="right"
        ? "top:"+box.top+"px;height:"+box.height+"px;width:3px;left:"+(side==="left"?box.left:box.right)+"px"
        : "left:"+box.left+"px;width:"+box.width+"px;top:"+(side==="before"?box.top:box.bottom)+"px";
    };
    const over = (event: DragEvent) => {
      const transfer=event.dataTransfer;
      const ordinary=activeBlockDrag?.editor===editor && transfer?.types.includes("kanso/block");
      const layout=transfer?.types.includes("kanso/layout");
      if (!ordinary && !layout) return;
      event.preventDefault(); event.stopImmediatePropagation();
      clearNative();
      const dest=destination(event,ordinary ? activeBlockDrag!.id : "",!!layout);
      if (dest) show(dest); else clear();
      if(transfer) transfer.dropEffect=dest?(activeBlockDrag?.copy?"copy":"move"):"none";
    };
    const drop = (event: DragEvent) => {
      const ordinary=activeBlockDrag?.editor===editor && event.dataTransfer?.getData("kanso/block");
      const layout=event.dataTransfer?.getData("kanso/layout");
      if (!ordinary && !layout) return;
      event.preventDefault(); event.stopImmediatePropagation();
      clear(); clearNative();
      editor._tiptapEditor.view.dragging=null;
      let source=ordinary || layout!;
      const dest=destination(event,source,!!layout);
      if (!dest?.node.dataset.id || source===dest.node.dataset.id) return;
      if(ordinary && (activeBlockDrag?.copy || event.altKey)) {
        const block=editor.getBlock(source);if(!block)return;
        const [copy]=editor.insertBlocks(cloneBlocks([block]),source,"after");source=copy.id;
      }
      if(dest.side==="left"||dest.side==="right") parallelBlock(editor,dest.node.dataset.id,dest.side,source);
      else moveLayoutBlock(editor,source,dest.node.dataset.id,dest.side);
    };
    const leave = (event: DragEvent) => { if (!host.contains(event.relatedTarget as Node)) clear(); };
    const end = () => { clear(); clearNative(); };
    // BlockNote forwards out-of-bounds drops to the nearest editor. A drop
    // outside any editor must instead cancel the single-block move.
    const outsideDrop = (event: DragEvent) => {
      if(activeBlockDrag?.editor!==editor || (event.target instanceof Element && event.target.closest(".bn-editor"))) return;
      event.preventDefault(); event.stopImmediatePropagation();
      editor._tiptapEditor.view.dragging=null;
      end();
    };
    host.addEventListener("dragover",over,true); host.addEventListener("drop",drop,true); host.addEventListener("dragleave",leave);
    window.addEventListener("drop",outsideDrop,true); document.addEventListener("dragend",end);
    return () => { clear(); indicator.remove(); host.removeEventListener("dragover",over,true); host.removeEventListener("drop",drop,true); host.removeEventListener("dragleave",leave); window.removeEventListener("drop",outsideDrop,true); document.removeEventListener("dragend",end); };
  }, [editor]);
  const extraItems = [
    { title: uiText("兩欄"), aliases: ["columns", "2 columns", "兩欄"], icon: <Table2 size={18}/>, type: "columns", columnCount: 2 },
    { title: uiText("三欄"), aliases: ["columns", "3 columns", "三欄"], icon: <Table2 size={18}/>, type: "columns", columnCount: 3 },
    { title: uiText("四欄"), aliases: ["columns", "4 columns", "四欄"], icon: <Table2 size={18}/>, type: "columns", columnCount: 4 },
    { title: uiText("五欄"), aliases: ["columns", "5 columns", "五欄"], icon: <Table2 size={18}/>, type: "columns", columnCount: 5 },
    {
      title: uiText("提示"),
      aliases: ["callout", "提示"],
      icon: <Lightbulb size={18} />,
      type: "callout",
    },
    {
      title: uiText("數學公式"),
      aliases: ["math", "latex"],
      icon: <Sigma size={18} />,
      type: "math",
    },
    {
      title: "Mermaid",
      aliases: ["mermaid", "diagram", "圖表"],
      icon: <Network size={18} />,
      type: "mermaid",
    },
    {
      title: uiText("引用區塊"),
      aliases: ["reference", "同步", "區塊"],
      icon: <Link2 size={18} />,
      type: "blockReference",
    },
    {
      title: uiText("HTML 文件"),
      aliases: ["html", "iframe"],
      icon: <Braces size={18} />,
      type: "htmlEmbed",
    },
    {
      title: uiText("資料庫"),
      aliases: ["database", "database inline", "table inline", "資料庫"],
      icon: <Table2 size={18} />,
      type: "databaseView",
    },
    {
      title: uiText("摺疊區塊"),
      aliases: ["toggle", "摺疊", "收合"],
      icon: <ChevronDown size={18} />,
      type: "toggleListItem",
    },
    {
      title: uiText("網頁書籤"),
      aliases: ["bookmark", "book", "url"],
      icon: <ExternalLink size={18} />,
      type: "bookmark",
    },
  ].map((item) => ({
    ...item,
    group: "Kanso",
    onItemClick: () => {
      const inserted = insertOrUpdateBlockForSlashMenu(editor, { type: item.type, ...(item.type === "columns" ? { children: Array.from({ length: item.columnCount || 2 }, () => ({ type: "column", props: { width: 1 }, children: [{ type: "paragraph", content: [] }] })) } : {}) } as any);
      if (item.type === "columns") {
        const first = inserted.children[0]?.children[0];
        if (first) { editor.setTextCursorPosition(first.id, "start"); editor.focus(); }
      }
      if (item.type === "math") {
        requestAnimationFrame(() => {
          editor.domElement?.querySelector<HTMLElement>(
            '[data-id="' + CSS.escape(inserted.id) + '"] .math-block :is(textarea, input)',
          )?.focus();
        });
      }
    },
  }));
  const formattingToolbar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const region = editor.domElement.closest<HTMLElement>(".editor-region");
    if (!region) return;
    const toolbar = formattingToolbar.current;
    if (toolbar) editor.registerPortalElement(toolbar);
    const keepFormatting = (event: FocusEvent) => {
      const next = event.type === "focusout" ? event.relatedTarget : event.target;
      const active = next instanceof Element && region.contains(next) && Boolean(next.closest(".bn-editor, .block-formatting"));
      region.toggleAttribute("data-formatting-focus", active);
    };
    region.addEventListener("focusin", keepFormatting);
    region.addEventListener("focusout", keepFormatting);
    return () => {
      region.removeEventListener("focusin", keepFormatting);
      region.removeEventListener("focusout", keepFormatting);
      region.removeAttribute("data-formatting-focus");
      if (toolbar) editor.unregisterPortalElement(toolbar);
    };
  }, [editor]);
  const [, redrawToolbar] = useState(0);
  const [linkOpen, setLinkOpen] = useState(false);
  const [relationOpen, setRelationOpen] = useState(false);
  const [relationError, setRelationError] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [linkText, setLinkText] = useState("");
  const [linkError, setLinkError] = useState("");
  const linkDialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const redraw = () => redrawToolbar(value => value + 1);
    const offChange = editor.onChange(redraw);
    const offSelection = editor.onSelectionChange(redraw);
    return () => { offChange(); offSelection(); };
  }, [editor]);
  useEffect(() => {
    if (!linkOpen) return;
    const dialog = linkDialog.current;
    if (!dialog) return;
    editor.registerPortalElement(dialog);
    dialog.showModal();
    return () => { dialog.close(); editor.unregisterPortalElement(dialog); };
  }, [editor, linkOpen]);
  const currentBlock = editor.getTextCursorPosition().block;
  const inline = editor.schema.blockSchema[currentBlock.type].content === "inline";
  const currentStyles = inline ? editor.getActiveStyles() : {};
  const heading = currentBlock.type === "heading" ? String(currentBlock.props.level) : "0";
  const ParagraphIcon = [Pilcrow, Heading1, Heading2, Heading3, Heading4][Number(heading)] || Pilcrow;
  function changeBlock(type: "paragraph" | "heading" | "bulletListItem" | "checkListItem" | "quote", level?: number) {
    editor.focus();
    const selection = editor.getSelection()?.blocks || [editor.getTextCursorPosition().block];
    editor.transact(() => {
      for (const block of selection) {
        if (editor.schema.blockSchema[block.type].content !== "inline") continue;
        convertEditorBlocks(editor, [block], type, type === "heading" ? { level } : {});
      }
    });
    editor.focus();
  }
  function openLink() {
    setLinkText(editor.getSelectedText());
    setLinkUrl(editor.getSelectedLinkUrl() || "");
    setLinkError("");
    setLinkOpen(true);
  }
  function insertLink(event: React.FormEvent) {
    event.preventDefault();
    try {
      if (!/^(https?:|mailto:|tel:)$/.test(new URL(linkUrl.trim(), location.href).protocol)) throw new Error();
    } catch { setLinkError(uiText("請輸入有效的網址")); return; }
    editor.createLink(linkUrl.trim(), linkText.trim() || linkUrl.trim());
    setLinkOpen(false);
    requestAnimationFrame(() => editor.focus());
  }
  function insertImage() {
    editor.focus();
    insertMedia("image");
  }
  function insertMedia(type:"image"|"video"|"audio"|"file"|"externalEmbed",accept?:string) {
    editor.focus();
    actions.editMedia({type,props:{url:""}},accept,block=>{
      insertOrUpdateBlockForSlashMenu(editor,block);
    });
  }
  function insertWritingBlock(type: "paragraph" | "heading" | "checkListItem" | "bulletListItem") {
    editor.focus();
    editor.transact(() => {
      const block = type === "heading"
        ? insertOrUpdateBlockForSlashMenu(editor, { type: "heading", props: { level: 2 } })
        : insertOrUpdateBlockForSlashMenu(editor, { type });
      editor.setTextCursorPosition(block, "end");
    });
    editor.focus();
  }
  const insertionMenu = useContextMenu<null>();
  const blockMenu = useContextMenu<{ ids: string[]; text: string }>();
  const menuSelection = useRef<any>(null);
  const textPaste = useTextPaste();
  const [menuError, setMenuError] = useState("");
  function openBlockMenu(target: Element | null, point: { x: number; y: number; trigger?: HTMLElement }) {
    // Commit the native selection before the modal takes focus.
    (editor.prosemirrorView as any).domObserver.forceFlush(true);
    const id = target?.closest<HTMLElement>("[data-node-type=blockContainer][data-id],.bn-block-outer[data-id],.bn-block[data-id]")?.dataset.id;
    const clicked = id && editor.getBlock(id);
    const selection = editor.getSelection()?.blocks;
    const selected = clicked && !selection?.some(block => block.id === clicked.id)
      ? [clicked] : selection || [editor.getTextCursorPosition().block];
    if (clicked && !selected.some(block => block.id === editor.getTextCursorPosition().block.id))
      editor.setTextCursorPosition(clicked.id, "end");
    const text = selected === selection ? editor.getSelectedText() : "";
    menuSelection.current = editor.prosemirrorView.state.selection.getBookmark();
    setMenuError("");
    blockMenu.open({ ids: selected.map(block => block.id), text }, { ...point, trigger: point.trigger || editor.domElement });
  }
  function menuBlocks() { return (blockMenu.target?.value.ids || []).map(id => editor.getBlock(id)).filter(Boolean) as typeof editor.document; }
  function withBlocks(action: (blocks: typeof editor.document) => void | Promise<void>) {
    const blocks = menuBlocks();
    if (!blocks.length) return;
    const view = editor.prosemirrorView;
    if (menuSelection.current) {
      try { view.dispatch(view.state.tr.setSelection(menuSelection.current.resolve(view.state.doc))); } catch {}
    }
    editor.focus();
    try { Promise.resolve(action(blocks)).catch(reason => setMenuError(reason.message || uiText("操作失敗，請再試一次"))); }
    catch (reason) { setMenuError((reason as Error).message); }
  }
  const cloneBlocks = copyBlocksWithNewIds;
  const turnOptions: { title:string; type:string; props?:any; aliases:string[] }[] = [
    {title:uiText("內文"),type:"paragraph",aliases:["text","plain","0"]},
    ...[1,2,3,4].map(level=>({title:uiText("標題 {0}",[level]),type:"heading",props:{level,isToggleable:false},aliases:["h"+level,"#".repeat(level)]})),
    {title:uiText("待辦清單"),type:"checkListItem",aliases:["todo","checkbox"]},
    {title:uiText("項目清單"),type:"bulletListItem",aliases:["bullet"]},
    {title:uiText("編號清單"),type:"numberedListItem",aliases:["num","number"]},
    {title:uiText("摺疊清單"),type:"toggleListItem",aliases:["toggle"]},
    ...[1,2,3,4].map(level=>({title:uiText("摺疊標題 {0}",[level]),type:"heading",props:{level,isToggleable:true},aliases:["toggle h"+level,"toggle heading "+level]})),
    {title:uiText("引言"),type:"quote",aliases:["quote"]},
    {title:uiText("提示"),type:"callout",aliases:["callout"]},
    {title:uiText("程式碼"),type:"codeBlock",aliases:["code"]},
  ];
  function convertTo(type: string, props:any={}, blocks=selectedEditorBlocks(editor)) {
    convertEditorBlocks(editor, blocks, type, props); editor.focus();
  }
  const commandItems = [
    { title:uiText("知識關係"), aliases:["relation","related","關聯"], group:uiText("基本"), icon:<Network size={18}/>, onItemClick:()=>{setRelationError("");setRelationOpen(true);} },
    { title:uiText("頁面"), aliases:["page","subpage"], group:uiText("基本"), icon:<FileTextIcon/>, onItemClick:()=>void actions.createPage() },
    { title:uiText("連結頁面"), aliases:["link","mention","提及"], group:uiText("基本"), icon:<Link2 size={18}/>, onItemClick:()=>actions.chooseDestination("link") },
    { title:uiText("行內公式"), aliases:["equation","inline math"], group:uiText("行內"), icon:<Sigma size={18}/>, onItemClick:()=>editor.insertInlineContent([{type:"inlineMath",props:{formula:""}}] as any) },
    { title:uiText("日期"), aliases:["date","日期"], group:uiText("行內"), icon:<List size={18}/>, onItemClick:()=>actions.openDate() },
    { title:uiText("提醒"), aliases:["reminder","remind","提醒"], group:uiText("行內"), icon:<List size={18}/>, onItemClick:()=>actions.openDate({reminder:true}) },
    { title:uiText("同步區塊"), aliases:["synced","sync","同步區塊"], group:uiText("進階"), icon:<Link2 size={18}/>, onItemClick:()=>void actions.toSynced() },
    { title:uiText("目錄"), aliases:["toc","table of contents"], group:uiText("進階"), icon:<List size={18}/>, onItemClick:()=>insertOrUpdateBlockForSlashMenu(editor,{type:"tableOfContents"} as any) },
    { title:uiText("麵包屑"), aliases:["bread","breadcrumb"], group:uiText("進階"), icon:<List size={18}/>, onItemClick:()=>insertOrUpdateBlockForSlashMenu(editor,{type:"breadcrumb"} as any) },
    { title:uiText("範本按鈕"), aliases:["button","template"], group:uiText("進階"), icon:<Plus size={18}/>, onItemClick:()=>insertOrUpdateBlockForSlashMenu(editor,{type:"templateButton"} as any) },
    { title:uiText("嵌入網頁"), aliases:["embed"], group:uiText("媒體"), icon:<ExternalLink size={18}/>, onItemClick:()=>insertMedia("externalEmbed") },
    { title:"PDF", aliases:["pdf"], group:uiText("媒體"), icon:<FileTextIcon/>, onItemClick:()=>insertMedia("externalEmbed","application/pdf") },
    { title:uiText("製作副本"), aliases:["duplicate"], group:uiText("操作"), icon:<Copy size={18}/>, onItemClick:()=>duplicateEditorBlocks(editor) },
    { title:uiText("移動到"), aliases:["moveto","move to"], group:uiText("操作"), icon:<ArrowUpRight size={18}/>, onItemClick:()=>actions.chooseDestination("move") },
    { title:uiText("刪除區塊"), aliases:["delete","remove"], group:uiText("操作"), icon:<Trash2 size={18}/>, onItemClick:()=>editor.removeBlocks(selectedEditorBlocks(editor)) },
    ...turnOptions.map(item=>({title:item.title,aliases:["turn "+item.aliases[0],"turn "+item.title,...item.aliases],group:uiText("轉換成"),icon:<List size={18}/>,onItemClick:()=>convertTo(item.type,item.props)})),
    { title:uiText("預設顏色"), aliases:["default","color default"], group:uiText("顏色"), icon:<span>A</span>, onItemClick:()=>{
      const block=editor.getTextCursorPosition().block;
      const reset=(items:any[]):any[]=>items.map(item=>{if(item.type==="text"){const {textColor,backgroundColor,...styles}=item.styles||{};return {...item,styles};}return Array.isArray(item.content)?{...item,content:reset(item.content)}:item;});
      editor.updateBlock(block,{props:{textColor:"default",backgroundColor:"default"},...(Array.isArray(block.content)?{content:reset(block.content)}:{})} as any);
    } },
    ...editorColors.flatMap(([color,label])=>[
      {title:uiText("{0}文字",[uiText(label)]),aliases:["color "+color,color],group:uiText("顏色"),icon:<span style={{color:color==="default"?"inherit":color}}>A</span>,onItemClick:()=>{editor.updateBlock(editor.getTextCursorPosition().block,{props:{textColor:color}} as any);localStorage.setItem("kanso:last-color",JSON.stringify({textColor:color}));}},
      {title:uiText("{0}背景",[uiText(label)]),aliases:["color "+color+" background",color+" background"],group:uiText("背景"),icon:<span>A</span>,onItemClick:()=>{editor.updateBlock(editor.getTextCursorPosition().block,{props:{backgroundColor:color}} as any);localStorage.setItem("kanso:last-color",JSON.stringify({backgroundColor:color}));}},
    ]),
  ];
  async function pageSuggestions(q:string, createFirst=false) {
    const matching = await api<{notes:Note[]}>("/notes?q="+encodeURIComponent(q)+"&limit=12");
    const rank=(n:Note)=>n.title.toLocaleLowerCase()===q.toLocaleLowerCase()?0:n.title.toLocaleLowerCase().startsWith(q.toLocaleLowerCase())?1:2;
    const links=matching.notes.sort((a,b)=>rank(a)-rank(b)).map(n=>({title:n.title,subtext:listExcerpt(n,n.match_excerpt).slice(0,85),group:uiText("頁面"),onItemClick:()=>actions.insertMention(n)}));
    const create=[
      {title:uiText("新增子頁面")+(q.trim()?"："+q.trim():""),group:uiText("新增"),onItemClick:()=>void actions.createPage([],q.trim()||"未命名頁面",note.id,true,false)},
      {title:uiText("新增頁面到…"),group:uiText("新增"),onItemClick:()=>actions.chooseDestination("create",q.trim()||"未命名頁面",true,[])},
    ];
    return createFirst?[...create,...links]:[...links,...create];
  }
  async function mentionSuggestions(q:string) {
    const [pages,directory]=await Promise.all([pageSuggestions(q),api<{members:WorkspaceMember[]}>("/members")]);
    const date=dateFromQuery(q), remind=/^remind/i.test(q);
    const dates=q.trim()?date?[{title:(remind?uiText("提醒："):uiText("日期："))+date.toLocaleString(getFormatLocale()),group:uiText("日期"),onItemClick:()=>void actions.insertDate(date,remind)}]:[]:
      ["today","tomorrow","yesterday"].map((value,i)=>({title:[uiText("今天"),uiText("明天"),uiText("昨天")][i],group:uiText("日期"),onItemClick:()=>void actions.insertDate(dateFromQuery(value)!)}));
    const people=new Map<string,string>();
    for(const member of directory.members)people.set(member.id,member.name);
    people.set(currentMember().id,displayName);
    for(const value of session.provider.awareness?.getStates().values() || []) {
      const user=(value as any).user;if(user?.id&&user?.name)people.set(user.id,user.name);
    }
    const users=Array.from(people).filter(([,name])=>!q||name.toLocaleLowerCase().includes(q.toLocaleLowerCase())).map(([userId,name])=>({
      title:"@"+name,group:uiText("成員"),onItemClick:()=>{
        editor.insertInlineContent([{type:"userMention",props:{userId,name}}," "] as any);
        void mentionMember({userId,actor:displayName,noteId:note.id,blockId:editor.getTextCursorPosition().block.id}).catch(reason=>setMenuError(reason.message));
      },
    }));
    return [...dates,...users,...pages];
  }
  const contextBlocks = menuBlocks();
  const canConvertBlocks = contextBlocks.length > 0 && contextBlocks.every(block => ["inline","plain"].includes(editor.schema.blockSchema[block.type].content) || (block.type as string) === "pageLink");
  const blockItems: ContextMenuItem[] = [
    { id: "copy", label: uiText("複製"), shortcut: "Ctrl+C", icon: <Copy size={16}/>, onSelect: () => withBlocks(blocks => copyEditorContent(editor, blocks, blockMenu.target?.value.text)) },
    { id: "cut", label: uiText("剪下"), shortcut: "Ctrl+X", icon: <Scissors size={16}/>, onSelect: () => withBlocks(async blocks => {
      const text = blockMenu.target?.value.text;
      await copyEditorContent(editor, blocks, text);
      editor.focus();
      if (text) editor._tiptapEditor.commands.deleteSelection(); else editor.removeBlocks(blocks);
    }) },
    { id: "paste", label: uiText("貼上"), shortcut: "Ctrl+V", icon: <Clipboard size={16}/>, onSelect: () => withBlocks(async () => { if(await pasteEditorHTML(editor))return; return textPaste.request(text => { editor.focus(); editor.pasteText(text); }, files => {
      const clipboardData = new DataTransfer();
      files.forEach(file => clipboardData.items.add(file));
      editor.focus();
      editor.prosemirrorView.dom.dispatchEvent(new ClipboardEvent("paste", { clipboardData, bubbles: true, cancelable: true }));
    }, html => { editor.focus(); editor.pasteHTML(html); }); }) },
    { id: "blocks", separator: true },
    { id: "duplicate", label: uiText("製作副本"), shortcut: "Ctrl+D", icon: <Copy size={16}/>, onSelect: () => withBlocks(blocks => {
      const copies = editor.insertBlocks(cloneBlocks(blocks), blocks[blocks.length - 1], "after");
      if (copies[0]) editor.setTextCursorPosition(copies[0].id, "start");
    }) },
    { id: "convert", label: uiText("轉換成"), disabled: !canConvertBlocks, children: [
      ...turnOptions.map(item=>({id:"convert-"+item.type+"-"+(item.props?.level||"")+"-"+(item.props?.isToggleable?"toggle":""),label:item.title,onSelect:()=>withBlocks(blocks=>{
        if(blocks.some(b=>(b.type as string)==="pageLink")) { void actions.pageToBlocks(blocks); return; }
        convertTo(item.type,item.props,blocks);
      })})),
      {id:"convert-math",label:uiText("數學公式"),onSelect:()=>withBlocks(blocks=>{for(const block of blocks)editor.updateBlock(block,{type:"math",props:{formula:textOf(block.content)}} as any);})},
      {id:"convert-page",label:uiText("頁面"),onSelect:()=>withBlocks(blocks=>{void actions.createPage(blocks);})},
      {id:"convert-page-in",label:uiText("頁面到…"),onSelect:()=>withBlocks(blocks=>actions.chooseDestination("create",textOf(blocks[0].content).trim(),false,blocks))},
      {id:"convert-synced",label:uiText("同步區塊"),onSelect:()=>withBlocks(blocks=>{void actions.toSynced(blocks);})},
      ...[2,3,4,5].map(count=>({id:"convert-columns-"+count,label:count+uiText(" 欄"),onSelect:()=>withBlocks(blocks=>{
        editor.replaceBlocks(blocks,[{type:"columns",children:Array.from({length:count},(_,index)=>({type:"column",props:{width:1},children:index===0?structuredClone(blocks):[{type:"paragraph",content:[]}]}))}] as any);
      })})),
    ] },
    {id:"color",label:uiText("顏色"),children:editorColors.flatMap(([color,label])=>[
      {id:"text-"+color,label:uiText("{0}文字",[uiText(label)]),onSelect:()=>withBlocks(blocks=>{
        if(blockMenu.target?.value.text)editor.addStyles({textColor:color});
        else for(const block of blocks) if("textColor" in block.props) editor.updateBlock(block,{props:{textColor:color}} as any);
        localStorage.setItem("kanso:last-color",JSON.stringify({textColor:color}));
      })},
      {id:"background-"+color,label:uiText("{0}背景",[uiText(label)]),onSelect:()=>withBlocks(blocks=>{
        if(blockMenu.target?.value.text)editor.addStyles({backgroundColor:color});
        else for(const block of blocks) if("backgroundColor" in block.props) editor.updateBlock(block,{props:{backgroundColor:color}} as any);
        localStorage.setItem("kanso:last-color",JSON.stringify({backgroundColor:color}));
      })},
    ])},
    {id:"reuse",label:uiText("在其他頁面使用"),icon:<Link2 size={16}/>,children:[
      {id:"link-to",label:uiText("連結到…"),onSelect:()=>withBlocks(blocks=>actions.chooseDestination("link-to","",false,blocks))},
      {id:"embed-to",label:uiText("同步嵌入到…"),onSelect:()=>withBlocks(blocks=>actions.chooseDestination("embed","",false,blocks))},
      {id:"copy-to",label:uiText("複製到…"),onSelect:()=>withBlocks(blocks=>actions.chooseDestination("copy","",false,blocks))},
    ]},
    {id:"move-to",label:uiText("移動到…"),onSelect:()=>withBlocks(blocks=>actions.chooseDestination("move","",false,blocks))},
    {id:"comment",label:uiText("留言"),shortcut:"Ctrl+Shift+M",onSelect:()=>withBlocks(()=>actions.openComment())},
    ...(["image","video","audio","file","externalEmbed"].includes(contextBlocks[0]?.type as string)?[
      {id:"media-edit",label:uiText("替換／編輯"),onSelect:()=>withBlocks(blocks=>actions.editMedia(blocks[0]))},
      {id:"media-caption",label:uiText("圖說"),onSelect:()=>withBlocks(blocks=>actions.editMedia(blocks[0]))},
      {id:"media-open",label:uiText("全螢幕檢視"),shortcut:"Ctrl+Enter",onSelect:()=>withBlocks(blocks=>actions.fullscreen(blocks[0]))},
      {id:"media-download",label:uiText("下載"),onSelect:()=>withBlocks(blocks=>{const a=document.createElement("a");a.href=(blocks[0].props as any).url;a.download=(blocks[0].props as any).name||"download";a.click();})},
      {id:"media-copy",label:uiText("複製媒體連結"),onSelect:()=>withBlocks(blocks=>copyText((blocks[0].props as any).url))},
      {id:"media-align",label:uiText("對齊"),children:[["left","靠左"],["center","置中"],["right","靠右"]].map(([alignment,label])=>({id:"media-"+alignment,label:uiText(label),onSelect:()=>withBlocks(blocks=>{for(const block of blocks)editor.updateBlock(block,{props:{textAlignment:alignment}} as any);})}))},
    ]:[]),
    ...(contextBlocks[0]?.type === "codeBlock" ? [
      {id:"code-copy",label:uiText("複製程式碼"),onSelect:()=>withBlocks(blocks=>copyText(textOf(blocks[0].content)))},
      {id:"code-wrap",label:uiText("自動換行"),checked:!!(contextBlocks[0].props as any).wrap,onSelect:()=>withBlocks(blocks=>{for(const block of blocks)if(block.type==="codeBlock")editor.updateBlock(block,{props:{wrap:!(block.props as any).wrap}} as any);})},
      {id:"code-caption",label:uiText("說明文字"),onSelect:()=>withBlocks(blocks=>{editor.domElement.querySelector('[data-id="'+CSS.escape(blocks[0].id)+'"] .kanso-code-block')?.dispatchEvent(new Event("kanso:code-caption"));})},
    ]:[]),
    { id: "parallel", label: uiText("並排"), icon: <Table2 size={16}/>, disabled: contextBlocks.length !== 1, children: [
      { id: "parallel-left", label: uiText("在左側新增並排"), onSelect: () => withBlocks(blocks => { parallelBlock(editor, blocks[0].id, "left"); }) },
      { id: "parallel-right", label: uiText("在右側新增並排"), onSelect: () => withBlocks(blocks => { parallelBlock(editor, blocks[0].id, "right"); }) },
    ] },
    { id: "up", label: uiText("上移"), icon: <ArrowUp size={16}/>, onSelect: () => withBlocks(blocks => { selectEditorBlocks(editor, blocks[0], blocks[blocks.length - 1]); editor.moveBlocksUp(); }) },
    { id: "down", label: uiText("下移"), icon: <ArrowDown size={16}/>, onSelect: () => withBlocks(blocks => { selectEditorBlocks(editor, blocks[0], blocks[blocks.length - 1]); editor.moveBlocksDown(); }) },
    { id: "link", label: uiText("複製區塊連結"), icon: <Link2 size={16}/>, onSelect: () => withBlocks(blocks => copyText(location.origin + "/?note=" + encodeURIComponent(note.id) + "&block=" + encodeURIComponent(blocks[0].id))) },
    ...(contextBlocks[0]?.type === "blockReference" ? [{
      id:"edit-source",label:contextBlocks[0].props.editable&&!contextBlocks[0].props.blockId?uiText("完成來源編輯"):uiText("編輯來源"),onSelect:()=>withBlocks(blocks=>{
        const props=blocks[0].props as any;
        if(props.blockId)onOpenNote(props.noteId,props.blockId);
        else editor.updateBlock(blocks[0],{props:{editable:!props.editable}} as any);
      }),
    },{
      id:"unsync",label:uiText("轉為獨立副本"),onSelect:()=>withBlocks(async blocks=>{
        const props=blocks[0].props as any;
        const target=await resolveBlockTarget(props.noteId,props.blockId);
        const source=await api<Note>("/notes/"+encodeURIComponent(target.noteId));
        const values=target.blockId?[findBlock(source.content?.blocks || [],target.blockId)].filter(Boolean):source.content?.blocks || [];
        if(!values.length)throw new Error(uiText("來源區塊已移除"));
        editor.replaceBlocks(blocks,cloneBlocks(values));
      }),
    }]:[]),
    {id:"selection-count",label:(Array.from(contextBlocks.map(b=>textOf(b)).join(" ")).length)+uiText(" 字元 · ")+(Array.from(new Intl.Segmenter("zh-TW",{granularity:"word"}).segment(contextBlocks.map(b=>textOf(b)).join(" "))).filter(part=>part.isWordLike).length)+uiText(" 個字詞"),disabled:true},
    { id: "remove", label: uiText("刪除區塊"), danger: true, icon: <Trash2 size={16}/>, onSelect: () => withBlocks(blocks => { editor.removeBlocks(blocks); }) },
  ];
  const parityCallbacks = useRef<any>({});
  parityCallbacks.current = {
    page: (blocks: any[]) => { void actions.createPage(blocks); },
    menu: () => { const box = editor.getSelectionBoundingBox() || editor.domElement.getBoundingClientRect(); openBlockMenu(null, { x: box.left, y: box.bottom }); },
    link: openLink, comment: actions.openComment, fullscreen: actions.fullscreen,
  };
  useEffect(() => {
    const release = installEditorParity(editor, {
      page: blocks => parityCallbacks.current.page(blocks),
      menu: () => parityCallbacks.current.menu(),
      link: () => parityCallbacks.current.link(),
      comment: () => parityCallbacks.current.comment(),
      fullscreen: block => parityCallbacks.current.fullscreen(block),
    });
    const openPage = (event: Event) => onOpenNote((event as CustomEvent<string>).detail);
    const host = editor.domElement;
    host.addEventListener("kanso:open-page", openPage);
    return () => { release(); host.removeEventListener("kanso:open-page", openPage); };
  }, [editor, onOpenNote]);
  const contextValue = useMemo<EditorContext>(
    () => ({ note, notes, theme, previewOrigin, open: onOpenNote, mathCursor, askAgent: onAskAgent, date: openDate, media: actions.editMedia, fullscreen: actions.fullscreen }),
    [note, notes, theme, previewOrigin, onOpenNote, onAskAgent],
  );
  return (
    <Context.Provider value={contextValue}>
      <DocumentConflicts doc={session.doc} />
      <div ref={formattingToolbar} className="markdown-formatting block-formatting" role="toolbar" aria-label={uiText("文字格式")}>
        <span className="paragraph-style-control">
          <ParagraphIcon size={18} aria-hidden="true"/>
          <select aria-label={uiText("段落樣式")} title={uiText("段落樣式")} onPointerDown={event => event.currentTarget.focus({ preventScroll: true })} value={heading} disabled={!inline} onChange={event => changeBlock(event.target.value === "0" ? "paragraph" : "heading", Number(event.target.value))}>
            <option value="0">{uiText("內文")}</option><option value="1">{uiText("大標題")}</option><option value="2">{uiText("標題")}</option><option value="3">{uiText("小標題")}</option><option value="4">{uiText("標題 4")}</option>
          </select>
        </span>
        <button className="writing-bold" type="button" title={uiText("粗體")} aria-label={uiText("粗體")} aria-pressed={Boolean(currentStyles.bold)} disabled={!inline} onMouseDown={e => e.preventDefault()} onClick={() => { editor.focus(); editor.toggleStyles({ bold: true }); }}><Bold size={17}/></button>
        <button type="button" title={uiText("復原")} aria-label={uiText("復原")} onMouseDown={e => e.preventDefault()} onClick={() => runDocumentHistory(editor, "undo")}><Undo2 size={17}/></button>
<button type="button" title={uiText("重做")} aria-label={uiText("重做")} onMouseDown={e => e.preventDefault()} onClick={() => runDocumentHistory(editor, "redo")}><Redo2 size={17}/></button>
        <button type="button" className="writing-insert-trigger" title={uiText("插入")} aria-label={uiText("插入")} aria-haspopup="menu" aria-expanded={Boolean(insertionMenu.target)}
          onMouseDown={event => event.preventDefault()} onClick={event => { const bounds = event.currentTarget.getBoundingClientRect(); insertionMenu.open(null,{x:bounds.left,y:bounds.bottom,trigger:event.currentTarget}); }}><Plus size={17}/><span>{uiText("插入")}</span></button>
<button className="mobile-block-trigger" onContextMenu={event => { event.preventDefault(); openBlockMenu(null,{x:event.clientX,y:event.clientY,trigger:event.currentTarget}); }} type="button" title={uiText("區塊操作")} aria-label={uiText("區塊操作")} aria-haspopup="menu" aria-expanded={Boolean(blockMenu.target)} onMouseDown={e => e.preventDefault()} onClick={event => { const box = event.currentTarget.getBoundingClientRect(); openBlockMenu(null, { x: box.left, y: box.bottom, trigger: event.currentTarget }); }}><MoreHorizontal size={17}/></button>
        <FormattingMore>
<button className="mobile-inline-bold" type="button" title={uiText("粗體")} aria-label={uiText("粗體")} aria-pressed={Boolean(currentStyles.bold)} disabled={!inline} onMouseDown={e => e.preventDefault()} onClick={() => { editor.focus(); editor.toggleStyles({ bold: true }); }}><Bold size={17}/></button>
<button type="button" title={uiText("斜體")} aria-label={uiText("斜體")} aria-pressed={Boolean(currentStyles.italic)} disabled={!inline} onMouseDown={e => e.preventDefault()} onClick={() => { editor.focus(); editor.toggleStyles({ italic: true }); }}><Italic size={17}/></button>
<button type="button" title={uiText("項目清單")} aria-label={uiText("項目清單")} aria-pressed={currentBlock.type === "bulletListItem"} disabled={!inline} onMouseDown={e => e.preventDefault()} onClick={() => changeBlock(currentBlock.type === "bulletListItem" ? "paragraph" : "bulletListItem")}><List size={17}/></button>
          <button type="button" title={uiText("待辦清單")} aria-label={uiText("待辦清單")} aria-pressed={currentBlock.type === "checkListItem"} disabled={!inline} onMouseDown={e => e.preventDefault()} onClick={() => changeBlock(currentBlock.type === "checkListItem" ? "paragraph" : "checkListItem")}><ListTodo size={17}/></button>
          <button type="button" title={uiText("引言")} aria-label={uiText("引言")} aria-pressed={currentBlock.type === "quote"} disabled={!inline} onMouseDown={e => e.preventDefault()} onClick={() => changeBlock(currentBlock.type === "quote" ? "paragraph" : "quote")}><Quote size={17}/></button>
          <span className="markdown-tool-separator"/>
          <button type="button" title={uiText("連結")} aria-label={uiText("連結")} disabled={!inline} onMouseDown={e => e.preventDefault()} onClick={openLink}><Link2 size={17}/></button>
          <button type="button" title={uiText("建立知識關係")} aria-label={uiText("建立知識關係")} data-format-label="關係" onMouseDown={e => e.preventDefault()} onClick={() => {setRelationError("");setRelationOpen(true);}}><Network size={17}/></button>
          <button type="button" title={uiText("在右側新增並排")} aria-label={uiText("在右側新增並排")} data-format-label="並排" onMouseDown={e => e.preventDefault()} onClick={() => parallelBlock(editor, editor.getTextCursorPosition().block.id, "right")}><Columns2 size={17}/></button>
          
          <span className="markdown-tool-separator"/>
          <button className="format-block-action" onContextMenu={event => { event.preventDefault(); openBlockMenu(null,{x:event.clientX,y:event.clientY,trigger:event.currentTarget}); }} type="button" title={uiText("區塊操作")} aria-label={uiText("區塊操作")} aria-haspopup="menu" aria-expanded={Boolean(blockMenu.target)} onMouseDown={e => e.preventDefault()} onClick={event => { const box = event.currentTarget.getBoundingClientRect(); openBlockMenu(null, { x: box.left, y: box.bottom, trigger: event.currentTarget }); }}><MoreHorizontal size={17}/></button>
        </FormattingMore>
      </div>
      {linkOpen && <dialog ref={linkDialog} className="markdown-link-dialog" aria-label={uiText("插入連結")} onCancel={() => setLinkOpen(false)} onClose={() => setLinkOpen(false)}>
        <form onSubmit={insertLink}>
          <header><h2>{uiText("插入連結")}</h2><button type="button" className="icon-button" aria-label={uiText("關閉")} onClick={() => setLinkOpen(false)}><X size={18}/></button></header>
          <label>{uiText("網址")}<input autoFocus type="text" inputMode="url" value={linkUrl} onChange={event => setLinkUrl(event.target.value)} required/></label>
          <label>{uiText("顯示文字")}<input value={linkText} onChange={event => setLinkText(event.target.value)}/></label>
          {linkError && <p role="alert">{linkError}</p>}
          <footer><button type="button" onClick={() => setLinkOpen(false)}>{uiText("取消")}</button><button type="submit" className="primary">{uiText("插入")}</button></footer>
        </form>
      </dialog>}
      {relationOpen && <StructuredDialog className="kanso-editor-dialog kanso-relation-dialog" label={uiText("建立知識關係")} onClose={() => setRelationOpen(false)}>
        <GraphLinkForm notes={notes} notebooks={[]} sourceId={note.id} relation="related" labels={relationLabels}
          error={relationError} compactSource onClose={() => { setRelationOpen(false); requestAnimationFrame(() => editor.focus()); }}
          onConnect={async (source, target, type, label, anchors) => {
            try {
              await api("/links", {method:"POST", body:JSON.stringify({source,target,type,label,...anchors})});
              window.dispatchEvent(new Event("kanso:graph")); return true;
            } catch (reason) { setRelationError((reason as Error).message); return false; }
          }}/>
      </StructuredDialog>}
      {textPaste.dialog}
      {actions.dialogs}
      {menuError && <div className="inline-error" role="alert">{menuError}</div>}
      {insertionMenu.target && <ContextMenu target={insertionMenu.target} label={uiText("插入")} onClose={insertionMenu.close} items={[
        {id:"paragraph",label:uiText("內文"),icon:<Pilcrow size={17}/>,onSelect:()=>insertWritingBlock("paragraph")},
        {id:"heading",label:uiText("標題"),icon:<Heading2 size={17}/>,onSelect:()=>insertWritingBlock("heading")},
        {id:"checklist",label:uiText("待辦清單"),icon:<ListTodo size={17}/>,onSelect:()=>insertWritingBlock("checkListItem")},
        {id:"bullet",label:uiText("項目清單"),icon:<List size={17}/>,onSelect:()=>insertWritingBlock("bulletListItem")},
        {id:"file",label:uiText("檔案"),icon:<Paperclip size={17}/>,onSelect:()=>insertMedia("file")},
        {id:"image",label:uiText("圖片"),icon:<Image size={17}/>,onSelect:insertImage},
        {id:"video",label:uiText("影片"),icon:<Film size={17}/>,onSelect:()=>insertMedia("video")},
        {id:"audio",label:uiText("音訊"),icon:<Music size={17}/>,onSelect:()=>insertMedia("audio")},
        {id:"embed",label:uiText("嵌入網頁"),icon:<ExternalLink size={17}/>,onSelect:()=>insertMedia("externalEmbed")},
      ]}/>}
      {blockMenu.target && <ContextMenu searchable target={blockMenu.target} label={uiText("區塊操作")} items={blockItems} onClose={blockMenu.close}/>}
      <div className="block-context-surface" onKeyDownCapture={event => {
        if (!isComposingKey(event.nativeEvent) && (event.ctrlKey || event.metaKey) && !event.altKey && (event.key.toLowerCase() === "z" || (event.key.toLowerCase() === "y" && !event.shiftKey))) {
          event.preventDefault();
          event.stopPropagation();
          runDocumentHistory(editor, event.shiftKey || event.key.toLowerCase() === "y" ? "redo" : "undo");
          return;
        }
        if (event.key === "Enter" && !event.shiftKey && !event.ctrlKey && !event.metaKey && !event.altKey && !isComposingKey(event.nativeEvent)) {
          const target = event.target instanceof Element ? event.target : null;
          const selected = editor.domElement.getAttribute("aria-activedescendant");
          if (target?.closest(".bn-editor") === editor.domElement && (!selected || !document.getElementById(selected))) {
            // Release an empty or pending menu before the native paragraph command.
            flushSync(() => editor.getExtension(SuggestionMenu)?.closeMenu());
          }
        }
        if (isComposingKey(event.nativeEvent) || !(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey || event.key.toLowerCase() !== "a") return;
        const target=event.target instanceof Element?event.target:null;
        if (!target || target.closest("input,textarea") || target.closest(".bn-editor") !== editor.domElement) return;
        event.preventDefault(); event.stopPropagation();
        const view=editor._tiptapEditor.view;
        view.dispatch(view.state.tr.setSelection(new AllSelection(view.state.doc)));
      }} onPointerDownCapture={event => {
        if (event.pointerType !== "touch" || event.defaultPrevented) return;
        const anchor = event.target instanceof Element ? event.target.closest('a[data-inline-content-type="link"][href]') : null;
        // Preserve the pending click position while the mobile editor toolbar is closed.
        const image = event.target instanceof Element ? event.target.closest('[data-content-type="image"] img') : null;
        if (image || (anchor && !anchor.hasAttribute("download"))) event.preventDefault();
      }} onClickCapture={event => {
        if (event.defaultPrevented || event.button !== 0) return;
        const image = (event.nativeEvent as PointerEvent).pointerType === "touch" && event.target instanceof Element
          ? event.target.closest('[data-content-type="image"] img') : null;
        const imageId = image?.closest<HTMLElement>(".bn-block-outer[data-id]")?.dataset.id;
        const imageBlock = imageId && editor.getBlock(imageId);
        if (imageBlock?.type === "image" && imageBlock.props.url) {
          event.preventDefault(); event.stopPropagation();
          actions.fullscreen(imageBlock);
          return;
        }
        const anchor = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[data-inline-content-type="link"][href]') : null;
        if (!anchor || anchor.hasAttribute("download") || internalNoteLink(anchor.href, location.href)) return;
        event.preventDefault(); event.stopPropagation();
        window.open(anchor.href, anchor.target || "_blank", "noopener,noreferrer");
      }} onDoubleClickCapture={event=>{
        const target=event.target instanceof Element?event.target.closest("img"):null;
        const media=target?.closest('[data-content-type="image"]');
        const id=media?.closest<HTMLElement>('.bn-block-outer[data-id],.bn-block[data-id]')?.dataset.id;
        const block=id&&editor.getBlock(id);
        if(block&&block.type==="image"&&block.props.url){event.preventDefault();event.stopPropagation();actions.fullscreen(block);}
      }} onContextMenu={event => {
        if ((event.target as Element).closest("input,textarea,[data-native-contextmenu]")) return;
        if ((event.target as Element).closest(".bn-editor") !== editor.domElement) return;
        event.preventDefault(); event.stopPropagation();
        openBlockMenu(event.target as Element, { x: event.clientX, y: event.clientY });
      }} onKeyDown={event => {
        if (event.key !== "ContextMenu" && !(event.shiftKey && event.key === "F10")) return;
        if ((event.target as Element).closest("input,textarea")) return;
        event.preventDefault(); event.stopPropagation();
        const box = editor.getSelectionBoundingBox() || editor.domElement.getBoundingClientRect();
        openBlockMenu(null, { x: box.left, y: box.bottom });
      }}>
      <BlockNoteView
        editor={editor}
        theme={theme}
        slashMenu={false}
        emojiPicker={false}
        sideMenu={false}
        formattingToolbar={false}
        onChange={() => {
          if (mathCursor.current && !editor.getBlock(mathCursor.current.id)) mathCursor.current = null;
          if (saved.current) clearTimeout(saved.current);
          saved.current = setTimeout(
            () => onChangeRef.current?.(editor.document),
            300,
          );
        }}
      >
        <SideMenuController sideMenu={LayoutSideMenu} floatingUIOptions={{ elementProps: { style: { zIndex: 4 } } }} />
        <FormattingToolbarController
          floatingUIOptions={{ useFloatingOptions: { placement: "bottom-start" }, elementProps: { style: { zIndex: 1200 } } }}
          formattingToolbar={() => (
            <FormattingToolbar>
              {getFormattingToolbarItems().map(item => item.key === "fileDownloadButton"
                ? <DownloadSelectedFile key={item.key} onError={setMenuError}/>
                : item.key === "blockTypeSelect" ? <span className="kanso-block-type-control" key={item.key} title={uiText("段落樣式")}>{item}</span> : item)}
              {editor.getSelectedText() && <SelectionStatistics text={editor.getSelectedText()}/>}
              {onAskAgent && (
                <button
                  type="button"
                  className="bn-toolbar-ask-agent"
                  aria-label={uiText("問 AI 助理")}
                  title={uiText("以選取文字詢問 AI 助理")}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    const selectedText =
                      window.getSelection()?.toString().trim() ||
                      (editor.getSelection()?.blocks || [editor.getTextCursorPosition().block])
                        .map((b: any) => textOf(b))
                        .join("\n")
                        .trim();
                    onAskAgent(selectedText.slice(0, 30000));
                  }}
                >
                  <Sparkles size={17} aria-hidden="true" />
                </button>
              )}
              <span className="kanso-canvas-control">
              <Presentation size={17} aria-hidden="true"/>
              <select
                title={uiText("送至白板")}
                aria-label={uiText("送至白板")}
                value=""
                onChange={async (e) => {
                  const id = e.target.value;
                  if (!id) return;
                  const blocks = editor.getSelection()?.blocks || [
                    editor.getTextCursorPosition().block,
                  ];
                  const destination = getCollab(id);
                  onOpenNote(id);
                  await destination.ready;
                  const { convertToExcalidrawElements } =
                    await import("@excalidraw/excalidraw");
                  const map = destination.doc.getMap<any>("canvasElements");
                  const existing = Array.from(map.values()).filter((el: any) => el && !el.isDeleted);
                  const baseX = existing.length
                    ? Math.max(...existing.map((el: any) => (Number(el.x) || 0) + (Number(el.width) || 0))) + 60
                    : 80;
                  const baseY = existing.length
                    ? Math.min(...existing.map((el: any) => Number(el.y) || 80))
                    : 80;
                  const cardBg = theme === "dark" ? "#21322a" : "#edf6f2";
                  const cardStroke = theme === "dark" ? "#5ec299" : "#2d7d60";
                  const additions = convertToExcalidrawElements(
                    blocks.map((b: any, i: number) => ({
                      type: "rectangle",
                      x: baseX + i * 320,
                      y: baseY,
                      width: 280,
                      height: 160,
                      backgroundColor: cardBg,
                      strokeColor: cardStroke,
                      link: "/?note=" + note.id + "&block=" + b.id,
                      customData: { noteId: note.id, blockId: b.id },
                      label: {
                        text: textOf(b).slice(0, 160),
                        fontSize: 16,
                        fontFamily: 2,
                      },
                    })) as any,
                  );
                  destination.doc.transact(() =>
                    additions.forEach((el) => map.set(el.id, el)),
                  );
                }}
              >
                <option value="">{uiText("送至白板")}</option>
                {notes
                  .filter((n) => n.kind === "canvas" && !n.trashed)
                  .map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.title}
                    </option>
                  ))}
              </select>
              </span>
            </FormattingToolbar>
          )}
        />
        <ActiveSuggestionMenu suggestionMenuComponent={LocalizedSuggestionMenu}
          triggerCharacter="/"
          getItems={async q => {
            const value=q.replace(/^turn\s*/i,"");
            if(/^turn/i.test(q)) return groupSuggestions(filterSuggestionItems(commandItems.filter(item=>item.group===uiText("轉換成")),value));
            if(/^color\s*/i.test(q)) return groupSuggestions(filterSuggestionItems(commandItems.filter(item=>item.group===uiText("顏色")||item.group===uiText("背景")),q.replace(/^color\s*/i,"")));
            return groupSuggestions(filterSuggestionItems([...getDefaultReactSlashMenuItems(editor).map(item=>["image","video","audio","file"].includes((item as any).key)?{...item,onItemClick:()=>insertMedia((item as any).key)}:item), ...extraItems, ...commandItems],q));
          }}
        />
        <ActiveSuggestionMenu suggestionMenuComponent={LocalizedSuggestionMenu} triggerCharacter=":" minQueryLength={1} getItems={async q=>{
          const {loadFrimousseData,searchEmojis}=await import("@blocknote/core/emoji-data");
          const [english,local]=await Promise.all([loadFrimousseData("en"),loadFrimousseData("zh-TW")]);
          const aliases:Record<string,string>={apple:"🍎",clapping:"👏",clap:"👏",wave:"👋",thumbsup:"👍",heart:"❤️",smile:"😄"};
          const values=[...searchEmojis(english.emojis,q),...searchEmojis(local.emojis,q)];
          const unique=Array.from(new Map(values.map(item=>[item.emoji,item])).values());
          const preferred=aliases[q.toLocaleLowerCase()];
          if(preferred&&!unique.some(item=>item.emoji===preferred)){const item=english.emojis.find(item=>item.emoji===preferred);if(item)unique.unshift(item);}
          const score=(item:any)=>item.emoji===preferred?0:(english.emojis.find(e=>e.emoji===item.emoji)?.label.toLocaleLowerCase().split(/\s+/).includes(q.toLocaleLowerCase())?1:2);
          return unique.sort((a,b)=>score(a)-score(b)).slice(0,36).map(item=>({title:local.emojis.find(e=>e.emoji===item.emoji)?.label||item.label,icon:<span>{item.emoji}</span>,group:"Emoji",onItemClick:()=>editor.insertInlineContent([item.emoji+" "])}));
        }}/>
        <ActiveSuggestionMenu suggestionMenuComponent={LocalizedSuggestionMenu} triggerCharacter="[[" getItems={q=>pageSuggestions(q)}/>
        <ActiveSuggestionMenu suggestionMenuComponent={LocalizedSuggestionMenu} triggerCharacter="+" getItems={q=>pageSuggestions(q,true)}/>
        <ActiveSuggestionMenu suggestionMenuComponent={LocalizedSuggestionMenu} triggerCharacter="@" getItems={mentionSuggestions}/>
        <ActiveSuggestionMenu suggestionMenuComponent={LocalizedSuggestionMenu}
          triggerCharacter="(("
          getItems={async (q) => {
            const search = new URLSearchParams({
              q,
              kind: "document",
              limit: "5",
              context: "blocks",
            });
            const { notes } = await api<{ notes: Note[] }>("/notes?" + search);
            const docs = await Promise.all(
              notes.map(async (match) => ({
                note: await api<Note>("/notes/" + match.id),
                match: match.match_block,
              })),
            );
            const term = q.trim().toLocaleLowerCase();
            return docs.flatMap(({ note, match }) => {
              const candidates = Array.from(
                documentBlocks(note.content?.blocks || []),
              )
                .map((block) => ({
                  id: block.id,
                  title: textOf(block.content).trim(),
                }))
                .filter((block) => block.id && block.title);
              const hits = term
                ? candidates.filter(
                    (b) =>
                      b.id === match ||
                      b.title.toLocaleLowerCase().includes(term),
                  )
                : [];
              return (hits.length ? hits : candidates)
                .slice(0, 4)
                .map((block) => ({
                  title: block.title.slice(0, 75),
                  subtext: note.title,
                  group: uiText("區塊"),
                  onItemClick: () =>
                    actions.insertMention(note, block.id, block.title),
                }));
            });
          }}
        />
      </BlockNoteView>
      </div>
    </Context.Provider>
  );
}
export default function BlockEditor(props: Props) {
  useLocale();
  const session = useCollabSession(props.note.id, props.note.yjs_state);
  const [readySession, setReadySession] = useState(() =>
    session.initialized ? session : null,
  );
  useEffect(() => {
    let active = true;
    session.ready.then(() => {
      if (active) setReadySession(session);
    });
    return () => {
      active = false;
    };
  }, [session]);
  return readySession === session ? (
    <ReadyEditor {...props} />
  ) : (
    <div className="loading-surface" role="status" aria-label={uiText("開啟筆記")}>
      {props.note.excerpt ? <p className="opening-excerpt">{listExcerpt(props.note)}</p> : uiText("開啟筆記…")}
    </div>
  );
}
