#!/usr/bin/env node
/** Official renderer bridge used by read-diagram.py. Request and result are JSON files. */
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import http from 'node:http';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {measureEditorial} from './read-editorial-diagram.mjs';

const [requestFile, resultFile] = process.argv.slice(2);
if (!requestFile || !resultFile) throw new Error('Usage: read-diagram-native.mjs request.json result.json');
const request = JSON.parse(await fs.readFile(requestFile, 'utf8'));
const localRequire = createRequire(path.join(path.resolve(request.module_root || process.cwd()), 'package.json'));
const fallbackRequire = createRequire(path.join(process.cwd(), 'package.json'));
function dependency(name) {
  try { return localRequire.resolve(name); } catch {
    try { return fallbackRequire.resolve(name); } catch { throw new Error('Install ' + name + ' in --module-root before native rendering.'); }
  }
}
async function packageInfo(name) {
  let directory = path.dirname(dependency(name));
  for (;;) {
    try {
      const info = JSON.parse(await fs.readFile(path.join(directory, 'package.json'), 'utf8'));
      if (info.name === name) return {name, version: info.version, directory};
    } catch {}
    const parent = path.dirname(directory);
    if (parent === directory) throw new Error('Cannot locate package metadata for ' + name);
    directory = parent;
  }
}
let temporary, server, browser;
const result = {status: 'error', diagnostics: [], runtime: {node: process.version}, pages: []};
try {
  temporary = await fs.mkdtemp(path.join(os.tmpdir(), 'pui-diagram-'));
  const playwright = await import(pathToFileURL(dependency('playwright')).href);
  let script = '';
  if (request.format === 'mermaid' || request.format === 'excalidraw') {
    const name = request.format === 'mermaid' ? 'mermaid' : '@excalidraw/excalidraw';
    const info = await packageInfo(name);
    result.runtime.renderer = {name, version: info.version};
    const entry = request.format === 'mermaid'
      ? 'import mermaid from ' + JSON.stringify(dependency(name)) + ';window.NativeDiagram={mermaid};'
      : 'import {exportToSvg,getCommonBounds} from ' + JSON.stringify(dependency(name)) + ';window.NativeDiagram={exportToSvg,getCommonBounds};';
    const esbuild = await import(pathToFileURL(dependency('esbuild')).href);
    await esbuild.build({stdin: {contents: entry, resolveDir: process.cwd(), loader: 'js'},
      bundle: true, format: 'iife', platform: 'browser', outfile: path.join(temporary, 'native.js'),
      define: {'process.env.NODE_ENV': '"production"'}, loader: {'.woff2': 'file', '.woff': 'file', '.ttf': 'file'},
      assetNames: '[name]', logLevel: 'silent'});
    script = '<script src="/native.js"></script>';
    if (request.format === 'excalidraw') result.runtime.asset_directory = path.join(info.directory, 'dist', 'prod');
  }
  server = http.createServer(async (incoming, response) => {
    try {
      const pathname = new URL(incoming.url, 'http://localhost').pathname;
      if (pathname === '/') {
        response.setHeader('Content-Type', 'text/html; charset=utf-8');
        response.end('<!doctype html><meta charset="utf-8"><style>html,body{margin:0;padding:0}svg{max-width:none!important}</style><script>window.EXCALIDRAW_ASSET_PATH="/assets/";</script>' + script + '<main id="diagram"></main>');
        return;
      }
      const base = pathname.startsWith('/assets/') ? result.runtime.asset_directory : temporary;
      const relative = decodeURIComponent(pathname.startsWith('/assets/') ? pathname.slice(8) : pathname.slice(1));
      const file = path.resolve(base || temporary, relative);
      if (!file.startsWith(path.resolve(base || temporary) + path.sep)) { response.writeHead(403).end(); return; }
      const data = await fs.readFile(file);
      response.setHeader('Content-Type', file.endsWith('.js') ? 'text/javascript' : file.endsWith('.woff2') ? 'font/woff2' : 'application/octet-stream');
      response.end(data);
    } catch { response.writeHead(404).end(); }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  browser = await (playwright.chromium || playwright.default.chromium).launch({headless: true});
  result.runtime.browser = browser.version();
  const context = await browser.newContext({viewport: {width: 1440, height: 1000}});
  const page = await context.newPage();
  page.on('pageerror', error => result.diagnostics.push({code: 'browser-error', message: error.message}));
  await page.goto('http://127.0.0.1:' + server.address().port, {waitUntil: 'load'});
  if (script) await page.waitForFunction(() => window.NativeDiagram);
  const data = ['html', 'svg'].includes(request.format) ? await measureEditorial(page, request) : await page.evaluate(async req => {
    const output = {status: 'complete', diagnostics: [], pages: []};
    const root = document.getElementById('diagram');
    const blank = () => ({index: 0, id: null, name: null, nodes: [], groups: [], edges: [], labels: [], layers: [], warnings: []});
    const bounds = element => {
      if (!element) return null;
      const b = element.getBoundingClientRect();
      const svg = element.ownerSVGElement || element;
      const r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal;
      const sx = vb.width && r.width ? vb.width / r.width : 1, sy = vb.height && r.height ? vb.height / r.height : 1;
      return {x: vb.x + (b.x - r.x) * sx, y: vb.y + (b.y - r.y) * sy, width: b.width * sx, height: b.height * sy};
    };
    const combine = elements => {
      const boxes = [...elements].map(bounds).filter(Boolean);
      if (!boxes.length) return null;
      const x = Math.min(...boxes.map(b => b.x)), y = Math.min(...boxes.map(b => b.y));
      return {x, y, width: Math.max(...boxes.map(b => b.x + b.width)) - x, height: Math.max(...boxes.map(b => b.y + b.height)) - y};
    };
    const textBounds = (container, belongs) => {
      const svg = container.ownerSVGElement, origin = svg.getBoundingClientRect(), view = svg.viewBox.baseVal;
      const scaleX = view.width && origin.width ? view.width / origin.width : 1;
      const scaleY = view.height && origin.height ? view.height / origin.height : 1;
      const rectangles = [];
      for (const text of container.querySelectorAll('text')) {
        if (!belongs || belongs(text)) rectangles.push(text.getBoundingClientRect());
      }
      for (const foreign of container.querySelectorAll('foreignObject')) {
        if (belongs && !belongs(foreign)) continue;
        const walker = document.createTreeWalker(foreign, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
          if (!walker.currentNode.textContent.length) continue;
          const range = document.createRange(); range.selectNodeContents(walker.currentNode);
          rectangles.push(...range.getClientRects()); range.detach();
        }
      }
      const boxes = rectangles.filter(b => b.width || b.height).map(b => ({
        x: view.x + (b.x - origin.x) * scaleX, y: view.y + (b.y - origin.y) * scaleY,
        width: b.width * scaleX, height: b.height * scaleY}));
      if (!boxes.length) return null;
      const x = Math.min(...boxes.map(b => b.x)), y = Math.min(...boxes.map(b => b.y));
      return {x, y, width: Math.max(...boxes.map(b => b.x + b.width)) - x,
        height: Math.max(...boxes.map(b => b.y + b.height)) - y};
    };
    const route = element => {
      if (!element || typeof element.getTotalLength !== 'function') return null;
      const length = element.getTotalLength(), matrix = element.getCTM();
      const count = Math.min(4096, Math.max(2, Math.ceil(length / 2)));
      const points = [];
      for (let i = 0; i <= count; i++) {
        const p = element.getPointAtLength(length * i / count);
        const q = new DOMPoint(p.x, p.y).matrixTransform(matrix);
        points.push({x: q.x, y: q.y});
      }
      return {points, native_length: length, maximum_sample_spacing: length / count};
    };
    function elementByAttribute(selector, attribute, value) {
      return [...root.querySelectorAll(selector)].find(e => e.getAttribute(attribute) === value);
    }
    const installSvg = async text => {
      root.innerHTML = text;
      const svg = root.querySelector('svg');
      if (!svg) throw new Error('Native renderer returned no SVG.');
      svg.style.maxWidth = 'none';
      if (svg.viewBox.baseVal.width) svg.setAttribute('width', svg.viewBox.baseVal.width);
      if (svg.viewBox.baseVal.height) svg.setAttribute('height', svg.viewBox.baseVal.height);
      await document.fonts.ready;
      return svg;
    };
    let model, svg;
    if (req.format === 'mermaid') {
      const M = window.NativeDiagram.mermaid;
      M.initialize({startOnLoad: false, securityLevel: 'strict', fontFamily: 'Arial'});
      const diagram = await M.mermaidAPI.getDiagramFromText(req.source_text);
      model = blank(); model.native_type = diagram.type;
      const rendered = await M.render('puiNativeDiagram', req.source_text);
      svg = await installSvg(rendered.svg);
      if (diagram.type === 'sequence' && diagram.db.getActors && diagram.db.getMessages) {
        const db = diagram.db;
        const clone = value => JSON.parse(JSON.stringify(value, (key, item) => item instanceof Map ? Object.fromEntries(item) : item));
        const types = Object.fromEntries(Object.entries(db.LINETYPE).map(([key, value]) => [value, key]));
        model.sequence = {
          participants: [...db.getActors()].map(([id, actor]) => ({id, native_record: clone(actor)})),
          events: db.getMessages().map((event, index) => ({index, kind: types[event.type] || String(event.type), native_record: clone(event)})),
          boxes: clone(db.getBoxes()), created: clone(db.getCreatedActors()), destroyed: clone(db.getDestroyedActors()),
          sequence_numbers: db.showSequenceNumbers(), title: db.getDiagramTitle(), description: db.getAccDescription()
        };
        model.nodes = model.sequence.participants.map(({id, native_record}) => ({
          id, id_origin: 'source', label: native_record.description || native_record.name || id,
          label_provenance: 'native-parser', source_record: native_record, visible: true
        }));
        model.edges = model.sequence.events.filter(e => typeof e.native_record.from === 'string' && typeof e.native_record.to === 'string' && e.kind !== 'NOTE')
          .map(e => ({id: 'event:' + e.index, id_origin: 'sequence-order', source: e.native_record.from,
            target: e.native_record.to, label: e.native_record.message || '', native_type: e.kind,
            source_record: e.native_record, visible: true}));
        output.diagnostics.push({code:'sequence-geometry-manual', message:'Official ordered participants/events are extracted. Actor/lifeline/message geometry needs visual inspection of the native SVG.'});
      } else if ((diagram.type === 'er' || diagram.type.startsWith('state')) && diagram.db.getData) {
        const db = diagram.db;
        const clone = value => JSON.parse(JSON.stringify(value, (key, item) => item instanceof Map ? Object.fromEntries(item) : item));
        const native = db.getData();
        if (diagram.type === 'er') model.entity_relationship = {
          entities: clone(db.getEntities()), relationships: clone(db.getRelationships()), groups: clone(db.getSubGraphs()), direction: db.getDirection()
        };
        else model.state_machine = {document: clone(db.getRootDocV2()), states: clone(db.getStates()), relations: clone(db.getRelations()), links: clone(db.getLinks())};
        model.native_layout_model = clone(native);
        for (const value of native.nodes) {
          const record = {id:value.id, id_origin:'native-model', label:Array.isArray(value.label) ? value.label.join('\n') : (value.label || value.id),
            parent_id:value.parentId || null, source_record:clone(value), visible:true, label_provenance:'native-parser'};
          (value.isGroup ? model.groups : model.nodes).push(record);
        }
        for (const value of native.edges) model.edges.push({id:value.id, id_origin:'native-model', source:value.start, target:value.end,
          label:value.label || '', source_record:clone(value), visible:true});
        for (const group of model.groups) group.children = [...model.groups, ...model.nodes].filter(n => n.parent_id === group.id).map(n => n.id);
        for (const n of [...model.nodes, ...model.groups]) {
          const element = document.getElementById(n.source_record.domId) || document.getElementById('puiNativeDiagram-' + n.source_record.domId) || document.getElementById(n.id) || document.getElementById('puiNativeDiagram-' + n.id);
          n.rendered_bounds = bounds(element?.querySelector('.basic, .label-container, rect, polygon, ellipse, circle, path'));
          n.rendered_label_bounds = bounds(element?.querySelector('.label'));
        }
        for (const e of model.edges) {
          const element = elementByAttribute('[data-edge]', 'data-id', e.id) || document.getElementById(e.id);
          e.rendered_route = route(element);
          const label = elementByAttribute('g.label[data-id]', 'data-id', e.id);
          if (e.label) model.labels.push({id:e.id+':label',id_origin:'projection',owner_id:e.id,label:e.label,rendered_bounds:bounds(label),visible:true});
        }
      } else if (diagram.db.getQuadrantData) {
        model.quadrant = JSON.parse(JSON.stringify(diagram.db.getQuadrantData()));
        model.semantic_coverage = {status:'native-render-model', note:'Includes native point positions, axis labels, quadrant labels and title. Literal normalized coordinates remain in source_text.'};
        output.diagnostics.push({code:'quadrant-geometry-manual',message:'Native quadrant rendering model is retained. Inspect labels and points at publication size.'});
      } else if (!diagram.type.startsWith('flowchart') || !diagram.db.getVertices || !diagram.db.getEdges || !diagram.db.getSubGraphs) {
        output.status = 'unsupported';
        output.diagnostics.push({code: 'unsupported-mermaid-model', message: 'Native parser accepted ' + diagram.type + '; semantic projection currently supports flowcharts. Source and native SVG are retained.'});
      } else {
        model.nodes = [...diagram.db.getVertices().values()].map(v => ({id: v.id, label: v.text ?? v.id, label_provenance: 'native-parser', source_record: v, visible: true}));
        model.groups = diagram.db.getSubGraphs().map(g => ({id: g.id, label: g.title, children: [...g.nodes], source_record: g, visible: true}));
        for (const node of [...model.nodes, ...model.groups]) {
          const parent = model.groups.find(g => g.id !== node.id && g.children.includes(node.id));
          node.parent_id = parent?.id ?? null;
        }
        model.edges = diagram.db.getEdges().map(e => ({id: e.id, id_origin: e.isUserDefinedId ? 'source' : 'native-generated', source: e.start, target: e.end, label: e.text || '', source_record: e, native_type: e.type, visible: true}));
        for (const n of model.nodes) {
          const g = elementByAttribute('g.node', 'id', 'puiNativeDiagram-' + n.source_record.domId);
          n.rendered_bounds = bounds(g?.querySelector('.basic, .label-container, rect, polygon, ellipse, circle, path'));
          n.rendered_label_bounds = bounds(g?.querySelector('.label'));
        }
        for (const g of model.groups) {
          const el = elementByAttribute('g.cluster', 'id', 'puiNativeDiagram-' + g.id);
          g.rendered_bounds = bounds(el?.querySelector(':scope > rect, :scope > polygon, :scope > path'));
        }
        for (const e of model.edges) {
          const el = elementByAttribute('[data-edge]', 'data-id', e.id);
          e.rendered_route = route(el);
          const label = elementByAttribute('g.label[data-id]', 'data-id', e.id);
          if (e.label) model.labels.push({id: e.id + ':label', id_origin: 'projection', owner_id: e.id, label: e.label, rendered_bounds: bounds(label), visible: true});
        }
      }
    } else if (req.format === 'excalidraw') {
      model = req.page;
      const original = JSON.parse(req.source_text);
      const elements = original.elements.filter(e => !e.isDeleted);
      const native = window.NativeDiagram;
      const padding = 10;
      svg = await native.exportToSvg({elements, files: original.files || {}, exportPadding: padding,
        appState: {...original.appState, exportBackground: true, viewBackgroundColor: original.appState?.viewBackgroundColor || '#ffffff'}});
      await installSvg(svg.outerHTML);
      svg = root.querySelector('svg');
      const common = native.getCommonBounds(elements);
      const shift = {x: -common[0] + padding, y: -common[1] + padding};
      const textGroups = [...svg.querySelectorAll('g')].filter(g => g.querySelector(':scope > text'));
      const used = new Set();
      for (const record of [...model.nodes, ...model.groups, ...model.labels]) {
        const element = record.source_record;
        if (!element || element.isDeleted) continue;
        if (element.type === 'text') {
          const candidates = textGroups.filter(g => !used.has(g) && [...g.querySelectorAll(':scope > text')].map(t => t.textContent).join('\n') === element.text);
          const expected = {x: element.x + shift.x, y: element.y + shift.y};
          candidates.sort((a, b) => {
            const A = bounds(a), B = bounds(b);
            return Math.hypot(A.x - expected.x, A.y - expected.y) - Math.hypot(B.x - expected.x, B.y - expected.y);
          });
          if (candidates.length) {
            const a = bounds(candidates[0]);
            const b = candidates.length > 1 ? bounds(candidates[1]) : null;
            if (b && Math.abs(Math.hypot(a.x - expected.x, a.y - expected.y) - Math.hypot(b.x - expected.x, b.y - expected.y)) < .01) {
              output.diagnostics.push({code: 'ambiguous-text-geometry', id: record.id, message: 'Identical native text and position; no renderer element ID is available.'});
            } else {
              used.add(candidates[0]); record.rendered_bounds = a;
              record.geometry_provenance = 'native SVG text matched by complete displayed text and position';
            }
          } else output.diagnostics.push({code: 'unmapped-text-geometry', id: record.id, message: 'Native SVG text did not map to original element.'});
        } else {
          const b = native.getCommonBounds([element]);
          record.rendered_bounds = {x: b[0] + shift.x, y: b[1] + shift.y, width: b[2] - b[0], height: b[3] - b[1]};
          record.geometry_provenance = 'official getCommonBounds; native element bounds';
        }
      }
      output.diagnostics.push({code: 'unmeasured-excalidraw-routes', message: 'Excalidraw SVG does not expose element IDs. Edge routes are retained from the native scene; rendered route collision checks are not measured.'});
    } else {
      model = req.page;
      svg = await installSvg(req.svg);
      const drawio = req.format === 'drawio';
      for (const record of [...model.nodes, ...model.groups, ...model.labels, ...model.edges]) {
        const g = drawio
          ? elementByAttribute('[data-cell-id]', 'data-cell-id', record.id)
          : document.getElementById(record.uid || record.id);
        if (!g) continue;
        const isEdge = model.edges.includes(record), isLabel = model.labels.includes(record);
        if (isEdge) {
          const path = g.querySelector('path');
          record.rendered_route = route(path);
          const labelBounds = textBounds(g, el => drawio ? el.closest('[data-cell-id]') === g : el.parentElement === g);
          if (record.label && labelBounds) model.labels.push({id: record.id + ':label', id_origin: 'projection', owner_id: record.id, label: record.label, rendered_bounds: labelBounds, visible: record.visible});
        } else if (isLabel) record.rendered_bounds = textBounds(g, el => drawio ? el.closest('[data-cell-id]') === g : true) || bounds(g);
        else {
          const belongs = el => drawio ? el.closest('[data-cell-id]') === g : el.closest('g.entity, g.cluster') === g;
          const shapes = drawio
            ? [...g.querySelectorAll('rect, ellipse, polygon, path')].filter(el => belongs(el) && !el.closest('foreignObject'))
            : [...g.querySelectorAll(':scope > rect, :scope > ellipse, :scope > polygon, :scope > path')];
          record.rendered_bounds = combine(shapes);
          record.rendered_label_bounds = textBounds(g, belongs);
          if (!record.rendered_bounds && drawio && record.style && Object.hasOwn(record.style, 'text')) record.rendered_bounds = record.rendered_label_bounds;
        }
      }
    }
    if (model) {
      model.semantic_status = output.status;
      model.native_svg = new XMLSerializer().serializeToString(svg);
      model.native_svg_serialization = "XMLSerializer applied to the rendered native SVG DOM";
      model.geometry_provenance = req.format === 'excalidraw' ? 'official native bounds plus actual Chromium SVG text' : 'actual Chromium native SVG';
      output.pages.push(model);
    }
    return output;
  }, request);
  const browserDiagnostics = result.diagnostics;
  Object.assign(result, data);
  result.diagnostics.push(...browserDiagnostics);
  result.runtime.browser = browser.version();
  if (request.screenshot) {
    await fs.mkdir(path.dirname(request.screenshot), {recursive: true});
    await page.screenshot(request.format === 'svg'
      ? {path: request.screenshot, clip: await page.locator('svg').first().boundingBox()}
      : {path: request.screenshot, fullPage: true});
  }
  await context.close();
} catch (error) {
  result.status = 'error';
  result.diagnostics.push({code: 'native-renderer-error', message: error.message, stack: error.stack});
} finally {
  if (browser) await browser.close();
  if (server) await new Promise(resolve => server.close(resolve));
  if (temporary) await fs.rm(temporary, {recursive: true, force: true});
  await fs.mkdir(path.dirname(path.resolve(resultFile)), {recursive: true});
  await fs.writeFile(resultFile, JSON.stringify(result, null, 2) + '\n');
}
process.exitCode = result.status === 'error' ? 2 : result.status === 'unsupported' ? 3 : 0;
