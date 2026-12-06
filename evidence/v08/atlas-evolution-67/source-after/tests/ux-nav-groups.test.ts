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
test('desktop prioritizes daily routes and keeps the selected secondary destination visible', () => {
    const f = fixture('/reports/custom?period=month');
    const sidebar = f.tree.find(n => n.type === 'aside');
    const daily = nodes(sidebar).find(n => n.props?.className === 'nav-group daily-nav');
    assert.deepEqual(nodes(daily).filter(n => n.type === 'a').map(n => n.props.href), ['#/overview', '#/train', '#/body/today', '#/nutrition']);
    const disclosure = nodes(sidebar).find(n => n.type === 'details');
    assert(!disclosure.props.open);
    const secondary = nodes(disclosure).filter(n => n.type === 'a').map(n => n.props.href);
    assert(!secondary.includes('#/reports'));
    const selected = nodes(sidebar).find(n => n.props?.className === 'nav-group selected-secondary');
    assert.equal(nodes(selected).find(n => n.type === 'a').props.href, '#/reports');
    assert.equal(nodes(selected).find(n => n.type === 'a').props['aria-current'], 'page');
    const destinations = nodes(sidebar).filter(n => n.type === 'a').map(n => n.props.href);
    for (const href of ['#/train','#/body/today','#/nutrition','#/journal','#/plans','#/supplements','#/insights','#/technique','#/reports','#/coach','#/bookmarks']) assert.equal(destinations.filter(url => url === href).length, 1);
});

test('secondary navigation uses the selected interface language', () => {
    for (const [locale, label] of [['zh-TW', '規劃與回顧'], ['en', 'Plan & review'], ['ja', '計画と振り返り']]) {
        const sidebar = fixture('/overview', locale).tree.find(n => n.type === 'aside');
        assert.equal(nodes(sidebar).find(n => n.type === 'summary').props.children, label);
    }
});
