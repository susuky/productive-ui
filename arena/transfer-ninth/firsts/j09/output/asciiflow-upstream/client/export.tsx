import { ASCII, UNICODE } from "#asciiflow/client/constants";
import styles from "#asciiflow/client/toolbar.module.css";
import { DrawingId, store, ToolMode, useAppStore } from "#asciiflow/client/store";
import { layerToText } from "#asciiflow/client/text_utils";
import { Toast } from "#asciiflow/client/ui/components";
import { DrawingStringifier } from "#asciiflow/client/store/drawing_stringifier";
import { SvgPreview } from "#asciiflow/client/svg_export";
import * as React from "react";

export interface IExportConfig {
  wrapper?: "star" | "star-filled" | "triple-quotes" | "hash" | "slash" | "three-slashes" | "dash" | "apostrophe" | "semicolon" | "backticks" | "four-spaces";
  indent?: number;
  characters?: "basic" | "extended";
}


const characterSets = [
  { value: "extended", label: "extended" },
  { value: "basic", label: "basic" },
] as const;

const wrappers = [
  { value: "none", label: "none" },
  { value: "star", label: "/* */" },
  { value: "star-filled", label: "/***/" },
  { value: "triple-quotes", label: '""" """' },
  { value: "hash", label: "# hash" },
  { value: "slash", label: "// slash" },
  { value: "three-slashes", label: "/// triple" },
  { value: "dash", label: "-- dash" },
  { value: "apostrophe", label: "' apostrophe" },
  { value: "backticks", label: "``` backticks" },
  { value: "four-spaces", label: "    indent" },
  { value: "semicolon", label: "; semicolon" },
] as const;

