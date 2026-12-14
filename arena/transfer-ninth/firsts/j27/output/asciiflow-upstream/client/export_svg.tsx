import { FONT_SIZE, CHAR_BASELINE, CHAR_PIXELS_V } from "#asciiflow/client/font";
import * as React from "react";

// Embedded from the same licensed local font files as the editor at build time.
declare const SOURCE_CODE_PRO_WOFF2: string;
declare const SOURCE_CODE_PRO_LICENSE: string;

const face = `@font-face{font-family:ASCIIFlowMono;src:url(data:font/woff2;base64,${SOURCE_CODE_PRO_WOFF2}) format("woff2")}`;
const padding = 16;
// Source Code Pro advances by 600/1000 em, before canvas pixel rounding.
const advance = FONT_SIZE * 0.6;

interface DrawingProps {
  name: string;
  text: string;
}

// The SVG in the preview is the actual document we serialize for download.
// Fit rules, borders and scrolling are all applied outside this element.
export const DrawingSvg = React.memo(React.forwardRef<SVGSVGElement, DrawingProps>(
  ({ name, text }, ref) => {
    const lines = text.split("\n");
    const columns = lines.reduce((max, line) => Math.max(max, line.length), 0);
    const width = columns * advance + 2 * padding;
    const height = lines.length * CHAR_PIXELS_V + 2 * padding;
    return (
      <svg ref={ref} xmlns="http://www.w3.org/2000/svg"
        width={width} height={height} viewBox={`0 0 ${width} ${height}`}
        xmlSpace="preserve" aria-label={name}>
        <title>{name}</title>
        <metadata>{SOURCE_CODE_PRO_LICENSE}</metadata>
        <defs><style>{face}</style></defs>
        <rect width="100%" height="100%" fill="#fff" />
        <g fill="#2e3440" fontSize={FONT_SIZE}>
          {lines.map((line, index) => (
            <text key={index} x={padding} y={padding + CHAR_BASELINE + index * CHAR_PIXELS_V}
              xmlSpace="preserve"
              style={{ fontFamily: "ASCIIFlowMono, monospace", fontVariantLigatures: "none",
                whiteSpace: "pre", userSelect: "text" }}
              textLength={line.length ? line.length * advance : undefined}
              lengthAdjust="spacingAndGlyphs">{line}</text>
          ))}
        </g>
      </svg>
    );
  }
));

export function downloadSvg(svg: SVGSVGElement, name: string) {
  const xml = new XMLSerializer().serializeToString(svg);
  const blob = new Blob([xml], { type: "image/svg+xml;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  const base = name.replace(/[\\/:*?"<>|\u0000-\u001f]/g, "_").replace(/\.svg$/i, "").trim();
  link.download = (base || "asciiflow") + ".svg";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
