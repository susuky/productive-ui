import * as React from "react";
import styles from "#asciiflow/client/toolbar.module.css";

// Supplied at build time from the same unmodified Adobe WOFF2 used by the editor.
declare const SOURCE_CODE_PRO_REGULAR: string;
declare const SOURCE_CODE_PRO_LICENSE: string;
const fontFace = `@font-face { font-family: ASCIIFlowExport; src: url(data:font/woff2;base64,${SOURCE_CODE_PRO_REGULAR}) format("woff2"); }`;

// Source Code Pro advances 0.6 em. Its box-drawing strokes extend above and
// below the em square. Leave a full cell of clear space at the edges.
const CELL = 12;
const LINE = 26;
const PAD = 12;
const BASELINE = 19;

export function downloadSvg(svg: SVGSVGElement, filename: string) {
  // Serialize the preview itself. Zoom, framing and controls live outside it.
  const xml = new XMLSerializer().serializeToString(svg);
  const blob = new Blob([xml], { type: "image/svg+xml;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export function SvgPreview({
  svgRef, text, filename,
}: {
  svgRef: React.RefObject<SVGSVGElement>;
  text: string;
  filename: string;
}) {
  const [actualSize, setActualSize] = React.useState(false);
  const rows = text.split("\n");
  const width = rows.reduce((max, row) => Math.max(max, row.length), 0) * CELL + 2 * PAD;
  const height = rows.length * LINE + 2 * PAD;
  const scroller = React.useRef<HTMLDivElement>(null);

  return (
    <figure className={styles.svgFigure}>
      <div
        ref={scroller}
        role="region"
        aria-label="SVG preview"
        data-testid="svg-preview"
        className={[styles.svgStage, actualSize ? styles.actual : ""].join(" ")}
        style={{ "--ratio": width / height, "--width": width + "px" } as React.CSSProperties}
        tabIndex={0}
      >
        <svg
          ref={svgRef}
          xmlns="http://www.w3.org/2000/svg"
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
        >
          <title>{filename}</title>
          <metadata>{SOURCE_CODE_PRO_LICENSE}</metadata>
          <defs><style>{fontFace}</style></defs>
          <rect width="100%" height="100%" fill="#fff" />
          <g fontFamily="ASCIIFlowExport, monospace" fontSize={20} fill="#2e3440">
            {rows.map((row, i) => (
              <text
                key={i}
                x={PAD}
                y={PAD + BASELINE + i * LINE}
                xmlSpace="preserve"
                textLength={row.length * CELL}
                lengthAdjust="spacingAndGlyphs"
                style={{
                  whiteSpace: "pre",
                  fontFamily: "ASCIIFlowExport, monospace",
                  fontVariantLigatures: "none",
                  fontKerning: "none",
                }}
              >{row}</text>
            ))}
          </g>
        </svg>
      </div>
      <figcaption className={styles.svgCaption}>
        <span title={filename}>{filename}</span>
        <span>{width} × {height} px</span>
        <button
          aria-label={actualSize ? "Fit SVG to preview" : "Preview at 100%"}
          onClick={() => {
            setActualSize(!actualSize);
            scroller.current?.scrollTo(0, 0);
          }}
        >
          [{actualSize ? "fit" : "100%"}]
        </button>
      </figcaption>
    </figure>
  );
}

