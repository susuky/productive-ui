// Read-only rendered checks. Run with page.evaluate(auditInterface, options).
export function auditInterface({root = 'body', minTextPx = 12, targetPx = 24} = {}) {
  const host = document.querySelector(root);
  if (!host) throw new Error('Audit root did not match: ' + root);
  const findings = [], manual = [];
  const round = n => Math.round(n * 100) / 100;
  const rgba = value => {
    const m = value.match(/^rgba?\((.+)\)$/);
    if (!m) return null;
    const a = m[1].replace(/\//g, ',').split(/[\s,]+/).filter(Boolean).map(Number);
    return a.length >= 3 && a.every(Number.isFinite) ? [a[0], a[1], a[2], a[3] ?? 1] : null;
  };
  const lum = c => c.slice(0, 3).map(x => {
    x /= 255; return x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4;
  }).reduce((v, x, i) => v + x * [.2126, .7152, .0722][i], 0);
  const over = (fg, bg) => {
    const alpha = fg[3] + bg[3] * (1 - fg[3]);
    return [0, 1, 2].map(i => alpha ? (fg[i] * fg[3] + bg[i] * bg[3] * (1 - fg[3])) / alpha : 0).concat(alpha);
  };
  function selector(el) {
    if (el.id) return '#' + CSS.escape(el.id);
    if (el === host) return root;
    const parent = el.parentElement;
    const n = parent ? [...parent.children].filter(x => x.tagName === el.tagName).indexOf(el) + 1 : 1;
    return (parent && parent !== host ? selector(parent) + ' > ' : '') + el.tagName.toLowerCase() + ':nth-of-type(' + n + ')';
  }
  function visible(el) {
    for (let p = el.parentElement; p; p = p.parentElement) {
      if (p.tagName === 'DETAILS' && !p.open) {
        const summary = [...p.children].find(child => child.tagName === 'SUMMARY');
        if (!summary?.contains(el)) return false;
      }
    }
    if (!el.getClientRects().length) return false;
    const r = el.getBoundingClientRect(), s = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && s.visibility === 'visible' && Number(s.opacity) > 0;
  }
  function background(el) {
    let mixed = [0, 0, 0, 0];
    for (let p = el; p; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (Number(s.opacity) !== 1 || s.filter !== 'none' || s.mixBlendMode !== 'normal') return null;
      if (s.backgroundImage !== 'none') return null;
      const c = rgba(s.backgroundColor);
      if (!c) return null;
      mixed = over(mixed, c);
      if (mixed[3] >= .999) return mixed;
    }
    return over(mixed, [255, 255, 255, 1]);
  }
  let textNodes = 0, controls = 0;
  for (const el of [host, ...host.querySelectorAll('*')]) {
    if (!visible(el) || /^(SCRIPT|STYLE|NOSCRIPT|SVG|PATH)$/.test(el.tagName) || el.closest('.visually-hidden,.sr-only,[aria-hidden="true"]')) continue;
    const s = getComputedStyle(el), loc = selector(el);
    const direct = el.matches('details:not([open])') ? '' : [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join(' ').trim();
    const samples = [];
    const svgText = el.matches('svg text,svg tspan');
    const formText = el.matches('textarea,select,input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="color"]):not([type="file"]):not([type="hidden"])');
    if (formText) {
      const value = el.matches('select') ? [...el.selectedOptions].map(o => o.textContent.trim()).join(' ') : el.value;
      if (value) samples.push({text:String(value), style:s, foreground:s.webkitTextFillColor || s.color, kind:'value'});
      else if (el.placeholder) {
        const ps = getComputedStyle(el,'::placeholder');
        samples.push({text:el.placeholder,style:ps,foreground:ps.color,kind:'placeholder'});
      }
    } else if (direct && (!el.closest('svg') || svgText)) {
      samples.push({text:direct,style:s,foreground:svgText?s.fill:s.color,kind:svgText?'svg-text':'text'});
    }
    for (const sample of samples) {
      textNodes++;
      const {text,style:paint,kind}=sample;
      const size = parseFloat(paint.fontSize);
      if (size < minTextPx) findings.push({rule:'small-text', selector:loc, kind, fontSizePx:size, targetPx:minTextPx, text:text.slice(0,80)});
      const fg = rgba(sample.foreground), bg = background(el);
      if (fg && kind === 'placeholder') fg[3] *= Number(paint.opacity);
      const disabled = el.closest(':disabled,[aria-disabled="true"]');
      if (!disabled && fg && bg) {
        const blended = over(fg, bg), a = lum(blended), b = lum(bg);
        const ratio = (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
        const large = size >= 24 || (size >= 18.6667 && Number(paint.fontWeight) >= 700);
        const required = large ? 3 : 4.5;
        if (ratio + .001 < required) findings.push({rule:'text-contrast', selector:loc, kind, ratio:round(ratio), required, foreground:sample.foreground, text:text.slice(0,80)});
      } else if (!disabled) manual.push({rule:'painted-background', selector:loc, kind, text:text.slice(0,80)});
    }
    if (el.matches('button,a[href],input:not([type="hidden"]),select,textarea,[role="button"]') && !el.closest(':disabled,[aria-disabled="true"]')) {
      controls++;
      const r = el.getBoundingClientRect();
      const inline = el.matches('a') && s.display === 'inline';
      if (!inline && (r.width < targetPx || r.height < targetPx)) findings.push({rule:'target-size', selector:loc, width:round(r.width), height:round(r.height), targetPx});
      const name = el.getAttribute('aria-label') || (el.getAttribute('aria-labelledby') || '').split(/\s+/).map(id => document.getElementById(id)?.textContent || '').join(' ').trim() || [...(el.labels || [])].map(l => l.textContent).join(' ').trim() || el.textContent.trim() || el.getAttribute('title') || (el.matches('input[type="submit"],input[type="button"]') ? el.value : '');
      if (!name) findings.push({rule:'control-name', selector:loc});
    }
  }
  const overflow = Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth);
  if (overflow > 1) findings.push({rule:'page-overflow', pixels:overflow});
  return {viewport:{width:innerWidth,height:innerHeight}, observed:{textNodes,controls}, targets:{minTextPx,targetPx}, findings, manual};
}
