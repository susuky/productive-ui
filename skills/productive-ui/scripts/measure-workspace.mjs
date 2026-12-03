// Use with page.evaluate(measureWorkspace, { workspace, records, text }).
// Select the actual working region, repeated records and primary text explicitly.
export function measureWorkspace({workspace, records, text}) {
  const clip = new Set(['auto', 'scroll', 'hidden', 'clip']);
  const round = n => Math.round(n * 100) / 100;
  function bounds(el) {
    if (!el || !el.getClientRects().length) return null;
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    if (!r.width || !r.height || s.visibility !== 'visible') return null;
    let l = 0, t = 0, right = innerWidth, bottom = innerHeight;
    for (let p = el.parentElement; p; p = p.parentElement) {
      if (p.tagName === 'DETAILS' && !p.open) {
        const summary = [...p.children].find(child => child.tagName === 'SUMMARY');
        if (!summary?.contains(el)) return null;
      }
      const c = getComputedStyle(p);
      if (c.visibility !== 'visible' || c.display === 'none') return null;
      const b = p.getBoundingClientRect();
      if (clip.has(c.overflowX)) {
        l = Math.max(l, b.left + p.clientLeft);
        right = Math.min(right, b.left + p.clientLeft + p.clientWidth);
      }
      if (clip.has(c.overflowY)) {
        t = Math.max(t, b.top + p.clientTop);
        bottom = Math.min(bottom, b.top + p.clientTop + p.clientHeight);
      }
    }
    return {
      width: round(r.width), height: round(r.height), top: round(r.top),
      visibleWidth: round(Math.max(0, Math.min(r.right, right) - Math.max(r.left, l))),
      visibleHeight: round(Math.max(0, Math.min(r.bottom, bottom) - Math.max(r.top, t))),
      fullyVisible: r.left >= l - .5 && r.top >= t - .5 && r.right <= right + .5 && r.bottom <= bottom + .5
    };
  }
  const region = document.querySelector(workspace);
  if (!region) throw new Error('Workspace selector did not match: ' + workspace);
  const work = bounds(region);
  if (!work || work.visibleHeight === 0 || work.visibleWidth === 0) throw new Error('Workspace is not visible');
  const rows = records ? [...region.querySelectorAll(records)] : [];
  const primary = text ? document.querySelector(text) : null;
  if (text && !primary) throw new Error('Primary text selector did not match: ' + text);
  const typography = primary ? getComputedStyle(primary) : null;
  return {
    viewport: {width: innerWidth, height: innerHeight, devicePixelRatio},
    workspace: work,
    workspaceShare: {heightPercent: round(100 * work.visibleHeight / innerHeight),
      areaPercent: round(100 * work.visibleWidth * work.visibleHeight / (innerWidth * innerHeight))},
    records: records ? {total: rows.length, fullyVisible: rows.filter(el => bounds(el)?.fullyVisible).length} : null,
    primaryText: typography ? {fontSizePx: parseFloat(typography.fontSize), lineHeight: typography.lineHeight, bounds: bounds(primary)} : null,
    pageOverflowPx: Math.max(document.documentElement.scrollWidth - document.documentElement.clientWidth, 0)
  };
}
