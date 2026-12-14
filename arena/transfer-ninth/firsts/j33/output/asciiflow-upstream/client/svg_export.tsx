import * as React from "react";
import { CHAR_BASELINE, CHAR_PIXELS_V, FONT_SIZE } from "#asciiflow/client/font";
import styles from "#asciiflow/client/toolbar.module.css";

// Embedded by the offline build from the same regular face the client uses.
declare const ASCIIFLOW_FONT: string;
declare const ASCIIFLOW_FONT_LICENSE: string;
const NS = "http://www.w3.org/2000/svg";

export function svgName(name: string) {
  const base = (name || "default")
    .replace(/[<>:"/\\|?*\u0000-\u001f\u007f]/g, "_")
    .trim().replace(/\.svg$/i, "").replace(/[. ]+$/, "");
  return (Array.from(base).slice(0, 60).join("") || "drawing") + ".svg";
}

/** Serialize the actual preview, adding its local typeface for offline viewing. */
export function downloadSvg(preview: SVGSVGElement, filename: string) {
  const doc = preview.cloneNode(true) as SVGSVGElement;
  const font = document.createElementNS(NS, "style");
  font.textContent = "@font-face{font-family:'Source Code Pro';font-weight:400;" +
    "src:url(data:font/woff2;base64," + ASCIIFLOW_FONT + ") format('woff2')}";
  const license = document.createElementNS(NS, "metadata");
  license.textContent = ASCIIFLOW_FONT_LICENSE;
  doc.append(font, license);
  const xml = new XMLSerializer().serializeToString(doc);
  const url = URL.createObjectURL(new Blob([xml], {type: "image/svg+xml;charset=utf-8"}));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function SvgPreview({
  text, filename, actualSize, svgRef,
}: {
  text: string;
  filename: string;
  actualSize: boolean;
  svgRef: React.RefObject<SVGSVGElement>;
}) {
  const lines = text.replace(/[\ufffe\uffff]/g, "\ufffd").split("\n");
  // Source Code Pro advances exactly 0.6 em. The canvas rounds up to hit
  // the grid, but in a text run rounding each advance would open seams.
  const unit = FONT_SIZE * 0.6;
  const pad = 2 * unit;
  const width = lines.reduce((max, line) => Math.max(max, line.length), 0) * unit + 2 * pad;
  const height = lines.length * CHAR_PIXELS_V + 2 * pad;
  return (
    <div
      className={styles.svgFrame}
      role="region"
      aria-label={"SVG preview of " + filename}
      tabIndex={0}
      data-size={actualSize ? "actual" : "fit"}
      style={{"--sheet-w": width + "px", "--sheet-h": height + "px"} as React.CSSProperties}
    >
      <svg ref={svgRef} width={width} height={height} viewBox={"0 0 " + width + " " + height}>
        <title>{filename}</title>
        <rect width={width} height={height} fill="white" />
        <g fill="#2e3440" fontSize={FONT_SIZE} fontFamily="'Source Code Pro', monospace"
          fontWeight="400" style={{fontVariantLigatures:"none", fontKerning:"none"}}>
          {lines.map((line, i) => (
            <text key={i}
              xmlSpace="preserve"
              style={{whiteSpace: "pre"}}
              x={pad} y={pad + CHAR_BASELINE + CHAR_PIXELS_V * i}
              textLength={line.length * unit} lengthAdjust="spacingAndGlyphs"
            >{line}</text>
          ))}
        </g>
      </svg>
    </div>
  );
}
