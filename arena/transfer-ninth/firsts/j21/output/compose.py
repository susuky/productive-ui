from pathlib import Path
file=Path('output/source/asciiflow-upstream/client/export.tsx')
s=Path('input/inputs/asciiflow-upstream/client/export.tsx').read_text()
s=s.replace('import * as React from "react";','''import * as React from "react";
import { DrawingStringifier } from "#asciiflow/client/store/drawing_stringifier";
import { DrawingSvg, downloadSvg } from "#asciiflow/client/export_svg";''')
start=s.index('  const ref =')
end=s.index('  const current =')
s=s[:start]+'''  const trigger = React.useRef<HTMLButtonElement>(null);
  const menu = React.useRef<HTMLDivElement>(null);
  const active = Math.max(0, options.findIndex(option => option.value === value));

  React.useLayoutEffect(() => {
    if (open) menu.current?.querySelectorAll("button")[active].focus();
  }, [open, active]);

  function dismiss() {
    setOpen(false);
    trigger.current?.focus();
  }

  function navigate(event: React.KeyboardEvent) {
    const {key} = event;
    if (key === "Escape" && open) {
      event.stopPropagation();
      dismiss();
      return;
    }
    if (!["ArrowUp", "ArrowDown", "Home", "End"].includes(key)) return;
    event.preventDefault();
    if (!open) {
      setOpen(true);
      return;
    }
    const items = Array.from(menu.current.querySelectorAll("button"));
    const index = items.indexOf(document.activeElement as HTMLButtonElement);
    const next = key === "Home" ? 0 : key === "End" ? items.length - 1 :
      (index + (key === "ArrowUp" ? -1 : 1) + items.length) % items.length;
    items[next].focus();
  }

'''+s[end:]
s=s.replace('<div className={styles.customSelect} ref={ref}>','''<div
        className={styles.customSelect}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false);
        }}
        onKeyDown={navigate}
      >''')
s=s.replace('          className={styles.customSelectTrigger}', '''          ref={trigger}
          autoFocus={label === "character set:"}
          aria-label={label + " " + current?.label}
          aria-expanded={open}
          className={styles.customSelectTrigger}''')
s=s.replace('<div className={styles.customSelectPanel}>','<div ref={menu} className={styles.customSelectPanel}>')
s=s.replace('                key={opt.value}', '''                key={opt.value}
                aria-pressed={opt.value === value}''')
s=s.replace('                  setOpen(false);','                  dismiss();')
s=s.replace('  drawingId,\n}: {\n  drawingId: DrawingId;', '''  drawingId,
  onClose,
}: {
  drawingId: DrawingId;
  onClose: () => void;''')
start=s.index('  const [previewOpen')
end=s.index('        <div className={styles.exportRow}>')
s=s[:start]+'''  const [previewOpen, setPreviewOpen] = React.useState(false);
  const [svgMode, setSvgMode] = React.useState(false);
  const [actualSize, setActualSize] = React.useState(false);
  const [toastOpen, setToastOpen] = React.useState(false);
  const svg = React.useRef<SVGSVGElement>(null);
  const exportConfig = useAppStore((s) => s.exportConfig);
  useAppStore((s) => s.canvasVersion);
  const layer = store.canvas(drawingId).committed;
  const content = React.useMemo(() => layerToText(layer), [layer]);
  const drawingText = React.useMemo(
    () => applyConfig(content, exportConfig), [content, exportConfig]
  );
  const name = React.useMemo(() => {
    if (drawingId.shareSpec) {
      return new DrawingStringifier().deserialize(drawingId.shareSpec).name || "asciiflow";
    }
    return drawingId.localId || "asciiflow";
  }, [drawingId]);

  return (
    <>
      <div
        className={styles.exportPanel}
        data-testid="export-dialog"
        data-export-controls=""
        onKeyDown={(event) => {
          if (event.key === "Escape") onClose();
        }}
      >
'''+s[end:]
start=s.index('          <div className={styles.exportActions}>')
end=s.index('      <Toast',start)
s=s[:start]+'''          <div className={styles.exportActions}>
            <div className={styles.exportFormat} role="group" aria-label="Export format">
              <button aria-pressed={!svgMode} onClick={() => setSvgMode(false)}>text</button>
              <button
                title="Preview SVG"
                aria-pressed={svgMode}
                onClick={() => setSvgMode(true)}
              >SVG</button>
            </div>
            {svgMode ? (
              <>
                {content && (
                  <button
                    className={styles.actionBtn}
                    title={actualSize ? "Fit drawing in preview" : "Show actual size"}
                    onClick={() => setActualSize(!actualSize)}
                  >[{actualSize ? "fit" : "100%"}]</button>
                )}
                <button
                  className={styles.actionBtn}
                  data-testid="download-svg"
                  disabled={!content}
                  onClick={() => downloadSvg(svg.current, name)}
                >[download SVG]</button>
              </>
            ) : (
              <>
                <button
                  className={styles.actionBtn}
                  aria-expanded={previewOpen}
                  onClick={() => setPreviewOpen(!previewOpen)}
                >[{previewOpen ? "close" : "preview"}]</button>
                <button
                  className={styles.actionBtn}
                  title="Copy to clipboard"
                  aria-label="Copy to clipboard"
                  data-testid="copy-to-clipboard"
                  onClick={async () => {
                    await navigator.clipboard.writeText(drawingText);
                    setToastOpen(true);
                  }}
                >[copy text]</button>
              </>
            )}
          </div>
        </div>
        {svgMode ? (
          <div
            className={[styles.exportPreview, styles.svgPreview, actualSize ? styles.actualSize : ""].join(" ")}
            data-testid="svg-preview"
            role="region"
            aria-label="SVG preview"
            tabIndex={0}
          >
            {content
              ? <DrawingSvg ref={svg} text={drawingText} name={name} />
              : <div className={styles.emptyPreview}>Draw on the canvas to preview an SVG.</div>}
          </div>
        ) : previewOpen && (
          <div className={styles.exportPreview} tabIndex={0} aria-label="Text preview">
            <pre className={styles.exportPreviewText} data-testid="export-text">{drawingText}</pre>
          </div>
        )}
      </div>
'''+s[end:]
file.write_text(s)
