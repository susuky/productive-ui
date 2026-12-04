const storageKey = "kanso:appearance-recent";
export type VectorSelection = { id: string; weight: "fill" | "regular"; color: string };
export function vectorSelection(value: string): VectorSelection | undefined {
  if (!value.startsWith("data:image/svg+xml,")) return;
  try {
    const svg = decodeURIComponent(value.slice(value.indexOf(",") + 1));
    const id = /data-kanso-icon="([a-z0-9-]+)"/.exec(svg)?.[1];
    const weight = /data-kanso-weight="(fill|regular)"/.exec(svg)?.[1];
    const color = /fill="(#[0-9a-f]{6})"/i.exec(svg)?.[1];
    if (id && weight && color) return { id, weight: weight as VectorSelection["weight"], color };
  } catch {}
}
export function recentAppearance(kind: "emoji" | "icons"): string[] {
  try { return JSON.parse(localStorage.getItem(storageKey) || "{}")[kind] || []; }
  catch { return []; }
}
export function rememberAppearance(value: string) {
  if (!value) return;
  const vector = vectorSelection(value);
  const kind = vector ? "icons" : /\p{Extended_Pictographic}|\p{Regional_Indicator}|\u20e3/u.test(value) && !value.startsWith("data:") ? "emoji" : null;
  if (!kind) return;
  const key = vector?.id || value;
  try {
    const recent = JSON.parse(localStorage.getItem(storageKey) || "{}");
    recent[kind] = [key, ...(recent[kind] || []).filter((item: string) => item !== key)].slice(0, 24);
    localStorage.setItem(storageKey, JSON.stringify(recent));
  } catch {}
}
