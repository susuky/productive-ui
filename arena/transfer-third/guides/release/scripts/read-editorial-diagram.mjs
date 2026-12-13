/** Measure authored HTML/SVG without changing its source or inventing relationships. */
import {pathToFileURL} from 'node:url';

export async function measureEditorial(page, request) {
  const mapping = request.editorial_map || {};
  const viewport = mapping.viewport || {width: 1000, height: 800};
  await page.setViewportSize(viewport);
  await page.goto(pathToFileURL(request.source_path).href, {waitUntil: 'load'});
  await page.evaluate(() => document.fonts.ready);
  const result = await page.evaluate(spec => {
    const output = {status: 'complete', diagnostics: [], pages: []};
    const model = {index: 0, id: spec.id || 'editorial', name: document.title || null,
      nodes: [], groups: [], edges: [], labels: [], layers: [], warnings: [],
      native_status: 'complete', semantic_status: 'complete',
      geometry_provenance: 'Actual Chromium CSS-pixel bounds and SVG routes at the recorded viewport'};
    const seen = new Set();
    const rect = element => {
      if (!element) return null;
      const b = element.getBoundingClientRect();
      return {x: b.x + scrollX, y: b.y + scrollY, width: b.width, height: b.height};
    };
    const union = boxes => {
      boxes = boxes.filter(b => b && (b.width || b.height));
      if (!boxes.length) return null;
      const x = Math.min(...boxes.map(b => b.x)), y = Math.min(...boxes.map(b => b.y));
      return {x, y, width: Math.max(...boxes.map(b => b.x + b.width)) - x,
        height: Math.max(...boxes.map(b => b.y + b.height)) - y};
    };
    const textBounds = element => {
      if (!element) return null;
      const boxes = [], walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        if (!walker.currentNode.textContent.trim()) continue;
        const range = document.createRange();
        range.selectNodeContents(walker.currentNode);
        for (const b of range.getClientRects()) boxes.push({x:b.x+scrollX,y:b.y+scrollY,width:b.width,height:b.height});
        range.detach();
      }
      return union(boxes);
    };
    const sampleRoute = element => {
      if (!element || typeof element.getTotalLength !== 'function') return null;
      const matrix = element.getScreenCTM();
      if (!matrix) return null;
      const length = element.getTotalLength();
      const scale = Math.max(Math.hypot(matrix.a, matrix.b), Math.hypot(matrix.c, matrix.d));
      const count = Math.min(4096, Math.max(2, Math.ceil(length * scale / 2)));
      const points = [];
      for (let index = 0; index <= count; index++) {
        const p = element.getPointAtLength(length * index / count);
        const q = new DOMPoint(p.x, p.y).matrixTransform(matrix);
        points.push({x: q.x + scrollX, y: q.y + scrollY});
      }
      return {points, native_length: length, maximum_sample_spacing: length * scale / count,
        coordinate_system: 'document CSS pixels'};
    };
    const collect = (kind, singular) => {
      if (spec[kind]) return spec[kind];
      return [...document.querySelectorAll('[data-diagram-' + singular + ']')].map(element => ({
        id: element.getAttribute('data-diagram-' + singular),
        selector: '[data-diagram-' + singular + '="' + CSS.escape(element.getAttribute('data-diagram-' + singular)) + '"]',
        source: element.getAttribute('data-source'), target: element.getAttribute('data-target'),
        parent_id: element.getAttribute('data-parent'), owner_id: element.getAttribute('data-owner')
      }));
    };
    for (const [kind, singular] of [['nodes','node'],['groups','group'],['edges','edge'],['labels','label']]) {
      for (const entry of collect(kind, singular)) {
        if (!entry.id || seen.has(entry.id)) throw new Error('Editorial records need unique explicit ids: ' + entry.id);
        seen.add(entry.id);
        const matches = document.querySelectorAll(entry.selector);
        if (matches.length > 1) throw new Error('Editorial selector matches several elements: ' + entry.selector);
        const element = matches[0] || null;
        const labelElement = entry.labelSelector ? document.querySelector(entry.labelSelector) : element;
        const box = rect(element);
        const style = element && getComputedStyle(element);
        const record = {...entry, id_origin: 'authored mapping', label_provenance: 'actual DOM text',
          label: labelElement?.textContent || '', visible: !element || (style.display !== 'none' &&
            style.visibility !== 'hidden' && Boolean(box?.width || box?.height)),
          source_record: {...entry, outerHTML: element?.outerHTML || null}};
        if (!element) model.warnings.push({code:'unmatched-selector',id:entry.id,selector:entry.selector});
        if (kind === 'edges') {
          const shape = entry.routeSelector ? document.querySelector(entry.routeSelector) :
            typeof element?.getTotalLength === 'function' ? element : element?.querySelector('path,line,polyline,polygon');
          record.rendered_route = sampleRoute(shape);
          if (entry.labelSelector && labelElement) model.labels.push({
            id:entry.id+':label',id_origin:'projection',owner_id:entry.id,label:labelElement.textContent,
            rendered_bounds:textBounds(labelElement)||rect(labelElement),visible:record.visible
          });
        } else {
          const shape = entry.boundsSelector ? document.querySelector(entry.boundsSelector) :
            element?.tagName.toLowerCase() === 'g' ?
              element.querySelector(':scope > rect,:scope > circle,:scope > ellipse,:scope > polygon,:scope > path') || element :
              element;
          record.rendered_bounds = kind === 'labels' ? textBounds(element)||box : rect(shape);
          if (kind === 'nodes') record.rendered_label_bounds = textBounds(labelElement);
        }
        model[kind].push(record);
      }
    }
    if (!model.nodes.length) {
      output.status = model.native_status = model.semantic_status = 'partial';
      output.diagnostics.push({code:'editorial-model-required',
        message:'Map the authored nodes and relationships with --editorial-map or data-diagram-* attributes.'});
    }
    model.viewport = {width: innerWidth, height: innerHeight, devicePixelRatio};
    model.title = document.querySelector('svg > title')?.textContent || document.title || '';
    output.pages.push(model);
    return output;
  }, mapping);
  result.runtime = {editorial_source: request.source_path, viewport};
  if (request.format === 'svg') result.pages[0].native_svg = request.source_text;
  return result;
}
