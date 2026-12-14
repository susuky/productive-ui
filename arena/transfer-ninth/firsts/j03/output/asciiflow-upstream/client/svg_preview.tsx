import * as React from "react";
import styles from "./svg_preview.module.css";
import font from "./public/fonts/SourceCodePro-Regular.woff2";
import fontLicense from "./public/fonts/LICENSE.md";

// Source Code Pro advances 0.6em per cell. Keep the diagram on an integer
// grid, independent of the screen zoom and of the host's font settings.
const size = 20;
const cell = 12;
const row = 24;
const inset = 18;
const family = '"ASCIIFlow Source Code Pro", monospace';
const fontFace = '@font-face{font-family:"ASCIIFlow Source Code Pro";src:url("' +
  font + '") format("woff2");font-weight:400;font-style:normal}';

function fileName(name: string) {
  const base = name.replace(/[\\/:*?"<>|\x00-\x1f]/g, "-")
    .replace(/\.svg$/i, "").trim().replace(/[. ]+$/, "");
  return (base || "asciiflow") + ".svg";
}

// Export the actual preview. Scale, scroll position, and the UI are all
// outside the SVG, so neither fit nor actual size changes the file.
function download(svg: SVGSVGElement, filename: string) {
  const xml = new XMLSerializer().serializeToString(svg);
  const blob = new Blob([xml], { type: "image/svg+xml;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}

// A fallback font may advance more than one cell for a CJK glyph. Giving
// only its run a separate length keeps the grid on both sides aligned.
function SvgRow({ line, index }: { line: string; index: number }) {
  const runs = line.split(/([^\u0020-\u024f\u2500-\u25ff]+)/u).filter(Boolean);
  const mixed = runs.length > 1;
  let x = inset;
  return (
    <text x={inset} y={inset + 18 + row * index}
      fill="#263345" xmlSpace="preserve"
      fontFamily={family} fontSize={size}
      textLength={mixed ? undefined : line.length * cell}
      lengthAdjust="spacingAndGlyphs"
      style={{ whiteSpace: "pre", fontFamily: family, fontVariantLigatures: "none" }}
    >{mixed ? runs.map((run, i) => {
      const left = x;
      x += run.length * cell;
      return <tspan key={i} x={left} textLength={run.length * cell}
        lengthAdjust="spacingAndGlyphs" style={{ fontFamily: family }}>{run}</tspan>;
    }) : line}</text>
  );
}

export function SvgPreview({
  text, name, onClose, children,
}: {
  text: string;
  name: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const dialog = React.useRef<HTMLDialogElement>(null);
  const svg = React.useRef<SVGSVGElement>(null);
  const [fit, setFit] = React.useState(true);
  const [failure, setFailure] = React.useState(false);
  const filename = fileName(name);
  const lines = text.split("\n");
  const columns = lines.reduce((max, line) => Math.max(max, line.length), 0);
  const width = columns * cell + inset * 2;
  const height = lines.length * row + inset * 2;

  React.useLayoutEffect(() => {
    const node = dialog.current;
    node.showModal();
    return () => node.close();
  }, []);

  return (
    <dialog ref={dialog} aria-label="SVG preview" className={styles.dialog}
      onClose={onClose} data-export="" data-testid="svg-preview">
      <div className={styles.layout}>
        <header className={styles.header}>
          <div className={styles.identity}>
            <strong title={filename} className={styles.name}>{filename}</strong>
            {text && <span className={styles.dimensions}>{width} × {height} px</span>}
          </div>
          <button type="button" aria-label="Close SVG preview"
            onClick={() => dialog.current.close()}>[close]</button>
        </header>
        <div className={styles.settings}>{children}</div>
        <div className={styles.stage} tabIndex={0} aria-label="Drawing" role="region">
          {text ? (
            <div className={fit ? styles.fit : styles.actual}
              style={{ "--aspect": width / height, "--limit": width * 2 + "px" } as React.CSSProperties}>
              <svg ref={svg} xmlns="http://www.w3.org/2000/svg"
                viewBox={`0 0 ${width} ${height}`} width={width} height={height}
                aria-label={filename} role="img">
                <title>{filename}</title>
                <metadata>{fontLicense}</metadata>
                <style>{fontFace}</style>
                <rect width={width} height={height} fill="#ffffff" />
                {lines.map((line, i) => <SvgRow key={i} line={line} index={i} />)}
              </svg>
            </div>
          ) : (
            <p className={styles.empty}>Draw or paste on the canvas to preview an SVG.</p>
          )}
        </div>
        <footer className={styles.footer}>
          <div className={styles.zoom} role="group" aria-label="Preview size">
            <button aria-pressed={fit} disabled={!text} onClick={() => setFit(true)}>fit</button>
            <button aria-pressed={!fit} disabled={!text} onClick={() => setFit(false)}>100%</button>
          </div>
          <button className={styles.download} data-testid="download-svg"
            disabled={!text} onClick={() => {
              try {
                download(svg.current, filename);
                setFailure(false);
              } catch {
                setFailure(true);
              }
            }}>
            <span aria-hidden="true">↓ </span>download SVG
          </button>
        </footer>
        {failure && <div role="alert">Download failed. Try downloading again.</div>}
      </div>
    </dialog>
  );
}
