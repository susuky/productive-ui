import { drawingName, saveSvg, SvgSheet } from "#asciiflow/client/svg_export";
import { ASCII, UNICODE } from "#asciiflow/client/constants";
import styles from "#asciiflow/client/toolbar.module.css";
import { DrawingId, store, useAppStore } from "#asciiflow/client/store";
import { layerToText } from "#asciiflow/client/text_utils";
import {
  Toast,
} from "#asciiflow/client/ui/components";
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
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);

  const trigger = React.useRef<HTMLButtonElement>(null);
  const menu = React.useRef<HTMLDivElement>(null);

  function closeMenu() {
    setOpen(false);
    trigger.current?.focus();
  }

  React.useLayoutEffect(() => {
    if (open) menu.current?.querySelector<HTMLButtonElement>('[aria-selected="true"]')?.focus();
  }, [open]);

  function navigate(e: React.KeyboardEvent) {
    const buttons = menu.current?.querySelectorAll("button");
    if (!open) {
      if (["ArrowDown", "ArrowUp"].includes(e.key)) {
        e.preventDefault();
        setOpen(true);
      }
      return;
    }
    if (e.key === "Escape") {
      e.stopPropagation();
      closeMenu();
    }
    if (!buttons?.length) return;
    const index = Array.from(buttons).indexOf(document.activeElement as HTMLButtonElement);
    const next = e.key === "ArrowDown" ? (index + 1) % buttons.length
      : e.key === "ArrowUp" ? (index + buttons.length - 1) % buttons.length
      : e.key === "Home" ? 0 : e.key === "End" ? buttons.length - 1 : null;
    if (next !== null) {
      e.preventDefault();
      buttons[next].focus();
    }
  }

  const current = options.find((o) => o.value === value);

  return (
    <div className={styles.exportSelect}>
      <span className={styles.exportSelectLabel}>{label}</span>
      <div className={styles.customSelect} ref={ref} onKeyDown={navigate}
        onBlur={(e) => {
          if (!ref.current?.contains(e.relatedTarget as Node)) setOpen(false);
        }}>
        <button
          ref={trigger}
          className={styles.customSelectTrigger}
          aria-label={label + " " + current?.label}
          aria-expanded={open}
          aria-haspopup="listbox"
          onClick={() => setOpen(!open)}
        >
          {current ? current.label : value}{" "}
          <span className={styles.customSelectChevron}>{open ? "\u25b2" : "\u25bc"}</span>
        </button>
        {open && (
          <div ref={menu} className={styles.customSelectPanel} role="listbox" aria-label={label}>
            {options.map((opt) => (
              <button
                key={opt.value}
                role="option"
                aria-selected={opt.value === value}
                tabIndex={-1}
                className={[
                  styles.customSelectOption,
                  opt.value === value ? styles.customSelectOptionActive : "",
                ].filter(Boolean).join(" ")}
                onClick={() => {
                  onChange(opt.value);
                  closeMenu();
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
  const [svg, setSvg] = React.useState(false);
  const [zoomed, setZoomed] = React.useState(false);
  const sheet = React.useRef<SVGSVGElement>(null);
  const name = React.useMemo(() => drawingName(drawingId), [drawingId]);
  const [previewOpen, setPreviewOpen] = React.useState(false);
  const [toastOpen, setToastOpen] = React.useState(false);
  const exportConfig = useAppStore((s) => s.exportConfig);
  useAppStore((s) => s.canvasVersion);

  const committed = store.canvas(drawingId).committed;
  const rawText = React.useMemo(() => layerToText(committed), [committed]);
  const drawingText = React.useMemo(() => applyConfig(rawText, exportConfig), [rawText, exportConfig]);

  return (
    <>
      <div className={styles.exportPanel} data-testid="export-dialog" data-export-controls=""
        onKeyDown={(e) => { if (e.key === "Escape") onClose(); }}>
        <div className={styles.exportRow}>
          <div className={styles.formats} role="group" aria-label="Export format">
            <button autoFocus aria-pressed={!svg} onClick={() => {
              if (svg) setPreviewOpen(true);
              setSvg(false);
            }}>text</button>
            <button aria-pressed={svg} data-testid="svg-button"
              title="Preview SVG" onClick={() => { setToastOpen(false); setSvg(true); }}>SVG</button>
          </div>
          <div className={styles.exportOptions}>
            <TermSelect
              label="character set:"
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
            {svg ? (
              <>
                {rawText && (
                  <button className={styles.previewBtn}
                    title={zoomed ? "Fit entire drawing" : "Enlarge SVG preview"}
                    onClick={() => setZoomed(!zoomed)}>
                    [{zoomed ? "fit" : "zoom"}]
                  </button>
                )}
                <button className={styles.exportBtn}
                  disabled={!rawText}
                  data-testid="download-svg"
                  onClick={() => saveSvg(sheet.current!, name)}>
                  download SVG
                </button>
              </>
            ) : (
              <>
                <button className={styles.previewBtn} aria-expanded={previewOpen}
                  onClick={() => setPreviewOpen(!previewOpen)}>
                  [{previewOpen ? "hide" : "preview"}]
                </button>
                <button className={styles.exportBtn}
                  aria-label="Copy text to clipboard"
                  data-testid="copy-to-clipboard"
                  onClick={async () => {
                    await navigator.clipboard.writeText(drawingText);
                    setToastOpen(true);
                  }}>
                  copy text
                </button>
              </>
            )}
          </div>
        </div>
        {svg && (rawText ? (
          <div className={[styles.svgPreview, zoomed ? styles.zoomed : ""].join(" ")}
            role="region" aria-label="SVG preview" tabIndex={0} data-testid="svg-preview">
            <SvgSheet text={drawingText} name={name} ref={sheet}/>
          </div>
        ) : (
          <div className={styles.empty} role="status">Draw on the grid to preview an SVG.</div>
        ))}
        {!svg && previewOpen && (
          <div className={styles.exportPreview} tabIndex={0}>
            <pre className={styles.exportPreviewText} data-testid="export-text">{drawingText}</pre>
          </div>
        )}
      </div>
      {!svg && <Toast
        open={toastOpen}
        message="copied to clipboard"
        onClose={() => setToastOpen(false)}
      />}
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
      lines().map((line) => `${" ".repeat(exportConfig.indent)}${line}`)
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
