import { Injectable } from '@angular/core';
import { browserComputePathBoundingBox } from './svg-bbox';

export interface Version {
  readonly name: string;
  readonly path: string;
}

const key = 'svg-path-editor.versions';
const normalize = (name: string) => name.trim().replace(/\s+/g, ' ').toLowerCase();

@Injectable({ providedIn: 'root' })
export class Versions {
  private saved = JSON.parse(localStorage.getItem(key) ?? '{"items":[]}') as {
    items: Version[];
    reference?: string;
  };
  items = this.saved.items.map((item) => this.withPreview(item));
  reference = this.items.find((item) => item.name === this.saved.reference);

  private withPreview({ name, path }: Version) {
    const box = browserComputePathBoundingBox(path);
    const inset = Math.max(box.width, box.height, 1) * 0.08;
    return {
      name,
      path,
      viewBox: [box.x - inset, box.y - inset, box.width + 2 * inset, box.height + 2 * inset].join(
        ' ',
      ),
    };
  }

  private persist() {
    localStorage.setItem(
      key,
      JSON.stringify({
        items: this.items.map(({ name, path }) => ({ name, path })),
        reference: this.reference?.name,
      }),
    );
  }

  save(name: string, path: string) {
    name = name.trim();
    if (!name) return 'Enter a version name.';
    if (this.items.some((item) => normalize(item.name) === normalize(name))) {
      return 'That name is in use. Choose another.';
    }
    this.items.unshift(this.withPreview({ name, path }));
    try {
      this.persist();
    } catch {
      this.items.shift();
      return 'Browser storage is full. Remove an old version and try again.';
    }
    return '';
  }

  compare(item: Version) {
    this.reference = item === this.reference ? undefined : this.items.find((v) => v === item);
    this.persist();
  }

  remove(item: Version) {
    if (this.reference === item) this.reference = undefined;
    this.items = this.items.filter((v) => v !== item);
    this.persist();
  }
}
