import * as React from "react";
import { CHAR_BASELINE, CHAR_PIXELS_V, FONT_SIZE, FONT_FAMILY } from "#asciiflow/client/font";
import { font, license } from "#asciiflow/client/svg_font";
import styles from "#asciiflow/client/toolbar.module.css";

// Source Code Pro advances 0.6 em. Unlike the canvas hit grid, its glyphs
// should touch horizontally, so do not round that advance up to a whole cell.
const cellWidth = FONT_SIZE * 0.6;
const padding = 16;

function downloadSvg(preview: SVGSVGElement, drawingName: string) {
  // Serialize the actual preview. Sizing for fit/100% lives on its parent.
  const svg = preview.cloneNode(true) as SVGSVGElement;
  const style = document.createElementNS(svg.namespaceURI, "style");
  style.textContent = `@font-face {font-family:"Source Code Pro";src:url("${font}") format("woff2")}`;
  const metadata = document.createElementNS(svg.namespaceURI, "metadata");
  metadata.textContent = license;
  svg.prepend(metadata, style);
  const source = new XMLSerializer().serializeToString(svg);
  const blob = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  const stem = drawingName.replace(/[\\/:*?"<>|\x00-\x1f]/g, "_").replace(/\.svg$/i, "").trim();
  link.download = (stem || "asciiflow") + ".svg";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export function SvgPreview({ text, name }: { text: string; name: string }) {
  const svg = React.useRef<SVGSVGElement>(null);
  const [fit, setFit] = React.useState(true);
  const rows = text.split("\n");
  const columns = rows.reduce((max, line) => Math.max(max, line.length), 0);
  const width = columns * cellWidth + padding * 2;
  const height = rows.length * CHAR_PIXELS_V + padding * 2;
  const colors = getComputedStyle(document.documentElement);
  const ink = colors.getPropertyValue("--color-canvas-text").trim();
  const paper = colors.getPropertyValue("--color-canvas-bg").trim();

  return (
    <section aria-label="SVG preview" className={styles.svgPreview}>
      <div className={styles.svgActions}>
        <span className={styles.svgDimensions}>{width} × {height} px</span>
        <button
          className={styles.actionBtn}
          aria-label={fit ? "Show actual size (100%)" : "Fit drawing"}
          onClick={() => setFit(!fit)}
        >
          [{fit ? "100%" : "fit"}]
        </button>
        <button
          className={styles.downloadSvg}
          data-testid="download-svg"
          onClick={() => downloadSvg(svg.current, name)}
        >
          download SVG
        </button>
      </div>
      <div
        className={[styles.svgViewport, fit ? styles.svgFit : ""].join(" ")}
        tabIndex={fit ? undefined : 0}
        aria-label="Drawing"
        role="region"
        style={{
          "--ratio": width / height,
          "--zoom-limit": width * 2 + "px",
        } as React.CSSProperties}
      >
        <svg
          ref={svg}
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect width={width} height={height} fill={paper} />
          <g
            fill={ink}
            fontFamily={FONT_FAMILY}
            fontSize={FONT_SIZE}
            style={{ fontKerning: "none", fontVariantLigatures: "none" }}
          >
            {rows.map((row, index) => (
              <React.Fragment key={index}>
                {index > 0 ? "\n" : null}
                <text
                  xmlSpace="preserve"
                  style={{ whiteSpace: "pre" }}
                  x={padding}
                  y={padding + CHAR_BASELINE + index * CHAR_PIXELS_V}
                  textLength={row.length ? row.length * cellWidth : undefined}
                  lengthAdjust="spacingAndGlyphs"
                >{row}</text>
              </React.Fragment>
            ))}
          </g>
        </svg>
      </div>
    </section>
  );
}
