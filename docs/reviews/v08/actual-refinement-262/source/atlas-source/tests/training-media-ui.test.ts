import 'fake-indexeddb/auto';
import test, { before } from 'node:test';
import assert from 'node:assert/strict';
import { loadUi } from './fixtures/load-ui.ts';
import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { id, type Kind, type RecordRow } from '../packages/domain/types.ts';
import { IndexedRepository } from '../packages/storage/repository.ts';
import { cacheMedia, localMediaBlob } from '../apps/web/src/lib/media.ts';
import { mediaSelection } from '../apps/web/src/lib/media-selection.ts';
import { setPresentationPreferences } from '../apps/web/src/lib/preferences.ts';
import { DEFAULT_DISPLAY } from '../packages/domain/preferences.ts';
import { generatedAsync } from './history-properties-helpers.ts';

let TrainingMediaButton: any, MediaAttachments: any;
before(async () => {
    ({ TrainingMediaButton, MediaAttachments } = await loadUi("export { TrainingMediaButton } from './apps/web/src/components/TrainingMediaButton.tsx'; export { MediaAttachments } from './apps/web/src/components/MediaAttachments.tsx';"));
});
const row = (kind: Kind, data: any, owner = 'owner', entityId = id()): RecordRow => ({ kind, id: entityId, data, userId: owner, revision: 1, deletedAt: null, createdAt: '2026-10-22T00:00:00Z', updatedAt: '2026-10-22T00:00:00Z' });

test('all three saved training levels open their exact attachment target without saving a workout', () => {
    const modals: any[] = [], ctx: any = { user: { id: 'owner' }, modal: (...args: any[]) => modals.push(args) };
    for (const kind of ['sessions', 'blocks', 'sets'] as const) {
        const target = row(kind, {}), button = TrainingMediaButton({ ctx, target });
        assert.equal(button.props.disabled, false); button.props.onClick();
        const content = modals.at(-1)[1].props.children;
        if (kind === 'sessions') assert.equal(content.props.session, target);
        else { assert.deepEqual(content.props.target, { kind, id: target.id }); assert.equal(content.props.purpose, 'training'); }
    }
    for (const target of [undefined, row('sets', {}, 'another-owner'), { ...row('sets', {}), deletedAt: '2026-10-22T01:00:00Z' }, row('nutrition_records', {})]) {
        const button = TrainingMediaButton({ ctx, target }); assert.equal(button.props.disabled, true); button.props.onClick();
    }
    assert.equal(modals.length, 3);
});

test('media selection respects owner, deleted rows, exact target and draft references', () => {
    const target = row('sessions', {}), first = row('media_assets', { name: 'First.png' }), second = row('media_assets', { name: 'Second.png' });
    const link = row('media_links', { mediaId: first.id, targetKind: target.kind, targetId: target.id });
    const foreign = row('media_assets', { name: 'Foreign.png' }, 'foreign'), foreignLink = row('media_links', { mediaId: foreign.id, targetKind: target.kind, targetId: target.id }, 'foreign');
    const rows = [target, first, second, link, foreign, foreignLink, row('media_links', { mediaId: second.id, targetKind: 'sets', targetId: target.id })];
    assert.deepEqual(mediaSelection(rows, 'owner', { target }).assets.map(asset => asset.id), [first.id]);
    assert.deepEqual(mediaSelection(rows, 'owner', { draftOnly: true, attachmentIds: [second.id, foreign.id] }).assets.map(asset => asset.id), [second.id]);
    assert.deepEqual(mediaSelection(rows.map(item => item.id === first.id ? { ...item, deletedAt: '2026-10-22T01:00:00Z' } : item), 'owner', { target }).assets, []);
    assert.deepEqual(mediaSelection(rows.map(item => item.id === target.id ? { ...item, deletedAt: '2026-10-22T01:00:00Z' } : item), 'owner', { target }).assets, []);
});

test('upload controls distinguish report logos, workout media and meal photos and preserve gallery choice', () => {
    const ctx: any = { rows: [], user: { id: 'owner' }, api: { accountId: 'owner' }, repo: {} };
    try {
        setPresentationPreferences(DEFAULT_DISPLAY);
        const report = renderToStaticMarkup(React.createElement(MediaAttachments, { ctx, purpose: 'report', imagesOnly: true }));
        assert.match(report, /aria-label="加入報告標誌"/); assert.doesNotMatch(report, /加入餐點照片/);
        const training = renderToStaticMarkup(React.createElement(MediaAttachments, { ctx, purpose: 'training', capture: true }));
        assert.match(training, /aria-label="加入訓練圖片或影片"/); assert.match(training, /aria-label="拍照或錄影"/);
        assert.equal((training.match(/type="file"/g) || []).length, 2); assert.equal((training.match(/capture="environment"/g) || []).length, 1);
        const meal = renderToStaticMarkup(React.createElement(MediaAttachments, { ctx, purpose: 'meal', capture: true, imagesOnly: true }));
        assert.match(meal, /aria-label="加入餐點照片"/); assert.match(meal, /aria-label="拍攝照片"/);
        assert.match(meal, /capture="environment" accept="image\/\*"/);
        const manualMeal = renderToStaticMarkup(React.createElement(MediaAttachments, { ctx, purpose: 'meal', capture: true }));
        assert.match(manualMeal, /capture="environment" accept="image\/\*"/);
        assert.match(manualMeal, /aria-label="加入圖片或影片"[^>]*accept="[^"]*video\/mp4/);
        const exercise = renderToStaticMarkup(React.createElement(MediaAttachments, { ctx, purpose: 'exercise', imagesOnly: true, draftOnly: true }));
        assert.match(exercise, /aria-label="上傳圖片或 GIF"/); assert.match(exercise, /image\/gif/); assert.doesNotMatch(exercise, /加入餐點照片/);
    } finally { setPresentationPreferences(DEFAULT_DISPLAY); }
});

