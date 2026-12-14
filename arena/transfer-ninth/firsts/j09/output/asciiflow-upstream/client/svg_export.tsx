import * as React from "react";
import { CHAR_BASELINE, CHAR_PIXELS_H, CHAR_PIXELS_V, FONT_SIZE } from "#asciiflow/client/font";
import styles from "#asciiflow/client/toolbar.module.css";

// Supplied at build time by the offline recipe, including the font's OFL notice.
declare const ASCIIFLOW_SVG_FONT_CSS: string;
const fontCSS = typeof ASCIIFLOW_SVG_FONT_CSS === "string" ? ASCIIFLOW_SVG_FONT_CSS : "";
const padding = 16;

function fileName(name: string) {
  const base = name.replace(/[\\/:*?"<>|\x00-\x1f]/g, "-").replace(/[. ]+$/, "");
  return (base || "asciiflow").replace(/\.svg$/i, "") + ".svg";
}

function download(svg: SVGSVGElement, filename: string) {
  // Serialize the visible document. React creates text nodes, and the XML
  // serializer handles literal markup and ampersands in the drawing.
  const xml = new XMLSerializer().serializeToString(svg);
  const url = URL.createObjectURL(new Blob([xml], { type: "image/svg+xml;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function SvgPreview({ name, text, dark }: {
  name: string;
  text: string;
  dark: boolean;
}) {
  const svg = React.useRef<SVGSVGElement>(null);
  const [actualSize, setActualSize] = React.useState(false);
  const filename = fileName(name);
  const lines = text.split("\n");
  const columns = lines.reduce((n, row) => Math.max(n, row.length), 0);
  const width = columns * CHAR_PIXELS_H + padding * 2;
  const height = lines.length * CHAR_PIXELS_V + padding * 2;
  const dimensions = width + " × " + height;
  const paper = dark ? "#2e3440" : "#ffffff";
  const ink = dark ? "#eceff4" : "#2e3440";

  return (
    <section aria-label="SVG preview" className={styles.svgPanel}>
      <div
        tabIndex={0}
        className={[styles.svgViewport, actualSize ? styles.actualSize : ""].join(" ")}
        aria-label={actualSize ? "SVG at actual size" : "SVG fitted to preview"}
        role="region"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          ref={svg}
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          xmlSpace="preserve"
        >
          <title>{filename}</title>
          {fontCSS && <style>{fontCSS}</style>}
          <rect width={width} height={height} fill={paper} />
          {/* Independent rows keep line breaks when copied from an SVG document. */}
          <g fill={ink} fontSize={FONT_SIZE} style={{fontFamily: "ASCIIFlowExport, monospace"}}>
            {lines.map((row, i) => (
              <React.Fragment key={i}>
                {i > 0 && "\n"}
                <text
                  x={padding}
                  y={padding + CHAR_BASELINE + i * CHAR_PIXELS_V}
                  textLength={row.length ? row.length * CHAR_PIXELS_H : undefined}
                  lengthAdjust="spacingAndGlyphs"
                  xmlSpace="preserve"
                  style={{ fontFamily: "inherit", fontVariantLigatures: "none", whiteSpace: "pre", userSelect: "text" }}
                >{row}</text>
              </React.Fragment>
            ))}
          </g>
        </svg>
      </div>
      <div className={styles.svgActions}>
        <span className={styles.filename} title={filename + " · " + dimensions + " px"}>{filename}</span>
        <span className={styles.dimensions}>{dimensions} px</span>
        <div className={styles.scale} role="group" aria-label="Preview size">
          <button aria-pressed={!actualSize} onClick={() => setActualSize(false)}>fit</button>
          <button aria-pressed={actualSize} onClick={() => setActualSize(true)}>100%</button>
        </div>
        <button
          className={styles.download}
          onClick={() => download(svg.current, filename)}
          data-testid="download-svg"
        >
          <span aria-hidden="true">↓</span> download SVG
        </button>
      </div>
    </section>
  );
}
