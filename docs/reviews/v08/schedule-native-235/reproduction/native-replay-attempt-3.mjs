#!/usr/bin/env node
// Review runner: official draw.io Graph/mxCodec, with a real duration input.
import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire} from 'node:module';

const options = {};
for (let index = 2; index < process.argv.length; index += 2) {
  options[process.argv[index].slice(2)] = process.argv[index + 1];
}
const source = path.resolve(options.source);
const out = path.resolve(options.out);
const drawioDir = path.resolve(options['drawio-dir']);
const require = createRequire(path.join(path.resolve(options['module-root'] || process.cwd()), 'package.json'));
const {chromium} = require('playwright');
await fs.mkdir(out, {recursive: true});
const xml = await fs.readFile(source, 'utf8');
const version = (await fs.readFile(path.join(drawioDir, 'VERSION'), 'utf8')).trim();
const browser = await chromium.launch({headless: true, executablePath: '/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'});
const errors = [];
let result;
try {
  const page = await browser.newPage({viewport: {width: 1040, height: 780}, deviceScaleFactor: 2});
  page.on('pageerror', error => errors.push(error.message));
  await page.setContent('<!doctype html><html lang="en"><meta charset="utf-8"><style>' +
    '*{box-sizing:border-box}body{margin:0;background:#faf8f2;color:#173c35;font:16px Arial,sans-serif}' +
    'form{display:flex;align-items:center;gap:16px;padding:16px 24px;border-bottom:1px solid #c8d0c8}' +
    'label{display:flex;gap:8px;align-items:center}input,select,button{font:inherit;padding:8px;border:1px solid #75877f;border-radius:4px}' +
    'input{width:100px}button{background:#173c35;color:white}output{margin-left:auto}' +
    '#graph{width:1000px;height:680px;margin:12px 20px;position:relative;overflow:hidden}' +
    '</style><form id="duration-form"><label>Activity <select id="activity"></select></label>' +
    '<label>Duration (days) <input id="duration" type="number" min="0" step="any" required></label>' +
    '<button type="submit">Save source</button><output id="state">Saved</output></form><main id="graph"></main></html>');
  await page.evaluate(() => {
    window.mxLoadResources = false;
    window.mxLoadStylesheets = false;
    window.urlParams = {};
  });
  await page.addScriptTag({path: path.join(drawioDir, 'viewer-static.min.js')});
  await page.waitForFunction(() => typeof Graph === 'function' && typeof mxCodec === 'function');
  result = await page.evaluate(async ({xml, pageId}) => {
    const xmlDoc = mxUtils.parseXml(xml);
    const selected = [...xmlDoc.getElementsByTagName('diagram')].find(node => node.getAttribute('id') === pageId);
    const sourceModel = selected ? selected.getElementsByTagName('mxGraphModel')[0] :
      xmlDoc.documentElement.tagName === 'mxGraphModel' ? xmlDoc.documentElement : null;
    if (!sourceModel) throw new Error('Choose the uncompressed schedule page produced by schedule-drawio.py.');
    const graph = new Graph(document.getElementById('graph'));
    graph.setHtmlLabels(true);
    // mxCodec resolves IDs within its owner document; draw.io IDs are page-local.
    // Decode only the selected model while retaining the complete source container for saving.
    const selectedDocument = mxUtils.parseXml(mxUtils.getXml(sourceModel));
    new mxCodec(selectedDocument).decode(selectedDocument.documentElement, graph.getModel());
    graph.refresh();
    await document.fonts.ready;
    graph.getView().validate();
    const model = graph.getModel();
    const cells = () => Object.values(model.cells).filter(cell => cell.vertex || cell.edge);
    const snapshot = () => cells().map(cell => ({
      id: cell.id, parent: cell.parent?.id ?? null, vertex: Boolean(cell.vertex), edge: Boolean(cell.edge),
      source: cell.source?.id ?? null, target: cell.target?.id ?? null, style: cell.style,
      label: graph.convertValueToString(cell),
      properties: cell.value?.attributes ? Object.fromEntries([...cell.value.attributes].map(a => [a.name, a.value])) : {},
      geometry: cell.geometry ? {
        x: cell.geometry.x, y: cell.geometry.y, width: cell.geometry.width, height: cell.geometry.height,
        relative: cell.geometry.relative,
        points: cell.geometry.points?.map(point => ({x: point.x, y: point.y})) ?? []
      } : null
    }));
    const serialize = () => {
      const nativeModel = new mxCodec().encode(model);
      const nativeRoot = nativeModel.getElementsByTagName('root')[0];
      const previousRoot = sourceModel.getElementsByTagName('root')[0];
      sourceModel.replaceChild(xmlDoc.importNode(nativeRoot, true), previousRoot);
      return mxUtils.getXml(xmlDoc.documentElement);
    };
    const input = document.getElementById('duration');
    const select = document.getElementById('activity');
    for (const cell of cells().filter(cell => cell.vertex && cell.value?.hasAttribute?.('duration'))) {
      const option = document.createElement('option');
      option.value = cell.id;
      option.textContent = cell.value.getAttribute('scheduleTitle') || cell.id;
      select.appendChild(option);
    }
    const refreshInput = () => { input.value = model.getCell(select.value).value.getAttribute('duration'); };
    select.addEventListener('change', refreshInput);
    refreshInput();
    document.getElementById('duration-form').addEventListener('submit', event => {
      event.preventDefault();
      const cell = model.getCell(select.value);
      const before = cell.value.getAttribute('duration');
      const updated = cell.value.cloneNode(true);
      updated.setAttribute('duration', input.value);
      model.beginUpdate();
      try { model.setValue(cell, updated); } finally { model.endUpdate(); }
      window.savedSchedule = {xml: serialize(), records: snapshot(),
        edit: {id: cell.id, field: 'duration', before, after: cell.value.getAttribute('duration'),
          method: 'Select activity, fill native duration property, submit Save source'}};
      document.getElementById('state').textContent = 'Saved';
    });
    window.nativeSchedule = {graph, snapshot, serialize};
    const svg = graph.getSvg('#FAF8F2', 1, 24);
    return {svg: mxUtils.getXml(svg), native_xml: serialize(), records: snapshot()};
  }, {xml, pageId: options.page || 'schedule'});
  await fs.writeFile(path.join(out, 'schedule.svg'), result.svg);
  await fs.writeFile(path.join(out, 'roundtrip.drawio'), result.native_xml);
  const nativeReport = {consumer: 'Official draw.io Graph + mxCodec', version,
    browser: browser.version(), source, records: result.records};
  await fs.writeFile(path.join(out, 'readback.json'), JSON.stringify(nativeReport, null, 2) + '\n');
  if (options.edit) {
    const separator = options.edit.indexOf('=');
    const activity = options.edit.slice(0, separator), duration = options.edit.slice(separator + 1);
    await page.locator('#activity').selectOption(activity);
    await page.locator('#duration').fill(duration);
    await page.locator('#duration-form button').click();
    await page.waitForFunction(() => Boolean(window.savedSchedule));
    await page.screenshot({path: path.join(out, 'property-edit.png'), fullPage: true});
    const edited = await page.evaluate(() => window.savedSchedule);
    await fs.writeFile(path.join(out, 'edited.drawio'), edited.xml);
    await fs.writeFile(path.join(out, 'edit.json'), JSON.stringify({
      consumer: nativeReport.consumer, version, edit: edited.edit, records: edited.records
    }, null, 2) + '\n');
  }
  const standalone = await browser.newPage({viewport: {width: 1040, height: 780}, deviceScaleFactor: 2});
  await standalone.setContent('<!doctype html><style>body{margin:0;background:#faf8f2}img{display:block}</style>' +
    '<img id="figure" alt="Project schedule" src="data:image/svg+xml;base64,' +
    Buffer.from(result.svg, 'utf8').toString('base64') + '">');
  await standalone.locator('#figure').evaluate(async image => { await image.decode(); });
  await standalone.locator('#figure').screenshot({path: path.join(out, 'schedule.png')});
  await fs.writeFile(path.join(out, 'runtime.json'), JSON.stringify({
    consumer: nativeReport.consumer, version, browser: browser.version(),
    source, exportMethod: "Graph.getSvg('#FAF8F2', 1, 24)", svgCellIdsRetained: true,
    standaloneImage: 'schedule.png', browserErrors: errors
  }, null, 2) + '\n');
  if (errors.length) throw new Error(errors.join('\n'));
  console.log(JSON.stringify({output: out, version, records: result.records.length, edit: options.edit || null}));
} finally {
  await browser.close();
}
