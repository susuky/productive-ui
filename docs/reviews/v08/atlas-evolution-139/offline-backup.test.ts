import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { Api } from './source/apps/web/src/lib/api.ts';
import { createOfflineBackup, finishOfflineBackupSync } from './source/apps/web/src/lib/offline-backup.ts';
import { readBackupFileHeader, readBackupFileChunks, writeBackupEntry, writeBackupFile } from './source/packages/domain/backup-manifest.ts';

async function decode(file: Blob) {
    const { manifest, offset } = await readBackupFileHeader(file), chunks = new Map<string, Blob>();
    for await (const chunk of readBackupFileChunks(file, manifest, offset)) chunks.set(chunk.sha256, new Blob([chunk.bytes as BlobPart]));
    const record = manifest.entries.find(entry => entry.type === 'records')!;
    const rows = (await new Blob(record.chunks.map(chunk => chunks.get(chunk.sha256)!)).text()).trim().split('\n').map(line => JSON.parse(line));
    return { manifest, rows, chunks };
}
const fixture = new Blob([await readFile(new URL('../../evidence/v08/atlas-cold-134/original-training-atlas-77e57960-6af2-45fc-9703-ba81410cf84c.atlas', import.meta.url))]);
const original = await decode(fixture);
const owner = original.manifest.ownerId;
const makeContext = (file: Blob, rows: any[]) => {
    const meta = new Map<string, any>([['offline-native-backup', { file, cursor: 'saved', privacyGeneration: 0 }], ['cursor', 'saved'], ['privacyGeneration', 0]]);
    return { ctx: { repo: { meta: async (key: string, value?: any) => { if (value !== undefined) meta.set(key, value); return meta.get(key); }, list: async () => rows, conflicts: async () => [] }, api: new Api(), user: { id: owner } } as any, meta };
};

test('three ordinary local pushes and their pull echoes retain the complete native base', async () => {
    const api = new Api(); api.accountId = owner;
    let response: any;
    const prior = globalThis.fetch;
    globalThis.fetch = async () => new Response(JSON.stringify(response), { headers: { 'content-type': 'application/json' } });
    try {
        const { ctx, meta } = makeContext(fixture, original.rows.filter(frame => frame.type === 'record').map(frame => frame.value)); ctx.api = api;
        for (let revision = 5; revision <= 7; revision++) {
            response = { deleted: false }; await api.request('/v1/account/status', 'POST', {});
            const row = { kind: 'sessions', id: 'session', revision };
            response = { receipts: [{ status: 'applied', row }] }; await api.request('/v1/sync/push', 'POST', {});
            response = { changes: [{ row }], hasMore: false }; await api.request('/v1/sync/pull?cursor=previous');
            assert.equal(api.backupSourceVersion(owner), 0);
            meta.set('cursor', String(revision));
            await finishOfflineBackupSync(ctx, () => true);
            assert.equal(meta.get('offline-native-backup').file, fixture);
            assert.equal(meta.get('offline-native-backup').cursor, String(revision));
        }
    } finally { globalThis.fetch = prior; }
});

test('remote changes, committed imports and restore update sources; backup creation does not loop', async () => {
    const api = new Api(); api.accountId = owner;
    let response: any = {};
    const prior = globalThis.fetch;
    globalThis.fetch = async () => new Response(JSON.stringify(response), { headers: { 'content-type': 'application/json' } });
    try {
        response = { changes: [{ row: { kind: 'sessions', id: 'remote', revision: 9 } }], hasMore: false };
        await api.request('/v1/sync/pull?cursor=previous'); assert.equal(api.backupSourceVersion(owner), 1);
        response = {};
        await api.request('/v1/imports/batch/commit', 'POST', {}); assert.equal(api.backupSourceVersion(owner), 2);
        await api.request('/v1/backups', 'POST', {}); await api.request('/v1/backups/settings', 'PUT', {}); assert.equal(api.backupSourceVersion(owner), 2);
        await api.request('/v1/backups/restore/request/complete', 'POST', {}); assert.equal(api.backupSourceVersion(owner), 3);
    } finally { globalThis.fetch = prior; }
});

