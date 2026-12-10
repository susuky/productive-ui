/** Capture an operated Playwright page for a static design canvas. The live app stays unchanged. */
import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

/* This is the entire executable payload in an export. It replays presentation only. */
function replayPresentation() {
  const state = JSON.parse(document.getElementById('pui-capture-state').textContent);
  const result = window.__puiCaptureReplay = {status:'pending', errors:[]};
  const element = id => document.querySelector('[data-pui-capture="' + id + '"]');
  const attempt = (id, action, fn) => { try { fn(); } catch (error) { result.errors.push({id, action, message:error.message}); } };
  const apply = () => {
    for (const item of state.nodes) {
      const node = element(item.id);
      if (!node) continue;
      if (item.modal && !node.matches(':modal')) attempt(item.id, 'showModal', () => {
        node.removeAttribute('open'); node.showModal();
      });
      if (item.popover && !node.matches(':popover-open')) attempt(item.id, 'showPopover', () => node.showPopover());
      // Classic and overlay scrollbars leave different widths for native text.
      // Retain the sampled line wrapping before restoring its caret and scroll.
      if (node instanceof HTMLTextAreaElement && node.hasAttribute('data-pui-text-width')) {
        const style = getComputedStyle(node);
        const padding = parseFloat(style.paddingRight);
        const available = node.clientWidth - parseFloat(style.paddingLeft) - padding;
        const extra = available - Number(node.getAttribute('data-pui-text-width'));
        if (extra > 0) node.style.paddingRight = (padding + extra) + 'px';
      }
      if ('indeterminate' in item) node.indeterminate = item.indeterminate;
    }
    if (state.focus !== null) attempt(state.focus, 'focus', () => element(state.focus)?.focus({preventScroll:true}));
    for (const item of state.nodes) {
      if (item.selection) attempt(item.id, 'selection', () => element(item.id)?.setSelectionRange(...item.selection));
    }
    if (state.selection) attempt(null, 'document-selection', () => {
      const resolve = point => {
        let node = element(point.id);
        for (const index of point.path) node = node.childNodes[index];
        return node;
      };
      const selection = getSelection();
      selection.setBaseAndExtent(resolve(state.selection.anchor), state.selection.anchor.offset,
                                 resolve(state.selection.focus), state.selection.focus.offset);
    });
    // Focusing and setting a caret can scroll native controls. Restore scroll last.
    for (const item of state.nodes) {
      const node = element(item.id);
      if (node) { node.scrollLeft = item.scroll.x; node.scrollTop = item.scroll.y; }
    }
    scrollTo(state.window.x, state.window.y);
    // Freeze small flex/layout rounding differences at the sampled viewport.
    for (const item of state.nodes) {
      const node = element(item.id);
      if (!node || !item.rect.width || !item.rect.height) continue;
      let rect = node.getBoundingClientRect();
      const style = getComputedStyle(node);
      if (style.transform !== 'none' || style.scale !== 'none' || style.rotate !== 'none') continue;
      if (style.boxSizing === 'border-box' && Math.abs(rect.width-item.rect.width) < 1 &&
          rect.width !== item.rect.width) {
        node.setAttribute('style', node.getAttribute('style') + ';width:'+item.rect.width+
          'px;inline-size:'+item.rect.width+'px;min-width:'+item.rect.width+'px;max-width:'+item.rect.width+'px;min-inline-size:'+item.rect.width+'px;max-inline-size:'+item.rect.width+'px;flex-shrink:0;');
        rect = node.getBoundingClientRect();
      }
      const dx = item.rect.x-rect.x, dy = item.rect.y-rect.y;
      if (style.translate === 'none' && Math.abs(dx)<1 && Math.abs(dy)<1 && (dx || dy))
        node.setAttribute('style',node.getAttribute('style')+';translate:'+dx+'px '+dy+'px;');
    }
  };
  Promise.all([document.fonts.ready, ...Array.from(document.images, img => img.decode().catch(() => {}))])
    .then(() => new Promise(resolve => requestAnimationFrame(resolve)))
    .then(() => {
      apply();
      requestAnimationFrame(() => { apply(); result.status = result.errors.length ? 'partial' : 'replayed'; });
    }).catch(error => { result.errors.push({action:'layout',message:error.message}); result.status='partial'; });
}

