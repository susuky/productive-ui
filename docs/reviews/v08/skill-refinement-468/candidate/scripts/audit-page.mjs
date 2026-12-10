#!/usr/bin/env node
import {createRequire} from 'node:module';
import {mkdir, writeFile} from 'node:fs/promises';
import {resolve, dirname} from 'node:path';
import {auditInterface} from './audit-interface.mjs';
import {enlargeText, observeEnlargedText} from './text-enlargement.mjs';

const options = {viewport: '1440x900', 'text-scale': '1', format: 'json', root: 'body'};
let browser, report, exitCode = 1;
const usage = 'node audit-page.mjs URL [--viewport 390x480] [--text-scale 2] [--root SELECTOR] [--ready SELECTOR] [--after-click SELECTOR] [--axe] [--format json|sarif] [--out FILE]';
try {
  const args = process.argv.slice(2);
  if (args.includes('--help')) { console.log(usage); process.exit(0); }
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--axe') { options.axe = true; continue; }
    if (!arg.startsWith('--')) {
      if (options.url) throw new Error('Only one URL is accepted.');
      options.url = arg;
    } else {
      const [key, inline] = arg.slice(2).split(/=(.*)/s);
      if (!['viewport','text-scale','format','root','ready','after-click','out'].includes(key)) throw new Error('Unknown option: --' + key);
      const value = inline ?? args[++i];
      if (!value || value.startsWith('--')) throw new Error('Missing value: --' + key);
      options[key] = value;
    }
  }
  if (!options.url) throw new Error(usage);
  if (!/^https?:$/.test(new URL(options.url).protocol)) throw new Error('Use an HTTP or HTTPS preview URL.');
  const size = /^(\d+)x(\d+)$/.exec(options.viewport), scale = Number(options['text-scale']);
  if (!size || Number(size[1]) <= 0 || Number(size[2]) <= 0) throw new Error('Viewport must be WIDTHxHEIGHT.');
  if (!Number.isFinite(scale) || scale <= 0) throw new Error('Text scale must be positive.');
  if (!['json','sarif'].includes(options.format)) throw new Error('Format must be json or sarif.');
  const requireProject = createRequire(resolve('package.json'));
  let playwright;
  try { playwright = requireProject('playwright'); }
  catch { throw new Error('Playwright is required in the current project. Run this command from the project that provides your browser tests.'); }
  let AxeBuilder;
  if (options.axe) {
    try {
      const module = requireProject('@axe-core/playwright');
      AxeBuilder = module.default ?? module.AxeBuilder;
    } catch {
      throw new Error('Independent audit requires @axe-core/playwright in the current project. Install it as a development dependency, then run --axe again.');
    }
  }
  browser = await playwright.chromium.launch({headless: true});
  const context = await browser.newContext({viewport: {width: Number(size[1]), height: Number(size[2])}});
  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  const response = await page.goto(options.url, {waitUntil: 'load'});
  if (!response || !response.ok()) throw new Error('Preview response: ' + (response?.status() ?? 'none'));
  if (options.ready) await page.locator(options.ready).waitFor({state: 'visible'});
  await page.evaluate(async () => { await document.fonts.ready; await new Promise(requestAnimationFrame); await new Promise(requestAnimationFrame); });
  const textMeasurements = [];
  if (scale !== 1) textMeasurements.push(await page.evaluate(enlargeText, scale));
  if (options['after-click']) {
    await page.locator(options['after-click']).click();
    if (scale !== 1) textMeasurements.push(await page.evaluate(observeEnlargedText, 'after-click'));
  }
  const result = await page.evaluate(auditInterface, {root: options.root});
  result.findings.push(...pageErrors.map(message => ({rule: 'page-error', message})));
  const independentAudit = options.axe ? await new AxeBuilder({page}).include(options.root).analyze() : null;
  if (independentAudit) {
    for (const violation of independentAudit.violations) {
      for (const node of violation.nodes) result.findings.push({
        rule: 'axe:' + violation.id, engine: independentAudit.testEngine,
        impact: violation.impact, message: violation.help, helpUrl: violation.helpUrl,
        target: node.target, failureSummary: node.failureSummary
      });
    }
  }

  for (const observed of textMeasurements) {
    if (observed.fontMismatchCount || observed.numericLineHeightMismatchCount)
      result.findings.push({rule: 'text-scale-mismatch', observation: observed.label,
        fontMismatches: observed.fontMismatchCount, lineHeightMismatches: observed.numericLineHeightMismatchCount});
    if (observed.addedCount) result.findings.push({rule: 'text-scale-unmeasured', observation: observed.label,
      addedElements: observed.addedCount, message: 'New elements appeared after the original snapshot. Their original/requested values are unknown; inspect this observation before taking a fresh snapshot.'});
    if (observed.appearanceMismatchCount) result.findings.push({rule: 'text-scale-appearance-change',
      observation: observed.label, elements: observed.appearanceMismatchCount});
    if (!observed.settled || !observed.originalSettled) result.findings.push({rule: 'text-scale-unsettled', observation: observed.label});
  }
  report = {executionSuccessful: true, url: page.url(), textScale: scale, textMeasurements, afterClick: options['after-click'] ?? null, independentAudit, ...result};
  exitCode = result.findings.length ? 2 : 0;
} catch (error) {
  report = {executionSuccessful: false, url: options.url ?? null, error: error.message};
} finally {
  if (browser) await browser.close();
}

function sarif(value) {
  const findings = value.findings ?? [];
  const rules = [...new Set(findings.map(f => f.rule))].map(id => ({id, shortDescription: {text: id.replaceAll('-', ' ')}}));
  return {
    version: '2.1.0',
    $schema: 'https://json.schemastore.org/sarif-2.1.0.json',
    runs: [{
      tool: {driver: {name: 'Productive UI rendered audit', informationUri: 'https://github.com/susuky/productive-ui', rules}},
      invocations: [{
        executionSuccessful: value.executionSuccessful,
        ...(value.error ? {toolExecutionNotifications: [{level: 'error', message: {text: value.error}}]} : {})
      }],
      results: findings.map(finding => ({
        ruleId: finding.rule,
        level: 'warning',
        message: {text: finding.rule + (finding.selector ? ' at ' + finding.selector : '') + ': ' + JSON.stringify(finding)},
        locations: value.url ? [{physicalLocation: {artifactLocation: {uri: value.url}}}] : [],
        properties: finding
      })),
      properties: {viewport: value.viewport, textScale: value.textScale, textMeasurements: value.textMeasurements, afterClick: value.afterClick, independentAudit: value.independentAudit, observed: value.observed, manual: value.manual ?? []}
    }]
  };
}
const output = JSON.stringify(options.format === 'sarif' ? sarif(report) : report, null, 2) + '\n';
try {
  if (options.out) { await mkdir(dirname(resolve(options.out)), {recursive: true}); await writeFile(options.out, output); }
  else process.stdout.write(output);
} catch (error) {
  console.error('Could not write audit result: ' + error.message);
  exitCode = 1;
}
process.exitCode = exitCode;
