// Added 2026-12-12. Immutable local outlines, independent of native named files.
import { SvgPath } from '../lib/svg';
import { browserComputePathBoundingBox } from './svg-bbox';

export interface Version {
  readonly name: string;
  readonly path: string;
  readonly color: string;
  readonly visible: boolean;
}
interface Sheet {
  versions: Version[];
  comparing: boolean;
}

export const versionKey = 'svg-path-editor.versions';
const colors = ['#ffb457', '#ce9aff', '#ff889e', '#abdf72', '#8eb5ff'];
const identity = (s: string) => s.trim().normalize().toLowerCase();

export class Versions {
  sheet: Sheet = { versions: [], comparing: false };
  overlays: Version[] = [];
  viewBox = '';
  paths = new Map<string, SvgPath>();
  error = '';
  draft = '';
  naming = false;
  status = '';

  constructor() {
    this.load();
  }

  load() {
    try {
      const data = localStorage.getItem(versionKey);
      const sheet: Sheet = data ? JSON.parse(data) : { versions: [], comparing: false };
      this.display(sheet);
      return true;
    } catch {
      this.error = 'Could not read local versions. Check browser storage.';
      return false;
    }
  }

  private display(sheet: Sheet) {
    this.sheet = sheet;
    this.overlays = sheet.comparing ? sheet.versions.filter((v) => v.visible) : [];
    this.paths = new Map(sheet.versions.map((v) => [v.name, new SvgPath(v.path)]));
    const boxes = sheet.versions.map((v) => browserComputePathBoundingBox(v.path));
    if (boxes.length) {
      const x = Math.min(...boxes.map((b) => b.x));
      const y = Math.min(...boxes.map((b) => b.y));
      const w = Math.max(...boxes.map((b) => b.x + b.width)) - x;
      const h = Math.max(...boxes.map((b) => b.y + b.height)) - y;
      const pad = Math.max(w, h, 0.1) * 0.08;
      this.viewBox = [x - pad, y - pad, w + pad * 2, h + pad * 2].join(' ');
    }
  }

  private commit(sheet: Sheet) {
    try {
      localStorage.setItem(versionKey, JSON.stringify(sheet));
    } catch {
      this.error = 'Could not save. Free up browser storage and try again.';
      return false;
    }
    this.display(sheet);
    this.error = '';
    return true;
  }

  save(path: string) {
    const name = this.draft.trim();
    if (!this.load()) return false;
    const all = this.sheet.versions;
    if (!name) this.error = 'Enter a version name.';
    else if (all.some((v) => identity(v.name) === identity(name)))
      this.error = 'Name already used. Choose another name.';
    else if (!path.trim()) this.error = 'Enter a valid path first.';
    else {
      const fresh = { name, path, color: colors[all.length % colors.length], visible: true };
      if (this.commit({ versions: [...all, fresh], comparing: true })) {
        this.status = 'Saved ' + name + ' on this device.';
        this.draft = '';
        this.naming = false;
        return true;
      }
    }
    return false;
  }

  toggle(version?: Version) {
    if (!this.load()) return;
    const { comparing, versions } = this.sheet;
    if (version) {
      const next = versions.map((v) =>
        v.name === version.name
          ? { ...v, visible: !comparing || !v.visible }
          : !comparing
            ? { ...v, visible: false }
            : v,
      );
      this.commit({ versions: next, comparing: next.some((v) => v.visible) });
    } else {
      this.commit({
        versions: versions.some((v) => v.visible)
          ? versions
          : versions.map((v) => ({ ...v, visible: true })),
        comparing: !comparing,
      });
    }
  }
}
