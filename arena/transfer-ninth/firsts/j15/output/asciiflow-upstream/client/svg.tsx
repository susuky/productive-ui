import * as React from "react";

// The offline build supplies the same regular face used by the canvas.
declare const SVG_FONT_DATA: string;
declare const SVG_FONT_LICENSE: string;

const cell = 12; // Source Code Pro has a 0.6 em advance at 20px.
const leading = 26;
const margin = 16;

export function svgLayout(text: string) {
  const lines = text.split("\n");
  return {
    lines,
    width: margin * 2 + cell * lines.reduce((max, line) => Math.max(max, line.length), 0),
    height: margin * 2 + leading * lines.length,
  };
}

type DrawingProps = { name: string; layout: ReturnType<typeof svgLayout> };

export const DrawingSvg = React.forwardRef<SVGSVGElement, DrawingProps>(
  function DrawingSvg({ name, layout: { width, height, lines } }, ref) {
    return (
      <svg
        ref={ref} width={width} height={height} viewBox={`0 0 ${width} ${height}`}
        xmlSpace="preserve" aria-label={name}
      >
        <title>{name}</title>
        <rect width={width} height={height} fill="white" />
        <g fill="#2e3440" fontFamily="'Source Code Pro', monospace" fontSize="20"
          style={{ whiteSpace: "pre", fontVariantLigatures: "none", fontKerning: "none" }}>
          {lines.map((line, row) => (
            <text key={row} x={margin} y={margin + 19 + row * leading}
              xmlSpace="preserve" textLength={line.length * cell}
              lengthAdjust="spacingAndGlyphs">{line}</text>
          ))}
        </g>
      </svg>
    );
  }
);

// Serialize the actual preview. Viewport zoom and scroll live outside this SVG.
export function downloadSvg(preview: SVGSVGElement, filename: string) {
  const svg = preview.cloneNode(true) as SVGSVGElement;
  const style = document.createElementNS(svg.namespaceURI, "style");
  style.textContent = `@font-face{font-family:'Source Code Pro';src:url(data:font/woff2;base64,${SVG_FONT_DATA}) format('woff2')}`;
  const license = document.createElementNS(svg.namespaceURI, "metadata");
  license.textContent = SVG_FONT_LICENSE;
  svg.prepend(license, style);
  const file = new Blob([new XMLSerializer().serializeToString(svg)], {
    type: "image/svg+xml;charset=utf-8",
  });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
