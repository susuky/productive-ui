// Read-only rendered checks. Run with page.evaluate(auditInterface, options).
export function auditInterface({root = 'body', minTextPx = 12, targetPx = 24} = {}) {
  const host = document.querySelector(root);
  if (!host) throw new Error('Audit root did not match: ' + root);
  // showModal makes the document outside its focused modal implicitly inert.
  const modal = document.activeElement?.closest('dialog:modal');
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
  function inClosedDetails(el) {
    for (let p = el.parentElement; p; p = p.parentElement) {
      if (p.tagName === 'DETAILS' && !p.open) {
        const summary = [...p.children].find(child => child.tagName === 'SUMMARY');
        if (!summary?.contains(el)) return true;
      }
    }
    return false;
  }
  function visible(el) {
    if (!el.getClientRects().length || inClosedDetails(el)) return false;
    for (let p = el; p; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (Number(s.opacity) === 0 || s.contentVisibility === 'hidden') return false;
    }
    const r = el.getBoundingClientRect(), s = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && s.visibility === 'visible';
  }
  const controlRoles = new Set(['button','link','checkbox','radio','switch','tab','textbox','searchbox',
    'combobox','listbox','option','slider','spinbutton','scrollbar','menuitem','menuitemcheckbox','menuitemradio','treeitem']);
  const contentNameRoles = new Set(['button','link','checkbox','radio','switch','tab','option',
    'menuitem','menuitemcheckbox','menuitemradio','treeitem']);
  const roleOf = el => (el.getAttribute('role') || '').trim().split(/\s+/)[0];
  const clean = value => (value || '').replace(/\s+/g, ' ').trim();
  function nameHidden(el) {
    if (el.closest('[aria-hidden="true"],[inert]') || inClosedDetails(el)) return true;
    const s = getComputedStyle(el);
    if (s.visibility !== 'visible') return true;
    for (let p = el; p; p = p.parentElement) if (getComputedStyle(p).display === 'none') return true;
    return false;
  }
  function nameText(node, includeHidden = false) {
    if (node.nodeType === 3) return node.textContent;
    if (node.nodeType !== 1 || /^(SCRIPT|STYLE|TEMPLATE|NOSCRIPT)$/.test(node.tagName)) return '';
    if (!includeHidden && nameHidden(node)) return '';
    const label = clean(node.getAttribute('aria-label'));
    if (label) return label;
    if (node.matches('img,area,input[type="image"]')) {
      return /^(none|presentation)$/.test(roleOf(node)) ? '' : node.getAttribute('alt') || '';
    }
    if (node.matches('svg')) {
      const title = [...node.children].find(child => child.tagName.toLowerCase() === 'title');
      if (title) return title.textContent;
    }
    if (node.matches('input,select,textarea')) return '';
    return [...node.childNodes].map(child => nameText(child, includeHidden)).join(' ');
  }
  function controlName(el) {
    // Common author/native name sources; hidden referenced labels remain valid.
    const refs = (el.getAttribute('aria-labelledby') || '').split(/\s+/).map(id => document.getElementById(id)).filter(Boolean);
    if (refs.length) return clean(refs.map(ref => nameText(ref, nameHidden(ref))).join(' '));
    const label = clean(el.getAttribute('aria-label'));
    if (label) return label;
    const labels = [...(el.labels || [])];
    if (labels.length) {
      const name = clean(labels.map(label => nameText(label)).join(' '));
      if (name) return name;
    }
    if (el.matches('input[type="image"]')) return clean(el.getAttribute('alt') || el.title || 'Submit Query');
    if (el.matches('input[type="submit"],input[type="reset"],input[type="button"]')) {
      return clean(el.value || (el.type === 'submit' ? 'Submit' : el.type === 'reset' ? 'Reset' : '') || el.title);
    }
    if (el.matches('button,a[href],summary') || contentNameRoles.has(roleOf(el))) {
      const name = clean(nameText(el));
      if (name) return name;
    }
    return clean(el.title || (el.matches('input,textarea') ? el.placeholder : ''));
  }
  function clippedControl(el, r) {
    if (r.bottom <= 0 || r.top >= innerHeight || r.right <= 0 || r.left >= innerWidth) return null;
    let scrollX = false, scrollY = false;
    const layer = el.closest(':modal, :popover-open, :fullscreen');
    // A top-layer box escapes ancestors above its own rendering boundary.
    for (let p = el.parentElement; p && p !== layer?.parentElement; p = p.parentElement) {
      if (!(p instanceof HTMLElement)) continue;
      const style = getComputedStyle(p);
      if (style.display === 'inline' || style.display === 'contents') continue;
      const b = p.getBoundingClientRect();
      const left = b.left + p.clientLeft, top = b.top + p.clientTop;
      const right = left + p.clientWidth, bottom = top + p.clientHeight;
      const clipX = !scrollX && ['hidden','clip'].includes(style.overflowX);
      const clipY = !scrollY && ['hidden','clip'].includes(style.overflowY);
      const lostX = clipX ? Math.max(0, left - r.left) + Math.max(0, r.right - right) : 0;
      const lostY = clipY ? Math.max(0, top - r.top) + Math.max(0, r.bottom - bottom) : 0;
      const intersects = (!clipX || r.right > left && r.left < right) && (!clipY || r.bottom > top && r.top < bottom);
      if (intersects && (lostX > 1 || lostY > 1)) {
        return {ancestor:selector(p), clippedWidth:round(lostX), clippedHeight:round(lostY),
          control:{left:round(r.left),top:round(r.top),right:round(r.right),bottom:round(r.bottom)},
          clip:{left:round(left),top:round(top),right:round(right),bottom:round(bottom)}};
      }
      scrollX ||= ['auto','scroll'].includes(style.overflowX) && p.scrollWidth > p.clientWidth + 1;
      scrollY ||= ['auto','scroll'].includes(style.overflowY) && p.scrollHeight > p.clientHeight + 1;
    }
    return null;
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
    if (modal && !modal.contains(el)) continue;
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
    if ((el.matches('button,a[href],input:not([type="hidden"]),select,textarea,details > summary:first-of-type') || controlRoles.has(roleOf(el))) && !el.closest(':disabled,[aria-disabled="true"],[inert]')) {
      controls++;
      const r = el.getBoundingClientRect();
      const inline = el.matches('a') && s.display === 'inline';
      if (!inline && (r.width < targetPx || r.height < targetPx)) findings.push({rule:'target-size', selector:loc, width:round(r.width), height:round(r.height), targetPx});
      if (!controlName(el)) findings.push({rule:'control-name', selector:loc});
      const emptyMaterialField = el.matches('textarea.pui-control,input.pui-control:not([type]),input.pui-control:is([type=text],[type=search],[type=email],[type=tel],[type=url],[type=password],[type=number])')
        && !el.value && !el.placeholder && el !== document.activeElement;
      if (emptyMaterialField) {
        const inside = background(el), outside = background(el.parentElement);
        if (inside && outside) {
          const pairRatio = (a, b) => (Math.max(lum(a), lum(b)) + .05) / (Math.min(lum(a), lum(b)) + .05);
          const fillRatio = pairRatio(inside, outside);
          const borders = ['Top','Right','Bottom','Left']
            .filter(side => parseFloat(s['border' + side + 'Width']) > 0 && !['none','hidden'].includes(s['border' + side + 'Style']))
            .map(side => {
              const color = rgba(s['border' + side + 'Color']);
              if (!color) return null;
              const paint = over(color, inside);
              return Math.min(pairRatio(paint, inside), pairRatio(paint, outside));
            });
          if (borders.includes(null)) {
            manual.push({rule:'control-boundary-contrast', selector:loc, reason:'Inspect the non-sRGB boundary paint'});
          } else {
            const borderRatio = Math.max(0, ...borders);
            if (fillRatio + .001 < 3 && borderRatio + .001 < 3) {
              findings.push({rule:'control-boundary-contrast', selector:loc,
                required:3, fillRatio:round(fillRatio), borderRatio:round(borderRatio)});
            }
          }
        } else {
          manual.push({rule:'control-boundary-contrast', selector:loc, reason:'Inspect the actual boundary against its painted background'});
        }
      }
      const clipping = clippedControl(el, r);
      if (clipping) findings.push({rule:'control-clipped-by-ancestor', selector:loc, name:controlName(el), ...clipping});
      const popup = el.closest('dialog[open],[role="dialog"],[role="menu"],[popover],details[open]');
      if (popup && r.bottom > 0 && r.top < innerHeight && (r.left < -1 || r.right > innerWidth + 1)) {
        findings.push({rule:'popup-control-outside-viewport', selector:loc, name:controlName(el),
          left:round(r.left), right:round(r.right), width:round(r.width), viewportWidth:innerWidth});
      }

    }
  }
  const overflow = Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth);
  if (overflow > 1) findings.push({rule:'page-overflow', pixels:overflow});
  return {viewport:{width:innerWidth,height:innerHeight}, observed:{textNodes,controls}, targets:{minTextPx,targetPx}, findings, manual};
}
