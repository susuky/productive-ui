import * as React from "react";
import { DrawingId } from "#asciiflow/client/store";
import { DrawingStringifier } from "#asciiflow/client/store/drawing_stringifier";

declare const SVG_EXPORT_FONT: string;
declare const SVG_EXPORT_LICENSE: string;

// Source Code Pro Regular advances by 0.6 em. Its box-drawing rules reach
// 1 em above the baseline and 0.4 em below. Keep them touching across rows.
const FONT = 15;
const CELL = 9;
const LINE = 21;
const MARGIN = 16;
const face = '@font-face{font-family:"ASCIIFlow Mono";src:url(data:font/woff2;base64,' +
  SVG_EXPORT_FONT + ') format("woff2")}';

export function drawingName(id: DrawingId): string {
  if (id.shareSpec) return new DrawingStringifier().deserialize(id.shareSpec).name || "asciiflow";
  return id.localId || "asciiflow";
}

function xmlText(value: string): string {
  // Preserve valid pairs. Individual cells can contain half of a surrogate
  // pair after an edit, which XML 1.0 cannot represent.
  return value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ud800-\udfff\ufffe\uffff]/gu, "\ufffd");
}

export function saveSvg(sheet: SVGSVGElement, name: string) {
  const xml = new XMLSerializer().serializeToString(sheet);
  const url = URL.createObjectURL(new Blob([xml], {type: "image/svg+xml;charset=utf-8"}));
  const link = document.createElement("a");
  link.href = url;
  link.download = (name.replace(/\.svg$/i, "").replace(/[\\/:*?"<>|\u0000-\u001f]/g, "_").trim() || "asciiflow") + ".svg";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Keep fallback fonts (e.g. CJK, emoji) from shifting the rest of a row.
// A pasted astral character occupies two UTF-16 cells in textToLayer.
function rowContent(row: string) {
  const runs = row.split(/([^\x20-\x7e\u2500-\u25ff]+)/u);
  if (runs.length === 1) return row;
  let x = MARGIN;
  return runs.map((run, i) => {
    if (!run) return null;
    const width = run.length * CELL;
    const left = x;
    x += width;
    return <tspan key={i} x={left} textLength={width} lengthAdjust="spacingAndGlyphs"
      style={{fontFamily: "inherit"}}>{run}</tspan>;
  });
}

// The surrounding preview controls scaling via CSS. Only this SVG subtree
// is serialized, so preview zoom and toolbar styling never reach the file.
export const SvgSheet = React.forwardRef<SVGSVGElement, {text: string; name: string}>(
  function SvgSheet({ text, name }, ref) {
    const rows = xmlText(text).split("\n");
    const columns = rows.reduce((n, row) => Math.max(n, row.length), 0);
    const w = columns * CELL + MARGIN * 2;
    const h = rows.length * LINE + MARGIN * 2;
    return (
      <svg xmlns="http://www.w3.org/2000/svg" ref={ref}
        width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
        <title>{xmlText(name)}</title>
        <metadata>{SVG_EXPORT_LICENSE}</metadata>
        <defs><style>{face}</style></defs>
        <rect width={w} height={h} fill="#fff" />
        <g fill="#2e3440" fontSize={FONT} xmlSpace="preserve">
          {rows.map((row, i) => (
            <text key={i} x={MARGIN} y={MARGIN + FONT + LINE * i}
              textLength={row.length && /^[\x20-\x7e\u2500-\u25ff]+$/.test(row) ? row.length * CELL : undefined}
              lengthAdjust="spacingAndGlyphs"
              style={{
                fontFamily: '"ASCIIFlow Mono", monospace',
                fontVariantLigatures: "none",
                whiteSpace: "pre",
                userSelect: "text",
              }}
            >{rowContent(row)}</text>
          ))}
        </g>
      </svg>
    );
  }
);
