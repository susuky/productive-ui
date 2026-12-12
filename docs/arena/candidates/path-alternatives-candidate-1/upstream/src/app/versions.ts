import { Injectable, signal } from '@angular/core';
import { browserComputePathBoundingBox } from './svg-bbox';

export interface PathVersion {
  readonly name: string;
  readonly path: string;
}

const KEY = 'svgPathEditor.versions';
const DISPLAY = 'svgPathEditor.comparison';

function thumbnail(path: string): string {
  const box = browserComputePathBoundingBox(path);
  const pad = Math.max(box.width, box.height, 1) / 12;
  return [box.x - pad, box.y - pad, box.width + 2 * pad, box.height + 2 * pad].join(' ');
}

@Injectable({ providedIn: 'root' })
export class Versions {
  // Keep named copies independent of Open/Save and its auto-saved working path.
  readonly saved = signal(this.read());
  readonly comparison = signal<string | null>(JSON.parse(localStorage.getItem(DISPLAY) ?? 'null'));

  private read(): PathVersion[] {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]');
  }

  private previews = new Map<string, string>();
  viewBox(path: string): string {
    if (!this.previews.has(path)) this.previews.set(path, thumbnail(path));
    return this.previews.get(path)!;
  }

  get visible() {
    return this.saved().find((v) => v.name === this.comparison());
  }

  toggle(name: string) {
    const value = this.comparison() === name ? null : name;
    this.comparison.set(value);
    try {
      localStorage.setItem(DISPLAY, JSON.stringify(value));
    } catch {
      // The visibility toggle still works for this editing session.
    }
  }

  refresh() {
    this.saved.set(this.read());
  }

  save(name: string, path: string): string {
    name = name.trim();
    if (!name) return 'Enter a version name.';
    try {
      const existing = this.read();
      if (existing.some((v) => v.name.toLowerCase() === name.toLowerCase())) {
        this.saved.set(existing);
        return 'Name already in use. Choose another.';
      }
      const next = [{ name, path }, ...existing];
      localStorage.setItem(KEY, JSON.stringify(next));
      this.saved.set(next);
      if (!existing.length) this.toggle(name);
      return '';
    } catch {
      return 'Could not save. Free browser storage and retry.';
    }
  }
}
