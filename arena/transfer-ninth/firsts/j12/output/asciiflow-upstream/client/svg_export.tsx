import * as React from "react";
import { DrawingId, store } from "#asciiflow/client/store";
import { DrawingStringifier } from "#asciiflow/client/store/drawing_stringifier";
import styles from "#asciiflow/client/toolbar.module.css";

// The build embeds the original, unmodified font and its license. The SVG
// remains portable when opened outside ASCIIFlow with no network connection.
declare const SVG_FONT_BASE64: string;
declare const SVG_FONT_LICENSE: string;
const fontFace = `@font-face{font-family:"ASCIIFlow Export";src:url(data:font/woff2;base64,${SVG_FONT_BASE64}) format("woff2")}`;
const textStyle: React.CSSProperties = {
  fontSize: 20,
  fontFamily: '"ASCIIFlow Export", "Source Code Pro", monospace',
  fontVariantLigatures: "none",
  whiteSpace: "pre",
};
const cellWidth = 12;
const rowHeight = 25;
const margin = 16;

function drawingFilename(id: DrawingId) {
  // HashRouter leaves reserved punctuation in the route percent-encoded.
  // Match the stored local name by its route, so "A & B" stays readable.
  const name = id.shareSpec
    ? new DrawingStringifier().deserialize(id.shareSpec).name
    : store.localDrawingIds.find((file) => decodeURI(file.href) === "/local/" + id.localId)?.localId || id.localId;
  const stem = (name || "").replace(/[\\/:*?"<>|\x00-\x1f]/g, "_")
    .replace(/\.svg$/i, "").trim().replace(/[. ]+$/, "");
  return (stem || "asciiflow") + ".svg";
}

function download(svg: SVGSVGElement, filename: string) {
  const xml = new XMLSerializer().serializeToString(svg);
  const file = new Blob([xml], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function SvgPreview({ text, drawingId }: { text: string; drawingId: DrawingId }) {
  const filename = React.useMemo(() => drawingFilename(drawingId), [drawingId]);
  const svg = React.useRef<SVGSVGElement>(null);
  const viewport = React.useRef<HTMLDivElement>(null);
  const [actualSize, setActualSize] = React.useState(false);
  const [oversized, setOversized] = React.useState(false);

  // Never trim the text. Even a blank row must occupy its original grid cells.
  const rows = React.useMemo(() => text.split("\n"), [text]);
  const columns = rows.reduce((n, row) => Math.max(n, row.length), 0);
  const width = columns * cellWidth + margin * 2;
  const height = rows.length * rowHeight + margin * 2;

  React.useLayoutEffect(() => {
    const el = viewport.current;
    const resize = new ResizeObserver(() => {
      setOversized(width > el.clientWidth || height > el.clientHeight);
    });
    resize.observe(el);
    return () => resize.disconnect();
  }, [width, height]);

  return (
    <div className={styles.svgPreview}>
      <div className={styles.svgTools}>
        <span className={styles.svgName} title={filename}>{filename}</span>
        <span className={styles.svgDimensions}>{width} × {height} px</span>
        {oversized && (
          <button
            type="button"
            className={styles.actionBtn}
            title={actualSize ? "Fit drawing in preview" : "Show at actual size"}
            onClick={() => setActualSize(!actualSize)}
          >
            [{actualSize ? "fit" : "100%"}]
          </button>
        )}
        <button
          type="button"
          className={styles.download}
          onClick={() => download(svg.current, filename)}
        >
          download SVG
        </button>
      </div>
      <div
        ref={viewport}
        className={actualSize ? styles.svgActual : styles.svgFit}
        tabIndex={0}
        role="region"
        aria-label="SVG preview"
      >
        <svg
          ref={svg}
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          aria-label={filename}
        >
          <title>{filename}</title>
          <metadata>{SVG_FONT_LICENSE}</metadata>
          <defs><style>{fontFace}</style></defs>
          <rect width={width} height={height} fill="#fff" />
          <g fill="#2e3440" xmlSpace="preserve">
            {rows.map((row, index) => (
              <text
                key={index}
                style={textStyle}
                x={margin}
                y={margin + 19 + rowHeight * index}
                textLength={row.length ? row.length * cellWidth : undefined}
                lengthAdjust="spacingAndGlyphs"
              >{row}</text>
            ))}
          </g>
        </svg>
      </div>
    </div>
  );
}
