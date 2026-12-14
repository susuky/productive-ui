import { makeSvg } from "#asciiflow/client/svg";
import { DrawingStringifier } from "#asciiflow/client/store/drawing_stringifier";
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

// Contextual menus keep all wrapper choices reachable by touch and keyboard.
function TermSelect({
  label, value, options, onChange,
}: {
  label: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);
  const trigger = React.useRef<HTMLButtonElement>(null);
  const current = options.findIndex(o => o.value === value);
  const focusOption = (index: number) => {
    const items = ref.current.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]');
    items[(index + items.length) % items.length]?.focus();
  };
  React.useLayoutEffect(() => {
    if (!open) return;
    focusOption(Math.max(0, current));
    const close = (e: Event) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("focusin", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("focusin", close);
    };
  }, [open]);
  function dismiss() {
    setOpen(false);
    trigger.current.focus();
  }
  return (
    <div className={styles.exportSelect} ref={ref}>
      <button
        ref={trigger}
        className={styles.customSelectTrigger}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        onKeyDown={e => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            setOpen(true);
          }
        }}
      >
        <span className={styles.exportSelectLabel}>{label}</span>
        <span className={styles.exportValue}>
          <span>{options[current]?.label ?? value}</span>
          <span aria-hidden="true">{open ? "▲" : "▼"}</span>
        </span>
      </button>
      {open && (
        <div className={styles.customSelectPanel} role="menu" aria-label={label}>
          {options.map((opt, index) => (
            <button
              key={opt.value}
              className={styles.customSelectOption}
              role="menuitemradio"
              aria-checked={index === current}
              tabIndex={-1}
              onKeyDown={e => {
                switch (e.key) {
                  case "ArrowDown": focusOption(index + 1); break;
                  case "ArrowUp": focusOption(index - 1); break;
                  case "Home": focusOption(0); break;
                  case "End": focusOption(options.length - 1); break;
                  case "Escape": dismiss(); break;
                  default: return;
                }
                e.preventDefault();
                e.stopPropagation();
              }}
              onClick={() => {
                onChange(opt.value);
                dismiss();
              }}
            >
              <span aria-hidden="true">{index === current ? "›" : " "}</span> {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function SvgPreview({file}: {file: ReturnType<typeof makeSvg>}) {
  const [fit, setFit] = React.useState(true);
  const surface = React.useRef<HTMLDivElement>(null);
  React.useLayoutEffect(() => {
    surface.current.replaceChildren(file.svg);
  }, [file]);
  return (
    <>
      <div
        className={[styles.svgSurface, fit ? styles.fit : ""].join(" ")}
        ref={surface}
        role="region"
        aria-label="SVG preview"
        data-testid="svg-preview"
        tabIndex={0}
      />
      <div className={styles.svgInfo}>
        <span title={file.filename}>{file.filename}</span>
        <span>{file.width}×{file.height}</span>
        <div className={styles.switcher} role="group" aria-label="Preview scale">
          <button aria-pressed={fit} onClick={() => setFit(true)}>fit</button>
          <button aria-pressed={!fit} onClick={() => setFit(false)}>1:1</button>
        </div>
      </div>
    </>
  );
}

function Download({file}: {file: ReturnType<typeof makeSvg> | null}) {
  const [url, setUrl] = React.useState<string>();
  React.useLayoutEffect(() => {
    if (!file) return;
    const objectUrl = URL.createObjectURL(
      new Blob([file.source], {type: "image/svg+xml;charset=utf-8"})
    );
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);
  return file ? (
    <a className={styles.saveSvg} data-testid="download-svg"
       href={url} download={file.filename}>[download SVG]</a>
  ) : <button className={styles.saveSvg} disabled>[download SVG]</button>;
}

export function ExportPanel({
  drawingId, onClose,
}: {
  drawingId: DrawingId;
  onClose: () => void;
}) {
  const [svgMode, setSvgMode] = React.useState(false);
  const [previewOpen, setPreviewOpen] = React.useState(false);
  const [toastOpen, setToastOpen] = React.useState(false);
  const [copyFailed, setCopyFailed] = React.useState(false);
  const exportConfig = useAppStore(s => s.exportConfig);
  const canvasVersion = useAppStore(s => s.canvasVersion);
  const raw = React.useMemo(
    () => layerToText(store.canvas(drawingId).committed), [drawingId, canvasVersion]
  );
  const drawingText = React.useMemo(() => applyConfig(raw, exportConfig), [raw, exportConfig]);
  const file = React.useMemo(() => {
    if (!svgMode || !raw.trim()) return null;
    // The router decodes spaces but keeps reserved characters such as %26.
    // Reuse the original display name without changing the canvas storage key.
    const local = store.localDrawingIds.find(({ localId }) =>
      localId && decodeURI(encodeURIComponent(localId)) === drawingId.localId
    );
    const title = drawingId.shareSpec
      ? new DrawingStringifier().deserialize(drawingId.shareSpec).name
      : local?.localId || drawingId.localId;
    return makeSvg(drawingText, title || "default");
  }, [svgMode, raw, drawingText, drawingId]);

  return (
    <>
      <div className={styles.exportPanel} data-testid="export-dialog"
        onKeyDown={e => {
          if (e.key === "Escape") {
            onClose();
            document.querySelector<HTMLButtonElement>('[data-testid="export-button"]')?.focus();
          }
        }}>
        <div className={styles.exportRow}>
          <div className={styles.switcher} role="group" aria-label="Export format">
            <button autoFocus aria-label="Text export" aria-pressed={!svgMode} onClick={() => setSvgMode(false)}>text</button>
            <button aria-label="SVG preview" data-testid="export-svg"
              aria-pressed={svgMode} onClick={() => setSvgMode(true)}>SVG</button>
          </div>
          <div className={styles.exportOptions}>
            <TermSelect
              label="characters"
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
              label="wrap"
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
          {!svgMode && (
            <button className={styles.previewBtn} aria-expanded={previewOpen}
              onClick={() => setPreviewOpen(!previewOpen)}>
              [{previewOpen ? "close preview" : "preview"}]
            </button>
          )}
          {svgMode ? <Download file={file} /> : (
            <button
              className={styles.copyBtn}
              data-testid="copy-to-clipboard"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(drawingText);
                  setCopyFailed(false);
                  setToastOpen(true);
                } catch {
                  setPreviewOpen(true);
                  setCopyFailed(true);
                }
              }}
            >[copy to clipboard]</button>
          )}
        </div>
        {svgMode ? (
          file ? <SvgPreview file={file} /> : (
            <div className={styles.emptySvg} role="status">
              Draw or paste a diagram to export an SVG.
            </div>
          )
        ) : previewOpen && (
          <div className={styles.exportPreview} tabIndex={0} role="region" aria-label="Text preview">
            {copyFailed && <p role="alert">Select the text below and copy it manually.</p>}
            <pre className={styles.exportPreviewText} data-testid="export-text">{drawingText}</pre>
          </div>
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
