/**
 * Attach the existing visual picker to explicit source edits.
 * Dependencies: the caller's existing Playwright page. No server or new package.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import {selectDesign} from './select-design.mjs';

const bindings = new WeakMap();

export async function applySourceVariant(root, variant) {
  root = await fs.realpath(root);
  if (!Array.isArray(variant.edits) || !variant.edits.length)
    throw new Error('The variant needs explicit source edits.');
  const pending = new Map();
  for (const edit of variant.edits) {
    if (typeof edit.path !== 'string' || path.isAbsolute(edit.path))
      throw new Error('Use a source path relative to the project.');
    const file = await fs.realpath(path.resolve(root, edit.path));
    if (!file.startsWith(root + path.sep)) throw new Error('Source path leaves the project.');
    if (typeof edit.before !== 'string' || !edit.before || typeof edit.after !== 'string' || edit.before === edit.after)
      throw new Error('Each edit needs different literal before and after text.');
    let text = pending.has(file) ? pending.get(file).after : await fs.readFile(file, 'utf8');
    const occurrences = text.split(edit.before).length - 1;
    if (occurrences !== 1)
      throw new Error(edit.path + ': expected one matching source region; found ' + occurrences + '. Refresh this proposal.');
    const before = pending.get(file)?.before ?? text;
    pending.set(file, {path: edit.path, before, after: text.replace(edit.before, edit.after)});
  }
  const files = [];
  for (const [file, change] of pending) {
    await fs.writeFile(file, change.after);
    files.push(change.path);
  }
  return {status: 'applied', variant: variant.id, files, appliedAt: new Date().toISOString()};
}

export async function attachSourceDesign(page, {root, variants, onApplied, previewEvent} = {}) {
  if (!root || !variants?.length) throw new Error('Supply project root and source-backed variants.');
  for (const variant of variants) {
    if (!variant.selector || !variant.edits?.length)
      throw new Error('Each variant needs selector and edits as well as id, label and CSS.');
  }
  let binding = bindings.get(page);
  if (!binding) {
    binding = {};
    bindings.set(page, binding);
    await page.exposeBinding('__puiApplySource', async ({frame}, decision) => {
      if (frame !== page.mainFrame()) throw new Error('Use the main preview frame.');
      const variant = binding.variants.find(v => v.id === decision.variant.id);
      if (!variant || variant.selector !== decision.selection.selector)
        throw new Error('The selected element does not match this source proposal. Pick its named element.');
      const result = await applySourceVariant(binding.root, variant);
      if (binding.onApplied) await binding.onApplied(result, decision);
      return result;
    });
  }
  Object.assign(binding, {root, variants: structuredClone(variants), onApplied});
  await page.evaluate(selectDesign, {variants, sourceBinding: '__puiApplySource', previewEvent});
  return {dispose: () => page.evaluate(() => window.__puiDesign?.dispose())};
}