test('native export preserves all 134 fields, full notes and relationships with only the saved edits', async () => {
    const rows = structuredClone(original.rows.filter(frame => frame.type === 'record').map(frame => frame.value));
    const session = rows.find(row => row.kind === 'sessions' && row.data.status === 'completed');
    const weight = rows.find(row => row.kind === 'sets' && row.data.weight === 107.5);
    session.data.note += '\n離線修改 139'; session.revision++; session.updatedAt = '2026-12-07T09:00:00.000Z';
    weight.data.weight = 108.75; weight.revision++; weight.updatedAt = '2026-12-07T09:00:01.000Z';
    const { ctx } = makeContext(fixture, rows);
    const result = await createOfflineBackup(ctx, () => true, new AbortController().signal, () => {});
    const restored = await decode(result.file);
    assert.equal(restored.manifest.recordCount, 34);
    assert.deepEqual(restored.rows, original.rows.map(frame => frame.type === 'record' ? { ...frame, value: rows.find(row => row.kind === frame.value.kind && row.id === frame.value.id) } : frame));
});

test('source/import frames, binary media and deletion tombstones survive native composition', async () => {
    const mediaId = 'ac392b89-6e78-4dbe-90e6-e9ec56374db0';
    const bytes = new Uint8Array(1024 * 1024 + 37); for (let i = 0; i < bytes.length; i++) bytes[i] = i % 251;
    const media = await writeBackupEntry({ id: mediaId, type: 'media', name: 'capture.png', mimeType: 'image/png' }, (async function* () { yield bytes; })());
    const asset = { id: mediaId, userId: owner, kind: 'media_assets', revision: 1, createdAt: '2026-12-07T08:00:00.000Z', updatedAt: '2026-12-07T08:00:00.000Z', deletedAt: null, data: { name: 'capture.png', mimeType: 'image/png', byteLength: bytes.length, sha256: media.entry.sha256 } };
    const extras = [
        { type: 'source', value: { provider: 'sample', account_id: 'original', external_id: '1', raw: { complete: ['中', 0, null] }, record_ids: ['session'] } },
        { type: 'batch', value: { id: 'batch', filename: 'original.csv', raw_text: 'complete original CSV\n', preview: { entries: [{ a: 1 }] }, created_at: '2026-12-07T08:00:00.000Z' } },
        { type: 'import_row', value: { batch_id: 'batch', row_number: 1, raw: { value: 'untrimmed  ' }, set_id: 'set' } },
        { type: 'analysis_sources', value: { sources: [{ order: [2, 1], original: true }] } },
    ];
    const frames = [...original.rows, { type: 'record', value: asset }, ...extras];
    const record = await writeBackupEntry({ id: 'records', type: 'records' }, (async function* () { yield new TextEncoder().encode(frames.map(frame => JSON.stringify(frame) + '\n').join('')); })());
    const entries = [record.entry, media.entry], chunks = new Map([...record.chunks, ...media.chunks]), totalBytes = entries.reduce((sum, entry) => sum + entry.byteLength, 0);
    const base = writeBackupFile({ ...original.manifest, entries, recordCount: 35, totalBytes, newBytes: totalBytes }, chunks);
    const local = frames.filter(frame => frame.type === 'record').map(frame => frame.value);
    const { ctx } = makeContext(base, local);
    const exported = await decode((await createOfflineBackup(ctx, () => true, new AbortController().signal, () => {})).file);
    assert.deepEqual(exported.rows.filter(frame => frame.type !== 'record' && frame.type !== 'header'), extras);
    const entry = exported.manifest.entries.find(entry => entry.id === mediaId)!;
    assert.deepEqual(new Uint8Array(await new Blob(entry.chunks.map(chunk => exported.chunks.get(chunk.sha256)!)).arrayBuffer()), bytes);
    asset.deletedAt = '2026-12-07T09:00:00.000Z' as any;
    const removed = await decode((await createOfflineBackup(ctx, () => true, new AbortController().signal, () => {})).file);
    assert.equal(removed.manifest.entries.filter(entry => entry.type === 'media').length, 0);
    assert.equal(removed.rows.find(frame => frame.type === 'record' && frame.value.id === mediaId).value.deletedAt, asset.deletedAt);
    assert.deepEqual(removed.rows.filter(frame => frame.type !== 'record' && frame.type !== 'header'), extras);
});
