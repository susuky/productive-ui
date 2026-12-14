import { ASCII, UNICODE } from "#asciiflow/client/constants";
import styles from "#asciiflow/client/toolbar.module.css";
import { DrawingId, store, useAppStore } from "#asciiflow/client/store";
import { layerToText } from "#asciiflow/client/text_utils";
import {
  Toast,
} from "#asciiflow/client/ui/components";
import * as React from "react";
import { SvgPreview } from "./svg_preview";
import { DrawingStringifier } from "./store/drawing_stringifier";

export interface IExportConfig {
  wrapper?: "star" | "star-filled" | "triple-quotes" | "hash" | "slash" | "three-slashes" | "dash" | "apostrophe" | "semicolon" | "backticks" | "four-spaces";
  indent?: number;
  characters?: "basic" | "extended";
}

// ---------------------------------------------------------------------------
// Native selection works with keyboard commands and the phone picker.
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
  return (
    <label className={styles.exportSelect}>
      <span className={styles.exportSelectLabel}>{label}</span>
      <select
        aria-label={label.replace(":", "")}
        style={{ color }}
        value={value}
        onChange={event => onChange(event.currentTarget.value)}
      >
        {options.map(option => (
          <option value={option.value} key={option.value}>{option.label}</option>
        ))}
      </select>
    </label>
  );
}

function ExportOptions({ exportConfig }: { exportConfig: IExportConfig }) {
  return (
    <div className={styles.exportOptions}>
      <TermSelect
        label="character set:"
        color="var(--export-cyan)"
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
        color="var(--export-purple)"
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
          { value: "four-spaces", label: "4 spaces" },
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
  );
}

export function ExportPanel({ drawingId }: { drawingId: DrawingId }) {
  const [previewOpen, setPreviewOpen] = React.useState(false);
  const [svgOpen, setSvgOpen] = React.useState(false);
  const [toast, setToast] = React.useState("");
  const exportConfig = useAppStore(s => s.exportConfig);
  const version = useAppStore(s => s.canvasVersion);
  const canvas = store.canvas(drawingId);
  const rawText = React.useMemo(
    () => layerToText(canvas.committed),
    [canvas, version]
  );
  const drawingText = React.useMemo(
    () => applyConfig(rawText, exportConfig),
    [rawText, exportConfig]
  );
  const name = React.useMemo(() => {
    if (drawingId.shareSpec) {
      return new DrawingStringifier().deserialize(drawingId.shareSpec).name;
    }
    // The hash router leaves reserved characters such as & escaped in its
    // route parameter. Use the original file label without changing its key.
    const source = store.localDrawingIds.find(id =>
      id.localId && decodeURI(encodeURIComponent(id.localId)) === drawingId.localId
    );
    return source?.localId || drawingId.localId;
  }, [drawingId]);

  return (
    <>
      <div className={styles.exportPanel} data-testid="export-dialog" data-export="">
        <div className={styles.exportRow}>
          <ExportOptions exportConfig={exportConfig} />
          <div className={styles.exportActions}>
            <button className={styles.copyAction} data-testid="copy-to-clipboard"
              aria-label="Copy to clipboard"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(drawingText);
                  setToast("copied to clipboard");
                } catch {
                  setPreviewOpen(true);
                  setToast("Select and copy the text in the preview.");
                }
              }}>[copy<span> to clipboard</span>]</button>
            <button aria-label={previewOpen ? "Close text preview" : "Preview text"}
              aria-expanded={previewOpen}
              onClick={() => setPreviewOpen(!previewOpen)}>
              {previewOpen ? <>[close<span> preview</span>]</> : "[preview]"}
            </button>
            <button className={styles.svgAction} aria-haspopup="dialog"
              data-testid="preview-svg" aria-label="Preview SVG"
              onClick={() => setSvgOpen(true)}>[preview SVG]</button>
          </div>
        </div>
        {canvas.scratch.size() > 0 && (
          <div className={styles.draft}>Press Enter on the canvas to include unfinished text.</div>
        )}
        {previewOpen && (
          <div className={styles.exportPreview} tabIndex={0} role="region" aria-label="Text preview">
            <pre className={styles.exportPreviewText} data-testid="export-text">{drawingText}</pre>
          </div>
        )}
      </div>
      {svgOpen && (
        <SvgPreview name={name || "asciiflow"} text={rawText ? drawingText : ""}
          onClose={() => setSvgOpen(false)}>
          <ExportOptions exportConfig={exportConfig} />
        </SvgPreview>
      )}
      <Toast open={!!toast} message={toast} onClose={() => setToast("")} />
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
