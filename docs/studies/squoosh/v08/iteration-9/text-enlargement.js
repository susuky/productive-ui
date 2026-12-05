// Exact computed-text enlargement used for the matched browser states.
// Apply once after selecting the image, codec, settings and viewport.
(() => {
  const factor = 2;
  const targets = [...document.querySelectorAll('*')].filter(
    element => [...element.childNodes].some(
      node => node.nodeType === 3 && node.textContent.trim()
    ) || ['INPUT', 'SELECT', 'TEXTAREA'].includes(element.tagName)
  );
  window.__reviewOriginalFonts = targets.map(
    element => [element, element.getAttribute('style')]
  );
  const rows = targets.map(element => ({
    element,
    size: parseFloat(getComputedStyle(element).fontSize),
    line: parseFloat(getComputedStyle(element).lineHeight),
  }));
  for (const row of rows) {
    row.element.style.setProperty('font-size', row.size * factor + 'px', 'important');
    if (Number.isFinite(row.line)) {
      row.element.style.setProperty('line-height', row.line * factor + 'px', 'important');
    }
  }
  return rows.length;
})();

// To restore:
// for (const [element, style] of window.__reviewOriginalFonts || []) {
//   if (style === null) element.removeAttribute('style');
//   else element.setAttribute('style', style);
// }
// delete window.__reviewOriginalFonts;
