export type Palette = { background: string; accent: string };
export type CustomTheme = Palette & { id: string; name: string };
export type Appearance = { selected: string; custom: CustomTheme[] };
export const APPEARANCE_KEY = 'atlas-appearance';
export const PRESET_THEMES = [
    { id: 'track', name: 'Track', background: '#f1f3ef', accent: '#315845' },
    { id: 'atlas', name: 'Atlas', background: '#edf0e5', accent: '#315f40' },
    { id: 'graphite', name: 'Graphite', background: '#11191d', accent: '#33c9f3' },
    { id: 'ocean', name: 'Ocean', background: '#111e30', accent: '#61cfe7' },
    { id: 'ember', name: 'Ember', background: '#241914', accent: '#ffb37b' },
    { id: 'iris', name: 'Iris', background: '#201a2e', accent: '#c9afff' },
    { id: 'paper', name: 'Paper', background: '#f6f3eb', accent: '#476b87' },
    { id: 'snow', name: 'Snow', background: '#f4f6f9', accent: '#3264bb' },
] as const;
const hex = /^#[0-9a-f]{6}$/i;
export function normalizeAppearance(value: unknown): Appearance {
    const raw = value as Partial<Appearance> | null;
    const custom = Array.isArray(raw?.custom) ? raw.custom.filter(entry => entry && typeof entry.id === 'string' && entry.id.startsWith('custom-') && typeof entry.name === 'string' && !!entry.name.trim() && typeof entry.background === 'string' && hex.test(entry.background) && typeof entry.accent === 'string' && hex.test(entry.accent)) : [];
    const selected = typeof raw?.selected === 'string' && [...PRESET_THEMES, ...custom].some(theme => theme.id === raw.selected) ? raw.selected : 'track';
    return { selected, custom };
}
export function loadAppearance(): Appearance {
    try { return normalizeAppearance(JSON.parse(localStorage.getItem(APPEARANCE_KEY) || 'null')); }
    catch { return { selected: 'track', custom: [] }; }
}
export function themeFor(value: Appearance) { return [...PRESET_THEMES, ...value.custom].find(theme => theme.id === value.selected) || PRESET_THEMES[0]; }
const rgb = (value: string) => [1, 3, 5].map(offset => parseInt(value.slice(offset, offset + 2), 16));
function mix(from: string, to: string, amount: number) {
    const a = rgb(from), b = rgb(to);
    return '#' + a.map((channel, i) => Math.round(channel + (b[i] - channel) * amount).toString(16).padStart(2, '0')).join('');
}
function luminance(color: string) {
    return rgb(color).map(value => { const v = value / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }).reduce((sum, value, index) => sum + value * [.2126, .7152, .0722][index], 0);
}
export function contrast(a: string, b: string) {
    const x = luminance(a), y = luminance(b);
    return (Math.max(x, y) + .05) / (Math.min(x, y) + .05);
}
function readable(color: string, backgrounds: string[], toward: string, ratio = 4.5) {
    for (let i = 0; i <= 100; i++) {
        const adjusted = mix(color, toward, i / 100);
        if (backgrounds.every(bg => contrast(adjusted, bg) >= ratio)) return adjusted;
    }
    return toward;
}
/** Derive readable text, surfaces, controls and semantic colors from the user's palette. */
export function themeTokens(palette: Palette) {
    const bg = palette.background;
    const light = contrast(bg, '#000000') >= contrast(bg, '#ffffff');
    const extreme = light ? '#000000' : '#ffffff', opposite = light ? '#ffffff' : '#000000';
    const surfaceColor = (amount: number) => {
        const proposed = mix(bg, '#ffffff', amount);
        return contrast(proposed, extreme) >= 4.5 ? proposed : mix(bg, opposite, amount);
    };
    const surface = surfaceColor(light ? .72 : .045);
    const raisedCandidate = mix(bg, extreme, light ? .055 : .10);
    const raised = contrast(raisedCandidate, extreme) >= 4.5 ? raisedCandidate : surfaceColor(.15);
    const sidebar = surfaceColor(light ? .36 : .025);
    const paper = surfaceColor(light ? .88 : .075);
    const surfaces = [bg, surface, raised, sidebar, paper];
    const ink = readable(light ? '#172128' : '#f1f3f6', surfaces, extreme);
    const muted = readable(light ? '#58626c' : '#adb8c5', surfaces, extreme);
    const subtle = readable(light ? '#626b76' : '#98a5b4', surfaces, extreme);
    const accent = readable(palette.accent, surfaces, extreme);
    const onAccent = contrast(accent, '#000000') >= contrast(accent, '#ffffff') ? '#000000' : '#ffffff';
    const accentBgCandidate = mix(surface, accent, .11);
    const accentBg = contrast(ink, accentBgCandidate) >= 4.5 && contrast(accent, accentBgCandidate) >= 4.5 ? accentBgCandidate : surface;
    const hoverCandidate = mix(accent, extreme, .14);
    const accentHover = contrast(hoverCandidate, onAccent) >= 4.5 ? hoverCandidate : accent;
    const semantic = (dark: string, day: string) => readable(light ? day : dark, surfaces, extreme);
    const danger = semantic('#ffada3', '#a83037');
    const dangerBgCandidate = mix(surface, danger, .09);
    const dangerBg = contrast(danger, dangerBgCandidate) >= 4.5 ? dangerBgCandidate : surface;
    const chart = [accent, ...(light ? ['#347ba6', '#865f1c', '#7958a2', '#b95148', '#157e75'] : ['#75c9ff', '#eebf76', '#b9b4ff', '#ff9f9b', '#75dfcc'])].map(c => readable(c, surfaces, extreme, 3));
    return { scheme: light ? 'light' as const : 'dark' as const, colors: {
        bg, surface, raised, sidebar, paper, line: mix(surface, extreme, light ? .19 : .17), ink, muted, subtle, accent,
        'accent-bg': accentBg, 'on-accent': onAccent, 'accent-hover': accentHover,
        sleep: semantic('#b8b0ed', '#67529c'), vital: semantic('#9ed5c2', '#246f62'), danger,
        'danger-bg': dangerBg, warning: semantic('#ebc27a', '#855517'),
        ...Object.fromEntries(chart.map((color, index) => ['chart-' + index, color])),
    } };
}
export function applyAppearance(value: Appearance) {
    const root = document.documentElement, theme = themeFor(value);
    const previous = root.dataset.atlasAppearance;
    const { scheme, colors } = themeTokens(theme);
    root.dataset.atlasAppearance = theme.id;
    root.dataset.theme = scheme;
    for (const [key, color] of Object.entries(colors)) root.style.setProperty('--appearance-' + key, color);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', colors.bg);
    document.querySelector('meta[name="color-scheme"]')?.setAttribute('content', scheme);
    window.dispatchEvent(new Event('atlas-appearance-change'));
}
export function saveAppearance(value: Appearance) {
    localStorage.setItem(APPEARANCE_KEY, JSON.stringify(value));
    applyAppearance(value);
}
export function initializeAppearance() {
    applyAppearance(loadAppearance());
    window.addEventListener('storage', event => { if (event.key === APPEARANCE_KEY || event.key === null) applyAppearance(loadAppearance()); });
}
/** Canvas charts use resolved colors; exported reports keep their print palette. */
export function chartAppearance(node: HTMLElement) {
    if (!document.documentElement.dataset.atlasAppearance) return undefined;
    const style = getComputedStyle(node);
    const color = (name: string) => style.getPropertyValue('--' + name).trim();
    return {
        color: color('muted'), grid: color('line'), ink: color('ink'), surface: color('surface'), warning: color('warning'),
        palette: Array.from({ length: 6 }, (_, index) => color('appearance-chart-' + index)),
    };
}
