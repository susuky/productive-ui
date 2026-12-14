import { ASCII, UNICODE } from "#asciiflow/client/constants";
import styles from "#asciiflow/client/toolbar.module.css";
import { DrawingId, store, useAppStore } from "#asciiflow/client/store";
import { DrawingStringifier } from "#asciiflow/client/store/drawing_stringifier";
import { DrawingSvg, downloadSvg } from "#asciiflow/client/export_svg";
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
      {label}
      <select value={value} aria-label={label}
        onChange={event => onChange(event.currentTarget.value)}>
        {options.map(option => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </label>
  );
}

type Preview = "text" | "svg" | null;

export function ExportPanel({
  drawingId,
}: {
  drawingId: DrawingId;
}) {
  const [preview, setPreview] = React.useState<Preview>(null);
  const [actualSize, setActualSize] = React.useState(false);
  const [oversized, setOversized] = React.useState(false);
  const svg = React.useRef<SVGSVGElement>(null);
  const viewport = React.useRef<HTMLDivElement>(null);
  const name = React.useMemo(() => {
    if (drawingId.shareSpec) {
      return new DrawingStringifier().deserialize(drawingId.shareSpec).name || "asciiflow";
    }
    // The router leaves reserved path characters escaped. Prefer the file's
    // original display name for the title and the suggested download name.
    const original = store.localDrawingIds.find(id =>
      decodeURI(id.href) === "/local/" + drawingId.localId
    );
    return original?.localId || drawingId.localId || "asciiflow";
  }, [drawingId]);
  const [toastOpen, setToastOpen] = React.useState(false);
  const exportConfig = useAppStore((s) => s.exportConfig);
  const canvasVersion = useAppStore((s) => s.canvasVersion);

  const drawing = store.canvas(drawingId);
  const source = React.useMemo(() => {
    // Show typed text as it appears on the canvas without committing an edit.
    return layerToText(drawing.scratch.size() ? drawing.combined : drawing.committed);
  }, [drawing, canvasVersion]);
  const empty = !source.trim();
  const drawingText = React.useMemo(() => applyConfig(source, exportConfig), [source, exportConfig]);

  const togglePreview = (next: Preview) => {
    setPreview(preview === next ? null : next);
    setActualSize(false);
  };

  React.useLayoutEffect(() => {
    const frame = viewport.current;
    const doc = svg.current;
    if (preview !== "svg" || !frame || !doc) return;
    const measure = () => setOversized(
      doc.width.baseVal.value > frame.clientWidth ||
      doc.height.baseVal.value > parseFloat(getComputedStyle(frame).maxHeight)
    );
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    return () => observer.disconnect();
  }, [preview, drawingText]);

  return (
    <>
      <div className={styles.exportPanel} data-testid="export-dialog">
        <div className={styles.exportRow}>
          <div className={styles.exportOptions}>
            <TermSelect
              label="character set"
              value={exportConfig.characters ?? "extended"}
              options={[
                { value: "extended", label: "extended" },
                { value: "basic", label: "basic" },
              ]}
              onChange={(v) =>
                store.setExportConfig({
                  ...exportConfig,
                  characters: v as IExportConfig["characters"],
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
                  wrapper: v === "none" ? undefined : (v as IExportConfig["wrapper"]),
                })
              }
            />
          </div>
          <div className={styles.exportActions}>
            <div className={styles.exportPair}>
              <button aria-pressed={preview === "text"} aria-label="Preview text"
                onClick={() => togglePreview("text")}>
                {preview === "text" ? "[close preview]" : "[preview]"}
              </button>
              <button className={styles.copyText}
                data-testid="copy-to-clipboard" aria-label="Copy text to clipboard"
                onClick={async () => {
                  await navigator.clipboard.writeText(drawingText);
                  setToastOpen(true);
                }}>
                copy text
              </button>
            </div>
            <div className={styles.exportPair}>
              <div className={styles.svgCommands}>
                <button aria-pressed={preview === "svg"} aria-label="Preview SVG"
                  onClick={() => togglePreview("svg")}>
                  {preview !== "svg" ? "[preview SVG]" : oversized && !empty ? "[close]" : "[close SVG]"}
                </button>
                {preview === "svg" && oversized && !empty && (
                  <button className={styles.previewZoom}
                    aria-label={actualSize ? "Fit SVG to preview" : "Show SVG at actual size"}
                    onClick={() => setActualSize(!actualSize)}>
                    {actualSize ? "fit" : "100%"}
                  </button>
                )}
              </div>
              <button className={styles.download} disabled={empty}
                aria-label="Download SVG" onClick={() => downloadSvg(svg.current!, name)}>
                <span aria-hidden="true">↓</span> download SVG
              </button>
            </div>
          </div>
        </div>
        {preview && empty && <div className={styles.emptyPreview} role="status">
          Draw on the canvas to start a preview.
        </div>}
        {preview === "text" && !empty && (
          <div className={styles.exportPreview} tabIndex={0} aria-label="Text preview">
            <pre className={styles.exportPreviewText} data-testid="export-text">
              {drawingText}
            </pre>
          </div>
        )}
        {!empty && (
          <div hidden={preview !== "svg"} className={styles.previewStage}>
            <div ref={viewport} tabIndex={0} aria-label="SVG preview"
              className={[styles.exportPreview, styles.svgViewport, actualSize ? styles.actualSize : ""].join(" ")}>
              <DrawingSvg ref={svg} name={name} text={drawingText} />
            </div>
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
