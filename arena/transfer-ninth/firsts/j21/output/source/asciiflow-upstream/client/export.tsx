import { ASCII, UNICODE } from "#asciiflow/client/constants";
import styles from "#asciiflow/client/toolbar.module.css";
import { DrawingId, store, useAppStore } from "#asciiflow/client/store";
import { layerToText } from "#asciiflow/client/text_utils";
import {
  Toast,
} from "#asciiflow/client/ui/components";
import * as React from "react";
import { DrawingStringifier } from "#asciiflow/client/store/drawing_stringifier";
import { DrawingSvg, downloadSvg } from "#asciiflow/client/export_svg";

export interface IExportConfig {
  wrapper?: "star" | "star-filled" | "triple-quotes" | "hash" | "slash" | "three-slashes" | "dash" | "apostrophe" | "semicolon" | "backticks" | "four-spaces";
  indent?: number;
  characters?: "basic" | "extended";
}

// ---------------------------------------------------------------------------
// Custom terminal-style dropdown
// ---------------------------------------------------------------------------

function TermSelect({
  label,
  autoFocus,
  color,
  value,
  options,
  onChange,
}: {
  label: string;
  autoFocus?: boolean;
  color?: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = React.useState(false);
  const trigger = React.useRef<HTMLButtonElement>(null);
  const menu = React.useRef<HTMLDivElement>(null);
  const active = Math.max(0, options.findIndex(option => option.value === value));

  React.useLayoutEffect(() => {
    if (open) menu.current?.querySelectorAll("button")[active].focus();
  }, [open, active]);

  function dismiss() {
    setOpen(false);
    trigger.current?.focus();
  }

  function navigate(event: React.KeyboardEvent) {
    const {key} = event;
    if (key === "Escape" && open) {
      event.stopPropagation();
      dismiss();
      return;
    }
    if (!["ArrowUp", "ArrowDown", "Home", "End"].includes(key)) return;
    event.preventDefault();
    if (!open) {
      setOpen(true);
      return;
    }
    const items = Array.from(menu.current.querySelectorAll("button"));
    const index = items.indexOf(document.activeElement as HTMLButtonElement);
    const next = key === "Home" ? 0 : key === "End" ? items.length - 1 :
      (index + (key === "ArrowUp" ? -1 : 1) + items.length) % items.length;
    items[next].focus();
  }

  const current = options.find((o) => o.value === value);

  return (
    <div className={styles.exportSelect}>
      <div
        className={styles.customSelect}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false);
        }}
        onKeyDown={navigate}
      >
        <button
          ref={trigger}
          autoFocus={autoFocus}
          aria-label={label + " " + current?.label}
          aria-expanded={open}
          className={styles.customSelectTrigger}
          style={color ? { color: `color-mix(in srgb, ${color} 74%, var(--color-text))` } : undefined}
          onClick={() => setOpen(!open)}
        >
          <span className={styles.exportSelectLabel}>{label}</span>
          {current ? current.label : value}{" "}
          <span className={styles.customSelectChevron}>{open ? "\u25b2" : "\u25bc"}</span>
        </button>
        {open && (
          <div ref={menu} className={styles.customSelectPanel}>
            {options.map((opt) => (
              <button
                key={opt.value}
                aria-pressed={opt.value === value}
                className={[
                  styles.customSelectOption,
                  opt.value === value ? styles.customSelectOptionActive : "",
                ].filter(Boolean).join(" ")}
                onClick={() => {
                  onChange(opt.value);
                  dismiss();
                }}
              >
                {opt.value === value ? "> " : "  "}{opt.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Export panel
// ---------------------------------------------------------------------------

export function ExportPanel({
  drawingId,
  onClose,
}: {
  drawingId: DrawingId;
  onClose: () => void;
}) {
  const [previewOpen, setPreviewOpen] = React.useState(false);
  const [svgMode, setSvgMode] = React.useState(false);
  const [zoomed, setZoomed] = React.useState(false);
  const [toastOpen, setToastOpen] = React.useState(false);
  const svg = React.useRef<SVGSVGElement>(null);
  const exportConfig = useAppStore((s) => s.exportConfig);
  useAppStore((s) => s.canvasVersion);
  const layer = store.canvas(drawingId).committed;
  const content = React.useMemo(() => layerToText(layer), [layer]);
  const drawingText = React.useMemo(
    () => applyConfig(content, exportConfig), [content, exportConfig]
  );
  const files = useAppStore(s => s.localDrawingIds);
  const name = React.useMemo(() => {
    if (drawingId.shareSpec) {
      return new DrawingStringifier().deserialize(drawingId.shareSpec).name || "asciiflow";
    }
    // React Router keeps reserved characters such as & encoded in params.
    // Use the name from Files for the title and suggested download name.
    const file = files.find(
      id => decodeURI(id.href) === "/local/" + drawingId.localId
    );
    return file?.localId || drawingId.localId || "asciiflow";
  }, [drawingId, files]);

  return (
    <>
      <div
        className={styles.exportPanel}
        data-testid="export-dialog"
        data-export-controls=""
        onKeyDown={(event) => {
          if (event.key === "Escape") onClose();
        }}
      >
        <div className={styles.exportRow}>
          <div className={styles.exportOptions}>
            <TermSelect
              autoFocus
              label="character set:"
              color="var(--color-cyan)"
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
              color="var(--color-purple)"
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
            <div className={styles.exportFormat} role="group" aria-label="Export format">
              <button aria-pressed={!svgMode} onClick={() => setSvgMode(false)}>text</button>
              <button
                title="Preview SVG"
                aria-label="SVG preview"
                aria-pressed={svgMode}
                onClick={() => setSvgMode(true)}
              >SVG</button>
            </div>
            {svgMode ? (
              <>
                {content && (
                  <button
                    className={styles.actionBtn}
                    title={zoomed ? "Fit drawing in preview" : "Show at twice the SVG size"}
                    onClick={() => setZoomed(!zoomed)}
                  >[{zoomed ? "fit" : "2×"}]</button>
                )}
                <button
                  className={styles.actionBtn}
                  data-testid="download-svg"
                  disabled={!content}
                  onClick={() => downloadSvg(svg.current, name)}
                >[download SVG]</button>
              </>
            ) : (
              <>
                <button
                  className={styles.actionBtn}
                  aria-expanded={previewOpen}
                  onClick={() => setPreviewOpen(!previewOpen)}
                >[{previewOpen ? "close" : "preview"}]</button>
                <button
                  className={styles.actionBtn}
                  title="Copy to clipboard"
                  aria-label="Copy to clipboard"
                  data-testid="copy-to-clipboard"
                  onClick={async () => {
                    await navigator.clipboard.writeText(drawingText);
                    setToastOpen(true);
                  }}
                >[copy text]</button>
              </>
            )}
          </div>
        </div>
        {svgMode ? (
          <div
            className={[styles.exportPreview, styles.svgPreview, zoomed ? styles.zoomed : ""].join(" ")}
            data-testid="svg-preview"
            role="region"
            aria-label="SVG preview"
            tabIndex={0}
          >
            {content
              ? <DrawingSvg ref={svg} text={drawingText} name={name} />
              : <div className={styles.emptyPreview}>Draw on the canvas to preview an SVG.</div>}
          </div>
        ) : previewOpen && (
          <div className={styles.exportPreview} tabIndex={0} aria-label="Text preview">
            <pre className={styles.exportPreviewText} data-testid="export-text">{drawingText}</pre>
          </div>
        )}
      </div>
      <Toast
        open={toastOpen}
        message="copied to clipboard"
        onClose={() => setToastOpen(false)}
      />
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
