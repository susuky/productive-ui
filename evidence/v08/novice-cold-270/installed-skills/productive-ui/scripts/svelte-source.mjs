/**
 * Compile real Svelte markup alternatives in the project's component scope.
 * The caller installs the returned literal edits with applySourceVariant(),
 * rebuilds the app, then attaches the existing source-backed picker.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire} from 'node:module';

export const sveltePreviewEvent = 'pui:svelte-preview';

function walk(node, visit) {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) { for (const item of node) walk(item, visit); return; }
  visit(node);
  for (const value of Object.values(node)) walk(value, visit);
}

function openingEnd(source, node) {
  const afterAttributes = Math.max(node.start + 1, ...(node.attributes || []).map(a => a.end));
  return source.indexOf('>', afterAttributes) + 1;
}

function replaceRanges(source, edits) {
  for (const edit of [...edits].sort((a, b) => b.start - a.start)) {
    source = source.slice(0, edit.start) + edit.text + source.slice(edit.end);
  }
  return source;
}

export async function prepareSvelteVariants(root, {
  file, elementId, variants, compileOptions = {}
} = {}) {
  root = await fs.realpath(root);
  if (!file || path.isAbsolute(file)) throw new Error('Use a component path relative to the project.');
  const filename = await fs.realpath(path.resolve(root, file));
  if (!filename.startsWith(root + path.sep)) throw new Error('Component path leaves the project.');
  if (!/^[A-Za-z_][A-Za-z0-9_-]*$/.test(elementId || '')) {
    throw new Error('Choose a literal element id usable as a simple #id selector.');
  }
  if (!Array.isArray(variants) || variants.length < 2) {
    throw new Error('Supply at least two real markup alternatives.');
  }
  const ids = new Set();
  for (const variant of variants) {
    if (!variant.id || ids.has(variant.id) || !variant.label || typeof variant.markup !== 'string') {
      throw new Error('Each alternative needs a unique id, a label and markup.');
    }
    ids.add(variant.id);
  }

  const {parse, compile} = createRequire(path.join(root, 'package.json'))('svelte/compiler');
  const source = await fs.readFile(filename, 'utf8');
  const ast = parse(source, {filename, modern: true});
  const matches = [];
  walk(ast.fragment, node => {
    if (node.type !== 'RegularElement') return;
    const id = node.attributes.find(a => a.type === 'Attribute' && a.name === 'id');
    if (Array.isArray(id?.value) && id.value.length === 1 &&
        id.value[0].type === 'Text' && id.value[0].data === elementId) matches.push(node);
  });
  if (matches.length !== 1) {
    throw new Error('Expected one source element with literal id "' + elementId + '"; found ' + matches.length + '.');
  }
  const node = matches[0];
  const contentStart = openingEnd(source, node);
  const contentEnd = source.lastIndexOf('</' + node.name, node.end - 1);
  if (!contentStart || contentEnd < contentStart) {
    throw new Error('Choose a container with an explicit closing tag.');
  }
  const opening = source.slice(node.start, contentStart);
  const closing = source.slice(contentEnd, node.end);
  const originalMarkup = source.slice(contentStart, contentEnd);
  const originalNode = source.slice(node.start, node.end);
  const options = {...compileOptions, filename, generate: 'client'};
  const candidates = variants.map(variant => {
    const markup = opening + variant.markup + closing;
    const candidateSource = replaceRanges(source, [{start: node.start, end: node.end, text: markup}]);
    const compiled = compile(candidateSource, options);
    return {
      ...variant, node: markup, source: candidateSource,
      warnings: compiled.warnings.map(({code, message}) => ({code, message}))
    };
  });

  const script = [
    '',
    "import {writable as __puiSvelteWritable} from 'svelte/store';",
    "import {onMount as __puiSvelteOnMount} from 'svelte';",
    'const __puiSvelteVariant = __puiSvelteWritable(null);',
    '__puiSvelteOnMount(() => {',
    '  const preview = event => {',
    '    if (event.detail?.elementId === ' + JSON.stringify(elementId) + ') {',
    '      __puiSvelteVariant.set(event.detail.variantId);',
    '    }',
    '  };',
    '  window.addEventListener(' + JSON.stringify(sveltePreviewEvent) + ', preview);',
    '  return () => window.removeEventListener(' + JSON.stringify(sveltePreviewEvent) + ', preview);',
    '});',
    ''
  ].join('\n');
  const branch = candidates.map((variant, index) =>
    (index ? '{:else if ' : '{#if ') + '$__puiSvelteVariant === ' + JSON.stringify(variant.id) + '}\n' + variant.markup
  ).join('\n') + '\n{:else}\n' + originalMarkup + '\n{/if}\n';
  const previewNode = opening + '\n' + branch + closing;
  const scriptAt = ast.instance ? openingEnd(source, ast.instance) : 0;
  const injectedScript = ast.instance ? script : '<script>' + script + '</script>\n';
  const previewSource = replaceRanges(source, [
    {start: node.start, end: node.end, text: previewNode},
    {start: scriptAt, end: scriptAt, text: injectedScript}
  ]);
  const preview = compile(previewSource, options);
  const cleanEdits = cleanNode => [
    {path: file, before: previewNode, after: cleanNode},
    {path: file, before: injectedScript, after: ''}
  ];
  return {
    file, elementId, previewEvent: sveltePreviewEvent, previewSource,
    install: {id: 'preview-' + elementId, edits: [{path: file, before: source, after: previewSource}]},
    cancel: {id: 'cancel-' + elementId, edits: cleanEdits(originalNode)},
    variants: candidates.map(variant => ({
      id: variant.id, label: variant.label, selector: '#' + elementId,
      css: '$target {}', edits: cleanEdits(variant.node)
    })),
    candidates: candidates.map(({id, source, warnings}) => ({id, source, warnings})),
    previewWarnings: preview.warnings.map(({code, message}) => ({code, message}))
  };
}