function TermSelect<T extends string>({
  label, value, options, onChange,
}: {
  label: string;
  value: T;
  options: ReadonlyArray<{ value: T; label: string }>;
  onChange: (value: T) => void;
}) {
  const [open, setOpen] = React.useState(false);
  const root = React.useRef<HTMLDivElement>(null);
  const trigger = React.useRef<HTMLButtonElement>(null);
  const menu = React.useRef<HTMLDivElement>(null);
  const selected = options.findIndex((item) => item.value === value);

  React.useLayoutEffect(() => {
    if (!open) return;
    const active = menu.current.children[Math.max(0, selected)] as HTMLButtonElement;
    active.focus({ preventScroll: true });
    active.scrollIntoView({block:"nearest"});
    const outside = (e: PointerEvent) => {
      if (!root.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open, selected]);

  function close() {
    setOpen(false);
    trigger.current.focus();
  }

  function navigate(e: React.KeyboardEvent) {
    if (e.key === "Escape" && open) {
      e.stopPropagation();
      close();
      return;
    }
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    if (!open) {
      setOpen(true);
      return;
    }
    const buttons = Array.from(menu.current.querySelectorAll("button"));
    const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const step = e.key === "ArrowDown" ? 1 : -1;
    const next = e.key === "Home" ? 0 : e.key === "End" ? buttons.length - 1 :
      (index + step + buttons.length) % buttons.length;
    buttons[next].focus();
  }

  return (
    <div
      className={styles.exportSelect}
      ref={root}
      onKeyDown={navigate}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      <button
        ref={trigger}
        className={styles.customSelectTrigger}
        onClick={() => setOpen(!open)}
        aria-expanded={open}
      >
        <span className={styles.exportSelectLabel}>{label}</span>
        <span className={styles.exportValue}>{options[selected]?.label ?? value}</span>
        <span className={styles.customSelectChevron} aria-hidden="true">{open ? "▴" : "▾"}</span>
      </button>
      {open && (
        <div ref={menu} className={styles.customSelectPanel} role="group" aria-label={label}>
          {options.map((opt) => (
            <button
              key={opt.value}
              tabIndex={-1}
              className={styles.customSelectOption}
              aria-pressed={opt.value === value}
              onClick={() => {
                onChange(opt.value);
                close();
              }}
            >
              {opt.value === value ? "> " : "  "}{opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

type Preview = "text" | "svg" | null;

export function ExportPanel({
  drawingId, onClose,
}: {
  drawingId: DrawingId;
  onClose: () => void;
}) {
  const [preview, setPreview] = React.useState<Preview>(null);
  const [toastOpen, setToastOpen] = React.useState(false);
  const exportConfig = useAppStore((s) => s.exportConfig);
  const darkMode = useAppStore((s) => s.darkMode);
  useAppStore((s) => s.canvasVersion);
  const panel = React.useRef<HTMLDivElement>(null);
  const textToggle = React.useRef<HTMLButtonElement>(null);
  const svgToggle = React.useRef<HTMLButtonElement>(null);
  const { committed, scratch } = store.canvas(drawingId);
  const typing = store.toolMode() === ToolMode.TEXT && scratch.size() > 0;
  // Include visible text still being typed without committing the user's edit.
  const raw = React.useMemo(
    () => layerToText(typing ? committed.apply(scratch)[0] : committed),
    [committed, scratch, typing]
  );
  const drawingText = React.useMemo(() => applyConfig(raw, exportConfig), [raw, exportConfig]);
  const name = React.useMemo(() => {
    if (drawingId.shareSpec) return new DrawingStringifier().deserialize(drawingId.shareSpec).name;
    // The router leaves reserved characters such as "&" escaped in path params.
    const file = store.localDrawingIds.find((id) =>
      id.localId && decodeURI(id.href) === "/local/" + drawingId.localId
    );
    return file?.localId || drawingId.localId;
  }, [drawingId]);

  React.useLayoutEffect(() => {
    panel.current.querySelector("button").focus({preventScroll:true});
  }, []);

  function handleEscape(e: React.KeyboardEvent) {
    if (e.key !== "Escape") return;
    if (preview) {
      (preview === "svg" ? svgToggle : textToggle).current.focus();
      setPreview(null);
    } else {
      onClose();
    }
  }

  return (
    <>
      <div
        ref={panel}
        className={styles.exportPanel}
        data-testid="export-dialog"
        aria-label="Export drawing"
        role="region"
        onKeyDown={handleEscape}
      >
        <div className={styles.exportRow}>
          <div className={styles.exportOptions}>
            <TermSelect
              label="character set"
              value={exportConfig.characters ?? "extended"}
              options={characterSets}
              onChange={(characters) => store.setExportConfig({ ...exportConfig, characters })}
            />
            <TermSelect
              label="wrap"
              value={exportConfig.wrapper || "none"}
              options={wrappers}
              onChange={(v) => store.setExportConfig({
                ...exportConfig, wrapper: v === "none" ? undefined : v,
              })}
            />
          </div>
          <div className={styles.exportActions}>
            <button
              ref={textToggle}
              className={styles.textToggle}
              onClick={() => setPreview(preview === "text" ? null : "text")}
              aria-pressed={preview === "text"}
              aria-label={preview === "text" ? "close text preview" : "preview text"}
            >
              {preview === "text" ? <>[close<span className={styles.wideLabel}> preview</span>]</> : "[preview]"}
            </button>
            <button
              className={styles.copyText}
              data-testid="copy-to-clipboard"
              aria-label="copy to clipboard"
              onClick={async () => {
                await navigator.clipboard.writeText(drawingText);
                setToastOpen(true);
              }}
            >
              [copy<span className={styles.wideLabel}> to clipboard</span><span className={styles.shortLabel}> text</span>]
            </button>
            <button
              ref={svgToggle}
              className={styles.svgToggle}
              onClick={() => setPreview(preview === "svg" ? null : "svg")}
              aria-pressed={preview === "svg"}
              aria-label={preview === "svg" ? "close SVG preview" : "preview SVG"}
            >
              {preview === "svg" ? "close SVG" : "preview SVG"}
            </button>
          </div>
        </div>
        {preview === "text" && (
          <div className={styles.exportPreview} tabIndex={0} aria-label="Text preview" role="region">
            <pre className={styles.exportPreviewText} data-testid="export-text">{drawingText}</pre>
          </div>
        )}
        {preview === "svg" && (
          raw ? <SvgPreview key={drawingId.toString()} name={name || "asciiflow"} text={drawingText} dark={darkMode} />
              : <div className={styles.emptyPreview} role="status">Draw or paste a diagram to preview its SVG.</div>
        )}
      </div>
      <Toast open={toastOpen} message="copied to clipboard" onClose={() => setToastOpen(false)} />
    </>
  );
}

function applyConfig(text: string, exportConfig: IExportConfig) {
  function lines() {
    return text.split("\n");
  }
  function setLines(lines: string[]) {
    text = lines.join("\n");
  }
  if (exportConfig.characters === "basic") {
    const unicodeToAscii = new Map(
      Object.entries(UNICODE).map(([key, value]) => [
        value,
        (ASCII as any)[key],
      ])
    );
    text = [...text]
      .map((value) => unicodeToAscii.get(value) || value)
      .join("");
  }
  if (exportConfig.indent) {
    setLines(
      lines().map((line) => " ".repeat(exportConfig.indent) + line)
    );
  }
  if (exportConfig.wrapper) {
    if (
      exportConfig.wrapper === "star" ||
      exportConfig.wrapper === "star-filled"
    ) {
      setLines([
        "/*",
        ...lines().map((line) =>
          exportConfig.wrapper === "star-filled" ? ` * ${line}` : line
        ),
        " */",
      ]);
    }
    if (exportConfig.wrapper === "triple-quotes") {
      setLines([
        exportConfig.characters === "basic" ? "\"\"\"" : "u\"\"\"",
        ...lines(),
        "\"\"\"",
      ]);
    }
    if (exportConfig.wrapper === "hash") {
      setLines(lines().map((line) => `# ${line}`));
    }
    if (exportConfig.wrapper === "slash") {
      setLines(lines().map((line) => `// ${line}`));
    }
    if (exportConfig.wrapper === "three-slashes") {
      setLines(lines().map((line) => `/// ${line}`));
    }
    if (exportConfig.wrapper === "dash") {
      setLines(lines().map((line) => `-- ${line}`));
    }
    if (exportConfig.wrapper === "apostrophe") {
      setLines(lines().map((line) => `' ${line}`));
    }
    if (exportConfig.wrapper === "backticks") {
      setLines([
        "```",
        ...lines(),
        "```",
      ]);
    }
    if (exportConfig.wrapper === "four-spaces") {
      setLines(lines().map((line) => `    ${line}`));
    }
    if (exportConfig.wrapper === "semicolon") {
      setLines(lines().map((line) => `; ${line}`));
    }
  }
  return text;
}
