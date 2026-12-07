import { DEFAULT_DISPLAY, preferredUnit, convertUnit, dateInZone } from '../../../../packages/domain/preferences.ts';
import type { DisplayPreferences } from '../../../../packages/domain/preferences.ts';
let current: DisplayPreferences = { ...DEFAULT_DISPLAY };
export function setPresentationPreferences(value: DisplayPreferences) { current = value; }
export function getPreferences(): DisplayPreferences { return current; }
export function today() { return dateInZone(new Date(), current.timezone); }
export function number(value: number, maximumFractionDigits = 3) { return new Intl.NumberFormat(current.locale, { maximumFractionDigits }).format(value); }
export function measurement(value: number, unit: string) {
    const displayUnit = preferredUnit(unit, current); return { value: convertUnit(value, unit, displayUnit), unit: displayUnit };
}
export function formatMeasurement(value: number | null | undefined, unit: string) {
    if (value == null) return '—'; const shown = measurement(value, unit); return `${number(shown.value)} ${shown.unit}`;
}
export function dateTime(value: string | Date, options: Intl.DateTimeFormatOptions = {}) {
    return new Intl.DateTimeFormat(current.locale, { dateStyle: 'medium', timeStyle: 'short', ...options, timeZone: current.timezone }).format(new Date(value));
}

/** A dashboard reading uses its actual civil date; today's date is already in the page heading. */
export function readingStamp(day: string | undefined, referenceDay: string, at?: string) {
    if (!day || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return '';
    const date=day===referenceDay?'':day.slice(0,4)===referenceDay.slice(0,4)?day.slice(5).replace('-','/'):day.replaceAll('-','/');
    const clock=at&&Number.isFinite(Date.parse(at))?new Intl.DateTimeFormat(current.locale,{timeZone:current.timezone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(at)):'';
    return [date,clock].filter(Boolean).join(' ');
}

/** Use a readable unit for small original attachments as well as full bundles. */
export function fileSize(bytes: number) {
    const index = bytes >= 1024 ** 3 ? 3 : bytes >= 1024 ** 2 ? 2 : bytes >= 1024 ? 1 : 0;
    return number(bytes / 1024 ** index, index ? 1 : 0) + ' ' + ['B', 'KiB', 'MiB', 'GiB'][index];
}
