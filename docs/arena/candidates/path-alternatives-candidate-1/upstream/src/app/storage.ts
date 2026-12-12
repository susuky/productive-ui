// Modified 2026-12-12. Notify Open when the first named path is saved.
import { Injectable, signal } from '@angular/core';
import { STORAGE } from './constants/storage.const';

export class StoredPath {
  name: string | null = '';
  path = '';
  creationDate: Date = new Date();
  changeDate: Date = new Date();
}

@Injectable({
  providedIn: 'root',
})
export class Storage {
  storedPaths: StoredPath[] = [];
  readonly isEmpty = signal(true);
  constructor() {
    this.load();
  }

  hasPath(name: string) {
    return this.getPath(name) !== undefined;
  }

  getPath(name: string | null = null): StoredPath | undefined {
    return this.storedPaths.find((it) => it.name === name);
  }

  removePath(name: string) {
    this.storedPaths = this.storedPaths.filter((it) => it.name !== name);
    this.save();
  }

  addPath(name: string | null, path: string) {
    let p = this.getPath(name);
    if (!p) {
      p = new StoredPath();
      this.storedPaths.push(p);
      p.name = name;
    }
    p.changeDate = new Date();
    p.path = path;
    this.save();
  }

  load() {
    this.storedPaths = [];
    const stored = localStorage.getItem(STORAGE.STORED_PATHS);
    if (stored) {
      const parsed = JSON.parse(stored) as {
        creationDate: string;
        changeDate: string;
        name: string;
        path: string;
      }[];
      this.storedPaths = parsed.map((it) => ({
        creationDate: new Date(it.creationDate),
        changeDate: new Date(it.changeDate),
        name: it.name,
        path: it.path,
      }));
    }
    this.isEmpty.set(!this.storedPaths.some((it) => it.name));
  }

  save() {
    localStorage.setItem(STORAGE.STORED_PATHS, JSON.stringify(this.storedPaths));
    this.isEmpty.set(!this.storedPaths.some((it) => it.name));
  }
}
