import { Versions } from './versions';

describe('Path versions', () => {
  const original = 'M 8.5 12 Q 48 25.123456 72 12 Z';
  const deeper = 'M 8.5 12 Q 48 45.375 72 12 Z';
  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  it('keeps exact versions separate from the working copy and earlier tabs', () => {
    const first = new Versions();
    const second = new Versions();
    expect(first.save(' Original ', original)).toBe('');
    expect(second.save('original', deeper)).toContain('in use');
    expect(second.save('Deep', deeper)).toBe('');
    localStorage.setItem('storedPaths', '[]');
    const reopened = new Versions();
    expect(reopened.visible?.path).toBe(original);
    reopened.toggle('Original');
    expect(reopened.visible).toBeUndefined();
    reopened.toggle('Deep');
    expect(new Versions().visible?.path).toBe(deeper);
    expect(reopened.saved()[1].path).toBe(original);
  });

  it('rejects blank names and leaves the list unchanged', () => {
    const copies = new Versions();
    expect(copies.save('   ', original)).toContain('name');
    expect(copies.saved()).toHaveLength(0);
  });
});