test('property EXERCISEGIF-01: an exercise GIF retains every original frame and timing byte through an offline reload', async () => {
    const sample = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');
    const firstFrame = sample.indexOf(Buffer.from([0x21, 0xf9]));
    await generatedAsync(24, async (rng, seed) => {
        const owner = id(), device = id(); let repo = await IndexedRepository.open(owner, device);
        // The GIF89a graphic control extension stores its frame delay at offset four.
        const frames = Array.from({ length: 1 + seed % 7 }, () => {
            const frame = Buffer.from(sample.subarray(firstFrame, -1));
            frame.writeUInt16LE(rng.int(1, 1500), 4);
            return frame;
        });
        const bytes = Buffer.concat([sample.subarray(0, firstFrame), ...frames, sample.subarray(-1)]);
        try {
            const ctx: any = { repo, user: { id: owner }, write: repo.write.bind(repo), writeBatch: repo.writeBatch.bind(repo) };
            const asset = await cacheMedia(ctx, new File([bytes], 'custom.gif', { type: 'image/gif' }));
            const exercise = await repo.write('exercises', { name: 'Custom pull up', trackingMode: 'bodyweight_reps', weightMode: 'added', attachmentIds: [asset.id] });
            repo.close(); repo = await IndexedRepository.open(owner, device);
            const selection = mediaSelection(await repo.list(), owner, { target: { kind: 'exercises', id: exercise.id } });
            assert.deepEqual(selection.assets.map(row => row.id), [asset.id]);
            const blob = await localMediaBlob({ repo } as any, selection.assets[0]);
            assert.equal(blob?.type, 'image/gif'); assert.deepEqual(Buffer.from(await blob!.arrayBuffer()), bytes);
        } finally { repo.close(); }
    });
});

test('offline training uploads retain atomic asset links and preview bytes after restart; detaching preserves a shared asset', async () => {
    const owner = id(), device = id(); let repo = await IndexedRepository.open(owner, device);
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aMioAAAAASUVORK5CYII=', 'base64');
    const targets = [row('sessions', {}, owner), row('blocks', {}, owner), row('sets', {}, owner)];
    try {
        await repo.snapshot(targets, 'fixture');
        const ctx: any = { repo, user: { id: owner }, write: repo.write.bind(repo), writeBatch: repo.writeBatch.bind(repo) };
        const assets: RecordRow[] = [];
        for (const target of targets) assets.push(await cacheMedia(ctx, new File([png], `${target.kind}.png`, { type: 'image/png' }), { kind: target.kind, id: target.id }));
        const operations = await repo.pending();
        assert.equal(operations.length, 6);
        for (let index = 0; index < 6; index += 2) { assert(operations[index].groupId); assert.equal(operations[index].groupId, operations[index + 1].groupId); }
        repo.close(); repo = await IndexedRepository.open(owner, device);
        assert.deepEqual(await repo.pending(), operations);
        for (let index = 0; index < targets.length; index++) {
            const selection = mediaSelection(await repo.list(), owner, { target: targets[index] });
            assert.equal(selection.assets.length, 1); assert.equal(selection.assets[0].id, assets[index].id);
            assert.deepEqual(Buffer.from(await (await localMediaBlob({ repo }, assets[index]))!.arrayBuffer()), png);
        }
        const [originalLink] = (await repo.list('media_links')).filter(link => link.data.mediaId === assets[0].id);
        await repo.write('media_links', { schemaVersion: 1, mediaId: assets[0].id, targetKind: targets[2].kind, targetId: targets[2].id, note: 'Shared source' });
        await repo.write('media_links', {}, originalLink.id, true, originalLink.revision);
        assert.equal((await repo.get('media_assets', assets[0].id))?.deletedAt, null);
        assert.equal(mediaSelection(await repo.list(), owner, { target: targets[0] }).assets.length, 0);
        assert.equal(mediaSelection(await repo.list(), owner, { target: targets[2] }).assets.length, 2);
        assert.deepEqual(Buffer.from(await (await localMediaBlob({ repo }, assets[0]))!.arrayBuffer()), png);
    } finally { repo.close(); }
});


test('attachment previews inside a completed meal form never submit the parent form', () => {
    for (const mediaType of ['image', 'video']) {
        const asset = row('media_assets', { name: mediaType + '.png', mediaType, byteLength: 1024 });
        const ctx: any = { rows: [asset], user: { id: 'owner' }, api: { accountId: 'owner' }, repo: {} };
        const html = renderToStaticMarkup(React.createElement('form', {},
            React.createElement(MediaAttachments, { ctx, draftOnly: true, attachmentIds: [asset.id] }),
            React.createElement('button', { type: 'submit' }, 'Save meal')));
        const preview = html.match(/<button[^>]*aria-label="(?:預覽附件 |Preview attachment )[^>]*>/)?.[0];
        assert(preview, 'Preview control must be rendered');
        assert.match(preview, /type="button"/, 'Media preview must opt out of native form submission');
        assert.equal((html.match(/type="submit"/g) || []).length, 1);
    }
});
