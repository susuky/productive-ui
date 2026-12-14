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

import { SvgPreview, downloadSvg, svgName } from "#asciiflow/client/svg_export";
import { DrawingStringifier } from "#asciiflow/client/store/drawing_stringifier";

function TermSelect({
  label, value, options, onChange,
}: {
  label: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  onChange: (value: string) => void;
}) {
  return (
    <label className={styles.exportSelect}>
      <span>{label}</span>
      <select aria-label={label} value={value} onChange={e => onChange(e.target.value)}>
        {options.map(opt => <option value={opt.value} key={opt.value}>{opt.label}</option>)}
      </select>
    </label>
  );
}

export function ExportPanel({ drawingId, onClose }: { drawingId: DrawingId; onClose: () => void }) {
  const [svgOpen, setSvgOpen] = React.useState(false);
  const [actualSize, setActualSize] = React.useState(false);
  const [previewOpen, setPreviewOpen] = React.useState(false);
  const [toastOpen, setToastOpen] = React.useState(false);
  const [copyError, setCopyError] = React.useState(false);
  const formatRef = React.useRef<HTMLButtonElement>(null);
  const svgRef = React.useRef<SVGSVGElement>(null);
  const exportConfig = useAppStore((s) => s.exportConfig);
  const version = useAppStore((s) => s.canvasVersion);

  React.useEffect(() => {
    if (document.activeElement?.matches(":focus-visible")) formatRef.current?.focus();
  }, []);
  const filename = React.useMemo(() => svgName(drawingId.shareSpec
    ? new DrawingStringifier().deserialize(drawingId.shareSpec).name
    : drawingId.localId), [drawingId]);
  const source = React.useMemo(() => layerToText(store.canvas(drawingId).committed), [drawingId, version]);
  const drawingText = React.useMemo(() => applyConfig(source, exportConfig), [source, exportConfig]);
  const canDownload = !!source.trim();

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
      <div className={styles.exportPanel} data-testid="export-dialog" data-export-control=""
        id="export-panel" role="region" aria-label="Export drawing"
        onKeyDown={e => {
          if (e.key === "Escape") {
            e.preventDefault();
            onClose();
          }
        }}>
        <div className={styles.exportRow}>
          <div className={styles.format} role="group" aria-label="Export format">
            <button ref={formatRef} aria-pressed={!svgOpen} onClick={() => setSvgOpen(false)}>text</button>
            <button aria-label="SVG preview" title="Preview SVG" aria-pressed={svgOpen}
              onClick={() => setSvgOpen(true)}>SVG</button>
          </div>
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
            {svgOpen ? (
              <>
                {canDownload && (
                  <button className={styles.toggle}
                    title={actualSize ? "Fit to preview" : "View at actual size"}
                    onClick={() => setActualSize(!actualSize)}>
                    {actualSize ? "fit" : "1:1"}
                  </button>
                )}
                <button className={styles.download} disabled={!canDownload}
                  title={canDownload ? "Download " + filename : undefined}
                  onClick={() => downloadSvg(svgRef.current, filename)}>
                  <span aria-hidden="true">↓ </span>download SVG
                </button>
              </>
            ) : (
              <>
                <button className={styles.copy} onClick={copyText} data-testid="copy-to-clipboard"
                  >[copy <span>text</span><span>to clipboard</span>]</button>
                <button className={styles.toggle} aria-expanded={previewOpen}
                  aria-label={previewOpen ? "Close text preview" : "Preview text"}
                  onClick={() => setPreviewOpen(!previewOpen)}>
                  [{previewOpen ? "close" : "preview"}]
                </button>
              </>
            )}
          </div>
        </div>
        {svgOpen ? (canDownload ?
          <SvgPreview text={drawingText} filename={filename} actualSize={actualSize} svgRef={svgRef} /> :
          <p role="status" className={styles.empty}>Draw or paste on the canvas to preview your SVG.</p>
        ) : previewOpen && (
          <div className={styles.exportPreview} tabIndex={0} role="region" aria-label="Text preview">
            {copyError && <p role="alert">Copy failed. Select the text below and copy it directly.</p>}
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
