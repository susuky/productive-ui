import { ASCII, UNICODE } from "#asciiflow/client/constants";
import styles from "#asciiflow/client/toolbar.module.css";
import { DrawingId, store, useAppStore } from "#asciiflow/client/store";
import { layerToText } from "#asciiflow/client/text_utils";
import { SvgPreview } from "#asciiflow/client/export_svg";
import { DrawingStringifier } from "#asciiflow/client/store/drawing_stringifier";
import { Toast } from "#asciiflow/client/ui/components";
import * as React from "react";

export interface IExportConfig {
  wrapper?: "star" | "star-filled" | "triple-quotes" | "hash" | "slash" | "three-slashes" | "dash" | "apostrophe" | "semicolon" | "backticks" | "four-spaces";
  indent?: number;
  characters?: "basic" | "extended";
}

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
  return (
    <label className={styles.exportSelect}>
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </label>
  );
}

export function ExportPanel({ drawingId }: { drawingId: DrawingId }) {
  const [preview, setPreview] = React.useState<"svg" | "text" | null>("svg");
  const [toastOpen, setToastOpen] = React.useState(false);
  const [copyFailed, setCopyFailed] = React.useState(false);
  const exportConfig = useAppStore((s) => s.exportConfig);
  const canvasVersion = useAppStore((s) => s.canvasVersion);
  const drawingName = React.useMemo(() => {
    if (drawingId.shareSpec) {
      return new DrawingStringifier().deserialize(drawingId.shareSpec).name;
    }
    // HashRouter leaves reserved characters encoded in route parameters.
    // Use the original local name for the filename, keeping the route intact.
    const local = store.localDrawingIds.find((id) =>
      decodeURI(id.href) === "/local/" + drawingId.localId
    );
    return local?.localId || drawingId.localId;
  }, [drawingId]);
  const original = React.useMemo(() => {
    const canvas = store.canvas(drawingId);
    // Include the active text draft without committing it or changing undo.
    const layer = store.currentTool === store.textTool && canvas.scratch.size()
      ? canvas.committed.apply(canvas.scratch)[0]
      : canvas.committed;
    return layerToText(layer);
  }, [drawingId, canvasVersion]);
  const drawingText = applyConfig(original, exportConfig);

  return (
    <div className={styles.exportPanel} data-testid="export-dialog"
      data-export-controls="" role="region" aria-label="Export">
      <div className={styles.exportRow}>
        <div className={styles.exportOptions}>
          <TermSelect
            label="character set"
            value={exportConfig.characters ?? "extended"}
            options={[
              { value: "extended", label: "extended" },
              { value: "basic", label: "basic" },
            ]}
            onChange={(v) => store.setExportConfig({
              ...exportConfig, characters: v as IExportConfig["characters"],
            })}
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
            onChange={(v) => store.setExportConfig({
              ...exportConfig, wrapper: v === "none" ? undefined : v as IExportConfig["wrapper"],
            })}
          />
        </div>
        <div className={styles.exportActions}>
          <span>text</span>
          <button type="button" data-testid="copy-to-clipboard"
            aria-label="Copy text to clipboard" disabled={!original}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(drawingText);
                setCopyFailed(false);
                setToastOpen(true);
              } catch {
                setPreview("text");
                setCopyFailed(true);
              }
            }}>
            [copy]
          </button>
          <button type="button" aria-label="Text preview"
            aria-pressed={preview === "text"}
            onClick={() => setPreview(preview === "text" ? null : "text")}>
            [preview]
          </button>
          <button type="button" aria-label="SVG preview"
            aria-pressed={preview === "svg"}
            onClick={() => setPreview(preview === "svg" ? null : "svg")}>
            SVG preview
          </button>
        </div>
      </div>
      {preview === "text" && (
        <div className={styles.exportPreview} tabIndex={0}
          role="region" aria-label="Text preview">
          {copyFailed && <div role="alert">Select the text below to copy it manually.</div>}
          {original ? <pre className={styles.exportPreviewText} data-testid="export-text">
            {drawingText}
          </pre> : <div className={styles.emptyPreview}>Draw or paste on the canvas to export.</div>}
        </div>
      )}
      {preview === "svg" && <SvgPreview text={original ? drawingText : ""} drawingName={drawingName} />}
      <Toast open={toastOpen} message="copied to clipboard" onClose={() => setToastOpen(false)} />
    </div>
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
