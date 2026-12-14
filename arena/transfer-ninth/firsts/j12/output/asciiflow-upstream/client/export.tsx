import { SvgPreview } from "#asciiflow/client/svg_export";
import { ASCII, UNICODE } from "#asciiflow/client/constants";
import styles from "#asciiflow/client/toolbar.module.css";
import { DrawingId, store, useAppStore } from "#asciiflow/client/store";
import { layerToText } from "#asciiflow/client/text_utils";
import {
  Toast,
} from "#asciiflow/client/ui/components";
import * as React from "react";

export interface IExportConfig {
  wrapper?: "star" | "star-filled" | "triple-quotes" | "hash" | "slash" | "three-slashes" | "dash" | "apostrophe" | "semicolon" | "backticks" | "four-spaces";
  indent?: number;
  characters?: "basic" | "extended";
}

// ---------------------------------------------------------------------------
// Custom terminal-style dropdown
// ---------------------------------------------------------------------------

function TermSelect({
  label,
  color,
  value,
  options,
  onChange,
}: {
  label: string;
  color?: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  onChange: (value: string) => void;
}) {
  const trigger = React.useRef<HTMLButtonElement>(null);
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  React.useLayoutEffect(() => {
    if (open) {
      ref.current.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus();
    }
  }, [open]);

  function menuKey(e: React.KeyboardEvent<HTMLDivElement>) {
    const keys = ["ArrowDown", "ArrowUp", "Home", "End"];
    if (e.key === "Escape" && open) {
      e.stopPropagation();
      setOpen(false);
      trigger.current.focus();
    } else if (keys.includes(e.key)) {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        return;
      }
      const choices = Array.from(ref.current.querySelectorAll<HTMLButtonElement>("[aria-pressed]"));
      const index = choices.indexOf(document.activeElement as HTMLButtonElement);
      const next = e.key === "Home" ? 0 : e.key === "End" ? choices.length - 1
        : (index + (e.key === "ArrowDown" ? 1 : -1) + choices.length) % choices.length;
      choices[next].focus();
    }
  }

  const current = options.find((o) => o.value === value) || options[0];

  return (
    <div className={styles.exportSelect}>
      <span className={styles.exportSelectLabel}>{label}</span>
      <div
        className={styles.customSelect}
        ref={ref}
        onKeyDown={menuKey}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false);
        }}
      >
        <button
          ref={trigger}
          aria-expanded={open}
          aria-label={label + " " + current.label}
          className={styles.customSelectTrigger}
          style={color ? { color } : undefined}
          onClick={() => setOpen(!open)}
        >
          <span>{current.label}</span>
          <span className={styles.customSelectChevron} style={color ? { color } : undefined}>{open ? "\u25b2" : "\u25bc"}</span>
        </button>
        {open && (
          <div className={styles.customSelectPanel}>
            {options.map((opt) => (
              <button
                key={opt.value}
                tabIndex={opt.value === current.value ? 0 : -1}
                aria-pressed={opt.value === current.value}
                className={[
                  styles.customSelectOption,
                  opt.value === current.value ? styles.customSelectOptionActive : "",
                ].filter(Boolean).join(" ")}
                onClick={() => {
                  trigger.current.focus();
                  onChange(opt.value);
                  setOpen(false);
                }}
              >
                {opt.value === current.value ? "> " : "  "}{opt.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Export panel
// ---------------------------------------------------------------------------

export function ExportPanel({
  drawingId, onClose,
}: {
  drawingId: DrawingId;
  onClose: () => void;
}) {
  const [preview, setPreview] = React.useState<"text" | "svg" | null>(null);
  const panel = React.useRef<HTMLDivElement>(null);
  const svgToggle = React.useRef<HTMLButtonElement>(null);
  const textToggle = React.useRef<HTMLButtonElement>(null);
  React.useLayoutEffect(() => {
    if (document.activeElement?.matches(":focus-visible")) {
      panel.current.querySelector("button")?.focus();
    }
  }, []);
  const [toastOpen, setToastOpen] = React.useState(false);
  const exportConfig = useAppStore((s) => s.exportConfig);
  const canvasVersion = useAppStore((s) => s.canvasVersion);

  const committed = store.canvas(drawingId).committed;
  const source = React.useMemo(() => layerToText(committed), [committed]);
  const drawingText = React.useMemo(() => applyConfig(source, exportConfig), [source, exportConfig]);

  return (
    <>
      <div
        ref={panel}
        id="export-panel"
        data-testid="export-dialog"
        className={styles.exportPanel}
        onKeyDown={(e) => {
          if (e.key !== "Escape") return;
          if (preview) {
            (preview === "svg" ? svgToggle : textToggle).current.focus();
            setPreview(null);
          } else {
            onClose();
          }
        }}
      >
        <div className={styles.exportRow}>
          <div className={styles.exportOptions}>
            <TermSelect
              label="character set:"
              color="var(--color-cyan)"
              value={exportConfig.characters ?? "extended"}
              options={[
                { value: "extended", label: "extended" },
                { value: "basic", label: "basic" },
              ]}
              onChange={(v) =>
                store.setExportConfig({
                  ...exportConfig,
                  characters: v as any,
                })
              }
            />
            <TermSelect
              label="wrap:"
              color="var(--color-purple)"
              value={exportConfig.wrapper || "none"}
              options={[
                { value: "none", label: "none" },
                { value: "star", label: "/* */" },
                { value: "star-filled", label: "/***/" },
                { value: "triple-quotes", label: '""" """' },
                { value: "hash", label: "# hash" },
                { value: "slash", label: "// slash" },
                { value: "three-slashes", label: "/// triple" },
                { value: "dash", label: "-- dash" },
                { value: "apostrophe", label: "' apostrophe" },
                { value: "backticks", label: "``` backticks" },
                { value: "four-spaces", label: "    indent" },
                { value: "semicolon", label: "; semicolon" },
              ]}
              onChange={(v) =>
                store.setExportConfig({
                  ...exportConfig,
                  wrapper: v === "none" ? undefined : (v as any),
                })
              }
            />
          </div>
          <div className={styles.exportActions}>
            <button
              className={styles.actionBtn}
              aria-label="copy to clipboard"
              data-testid="copy-to-clipboard"
              onClick={async () => {
                await navigator.clipboard.writeText(drawingText);
                setToastOpen(true);
              }}
            >
              [copy text]
            </button>
            <button
              ref={textToggle}
              className={styles.actionBtn}
              aria-label="text preview"
              aria-expanded={preview === "text"}
              onClick={() => setPreview(preview === "text" ? null : "text")}
            >
              [{preview === "text" ? "close" : "preview"}]
            </button>
            <button
              ref={svgToggle}
              className={styles.svgToggle}
              aria-expanded={preview === "svg"}
              onClick={() => setPreview(preview === "svg" ? null : "svg")}
            >
              SVG preview
            </button>
          </div>
        </div>
        {preview === "text" && (
          <div className={styles.exportPreview} tabIndex={0}>
            <pre className={styles.exportPreviewText} data-testid="export-text">{drawingText}</pre>
          </div>
        )}
        {preview === "svg" && (source ? (
          <SvgPreview text={drawingText} drawingId={drawingId} />
        ) : (
          <div className={styles.emptySvg} role="status">
            Draw on the canvas to preview and download an SVG.
          </div>
        ))}
      </div>
      <Toast
        open={toastOpen}
        message="copied to clipboard"
        onClose={() => setToastOpen(false)}
      />
    </>
  );
}

function applyConfig(text: string, exportConfig: IExportConfig) {
  function lines() {
    return text.split("\n");
  }
  function setLines(lines: string[]) {
    text = lines.join("\n");
  }
  if (exportConfig.characters === "basic") {
    const unicodeToAscii = new Map(
      Object.entries(UNICODE).map(([key, value]) => [
        value,
        (ASCII as any)[key],
      ])
    );
    text = [...text]
      .map((value) => unicodeToAscii.get(value) || value)
      .join("");
  }
  if (exportConfig.indent) {
    setLines(
      lines().map((line) => `${" ".repeat(exportConfig.indent)}${line}`)
    );
  }
  if (exportConfig.wrapper) {
    if (
      exportConfig.wrapper === "star" ||
      exportConfig.wrapper === "star-filled"
    ) {
      setLines([
        "/*",
        ...lines().map((line) =>
          exportConfig.wrapper === "star-filled" ? ` * ${line}` : line
        ),
        " */",
      ]);
    }
    if (exportConfig.wrapper === "triple-quotes") {
      setLines([
        exportConfig.characters === "basic" ? "\"\"\"" : "u\"\"\"",
        ...lines(),
        "\"\"\"",
      ]);
    }
    if (exportConfig.wrapper === "hash") {
      setLines(lines().map((line) => `# ${line}`));
    }
    if (exportConfig.wrapper === "slash") {
      setLines(lines().map((line) => `// ${line}`));
    }
    if (exportConfig.wrapper === "three-slashes") {
      setLines(lines().map((line) => `/// ${line}`));
    }
    if (exportConfig.wrapper === "dash") {
      setLines(lines().map((line) => `-- ${line}`));
    }
    if (exportConfig.wrapper === "apostrophe") {
      setLines(lines().map((line) => `' ${line}`));
    }
    if (exportConfig.wrapper === "backticks") {
      setLines([
        "```",
        ...lines(),
        "```",
      ]);
    }
    if (exportConfig.wrapper === "four-spaces") {
      setLines(lines().map((line) => `    ${line}`));
    }
    if (exportConfig.wrapper === "semicolon") {
      setLines(lines().map((line) => `; ${line}`));
    }
  }
  return text;
}
