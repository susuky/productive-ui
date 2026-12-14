import { ASCII, UNICODE } from "#asciiflow/client/constants";
import styles from "#asciiflow/client/toolbar.module.css";
import { DrawingId, store, useAppStore } from "#asciiflow/client/store";
import { layerToText } from "#asciiflow/client/text_utils";
import {
  Toast,
} from "#asciiflow/client/ui/components";
import { SvgPreview } from "#asciiflow/client/svg_export";
import { DrawingStringifier } from "#asciiflow/client/store/drawing_stringifier";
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
  color,
  value,
  options,
  onChange,
}: {
  label: string;
  color?: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);
  const trigger = React.useRef<HTMLButtonElement>(null);

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key === "Escape" && open) {
      event.stopPropagation();
      setOpen(false);
      trigger.current.focus();
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      const direction = event.key === "ArrowDown" ? 1 : -1;
      requestAnimationFrame(() => {
        if (!ref.current) return;
        const items = Array.from(ref.current.querySelectorAll<HTMLButtonElement>("[role=menuitemradio]"));
        const index = items.indexOf(document.activeElement as HTMLButtonElement);
        const selected = options.findIndex((opt) => opt.value === value);
        items[index < 0 ? selected : (index + direction + items.length) % items.length]?.focus();
      });
    }
  }

  React.useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const current = options.find((o) => o.value === value);

  return (
    <div className={styles.exportSelect}>
      <span className={styles.exportSelectLabel}>{label}</span>
      <div
        className={styles.customSelect}
        ref={ref}
        onKeyDown={onKeyDown}
        onBlur={(e) => {
          if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false);
        }}
      >
        <button
          ref={trigger}
          aria-label={label + " " + (current ? current.label : value)}
          aria-expanded={open}
          aria-haspopup="menu"
          className={styles.customSelectTrigger}
          style={color ? { color: "color-mix(in srgb, " + color + " 75%, var(--color-text))" } : undefined}
          onClick={() => setOpen(!open)}
        >
          {current ? current.label : value}{" "}
          <span className={styles.customSelectChevron} aria-hidden="true">{open ? "\u25b2" : "\u25bc"}</span>
        </button>
        {open && (
          <div className={styles.customSelectPanel} role="menu" aria-label={label}>
            {options.map((opt) => (
              <button
                key={opt.value}
                role="menuitemradio"
                aria-checked={opt.value === value}
                className={[
                  styles.customSelectOption,
                  opt.value === value ? styles.customSelectOptionActive : "",
                ].filter(Boolean).join(" ")}
                onClick={() => {
                  onChange(opt.value);
                  trigger.current.focus();
                  setOpen(false);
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
}: {
  drawingId: DrawingId;
}) {
  const [preview, setPreview] = React.useState<"text" | "svg" | null>(null);
  const [copyError, setCopyError] = React.useState(false);
  const [toastOpen, setToastOpen] = React.useState(false);
  const exportConfig = useAppStore((s) => s.exportConfig);
  useAppStore((s) => s.canvasVersion);

  const canvas = store.canvas(drawingId);
  // Include text being edited without committing a new undo step.
  const raw = layerToText(canvas.scratch.size() ? canvas.combined : canvas.committed);
  const drawingText = React.useMemo(() => applyConfig(raw, exportConfig), [raw, exportConfig]);
  const name = React.useMemo(() => {
    if (drawingId.shareSpec) {
      return new DrawingStringifier().deserialize(drawingId.shareSpec).name;
    }
    // The route keeps reserved characters (e.g. '&') escaped. Use the
    // original name from Files without changing the active drawing's key.
    const local = store.localDrawingIds.find(
      (id) => decodeURI(id.href) === "/local/" + drawingId.localId
    );
    return local?.localId || drawingId.localId;
  }, [drawingId]);

  return (
    <>
      <div id="export-panel" className={styles.exportPanel} data-testid="export-dialog">
        <div className={styles.exportRow}>
          <div className={styles.exportOptions}>
            <TermSelect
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
            <button
              className={styles.actionBtn}
              aria-label="Copy text to clipboard"
              data-testid="copy-to-clipboard"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(drawingText);
                  setCopyError(false);
                  setToastOpen(true);
                } catch {
                  setCopyError(true);
                  setPreview("text");
                }
              }}
            >
              [copy text]
            </button>
            <button
              className={styles.actionBtn}
              aria-label={preview === "text" ? "Close text preview" : "Preview text"}
              aria-expanded={preview === "text"}
              onClick={() => setPreview(preview === "text" ? null : "text")}
            >
              [{preview === "text" ? "close" : "preview"}]
            </button>
            <button
              className={styles.actionBtn}
              data-testid="preview-svg"
              aria-expanded={preview === "svg"}
              onClick={() => setPreview(preview === "svg" ? null : "svg")}
            >
              [{preview === "svg" ? "close SVG" : "preview SVG"}]
            </button>
          </div>
        </div>
        {preview === "svg" && (raw.trim()
          ? <SvgPreview text={drawingText} name={name || "asciiflow"} />
          : <div role="status" className={styles.emptyDrawing}>Draw or paste a diagram to preview SVG.</div>
        )}
        {preview === "text" && (
          <div className={styles.exportPreview} tabIndex={0}>
            {copyError && <span role="alert">Select the text below to copy it.</span>}
            <pre
              className={styles.exportPreviewText}
              data-testid="export-text"
            >
              {drawingText}
            </pre>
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
