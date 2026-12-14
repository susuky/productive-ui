import { DrawingStringifier } from "#asciiflow/client/store/drawing_stringifier";
import { DrawingSvg, svgLayout, downloadSvg } from "#asciiflow/client/svg";
import { ASCII, UNICODE } from "#asciiflow/client/constants";
import styles from "#asciiflow/client/toolbar.module.css";
import { DrawingId, store, ToolMode, useAppStore } from "#asciiflow/client/store";
import { layerToText } from "#asciiflow/client/text_utils";
import * as React from "react";

export interface IExportConfig {
  wrapper?: "star" | "star-filled" | "triple-quotes" | "hash" | "slash" | "three-slashes" | "dash" | "apostrophe" | "semicolon" | "backticks" | "four-spaces";
  indent?: number;
  characters?: "basic" | "extended";
}

// ---------------------------------------------------------------------------
// Custom terminal-style dropdown
// ---------------------------------------------------------------------------

function TermSelect({
  label, color, value, options, onChange,
}: {
  label: string;
  color: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = React.useState(false);
  const trigger = React.useRef<HTMLButtonElement>(null);
  const list = React.useRef<HTMLDivElement>(null);
  const index = options.findIndex((opt) => opt.value === value);
  const current = options[index];
  const close = () => {
    setOpen(false);
    trigger.current.focus({ preventScroll: true });
  };

  React.useLayoutEffect(() => {
    if (open) {
      const option = list.current.children[Math.max(0, index)] as HTMLButtonElement;
      option.focus({ preventScroll: true });
      option.scrollIntoView({ block: "nearest" });
    }
  }, [open, index]);

  return (
    <div
      className={styles.exportSelect}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.stopPropagation();
          close();
        }
        if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
          event.preventDefault();
          if (!open) return setOpen(true);
          const items = Array.from(list.current.querySelectorAll("button"));
          const at = items.indexOf(event.target as HTMLButtonElement);
          const direction = event.key === "ArrowDown" ? 1 : -1;
          const next = event.key === "Home" ? 0 : event.key === "End"
            ? items.length - 1 : (at + direction + items.length) % items.length;
          items[next].focus();
        }
      }}
    >
      <button
        ref={trigger}
        className={styles.customSelectTrigger}
        aria-expanded={open}
        aria-label={label + " " + (current?.label ?? value)}
        onClick={() => setOpen(!open)}
      >
        <span className={styles.exportSelectLabel}>{label}</span>
        <span style={{color}}>{current?.label ?? value} <span aria-hidden="true">{open ? "▴" : "▾"}</span></span>
      </button>
      {open && (
        <div className={styles.customSelectPanel} ref={list} role="group" aria-label={label}>
          {options.map((opt) => (
            <button
              key={opt.value}
              className={styles.customSelectOption}
              aria-pressed={opt.value === value}
              onClick={() => {
                onChange(opt.value);
                close();
              }}
            >
              <span aria-hidden="true">{opt.value === value ? "›" : ""}</span>
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function drawingName(id: DrawingId) {
  // The router keeps reserved characters escaped. Use the name from Files.
  const local = store.localDrawingIds.find(entry => entry.href === window.location.hash.slice(1));
  const name = id.shareSpec ? new DrawingStringifier().deserialize(id.shareSpec).name
    : local?.localId || id.localId;
  return ((name || "asciiflow").replace(/[\\/:*?"<>|]/g, "-").replace(/\.svg$/i, "") || "asciiflow") + ".svg";
}

export function ExportPanel({ drawingId }: { drawingId: DrawingId }) {
  const [textMode, setTextMode] = React.useState(false);
  const [actualSize, setActualSize] = React.useState(false);
  const [copyStatus, setCopyStatus] = React.useState<"idle" | "done" | "failed">("idle");
  const exportConfig = useAppStore((s) => s.exportConfig);
  const canvasVersion = useAppStore((s) => s.canvasVersion);
  const svg = React.useRef<SVGSVGElement>(null);

  const filename = React.useMemo(() => drawingName(drawingId), [drawingId]);
  const source = React.useMemo(() => {
    const canvas = store.canvas(drawingId);
    // Include visible typing without committing or invalidating the user's redo history.
    const withTyping = store.toolMode() === ToolMode.TEXT && canvas.scratch.size() > 0;
    return layerToText(withTyping ? canvas.committed.apply(canvas.scratch)[0] : canvas.committed);
  }, [drawingId, canvasVersion]);
  const drawingText = React.useMemo(() => applyConfig(source, exportConfig), [source, exportConfig]);
  const layout = React.useMemo(() => svgLayout(drawingText), [drawingText]);
  React.useEffect(() => setCopyStatus("idle"), [drawingText]);
  React.useEffect(() => {
    if (copyStatus !== "done") return;
    const reset = window.setTimeout(() => setCopyStatus("idle"), 1800);
    return () => window.clearTimeout(reset);
  }, [copyStatus]);

  return (
    <>
      <section className={styles.exportPanel} data-testid="export-dialog" id="export-panel" aria-label="Export drawing">
        <div className={styles.exportRow}>
          <div className={styles.exportOptions}>
            <TermSelect
              label="character set:"
              color="var(--ink-cyan)"
              value={exportConfig.characters ?? "extended"}
              options={[
                { value: "extended", label: "extended" },
                { value: "basic", label: "basic" },
              ]}
              onChange={(v) =>
                store.setExportConfig({
                  ...exportConfig,
                  characters: v as any,
                })
              }
            />
            <TermSelect
              label="wrap:"
              color="var(--ink-purple)"
              value={exportConfig.wrapper || "none"}
              options={[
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
              ]}
              onChange={(v) =>
                store.setExportConfig({
                  ...exportConfig,
                  wrapper: v === "none" ? undefined : (v as any),
                })
              }
            />
          </div>
          <div className={styles.exportActions}>
            <button
              className={styles.previewChoice}
              aria-pressed={!textMode}
              onClick={() => setTextMode(false)}
            >
              SVG preview
            </button>
            <button
              className={styles.previewChoice}
              aria-pressed={textMode}
              aria-label="text preview"
              onClick={() => setTextMode(!textMode)}
            >
              {textMode ? <span>[close preview]</span> : <>text <span>[preview]</span></>}
            </button>
            <button
              className={styles.copyText}
              data-testid="copy-to-clipboard"
              aria-label="copy text to clipboard"
              disabled={!source}
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(drawingText);
                  setCopyStatus("done");
                } catch {
                  setTextMode(true);
                  setCopyStatus("failed");
                }
              }}
            >
              <span aria-live="polite">{copyStatus === "done" ? "[✓ copied]" : "[copy text]"}</span>
            </button>
          </div>
        </div>
        {source ? (
          <>
            <div
              className={styles.svgStage}
              style={{ "--ratio": layout.width / layout.height, "--double": layout.width * 2 + "px" } as React.CSSProperties}
              hidden={textMode}
              data-scale={actualSize ? "actual" : "fit"}
              aria-label="SVG preview"
              tabIndex={0}
              role="region"
            >
              <DrawingSvg name={filename} layout={layout} ref={svg} />
            </div>
            {textMode && (
              <div className={styles.exportPreview} tabIndex={0} role="region" aria-label="Text preview">
                {copyStatus === "failed" && <div role="alert">Select the text and copy manually.</div>}
                <pre className={styles.exportPreviewText} data-testid="export-text">{drawingText}</pre>
              </div>
            )}
          </>
        ) : (
          <div className={styles.emptyDrawing}>Draw or paste a diagram to export.</div>
        )}
        <div className={styles.svgFooter}>
          <span className={styles.svgName} title={filename}>{filename}</span>
          {source && <span className={styles.svgSize}>{layout.width} × {layout.height} px</span>}
          {!textMode && source && (
            <div className={styles.svgZoom} role="group" aria-label="SVG preview size">
              <button aria-pressed={!actualSize} onClick={() => setActualSize(false)}>fit</button>
              <button aria-pressed={actualSize} onClick={() => setActualSize(true)}>100%</button>
            </div>
          )}
          <button className={styles.download} disabled={!source}
            onClick={() => downloadSvg(svg.current, filename)}>
            <span aria-hidden="true">↓</span> download SVG
          </button>
        </div>
      </section>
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
      lines().map((line) => `${Array(exportConfig.indent).fill(" ")}${line}`)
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
