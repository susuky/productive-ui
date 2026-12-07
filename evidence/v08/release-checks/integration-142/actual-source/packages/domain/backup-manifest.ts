import { sha256 } from '@noble/hashes/sha256';
import { bytesToHex, utf8ToBytes } from '@noble/hashes/utils';
import { DomainError, stableJson } from './types.ts';

export const BACKUP_CHUNK_BYTES = 1024 * 1024;
export const BACKUP_MAX_MANIFEST_BYTES = 8 * 1024 * 1024;
export const BACKUP_MAX_BYTES = 100 * 1024 ** 3;
export const BACKUP_MAGIC = 'TRAINING-ATLAS-BACKUP\n';
export interface BackupChunk { sha256: string; byteLength: number; }
export interface BackupEntry { id: string; type: 'records' | 'media'; byteLength: number; sha256: string; chunks: BackupChunk[]; mimeType?: string; name?: string; }
export interface BackupManifest {
    format: 'training-atlas-backup-bundle'; schemaVersion: 2; id: string; ownerId: string; createdAt: string; snapshotRevision: number; privacyEpoch: number;
    mode: 'full' | 'incremental'; parent?: { id: string; checksum: string }; selfContained: true; recordCount: number; entries: BackupEntry[];
    newBytes: number; totalBytes: number; checksum: string;
}
export interface BackupPolicy {
    schemaVersion: 1; enabled: boolean; frequency: 'daily' | 'weekly'; weekday: number; localTime: string; timezone: string;
    mode: 'full' | 'incremental'; keepCount: number; keepDays: number;
}
const invalid = (message = '備份格式或校驗碼不正確。') => new DomainError('INVALID_BACKUP_MANIFEST', message);
const uuid = (value: unknown) => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
const digest = (value: unknown) => typeof value === 'string' && /^[0-9a-f]{64}$/.test(value);
const integer = (value: unknown, max = Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(value) && (value as number) >= 0 && (value as number) <= max;
export function backupManifestChecksum(value: Omit<BackupManifest, 'checksum'> | BackupManifest): string { const raw = { ...value } as Partial<BackupManifest>; delete raw.checksum; return bytesToHex(sha256(utf8ToBytes(stableJson(raw)))); }
export function validateBackupManifest(raw: unknown): BackupManifest {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw invalid();
    const value = raw as BackupManifest;
    if (value.format !== 'training-atlas-backup-bundle' || value.schemaVersion !== 2 || value.selfContained !== true || !uuid(value.id) || !uuid(value.ownerId) || !Number.isFinite(Date.parse(value.createdAt)) || !['full', 'incremental'].includes(value.mode)) throw invalid();
    if (!integer(value.snapshotRevision) || !integer(value.privacyEpoch) || !integer(value.recordCount) || !integer(value.newBytes, BACKUP_MAX_BYTES) || !integer(value.totalBytes, BACKUP_MAX_BYTES) || value.newBytes > value.totalBytes) throw invalid();
    if (value.parent && (!uuid(value.parent.id) || !digest(value.parent.checksum) || value.parent.id === value.id)) throw invalid();
    if (!Array.isArray(value.entries) || !value.entries.length || value.entries.length > 10001 || value.entries.filter(entry => entry.type === 'records').length !== 1) throw invalid();
    const ids = new Set<string>(), chunks = new Map<string, number>(); let total = 0;
    for (const entry of value.entries) {
        if (!entry || typeof entry !== 'object' || !['records', 'media'].includes(entry.type) || entry.type === 'records' && entry.id !== 'records' || entry.type === 'media' && !uuid(entry.id) || ids.has(entry.id) || !integer(entry.byteLength, BACKUP_MAX_BYTES) || !entry.byteLength || !digest(entry.sha256) || !Array.isArray(entry.chunks) || !entry.chunks.length || entry.chunks.length > 102400) throw invalid();
        ids.add(entry.id); let size = 0;
        for (let index = 0; index < entry.chunks.length; index++) {
            const chunk = entry.chunks[index];
            if (!chunk || !digest(chunk.sha256) || !integer(chunk.byteLength, BACKUP_CHUNK_BYTES) || !chunk.byteLength || index < entry.chunks.length - 1 && chunk.byteLength !== BACKUP_CHUNK_BYTES || chunks.has(chunk.sha256) && chunks.get(chunk.sha256) !== chunk.byteLength) throw invalid();
            chunks.set(chunk.sha256, chunk.byteLength); size += chunk.byteLength;
        }
        if (size !== entry.byteLength) throw invalid();
        total += entry.byteLength; if (!integer(total, BACKUP_MAX_BYTES) || chunks.size > 102400) throw invalid('備份大小超過支援範圍。');
        if (entry.name !== undefined && (typeof entry.name !== 'string' || entry.name.length > 1000)) throw invalid();
        if (entry.mimeType !== undefined && (typeof entry.mimeType !== 'string' || entry.mimeType.length > 100)) throw invalid();
    }
    if (total !== value.totalBytes || !digest(value.checksum) || value.checksum !== backupManifestChecksum(value) || utf8ToBytes(stableJson(value)).length > BACKUP_MAX_MANIFEST_BYTES) throw invalid();
    return structuredClone(value);
}
export function uniqueBackupChunks(manifest: BackupManifest): BackupChunk[] { return [...new Map(manifest.entries.flatMap(entry => entry.chunks).map(chunk => [chunk.sha256, chunk])).values()]; }
export function validateBackupPolicy(raw: unknown): BackupPolicy {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw invalid('備份排程格式無效。');
    const policy = raw as BackupPolicy;
    if (policy.schemaVersion !== 1 || typeof policy.enabled !== 'boolean' || !['daily', 'weekly'].includes(policy.frequency) || !Number.isInteger(policy.weekday) || policy.weekday < 0 || policy.weekday > 6 || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(policy.localTime) || !['full', 'incremental'].includes(policy.mode) || !Number.isInteger(policy.keepCount) || policy.keepCount < 1 || policy.keepCount > 365 || !Number.isInteger(policy.keepDays) || policy.keepDays < 1 || policy.keepDays > 3650) throw invalid('請確認備份頻率、時間與保留策略。');
    if (typeof policy.timezone !== 'string' || !policy.timezone || policy.timezone.length > 100) throw invalid('備份排程時區無效。');
    try { new Intl.DateTimeFormat('en', { timeZone: policy.timezone }).format(); } catch { throw invalid('備份排程時區無效。'); }
    return structuredClone(policy);
}
export async function readBackupFileHeader(file: Blob): Promise<{ manifest: BackupManifest; offset: number }> {
    const magic = utf8ToBytes(BACKUP_MAGIC), prefix = new Uint8Array(await file.slice(0, magic.length + 4).arrayBuffer());
    if (prefix.length !== magic.length + 4 || !magic.every((byte, index) => byte === prefix[index])) throw invalid('這份檔案不是完整媒體備份。');
    const length = new DataView(prefix.buffer, prefix.byteOffset + magic.length, 4).getUint32(0, true);
    if (!length || length > BACKUP_MAX_MANIFEST_BYTES || magic.length + 4 + length > file.size) throw invalid();
    let value; try { value = JSON.parse(await file.slice(magic.length + 4, magic.length + 4 + length).text()); } catch { throw invalid(); }
    return { manifest: validateBackupManifest(value), offset: magic.length + 4 + length };
}
/** Reading one bounded frame at a time supports large videos without building an in-memory archive. */
export async function* readBackupFileChunks(file: Blob, manifest: BackupManifest, initialOffset: number): AsyncGenerator<{ sha256: string; bytes: Uint8Array; completedBytes: number }> {
    const expected = new Map(uniqueBackupChunks(manifest).map(chunk => [chunk.sha256, chunk.byteLength])); let offset = initialOffset;
    while (offset < file.size) {
        const prefix = new Uint8Array(await file.slice(offset, offset + 36).arrayBuffer()); if (prefix.length !== 36) throw invalid('備份區塊不完整。');
        const digest = bytesToHex(prefix.subarray(0, 32)), length = new DataView(prefix.buffer, prefix.byteOffset + 32, 4).getUint32(0, true); offset += 36;
        if (expected.get(digest) !== length || offset + length > file.size) throw invalid('備份區塊清單或大小不符。');
        const bytes = new Uint8Array(await file.slice(offset, offset + length).arrayBuffer()); offset += length;
        if (bytesToHex(sha256(bytes)) !== digest) throw invalid('備份區塊校驗失敗。');
        expected.delete(digest); yield { sha256: digest, bytes, completedBytes: offset };
    }
    if (expected.size || offset !== file.size) throw invalid('備份區塊不完整。');
}


/** Browser counterpart of the native bundle entry writer. */
export async function writeBackupEntry(
    descriptor: Pick<BackupEntry, 'id' | 'type' | 'name' | 'mimeType'>,
    input: AsyncIterable<Uint8Array>,
    current: () => boolean = () => true,
): Promise<{ entry: BackupEntry; chunks: Map<string, Blob> }> {
    const hash = sha256.create(), entries: BackupChunk[] = [], chunks = new Map<string, Blob>();
    let buffer = new Uint8Array(BACKUP_CHUNK_BYTES), used = 0, size = 0;
    const check = () => { if (!current()) throw new DOMException('Aborted', 'AbortError'); };
    const flush = () => {
        if (!used) return;
        check();
        const bytes = buffer.slice(0, used), digest = bytesToHex(sha256(bytes));
        entries.push({ sha256: digest, byteLength: bytes.length });
        chunks.set(digest, new Blob([bytes]));
        used = 0;
    };
    for await (const bytes of input) {
        check(); size += bytes.length; hash.update(bytes);
        for (let offset = 0; offset < bytes.length;) {
            const count = Math.min(buffer.length - used, bytes.length - offset);
            buffer.set(bytes.subarray(offset, offset + count), used); used += count; offset += count;
            if (used === buffer.length) flush();
        }
    }
    flush(); buffer = new Uint8Array(0);
    return { entry: { ...descriptor, byteLength: size, sha256: bytesToHex(hash.digest()), chunks: entries }, chunks };
}

/** The existing native container: magic, manifest, then its unique bounded frames. */
export function writeBackupFile(value: Omit<BackupManifest, 'checksum'>, chunks: ReadonlyMap<string, Blob>): Blob {
    const manifest = validateBackupManifest({ ...value, checksum: backupManifestChecksum(value) });
    const bytes = utf8ToBytes(JSON.stringify(manifest)), magic = utf8ToBytes(BACKUP_MAGIC);
    const prefix = new Uint8Array(magic.length + 4); prefix.set(magic);
    new DataView(prefix.buffer).setUint32(magic.length, bytes.length, true);
    const parts: BlobPart[] = [prefix, bytes as BlobPart];
    for (const chunk of uniqueBackupChunks(manifest)) {
        const header = new Uint8Array(36);
        for (let index = 0; index < 32; index++) header[index] = Number.parseInt(chunk.sha256.slice(index * 2, index * 2 + 2), 16);
        new DataView(header.buffer).setUint32(32, chunk.byteLength, true);
        parts.push(header, chunks.get(chunk.sha256)!);
    }
    return new Blob(parts, { type: 'application/octet-stream' });
}
