// Named path alternatives for SvgPathEditor, December 2026.
import { Component, HostListener, computed, input, model, output, signal } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { browserComputePathBoundingBox } from './svg-bbox';

export interface Version {
  name: string;
  path: string;
}
const key = 'svg-path-editor.versions';
const identity = (name: string) => name.trim().normalize().toLowerCase();

@Component({
  selector: 'app-versions',
  imports: [MatIcon],
  templateUrl: './versions.html',
  styleUrl: './versions.scss',
})
export class Versions {
  path = input.required<string>();
  invalid = input.required<boolean>();
  reference = model<Version | null>(null);
  restore = output<Version>();
  saved = signal<Version[]>(this.read());
  current = computed(() => this.saved().find((v) => v.path === this.path()));
  thumbnails = computed(() =>
    this.saved().map((v) => {
      const box = browserComputePathBoundingBox(v.path);
      const p = Math.max(box.width, box.height, 1) * 0.08;
      return {
        ...v,
        frame: [box.x - p, box.y - p, box.width + 2 * p, box.height + 2 * p].join(' '),
      };
    }),
  );
  naming = false;
  draft = '';
  error = '';
  status = '';

  private read(): Version[] {
    return JSON.parse(localStorage.getItem(key) || '[]');
  }

  @HostListener('window:storage', ['$event'])
  refresh(event: StorageEvent) {
    if (event.key === key) this.saved.set(this.read());
  }

  edit(open: boolean) {
    this.naming = open;
    this.error = '';
    if (!open) this.draft = '';
    requestAnimationFrame(() => {
      document.getElementById(open ? 'version-name' : 'new-version')?.focus();
    });
  }

  save() {
    const name = this.draft.trim();
    if (!name) this.error = 'Enter a name.';
    else if (this.invalid()) this.error = 'Enter a valid path first.';
    else {
      const previous = this.read();
      if (previous.some((v) => identity(v.name) === identity(name))) {
        this.error = 'Name in use. Choose another.';
      } else {
        const next = [{ name, path: this.path() }, ...previous];
        try {
          localStorage.setItem(key, JSON.stringify(next));
        } catch {
          this.error = 'Storage full. Free space and retry.';
          return;
        }
        this.saved.set(next);
        this.status = 'Saved ' + name;
        this.edit(false);
        requestAnimationFrame(() => document.getElementById('version-list')?.scrollTo(0, 0));
        return;
      }
    }
    document.getElementById('version-name')?.focus();
  }

  compare(v: Version) {
    this.reference.set(this.reference()?.name === v.name ? null : v);
  }
}
