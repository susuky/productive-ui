/** Capture an operated Playwright page for a static design canvas. The live app stays unchanged. */
import fs from 'node:fs/promises';
import path from 'node:path';

export async function captureDesign(page, {out, title = 'Screen', notes = ''} = {}) {
  if (!out) throw new Error('Supply an output directory.');
  await fs.mkdir(out, {recursive: true});
  await page.evaluate(() => document.fonts.ready);
  const state = await page.evaluate(() => {
    const clone = document.documentElement.cloneNode(true);
    const sources = [document.documentElement, ...document.documentElement.querySelectorAll('*')];
    const targets = [clone, ...clone.querySelectorAll('*')];
    const resources = new Set(), warnings = [], pseudoRules = [];
    const collect = text => {
      for (const match of text.matchAll(/url\(["']?([^"')]+)["']?\)/g))
        if (!match[1].startsWith('data:') && !match[1].startsWith('#')) resources.add(new URL(match[1], document.baseURI).href);
      return text.replace(/url\(["']?([^"')]+)["']?\)/g, (all, url) =>
        url.startsWith('data:') || url.startsWith('#') ? all : 'url("' + new URL(url, document.baseURI).href + '")');
    };
    for (let i = 0; i < sources.length; i++) {
      const from = sources[i], to = targets[i], computed = getComputedStyle(from);
      {
        let css = '';
        for (const property of computed) css += property + ':' + collect(computed.getPropertyValue(property)) + ';';
        to.setAttribute('style', css);
      }
      for (const attr of [...to.attributes]) if (/^on/i.test(attr.name)) to.removeAttribute(attr.name);
      if (from instanceof HTMLImageElement && from.currentSrc) {
        resources.add(from.currentSrc); to.setAttribute('src', from.currentSrc); to.removeAttribute('srcset'); to.removeAttribute('loading');
      }
      if (from instanceof HTMLInputElement && from.type !== 'password' && from.type !== 'file') {
        to.setAttribute('value', from.value); to.toggleAttribute('checked', from.checked);
      }
      if (from instanceof HTMLTextAreaElement) {
        // The HTML parser consumes one leading LF immediately after <textarea>.
        to.textContent = (from.value.startsWith('\n') ? '\n' : '') + from.value;
      }
      if ((from.localName === 'pre' || from.localName === 'listing') &&
          from.firstChild?.nodeType === Node.TEXT_NODE && from.firstChild.textContent.startsWith('\n')) {
        to.prepend(document.createTextNode('\n'));
      }
      if (from instanceof HTMLOptionElement) to.toggleAttribute('selected', from.selected);
      if (from instanceof HTMLCanvasElement) {
        try {
          const image = document.createElement('img'); image.src = from.toDataURL(); image.setAttribute('style', to.getAttribute('style') || '');
          image.width = from.width; image.height = from.height; to.replaceWith(image);
        } catch (error) { warnings.push({kind: 'canvas', message: error.message}); }
      }
      if (from.shadowRoot) warnings.push({kind: 'shadow-root', tag: from.tagName, message: 'Open shadow content needs a component-specific export.'});
      for (const pseudo of ['::before', '::after']) {
        const style = getComputedStyle(from, pseudo);
        if (style.content === 'none' || style.content === 'normal') continue;
        to.setAttribute('data-pui-capture', String(i));
        let css = '';
        for (const property of style) css += property + ':' + collect(style.getPropertyValue(property)) + ';';
        pseudoRules.push('[data-pui-capture="' + i + '"]' + pseudo + '{' + css + '}');
      }
    }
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
    for (const node of clone.querySelectorAll('script,link,style,base,meta[http-equiv],source[srcset],[data-pui-design-overlay]')) node.remove();
    for (const frame of clone.querySelectorAll('iframe')) { warnings.push({kind:'iframe',url:frame.src}); frame.remove(); }
    const style = document.createElement('style'); style.textContent = fontRules.join('\n') + '\n' + pseudoRules.join('\n'); clone.querySelector('head').append(style);
    const roles = {};
    for (const tag of ['body','h1','h2','p','button','input']) {
      const element = document.querySelector(tag);
      if (!element) continue;
      const c = getComputedStyle(element);
      roles[tag] = {font:c.fontFamily, size:c.fontSize, weight:c.fontWeight, lineHeight:c.lineHeight, color:c.color, background:c.backgroundColor, radius:c.borderRadius};
    }
    return {html:'<!doctype html>\n'+clone.outerHTML, resources:[...resources], warnings, roles, viewport:{width:innerWidth,height:innerHeight}};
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
  const viewport = state.viewport;
  const report = {title, url:page.url(), viewport, capturedAt:new Date().toISOString(), embedded, failed,
    warnings:state.warnings, roles:state.roles, status:failed.length || state.warnings.length ? 'partial' : 'complete',
    purpose:'Static operated screen at the recorded viewport; source application owns behavior.'};
  await fs.writeFile(path.join(out,'screen.html'), state.html);
  await fs.writeFile(path.join(out,'capture.json'), JSON.stringify(report,null,2)+'\n');
  await page.screenshot({path:path.join(out,'screen.png'),fullPage:true});
  const rows=Object.entries(state.roles).map(([role,v])=>'| '+role+' | '+v.font+' | '+v.size+' / '+v.lineHeight+' | '+v.weight+' | '+v.color+' |').join('\n');
  await fs.writeFile(path.join(out,'DESIGN.md'), '# '+title+'\n\n'+notes+'\n\n## Observed type roles\n\n| Role | Family | Size / line height | Weight | Color |\n|---|---|---|---|---|\n'+rows+'\n\n## Implementation handoff\n\nSource route: '+page.url()+'\n\nViewport: '+JSON.stringify(viewport)+'\n\nReview the source tokens, component states, responsive transitions and brand constraints before generating variants. Preserve the working application behavior during implementation.\n');
  return report;
}
