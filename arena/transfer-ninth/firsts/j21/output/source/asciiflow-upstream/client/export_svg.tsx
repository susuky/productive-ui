import * as React from "react";
import { CHAR_BASELINE, CHAR_PIXELS_H, CHAR_PIXELS_V, FONT_FAMILY, FONT_SIZE } from "#asciiflow/client/font";
import { useAppStore } from "#asciiflow/client/store";

declare const SVG_FONT_WOFF2: string;
declare const SVG_FONT_LICENSE: string;

const inset = 12;
const namespace = "http://www.w3.org/2000/svg";

// Keep one selectable text run per row, including indentation, trailing spaces
// and blank rows. The export is independent of the editor's zoom and pan.
export const DrawingSvg = React.forwardRef<SVGSVGElement, { text: string; name: string }>(
  ({ text, name }, ref) => {
    useAppStore(s => s.darkMode);
    const theme = getComputedStyle(document.documentElement);
    const rows = text.replace(/[\uFFFE\uFFFF]/g, "\uFFFD").split("\n");
    const columns = rows.reduce((n, row) => Math.max(n, row.length), 1);
    const width = columns * CHAR_PIXELS_H + inset * 2;
    const height = rows.length * CHAR_PIXELS_V + inset * 2;

    return (
      <svg ref={ref} width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <title>{name}</title>
        <rect width={width} height={height} fill={theme.getPropertyValue("--color-canvas-bg").trim()} />
        <g
          fontFamily={FONT_FAMILY}
          fontSize={FONT_SIZE}
          fill={theme.getPropertyValue("--color-canvas-text").trim()}
          style={{whiteSpace: "pre", fontVariantLigatures: "none"}}
        >
          {rows.map((row, i) => (
            <text
              key={i}
              xmlSpace="preserve"
              x={inset}
              y={inset + CHAR_BASELINE + i * CHAR_PIXELS_V}
              textLength={row.length ? row.length * CHAR_PIXELS_H : undefined}
              lengthAdjust="spacingAndGlyphs"
            >{row}</text>
          ))}
        </g>
      </svg>
    );
  }
);

// Serialize the live preview. Only the standalone document needs its own
// copy of the font. XMLSerializer escapes drawing text and the file title.
export function downloadSvg(preview: SVGSVGElement, name: string) {
  const svg = preview.cloneNode(true) as SVGSVGElement;
  const license = document.createElementNS(namespace, "metadata");
  license.textContent = SVG_FONT_LICENSE;
  const style = document.createElementNS(namespace, "style");
  style.textContent = `@font-face { font-family: 'Source Code Pro'; src: url(data:font/woff2;base64,${SVG_FONT_WOFF2}) format('woff2'); }`;
  svg.append(license, style);
  const xml = new XMLSerializer().serializeToString(svg);
  const url = URL.createObjectURL(new Blob([xml], { type: "image/svg+xml;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  const stem = name.replace(/[\\/:*?"<>|\x00-\x1F]/g, "_").replace(/\.svg$/i, "").trim();
  link.download = (stem || "asciiflow") + ".svg";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
