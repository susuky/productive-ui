/**
 * Temporary text-only enlargement for a live page. Pass these functions directly
 * to Playwright page.evaluate; they have no dependencies in the page.
 */
export async function enlargeText(options = 2) {
  const factor = typeof options === "number" ? options : (options.factor ?? 2);
  const directText = typeof options === "object" && options.directText === true;
  const includeRoot = !directText && (typeof options === "number" || options.includeRoot !== false);
  if (!Number.isFinite(factor) || factor <= 0) throw new Error('Text scale must be positive.');
  window.__puiTextEnlargement?.restore();
  const originalRootFontSize = getComputedStyle(document.documentElement).fontSize;
  const originalBodyFontSize = getComputedStyle(document.body).fontSize;
  const eligible = el => el instanceof Element && (includeRoot || el !== document.documentElement)
    && (!directText || el !== document.body && !el.matches("script,style,template,noscript")
      && ([...el.childNodes].some(node => node.nodeType === 3 && node.textContent.trim())
        || el.matches("button,input,textarea,select,summary")));
  // Use a constructed stylesheet so editors do not parse injected inline styles
  // as authored formatting or replace their DOM in response to those mutations.
  const readFonts = () => [...document.querySelectorAll('*')].filter(eligible)
    .map(el => { const style = getComputedStyle(el); return [el, style.fontSize, style.lineHeight]; });
  await document.fonts.ready;
  let previousFonts = readFonts(), originalStableFrames = 0;
  const originalDeadline = performance.now() + 2000;
  while (performance.now() < originalDeadline && originalStableFrames < 2) {
    await new Promise(requestAnimationFrame);
    const next = readFonts();
    const same = next.length === previousFonts.length && next.every((item, index) =>
      item[0] === previousFonts[index][0] && item[1] === previousFonts[index][1] && item[2] === previousFonts[index][2]);
    originalStableFrames = same ? originalStableFrames + 1 : 0;
    previousFonts = next;
  }
  const pathFor = el => {
    if (el === document.documentElement) return 'html';
    const parts = [];
    for (let node = el; node && node !== document.documentElement; node = node.parentElement) {
      const siblings = [...node.parentElement.children].filter(sibling => sibling.tagName === node.tagName);
      parts.unshift(node.localName + ':nth-of-type(' + (siblings.indexOf(node) + 1) + ')');
    }
    return 'html > ' + parts.join(' > ');
  };
  const elements = [...document.querySelectorAll('*')].filter(eligible);
  const numeric = value => /^-?(?:\d+\.?\d*|\.\d+)px$/.test(value) ? Number.parseFloat(value) : null;
  const identity = (el, index) => ({
    index, tag: el.tagName.toLowerCase(), id: el.id || null, selector: pathFor(el),
    classes: el.getAttribute('class') || '', label: el.getAttribute('aria-label')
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

    };
  });
  const known = new Set(elements);
  const sheet = new CSSStyleSheet();
  function restore() {
    document.adoptedStyleSheets = document.adoptedStyleSheets.filter(item => item !== sheet);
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
    const added = [...document.querySelectorAll('*')].filter(el => eligible(el) && !known.has(el))
      .map((el, index) => {
        const style = getComputedStyle(el);
        return {...identity(el, index), original: null, requested: null,
          actual: {fontSize: style.fontSize, lineHeight: style.lineHeight,
            appearance: style.appearance, webkitAppearance: style.webkitAppearance}};
      });
    const connected = measurements.filter(record => record.connected);
    return {
      label, factor, directText, bodyFontSize: {original: originalBodyFontSize, actual: getComputedStyle(document.body).fontSize}, rootFontSize: {original: originalRootFontSize, actual: getComputedStyle(document.documentElement).fontSize}, originalSettled: originalStableFrames >= 2, method: directText ? 'constructed stylesheet; direct text and controls, fixed layout-container fonts' : 'constructed stylesheet; all Element originals captured together', roundingTolerancePx: 0.001, includesHTML: records.some(record => record.el === document.documentElement),
      elementCount: records.length, connectedCount: connected.length,
      disconnectedCount: measurements.length - connected.length, addedCount: added.length,
      fontMismatchCount: connected.filter(record => !record.fontMatches).length,
      numericLineHeightMismatchCount: connected.filter(record => record.lineHeightMatches === false).length,
      nonnumericLineHeightCount: connected.filter(record => record.requested.lineHeight === null).length,
      appearanceMismatchCount: connected.filter(record => !record.appearanceMatches).length,
      measurements, added,
      complete: originalStableFrames >= 2 && connected.length === records.length && added.length === 0 && connected.every(record => record.fontMatches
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
  sheet.replaceSync(records.map(({identity, requested}) => identity.selector + ' {' +
    (requested.fontSize === null ? '' : 'font-size:' + requested.fontSize + 'px!important;') +
    (requested.lineHeight === null ? '' : 'line-height:' + requested.lineHeight + 'px!important;') + '}').join('\n'));
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
  return observe('after-enlargement');
}

export async function observeEnlargedText(label = 'after-rerender') {
  if (!window.__puiTextEnlargement) throw new Error('Call enlargeText before observing enlarged text.');
  return window.__puiTextEnlargement.observe(label);
}

export function restoreText() {
  window.__puiTextEnlargement?.restore();
}
