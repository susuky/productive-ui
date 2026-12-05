/**
 * Temporary text-only enlargement for a live page. Pass these functions directly
 * to Playwright page.evaluate; they have no dependencies in the page.
 */
export async function enlargeText(factor = 2) {
  if (!Number.isFinite(factor) || factor <= 0) throw new Error('Text scale must be positive.');
  window.__puiTextEnlargement?.restore();
  const elements = [...document.querySelectorAll('*')].filter(el => el instanceof HTMLElement);
  const numeric = value => /^-?(?:\d+\.?\d*|\.\d+)px$/.test(value) ? Number.parseFloat(value) : null;
  const identity = (el, index) => ({
    index, tag: el.tagName.toLowerCase(), id: el.id || null,
    classes: el.className || '', label: el.getAttribute('aria-label')
  });
  // Read the entire original state before changing HTML or any descendant.
  const records = elements.map((el, index) => {
    const style = getComputedStyle(el);
    const fontSize = numeric(style.fontSize), lineHeight = numeric(style.lineHeight);
    return {
      el, identity: identity(el, index),
      original: {fontSize: style.fontSize, lineHeight: style.lineHeight,
        appearance: style.appearance, webkitAppearance: style.webkitAppearance},
      requested: {fontSize: fontSize === null ? null : fontSize * factor,
        lineHeight: lineHeight === null ? null : lineHeight * factor},
      inline: ['font-size', 'line-height'].map(property => ({
        property, value: el.style.getPropertyValue(property), priority: el.style.getPropertyPriority(property)
      }))
    };
  });
  const known = new Set(elements);
  function restore() {
    for (const record of records) for (const {property, value, priority} of record.inline) {
      if (value) record.el.style.setProperty(property, value, priority);
      else record.el.style.removeProperty(property);
    }
    if (window.__puiTextEnlargement?.restore === restore) delete window.__puiTextEnlargement;
  }
  function read(label) {
    const measurements = records.map(record => {
      const connected = record.el.isConnected;
      const style = connected ? getComputedStyle(record.el) : null;
      const actual = style ? {fontSize: style.fontSize, lineHeight: style.lineHeight,
        appearance: style.appearance, webkitAppearance: style.webkitAppearance} : null;
      const fontMatches = connected && record.requested.fontSize !== null
        && Math.abs(Number.parseFloat(actual.fontSize) - record.requested.fontSize) < 0.001;
      const lineHeightMatches = record.requested.lineHeight === null ? null : connected
        && Math.abs(Number.parseFloat(actual.lineHeight) - record.requested.lineHeight) < 0.001;
      const appearanceMatches = connected && actual.appearance === record.original.appearance
        && actual.webkitAppearance === record.original.webkitAppearance;
      return {...record.identity, connected, original: record.original, requested: record.requested,
        actual, fontMatches, lineHeightMatches, appearanceMatches};
    });
    const added = [...document.querySelectorAll('*')].filter(el => el instanceof HTMLElement && !known.has(el))
      .map((el, index) => {
        const style = getComputedStyle(el);
        return {...identity(el, index), original: null, requested: null,
          actual: {fontSize: style.fontSize, lineHeight: style.lineHeight,
            appearance: style.appearance, webkitAppearance: style.webkitAppearance}};
      });
    const connected = measurements.filter(record => record.connected);
    return {
      label, factor, roundingTolerancePx: 0.001, includesHTML: records.some(record => record.el === document.documentElement),
      elementCount: records.length, connectedCount: connected.length,
      disconnectedCount: measurements.length - connected.length, addedCount: added.length,
      fontMismatchCount: connected.filter(record => !record.fontMatches).length,
      numericLineHeightMismatchCount: connected.filter(record => record.lineHeightMatches === false).length,
      nonnumericLineHeightCount: connected.filter(record => record.requested.lineHeight === null).length,
      appearanceMismatchCount: connected.filter(record => !record.appearanceMatches).length,
      measurements, added,
      complete: added.length === 0 && connected.every(record => record.fontMatches
        && record.lineHeightMatches !== false && record.appearanceMatches)
    };
  }
  async function observe(label = 'observation') {
    await document.fonts.ready;
    await new Promise(requestAnimationFrame);
    let previous = read(label), stableFrames = 0;
    const deadline = performance.now() + 2000;
    while (performance.now() < deadline && stableFrames < 2) {
      await new Promise(requestAnimationFrame);
      const next = read(label);
      const same = next.addedCount === previous.addedCount
        && next.disconnectedCount === previous.disconnectedCount
        && next.measurements.every((record, index) => {
          const old = previous.measurements[index];
          return record.actual?.fontSize === old.actual?.fontSize
            && record.actual?.lineHeight === old.actual?.lineHeight;
        });
      stableFrames = same ? stableFrames + 1 : 0;
      previous = next;
    }
    return {...previous, settled: stableFrames >= 2};
  }
  window.__puiTextEnlargement = {observe, restore};
  for (const {el, requested} of records) {
    if (requested.fontSize !== null) el.style.setProperty('font-size', requested.fontSize + 'px', 'important');
    if (requested.lineHeight !== null) el.style.setProperty('line-height', requested.lineHeight + 'px', 'important');
  }
  return observe('after-enlargement');
}

export async function observeEnlargedText(label = 'after-rerender') {
  if (!window.__puiTextEnlargement) throw new Error('Call enlargeText before observing enlarged text.');
  return window.__puiTextEnlargement.observe(label);
}

export function restoreText() {
  window.__puiTextEnlargement?.restore();
}