async function verifyPresentation(page, filename, expected) {
  const browser = page.context().browser();
  if (!browser) return {status:'unverified', reason:'This browser connection cannot create an independent offline context.'};
  let context;
  try {
    const viewport = page.viewportSize() || {width:expected.window.width,height:expected.window.height};
    context = await browser.newContext({viewport, deviceScaleFactor:expected.window.dpr,
      hasTouch:expected.window.touch, offline:true, serviceWorkers:'block'});
    const recipient = await context.newPage();
    await recipient.goto(pathToFileURL(filename).href);
    // Chromium file pages need a transition after their initial offline context.
    await context.setOffline(false);
    await context.setOffline(true);
    await recipient.waitForFunction(() => !navigator.onLine);
    await recipient.waitForFunction(() => ['replayed','partial'].includes(window.__puiCaptureReplay?.status));
    const observed = await recipient.evaluate(expected => {
      const nodes = expected.nodes.map(item => {
        const node = document.querySelector('[data-pui-capture="' + item.id + '"]');
        if (!node) return {id:item.id, missing:true};
        const r = node.getBoundingClientRect();
        const result = {id:item.id, rect:{x:r.x,y:r.y,width:r.width,height:r.height},
          scroll:{x:node.scrollLeft,y:node.scrollTop}};
        if ('value' in item) result.value = node.value;
        if ('checked' in item) result.checked = node.checked;
        if ('indeterminate' in item) result.indeterminate = node.indeterminate;
        if ('selected' in item) result.selected = [...node.options].map(option => option.selected);
        if ('open' in item) result.open = node.open;
        if ('modal' in item) result.modal = node.matches(':modal');
        if ('popover' in item) result.popover = node.matches(':popover-open');
        if (item.selection) result.selection = [node.selectionStart,node.selectionEnd,node.selectionDirection];
        if (item.backdrop) {
          const style = getComputedStyle(node,'::backdrop');
          result.backdrop = Object.fromEntries(Object.keys(item.backdrop).map(key => [key,style.getPropertyValue(key)]));
        }
        return result;
      });
      const point = (node, offset) => {
        const path = [];
        while (node && node.nodeType !== Node.ELEMENT_NODE) {
          path.unshift([...node.parentNode.childNodes].indexOf(node)); node = node.parentNode;
        }
        return {id:Number(node.getAttribute('data-pui-capture')),path,offset};
      };
      const selection = getSelection();
      return {window:{width:innerWidth,height:innerHeight,dpr:devicePixelRatio,scale:visualViewport?.scale || 1,
                      x:scrollX,y:scrollY,touch:navigator.maxTouchPoints > 0},
        focus:document.activeElement?.hasAttribute('data-pui-capture') ? Number(document.activeElement.getAttribute('data-pui-capture')) : null,
        selection:expected.selection && selection?.anchorNode ? {
          anchor:point(selection.anchorNode,selection.anchorOffset),focus:point(selection.focusNode,selection.focusOffset)} : null,
        nodes, replay:window.__puiCaptureReplay, offline:!navigator.onLine};
    }, expected);
    const differences = [], geometryRoundingDifferences = [];
    const geometryPrecisionCssPixels = 0.001;
    const compare = (a,b,key) => {
      if (a && typeof a === 'object') {
        for (const name of Object.keys(a)) compare(a[name],b?.[name],key ? key+'.'+name : name);
      } else if (a !== b) {
        const difference = {field:key,source:a,output:b ?? null};
        if (/^nodes\.\d+\.rect\.(x|y|width|height)$/.test(key) &&
            Number.isFinite(a) && Number.isFinite(b) && Math.abs(a-b) <= geometryPrecisionCssPixels)
          geometryRoundingDifferences.push({...difference,delta:b-a});
        else differences.push(difference);
      }
    };
    compare(expected, observed, '');
    return {status:!differences.length && observed.offline && observed.replay.status === 'replayed' ? 'verified' : 'different',
      offline:observed.offline, differences, geometryRoundingDifferences, geometryPrecisionCssPixels, replay:observed.replay,
      compared:['viewport','complete form values','element bounds within 0.001 CSS px','scroll positions','focus','selection','native top layer','backdrop styles']};
  } catch (error) {
    return {status:'unverified',reason:error.message};
  } finally {
    if (context) await context.close();
  }
}

