import * as React from "react";
import { FONT_FAMILY, FONT_SIZE } from "#asciiflow/client/font";
import { license, typeface } from "#asciiflow/client/export_font";
import styles from "#asciiflow/client/toolbar.module.css";

const NS = "http://www.w3.org/2000/svg";
// Source Code Pro has a 600-unit advance and 1400-unit box glyphs per em.
// Position rows independently so a short wrapper line never changes the grid.
const advance = FONT_SIZE * 0.6;
const lineHeight = FONT_SIZE * 1.4;
const padding = 16;

function downloadSvg(preview: SVGSVGElement, name: string) {
  // Keep the selectable text, dimensions and background exactly as previewed.
  // Only the standalone copy needs its own font and copyright notice.
  const svg = preview.cloneNode(true) as SVGSVGElement;
  const metadata = document.createElementNS(NS, "metadata");
  metadata.textContent = license;
  const style = document.createElementNS(NS, "style");
  style.textContent = '@font-face{font-family:"Source Code Pro";src:url("' +
    typeface + '") format("woff2");font-weight:400;font-style:normal}';
  svg.prepend(metadata, style);
  const xml = new XMLSerializer().serializeToString(svg);
  const url = URL.createObjectURL(new Blob([xml], { type: "image/svg+xml;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  try {
    link.click();
  } finally {
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

export function SvgPreview({ text, drawingName }: { text: string; drawingName: string }) {
  const ref = React.useRef<SVGSVGElement>(null);
  const [zoomed, setZoomed] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const base = (drawingName || "asciiflow")
    .replace(/[\\/:*?"<>|\x00-\x1f]/g, "_").replace(/\.svg$/i, "");
  const filename = (base || "asciiflow") + ".svg";
  const rows = text.split("\n");
  const width = 2 * padding + advance * rows.reduce((n, row) => Math.max(n, row.length), 0);
  const height = 2 * padding + lineHeight * rows.length;
  return (
    <div className={styles.svgPreview}>
      {text ? (
        <div
          className={[styles.artboard, zoomed ? styles.zoomed : ""].join(" ")}
          style={{ "--drawing-height": height + "px", "--drawing-width": width + "px" } as React.CSSProperties}
          role="region"
          aria-label="SVG preview"
          tabIndex={0}
        >
          <svg ref={ref} xmlns={NS} width={width} height={height}
            viewBox={`0 0 ${width} ${height}`} xmlSpace="preserve">
            <title>{filename}</title>
            <rect width={width} height={height} fill="#ffffff" />
            <g fill="#2e3440" fontFamily={FONT_FAMILY} fontSize={FONT_SIZE}
              style={{ fontVariantLigatures: "none" }}>
              {rows.map((row, index) => (
                <text
                  key={index}
                  style={{ whiteSpace: "pre" }} xmlSpace="preserve"
                  x={padding}
                  y={padding + FONT_SIZE + index * lineHeight}
                  textLength={row.length ? advance * row.length : undefined}
                  lengthAdjust="spacingAndGlyphs"
                >{row}</text>
              ))}
            </g>
          </svg>
        </div>
      ) : (
        <div className={styles.emptyPreview} role="status">
          Draw or paste on the canvas to export.
        </div>
      )}
      <div className={styles.svgFooter}>
        {text && (
          <>
            <div className={styles.svgDetails}>
              <span title={filename}>{filename}</span>
              <span>{width} × {height} px</span>
            </div>
            <button type="button" className={styles.zoomBtn}
              aria-label={zoomed ? "Fit SVG to preview" : "Zoom SVG to 2×"}
              onClick={() => setZoomed(!zoomed)}>
              [{zoomed ? "fit" : "2×"}]
            </button>
          </>
        )}
        <button type="button" className={styles.downloadBtn}
          disabled={!text}
          onClick={() => {
            try {
              downloadSvg(ref.current, filename);
              setFailed(false);
            } catch {
              setFailed(true);
            }
          }}>
          <span aria-hidden="true">↓</span> download SVG
        </button>
      </div>
      {failed && <div role="alert">Download failed. Try downloading the SVG again.</div>}
    </div>
  );
}
