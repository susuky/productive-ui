import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';

let App: any, folder = '';
const previousGlobals = new Map<string, PropertyDescriptor | undefined>();
before(async () => {
    folder = await mkdtemp(join(tmpdir(), 'atlas-nav-groups-'));
    const outfile = join(folder, 'components.mjs');
    await build({
        stdin: { contents: "export { App } from './apps/web/src/App.tsx';", resolveDir: resolve(import.meta.dirname, '..') },
        bundle: true, platform: 'node', format: 'esm', outfile, logLevel: 'silent',
    });
    for (const [key, value] of Object.entries({ window: { history: { replaceState: () => {} } }, location: { hash: '#/train' }, navigator: { onLine: false }, document: { documentElement: { lang: '' } } })) {
        previousGlobals.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
        Object.defineProperty(globalThis, key, { configurable: true, value });
    }
    ({ App } = await import(pathToFileURL(outfile).href));
});
after(async () => {
    for (const [key, descriptor] of previousGlobals) {
        if (descriptor) Object.defineProperty(globalThis, key, descriptor);
        else delete (globalThis as any)[key];
    }
    if (folder) await rm(folder, { recursive: true, force: true });
});


const ctx = (rows: any[] = []) => ({ user: { id: 'a' }, rows, repo: { meta: async () => 'old' }, goto: (_: string) => {}, modal: (_: string, __: any) => {} });


function nodes(node: any): any[] {
    if (Array.isArray(node)) return node.flatMap(nodes);
    if (!node || typeof node !== 'object') return [];
    return [node, ...nodes(node.props?.children)];
}
function fixture(route: string, locale = 'zh-TW') {
    const app = new App({});
    app.state = { ...app.state, route, locale, loading: false, user: { id: 'a', name: 'Atlas' } };
    let more: any;
    app.ctx = () => ({ ...ctx(), config: {}, close: () => {}, modal: (_: any, content: any) => { more = content; } });
    const tree = nodes(app.render());
    const bottom = tree.find(n => n.props?.className === 'mobile-nav');
    const button = nodes(bottom).find(n => n.type === 'button'); button.props.onClick();
    return { tree, bottom: nodes(bottom), more: nodes(more), button };
}
test('mobile has four frequent destinations and More contains only hidden routes', () => {
    const f = fixture('/overview');
    const links = (list: any[]) => list.filter(n => n.type === 'a').map(n => n.props.href);
    assert.deepEqual(links(f.bottom), ['#/overview', '#/train', '#/body/today', '#/nutrition']);
    const hidden = links(f.more);
    assert.deepEqual([...hidden].sort(), ['#/plans', '#/technique', '#/supplements', '#/journal', '#/insights', '#/reports', '#/coach', '#/bookmarks', '#/settings/data', '#/settings/galaxy-watch'].sort());
    assert.equal(hidden.some(url => links(f.bottom).includes(url)), false);
    assert.equal(f.more.filter(n => n.type === 'h2').length, 3);
});
test('subroute active state follows the current destination including legacy exercises', () => {
    for (const [route, href, more] of [['/journal?session=one', '#/journal', true], ['/exercises', '#/train', false], ['/body/photos', '#/body/today', false], ['/coach/chat-1', '#/coach', true], ['/plans/edit', '#/plans', true], ['/technique?reviewId=one', '#/technique', true], ['/settings/privacy', '#/settings/data', true], ['/settings/galaxy-watch', '#/settings/galaxy-watch', true]]) {
        const f = fixture(route as string);
        const selected = [...f.bottom, ...f.more].filter(n => n.type === 'a' && n.props['aria-current'] === 'page');
        assert.deepEqual(selected.map(n => n.props.href), [href]);
        assert.equal(f.button.props.className.includes('active'), more);
    }
});
test('desktop gives recording and review separate labeled groups and retains every destination', () => {
    const f = fixture('/reports/custom?period=month');
    const sidebar = f.tree.find(n => n.type === 'aside');
    const sections = nodes(sidebar).filter(n => n.type === 'section');
    assert.equal(sections.length, 2);
    assert.ok(sections.every(n => n.props['aria-label']));
    assert.equal(nodes(sidebar).filter(n => n.type === 'a' && n.props['aria-current'] === 'page')[0].props.href, '#/reports');
    for (const href of ['#/plans', '#/technique']) assert.equal(nodes(sidebar).filter(n => n.type === 'a' && n.props.href === href).length, 1);
});

test('navigation groups use the selected interface language', () => {
    for (const [locale, headings] of [['zh-TW', ['日常記錄', '分析與回顧']], ['en', ['Daily logging', 'Analysis & review']], ['ja', ['日々の記録', '分析と振り返り']]] as const) {
        const f = fixture('/overview', locale);
        const sidebar = f.tree.find(n => n.type === 'aside');
        assert.deepEqual(nodes(sidebar).filter(n => n.type === 'h2').map(n => n.props.children), headings);
    }
});