export async function captureDesign(page, {out, title = 'Screen', notes = ''} = {}) {
  if (!out) throw new Error('Supply an output directory.');
  await fs.mkdir(out, {recursive: true});
  await page.evaluate(() => document.fonts.ready);
  const state = await page.evaluate(() => {
    const clone = document.documentElement.cloneNode(true);
    const sources = [document.documentElement, ...document.documentElement.querySelectorAll('*')];
    const targets = [clone, ...clone.querySelectorAll('*')];
    const resources = new Set(), warnings = [], pseudoRules = [], nodes = [];
    const omitted = 'script,link,style,base,meta[http-equiv],source[srcset],[data-pui-design-overlay],iframe';
    const collect = text => {
      for (const match of text.matchAll(/url\(["']?([^"')]+)["']?\)/g))
        if (!match[1].startsWith('data:') && !match[1].startsWith('#')) resources.add(new URL(match[1], document.baseURI).href);
      return text.replace(/url\(["']?([^"')]+)["']?\)/g, (all, url) =>
        url.startsWith('data:') || url.startsWith('#') ? all : 'url("' + new URL(url, document.baseURI).href + '")');
    };
    for (let i = 0; i < sources.length; i++) {
      const from = sources[i], to = targets[i], computed = getComputedStyle(from);
      if (from.closest(omitted)) continue;
      to.setAttribute('data-pui-capture', String(i));
      let css = '';
      for (const property of computed) css += property + ':' + collect(computed.getPropertyValue(property)) + ';';
      // Freeze the sampled presentation; an export does not resume product animation.
      css += 'animation:none!important;transition:none!important;';
      for (const attr of [...to.attributes]) if (/^on/i.test(attr.name)) to.removeAttribute(attr.name);
      const rect = from.getBoundingClientRect();
      // CSSOM shortens used pixel sizes. Keep DOMRect precision for untransformed boxes.
      let untransformed = true;
      for (let ancestor = from; ancestor; ancestor = ancestor.parentElement) {
        const style = getComputedStyle(ancestor);
        const matrix = new DOMMatrixReadOnly(style.transform === 'none' ? undefined : style.transform);
        const translationOnly = matrix.is2D && matrix.a === 1 && matrix.b === 0 && matrix.c === 0 && matrix.d === 1;
        if (!translationOnly || style.scale !== 'none' || style.rotate !== 'none'
            || Number(style.zoom) !== 1) { untransformed = false; break; }
      }
      if (untransformed) {
        for (const [physical, logical, size, sides] of [
          ['width','inline-size',rect.width,['left','right']],
          ['height','block-size',rect.height,['top','bottom']]
        ]) {
          if (!computed.getPropertyValue(physical).endsWith('px')) continue;
          const edges = computed.boxSizing === 'border-box' ? 0 : sides.reduce((total,side) =>
            total + parseFloat(computed.getPropertyValue('padding-'+side)) +
                    parseFloat(computed.getPropertyValue('border-'+side+'-width')),0);
          const value = Math.max(0,size-edges)+'px';
          css += physical + ':' + value + ';';
          if (computed.writingMode === 'horizontal-tb') css += logical + ':' + value + ';';
        }
      }
      to.setAttribute('style',css);
      const item = {id:i,rect:{x:rect.x,y:rect.y,width:rect.width,height:rect.height},
        scroll:{x:from.scrollLeft,y:from.scrollTop}};
      if (from instanceof HTMLImageElement && from.currentSrc) {
        resources.add(from.currentSrc); to.setAttribute('src', from.currentSrc); to.removeAttribute('srcset'); to.removeAttribute('loading');
      }
      if (from instanceof HTMLInputElement && from.type !== 'password' && from.type !== 'file') {
        item.value = from.value; item.checked = from.checked; item.indeterminate = from.indeterminate;
        to.setAttribute('value', from.value); to.toggleAttribute('checked', from.checked);
      }
      if (from instanceof HTMLTextAreaElement) {
        to.setAttribute('data-pui-text-width', String(from.clientWidth -
          parseFloat(computed.paddingLeft) - parseFloat(computed.paddingRight)));
        item.value = from.value;
        // The HTML parser consumes one leading LF immediately after <textarea>.
        to.textContent = (from.value.startsWith('\n') ? '\n' : '') + from.value;
      }
      if ((from instanceof HTMLInputElement || from instanceof HTMLTextAreaElement) && from.selectionStart !== null
          && from.type !== 'password') item.selection = [from.selectionStart,from.selectionEnd,from.selectionDirection];
      if (from instanceof HTMLSelectElement) { item.value = from.value; item.selected = [...from.options].map(option => option.selected); }
      if ((from.localName === 'pre' || from.localName === 'listing') &&
          from.firstChild?.nodeType === Node.TEXT_NODE && from.firstChild.textContent.startsWith('\n')) {
        to.prepend(document.createTextNode('\n'));
      }
      if (from instanceof HTMLOptionElement) to.toggleAttribute('selected', from.selected);
      if (from instanceof HTMLDialogElement) {
        item.open = from.open; item.modal = from.matches(':modal');
        if (item.modal) to.removeAttribute('open');
      }
      if (from.hasAttribute('popover')) item.popover = from.matches(':popover-open');
      if (from instanceof HTMLCanvasElement) {
        try {
          const image = document.createElement('img'); image.src = from.toDataURL(); image.setAttribute('style', to.getAttribute('style') || '');
          image.setAttribute('data-pui-capture',String(i));
          image.width = from.width; image.height = from.height; to.replaceWith(image);
        } catch (error) { warnings.push({kind: 'canvas', message: error.message}); }
      }
      if (from.shadowRoot) warnings.push({kind: 'shadow-root', tag: from.tagName, message: 'Open shadow content needs a component-specific export.'});
      for (const pseudo of ['::before', '::after', ...(from instanceof HTMLDialogElement || from.hasAttribute('popover') ? ['::backdrop'] : [])]) {
        const style = getComputedStyle(from, pseudo);
        if (pseudo !== '::backdrop' && (style.content === 'none' || style.content === 'normal')) continue;
        let css = '';
        for (const property of style) css += property + ':' + collect(style.getPropertyValue(property)) + ';';
        pseudoRules.push('[data-pui-capture="' + i + '"]' + pseudo + '{' + css + 'animation:none!important;transition:none!important;}');
        if (pseudo === '::backdrop') item.backdrop = Object.fromEntries(
          ['background-color','background-image','opacity','filter','backdrop-filter'].map(key => [key,style.getPropertyValue(key)]));
      }
      nodes.push(item);
    }
    const topLayers = nodes.filter(item => item.modal || item.popover);
    if (topLayers.length > 1) warnings.push({kind:'top-layer-order',message:'Multiple open top-layer surfaces need their original stacking order checked against screen.png.'});
    const selection = getSelection();
    const point = (node, offset) => {
      const path = [];
      while (node && node.nodeType !== Node.ELEMENT_NODE) {
        path.unshift([...node.parentNode.childNodes].indexOf(node)); node = node.parentNode;
      }
      return {id:sources.indexOf(node),path,offset};
    };
    const active = document.activeElement;
    const documentSelection = selection?.anchorNode && !(active instanceof HTMLInputElement || active instanceof HTMLTextAreaElement)
      ? {anchor:point(selection.anchorNode,selection.anchorOffset),focus:point(selection.focusNode,selection.focusOffset)} : null;
    const observed = {window:{width:innerWidth,height:innerHeight,dpr:devicePixelRatio,scale:visualViewport?.scale || 1,
      x:scrollX,y:scrollY,touch:navigator.maxTouchPoints > 0},
      focus:active ? sources.indexOf(active) : null,selection:documentSelection,nodes};
    const fontRules = [];
    const inspect = rules => {
      for (const rule of rules) {
        if (rule.type === CSSRule.FONT_FACE_RULE) fontRules.push(collect(rule.cssText));
        if (rule.cssRules) inspect(rule.cssRules);
      }
    };
    for (const sheet of document.styleSheets) {
      try { inspect(sheet.cssRules); } catch { warnings.push({kind: 'stylesheet', url: sheet.href, message: 'Cross-origin CSSOM; font embedding needs its stylesheet source.'}); }
    }
    for (const frame of clone.querySelectorAll('iframe')) warnings.push({kind:'iframe',url:frame.src});
    for (const node of clone.querySelectorAll(omitted)) node.remove();
    const style = document.createElement('style'); style.textContent = fontRules.join('\n') + '\n' + pseudoRules.join('\n'); clone.querySelector('head').append(style);
    const roles = {};
    for (const tag of ['body','h1','h2','p','button','input']) {
      const element = document.querySelector(tag);
      if (!element) continue;
      const c = getComputedStyle(element);
      roles[tag] = {font:c.fontFamily, size:c.fontSize, weight:c.fontWeight, lineHeight:c.lineHeight, color:c.color, background:c.backgroundColor, radius:c.borderRadius};
    }
    return {html:'<!doctype html>\n'+clone.outerHTML, resources:[...resources], warnings, roles,
      viewport:{width:innerWidth,height:innerHeight},observed};
  });
  const embedded = [], failed = [];
  for (const url of state.resources) {
    if (url.startsWith('data:')) continue;
    try {
      const response = await page.request.get(url);
      if (!response.ok()) throw new Error('HTTP ' + response.status());
      const mime = response.headers()['content-type']?.split(';')[0] || 'application/octet-stream';
      const bytes = await response.body();
      state.html = state.html.replaceAll(url, 'data:' + mime + ';base64,' + bytes.toString('base64'));
      state.html = state.html.replaceAll(url.replaceAll('&','&amp;'), 'data:' + mime + ';base64,' + bytes.toString('base64'));
      embedded.push({url, mime, bytes:bytes.length});
    } catch (error) { failed.push({url, error:error.message}); }
  }
  const data = JSON.stringify(state.observed).replaceAll('<','\\u003c').replaceAll('\u2028','\\u2028').replaceAll('\u2029','\\u2029');
  state.html = state.html.replace('</body>', '<script type="application/json" id="pui-capture-state">' + data +
    '</script><script data-pui-presentation-replay>(' + replayPresentation.toString() + ')();</script></body>');
  const filename = path.resolve(out,'screen.html');
  await fs.writeFile(filename, state.html);
  await page.screenshot({path:path.join(out,'screen.png'),fullPage:false});
  // Keep the source viewport aligned with the recorded presentation.
  await page.evaluate(position => scrollTo(position.x,position.y),state.observed.window);
  const verification = await verifyPresentation(page,filename,state.observed);
  const report = {title,url:page.url(),viewport:state.viewport,capturedAt:new Date().toISOString(),embedded,failed,
    warnings:state.warnings,roles:state.roles,verification,
    status:failed.length || state.warnings.length || verification.status !== 'verified' ? 'partial' : 'complete',
    purpose:'Static operated screen at the recorded viewport. Fixed presentation replay restores top layer, focus, selection and scroll; source application owns product behavior.'};
  await fs.writeFile(path.join(out,'capture.json'), JSON.stringify(report,null,2)+'\n');
  const rows=Object.entries(state.roles).map(([role,v])=>'| '+role+' | '+v.font+' | '+v.size+' / '+v.lineHeight+' | '+v.weight+' | '+v.color+' |').join('\n');
  await fs.writeFile(path.join(out,'DESIGN.md'), '# '+title+'\n\n'+notes+'\n\n## Observed type roles\n\n| Role | Family | Size / line height | Weight | Color |\n|---|---|---|---|---|\n'+rows+'\n\n## Implementation handoff\n\nSource route: '+page.url()+'\n\nViewport: '+JSON.stringify(state.viewport)+'\n\nOffline presentation verification: '+verification.status+'. Read capture.json for exact differences and resource warnings. Compare screen.html and screen.png at this viewport.\n\nReview the source tokens, component states, responsive transitions and brand constraints before generating variants. Preserve the working application behavior during implementation.\n');
  return report;
}
