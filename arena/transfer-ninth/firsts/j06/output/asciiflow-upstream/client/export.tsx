import { ASCII, UNICODE } from "#asciiflow/client/constants";
import styles from "#asciiflow/client/toolbar.module.css";
import { DrawingId, store, useAppStore } from "#asciiflow/client/store";
import { layerToText } from "#asciiflow/client/text_utils";
import {
  Select, Toast,
} from "#asciiflow/client/ui/components";
import { DrawingStringifier } from "#asciiflow/client/store/drawing_stringifier";
import { downloadSvg, SvgPreview } from "#asciiflow/client/export_svg";
import * as React from "react";

export interface IExportConfig {
  wrapper?: "star" | "star-filled" | "triple-quotes" | "hash" | "slash" | "three-slashes" | "dash" | "apostrophe" | "semicolon" | "backticks" | "four-spaces";
  indent?: number;
  characters?: "basic" | "extended";
}

export function ExportPanel({ drawingId }: { drawingId: DrawingId }) {
  const [svgOpen, setSvgOpen] = React.useState(false);
  const [previewOpen, setPreviewOpen] = React.useState(false);
  const [toastOpen, setToastOpen] = React.useState(false);
  const [copyError, setCopyError] = React.useState(false);
  const svg = React.useRef<SVGSVGElement>(null);
  const config = useAppStore((s) => s.exportConfig);
  useAppStore((s) => s.canvasVersion);

  // Include text still being edited without committing scratch or disturbing undo.
  const { committed, scratch } = store.canvas(drawingId);
  const raw = layerToText(scratch.size() ? committed.apply(scratch)[0] : committed);
  const drawingText = applyConfig(raw, config);
  const filename = React.useMemo(() => {
    const name = drawingId.shareSpec
      ? new DrawingStringifier().deserialize(drawingId.shareSpec).name
      : drawingId.localId;
    return (name || "default").replace(/[\\/:*?"<>|]/g, "_") + ".svg";
  }, [drawingId]);

  async function copyText() {
    try {
      await navigator.clipboard.writeText(drawingText);
      setCopyError(false);
      setToastOpen(true);
    } catch {
      setPreviewOpen(true);
      setCopyError(true);
    }
  }

  return (
    <>
      <div className={styles.exportPanel} data-testid="export-dialog" id="export-panel">
        <div className={styles.exportRow}>
          <div className={styles.format} role="group" aria-label="Export format">
            <button aria-pressed={!svgOpen} onClick={() => setSvgOpen(false)}>text</button>
            <button
              aria-pressed={svgOpen}
              aria-label="SVG preview"
              data-testid="preview-svg"
              onClick={() => setSvgOpen(true)}
            >SVG</button>
          </div>
          <div className={styles.exportOptions}>
            <Select
              label="character set"
              value={config.characters ?? "extended"}
              onChange={(characters) => store.setExportConfig({
                ...config, characters: characters as IExportConfig["characters"],
              })}
            >
              <option value="extended">extended</option>
              <option value="basic">basic</option>
            </Select>
            <Select
              label="wrap"
              value={config.wrapper || "none"}
              onChange={(v) => store.setExportConfig({
                ...config, wrapper: v === "none" ? undefined : v as IExportConfig["wrapper"],
              })}
            >
              <option value="none">none</option>
              <option value="star">/* */</option>
              <option value="star-filled">/***/</option>
              <option value="triple-quotes">""" """</option>
              <option value="hash"># hash</option>
              <option value="slash">// slash</option>
              <option value="three-slashes">/// triple</option>
              <option value="dash">-- dash</option>
              <option value="apostrophe">' apostrophe</option>
              <option value="backticks">``` backticks</option>
              <option value="four-spaces">4 spaces</option>
              <option value="semicolon">; semicolon</option>
            </Select>
          </div>
          <div className={styles.exportActions}>
            {svgOpen ? (
              <button
                className={styles.download}
                data-testid="download-svg"
                onClick={() => svg.current && downloadSvg(svg.current, filename)}
                disabled={!raw}
              >
                <span aria-hidden="true">↓ </span>download SVG
              </button>
            ) : (
              <>
                <button
                  onClick={() => setPreviewOpen(!previewOpen)}
                  aria-expanded={previewOpen}
                >
                  [{previewOpen ? "hide" : "preview"}]
                </button>
                <button
                  className={styles.copyText}
                  data-testid="copy-to-clipboard"
                  aria-label="Copy text to clipboard"
                  onClick={copyText}
                >
                  [copy<span> to clipboard</span>]
                </button>
              </>
            )}
          </div>
        </div>
        {svgOpen ? (
          raw ? <SvgPreview svgRef={svg} text={drawingText} filename={filename} />
            : <div role="status" className={styles.empty}>Draw on the canvas to preview your SVG.</div>
        ) : previewOpen && (
          <div className={styles.exportPreview} tabIndex={0} role="region" aria-label="Text preview">
            {copyError && <div role="alert">Clipboard unavailable. Select and copy the text below.</div>}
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
