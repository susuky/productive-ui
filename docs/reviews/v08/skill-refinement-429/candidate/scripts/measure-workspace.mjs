// Use with page.evaluate(measureWorkspace, { workspace, records, text }).
// Geometry and sampled pointer reachability are reported separately.
export function measureWorkspace({workspace, records, text}) {
  const clip = new Set(['auto', 'scroll', 'hidden', 'clip']);
  const round = n => Math.round(n * 100) / 100;
  function bounds(el) {
    if (!el || !el.getClientRects().length) return null;
    const r = el.getBoundingClientRect(), s = getComputedStyle(el);
    if (!r.width || !r.height || s.visibility !== 'visible') return null;
    let l = 0, t = 0, right = innerWidth, bottom = innerHeight;
    const layer = el.closest(':modal, :popover-open, :fullscreen');
    // Keep clipping inside the layer; document ancestors do not clip it.
    for (let p = el; p && p !== layer?.parentElement; p = p.parentElement) {
      const c = getComputedStyle(p);
      if (c.display === 'none' || Number(c.opacity) === 0 || c.contentVisibility === 'hidden') return null;
      if (p === el) continue;
      if (p.tagName === 'DETAILS' && !p.open) {
        const summary = [...p.children].find(child => child.tagName === 'SUMMARY');
        if (!summary?.contains(el)) return null;
      }
      // Inline HTML and display:contents do not establish an overflow clip.
      // Their zero clientWidth/clientHeight must not erase visible descendants.
      if (p instanceof HTMLElement && (c.display === 'inline' || c.display === 'contents')) continue;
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
    const left = Math.max(r.left, l), top = Math.max(r.top, t);
    const width = Math.max(0, Math.min(r.right, right) - left);
    const height = Math.max(0, Math.min(r.bottom, bottom) - top);
    const fullyWithinClip = r.left >= l - .5 && r.top >= t - .5 && r.right <= right + .5 && r.bottom <= bottom + .5;
    const inert = Boolean(el.closest('[inert]'));
    let sampleCount = 0, reachablePoints = 0;
    if (width > 0 && height > 0) {
      // Equal-area cell centres provide an estimate, not a painted-pixel area.
      for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
        const hit = document.elementFromPoint(left + width * (x + .5) / 5, top + height * (y + .5) / 5);
        sampleCount++;
        if (!inert && hit && (hit === el || el.contains(hit))) reachablePoints++;
      }
    }
    return {
      width: round(r.width), height: round(r.height), top: round(r.top),
      visibleWidth: round(width), visibleHeight: round(height),
      fullyWithinClip, inert,
      fullyVisible: fullyWithinClip && sampleCount > 0 && reachablePoints === sampleCount,
      hitTest: {method:'5x5-elementFromPoint', sampleCount, reachablePoints,
        reachablePercent: sampleCount ? round(100 * reachablePoints / sampleCount) : 0,
        visualCoverage:'not-measured'}
    };
  }
  const region = document.querySelector(workspace);
  if (!region) throw new Error('Workspace selector did not match: ' + workspace);
  const work = bounds(region);
  if (!work || work.visibleHeight === 0 || work.visibleWidth === 0) throw new Error('Workspace is not visible');
  const rows = records ? [...region.querySelectorAll(records)].map(bounds) : [];
  const primary = text ? document.querySelector(text) : null;
  if (text && !primary) throw new Error('Primary text selector did not match: ' + text);
  const typography = primary ? getComputedStyle(primary) : null;
  const areaPercent = 100 * work.visibleWidth * work.visibleHeight / (innerWidth * innerHeight);
  return {
    viewport: {width: innerWidth, height: innerHeight, devicePixelRatio},
    workspace: work,
    workspaceShare: {method:'clipped-geometry',
      heightPercent: round(100 * work.visibleHeight / innerHeight),
      areaPercent: round(areaPercent),
      hitTestAreaEstimatePercent: round(areaPercent * work.hitTest.reachablePoints / work.hitTest.sampleCount)},
    records: records ? {total: rows.length, fullyWithinClip: rows.filter(row => row?.fullyWithinClip).length,
      fullyVisible: rows.filter(row => row?.fullyVisible).length} : null,
    primaryText: typography ? {fontSizePx: parseFloat(typography.fontSize), lineHeight: typography.lineHeight, bounds: bounds(primary)} : null,
    pageOverflowPx: Math.max(document.documentElement.scrollWidth - document.documentElement.clientWidth, 0)
  };
}
