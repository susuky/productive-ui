import * as React from 'react';
import type { RecordRow } from '../../../../packages/domain/types.ts';
import type { RecordQuery } from '../../../../packages/storage/repository.ts';
import type { UIContext } from './context.ts';

export type RecordScopeOwner = Pick<UIContext, 'repo' | 'user' | 'privacyGeneration' | 'recordVersion'>;

export function sameRecordScope(a: RecordScopeOwner, b: RecordScopeOwner): boolean {
    return a.repo === b.repo && a.user.id === b.user.id && a.privacyGeneration === b.privacyGeneration;
}

export async function readScopedRows(owner: RecordScopeOwner, scopes: readonly RecordQuery[]): Promise<RecordRow[]> {
    const view = await owner.repo.readScopedView!(scopes);
    if (view.privacyGeneration !== (owner.privacyGeneration ?? 0)) throw Error('The record scope changed');
    return view.rows.filter(row => row.userId === owner.user.id);
}

export function mergeScopeRows(base: readonly RecordRow[], scoped: readonly RecordRow[]): RecordRow[] {
    const byId = new Map(base.map(row => [row.kind + ':' + row.id, row]));
    for (const row of scoped) {
        const key = row.kind + ':' + row.id, previous = byId.get(key);
        if (!previous || row.revision >= previous.revision) byId.set(key, row);
    }
    return [...byId.values()];
}

export async function readScopedWorkouts(owner: RecordScopeOwner & Pick<UIContext, 'rows'>, scopes: readonly RecordQuery[]): Promise<RecordRow[]> {
    const rows = await readScopedRows(owner, scopes);
    const have = new Set(owner.rows.filter(row => row.kind === 'exercises' && row.userId === owner.user.id).map(row => row.id));
    // Removed exercise definitions are still readable when stored sets refer to them.
    const missing = [...new Set(rows.flatMap(row => row.kind === 'sets' && !row.deletedAt && typeof row.data.exerciseId === 'string' && !have.has(row.data.exerciseId) ? [row.data.exerciseId] : []))];
    if (!missing.length) return rows;
    return rows.concat(await readScopedRows(owner, [{ kinds: ['exercises'], ids: missing }]));
}

export async function readScopedExerciseMedia(owner: RecordScopeOwner & Pick<UIContext, 'rows'>, exerciseIds: readonly string[], exercises = owner.rows): Promise<RecordRow[]> {
    if (!exerciseIds.length) return [];
    const references = await readScopedRows(owner, [{ kinds: ['media_links'], targetKind: 'exercises', targetIds: exerciseIds }]);
    const wanted = new Set(exerciseIds);
    const assetIds = [...new Set<string>([
        ...references.filter(row => !row.deletedAt).map(row => row.data.mediaId),
        ...exercises.flatMap(row => row.kind === 'exercises' && wanted.has(row.id) && Array.isArray(row.data.attachmentIds) ? row.data.attachmentIds : []),
    ])];
    return assetIds.length ? references.concat(await readScopedRows(owner, [{ kinds: ['media_assets'], ids: assetIds }])) : references;
}

export function useScopedRows(owner: RecordScopeOwner | undefined, scopes: readonly RecordQuery[] | undefined) {
    const key = scopes && JSON.stringify(scopes);
    const [result, setResult] = React.useState<{ owner: RecordScopeOwner; key: string; rows?: RecordRow[]; failed?: boolean }>();
    const [attempt, setAttempt] = React.useState(0);
    React.useEffect(() => {
        if (!owner?.repo.readScopedView || !scopes || !key) return;
        let current = true;
        void readScopedRows(owner, scopes).then(rows => { if (current) setResult({ owner, key, rows }); }, () => {
            if (current) setResult({ owner, key, failed: true });
        });
        return () => { current = false; };
    }, [owner?.repo, owner?.user.id, owner?.privacyGeneration, owner?.recordVersion, key, attempt]);
    const available = result && owner && result.key === key && sameRecordScope(result.owner, owner) ? result : undefined;
    return { rows: available?.rows, failed: available?.failed, fresh: !!available?.rows && available.owner.recordVersion === owner?.recordVersion,
        retry: () => setAttempt(value => value + 1) };
}

export async function readScopedTrainingMedia(owner: RecordScopeOwner, workouts: readonly RecordRow[]): Promise<RecordRow[]> {
    const targets = workouts.filter(row => row.userId === owner.user.id && !row.deletedAt && ['sessions', 'blocks', 'sets'].includes(row.kind));
    const scopes = (['sessions', 'blocks', 'sets'] as const).flatMap(kind => {
        const targetIds = targets.filter(row => row.kind === kind).map(row => row.id);
        return targetIds.length ? [{ kinds: ['media_links'] as ['media_links'], targetKind: kind, targetIds }] : [];
    });
    const references = scopes.length ? await readScopedRows(owner, scopes) : [];
    const ids = [...new Set<string>([
        ...references.filter(row => !row.deletedAt).map(row => row.data.mediaId),
        ...targets.flatMap(row => Array.isArray(row.data.attachmentIds) ? row.data.attachmentIds : []),
    ])];
    return ids.length ? references.concat(await readScopedRows(owner, [{ kinds: ['media_assets'], ids }])) : references;
}
