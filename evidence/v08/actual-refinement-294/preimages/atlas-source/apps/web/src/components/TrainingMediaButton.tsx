import * as React from 'react';
import type { RecordRow } from '../../../../packages/domain/types.ts';
import type { UIContext } from '../lib/context.ts';
import { coachText as c } from '../lib/coach-copy.ts';
import { exerciseName } from '../lib/exercise-names.ts';
import { mediaSelection, trainingAttachmentTargets } from '../lib/media-selection.ts';
import { mergeScopeRows, readScopedRows, readScopedTrainingMedia } from '../lib/scoped-records.ts';
import { t } from '../lib/i18n.ts';
import { Button } from './ui.tsx';

const Attachments = React.lazy(() => import('./MediaAttachments.tsx').then(module => ({ default: module.MediaAttachments })));

function WorkoutAttachments({ ctx, session }: { ctx: UIContext; session: RecordRow }) {
    const [rows, setRows] = React.useState(ctx.rows), [loading, setLoading] = React.useState(true), [error, setError] = React.useState('');
    const [attempt, retry] = React.useState(0);
    React.useEffect(() => {
        let active = true;
        const refresh = async () => {
            try {
                const workouts = ctx.repo.readScopedView
                    ? await readScopedRows(ctx, [{ kinds: ['sessions'], ids: [session.id], includeSessionChildren: true }])
                    : (await Promise.all(['sessions', 'blocks', 'sets'].map(kind => ctx.repo.list(kind as RecordRow['kind'])))).flat();
                const media = ctx.repo.readScopedView ? await readScopedTrainingMedia(ctx, workouts)
                    : (await Promise.all([ctx.repo.list('media_links'), ctx.repo.list('media_assets')])).flat();
                if (active) { setRows(mergeScopeRows(workouts, media)); setError(''); setLoading(false); }
            } catch (reason: any) { if (active) { setError(reason.message); setLoading(false); } }
        };
        void refresh();
        const unsubscribe = ctx.repo.onDirty?.(() => void refresh());
        return () => { active = false; unsubscribe?.(); };
    }, [ctx.repo, ctx.user.id, ctx.privacyGeneration, session.id, attempt]);
    if (loading) return <p role="status">{t('載入中…')}</p>;
    if (error) return <p role="alert">{error} <Button onClick={() => retry(value => value + 1)}>{t('重試')}</Button></p>;
    const targets = trainingAttachmentTargets(rows, ctx.user.id, session);
    const local = { ...ctx, rows };
    return <div className="workout-attachment-groups">{targets.filter(target => target.kind === 'sessions' || mediaSelection(rows, ctx.user.id, { target }).assets.length > 0).map(target => {
        const block = target.kind === 'blocks' ? target : rows.find(row => row.kind === 'blocks' && row.id === target.data.blockId);
        const siblings = block ? targets.filter(row => row.kind === 'sets' && row.data.blockId === block.id) : [];
        const name = target.kind === 'sessions' ? c('這次訓練', 'Workout', 'トレーニング')
            : exerciseName(block?.data.nameSnapshot || '') + (target.kind === 'sets' ? c(' · 第 ' + (siblings.findIndex(row => row.id === target.id) + 1) + ' 組', ' · Set ' + (siblings.findIndex(row => row.id === target.id) + 1), ' · セット ' + (siblings.findIndex(row => row.id === target.id) + 1)) : '');
        return <section key={target.id} className="workout-attachment-group" aria-label={name}>{(target.kind !== 'sessions' || mediaSelection(rows, ctx.user.id, { target }).assets.length > 0) && <h3>{name}</h3>}<Attachments addControls={target.kind === 'sessions'} ctx={local} target={{ kind: target.kind, id: target.id }} purpose="training" capture/></section>;
    })}</div>;
}

export function TrainingMediaButton({ ctx, target, disabled = false, label, accessibleLabel }: { ctx: UIContext; target?: RecordRow; disabled?: boolean; label?: string; accessibleLabel?: string }) {
    const eligible = !!target && target.userId === ctx.user.id && !target.deletedAt && ['sessions', 'blocks', 'sets'].includes(target.kind);
    const title = target?.kind === 'sessions' ? c('訓練場次附件', 'Workout attachments', 'トレーニングの添付ファイル') : target?.kind === 'blocks' ? c('動作附件', 'Exercise attachments', '種目の添付ファイル') : c('組次附件', 'Set attachments', 'セットの添付ファイル');
    const caption = label || (target?.kind === 'sessions' ? c('場次圖片與影片', 'Workout images and videos', 'トレーニングの写真・動画') : target?.kind === 'blocks' ? c('動作圖片與影片', 'Exercise images and videos', '種目の写真・動画') : c('本組圖片與影片', 'Set images and videos', 'このセットの写真・動画'));
    return <Button kind="text small training-media-button" disabled={disabled || !eligible} aria-label={accessibleLabel || caption} title={eligible ? caption : c('儲存訓練後可加入本組附件', 'Save the workout to attach media to this set', 'トレーニングを保存すると、このセットに添付できます')} onClick={() => {
        if (!eligible) return;
        ctx.modal(title, <React.Suspense fallback={<p role="status">{t('載入中…')}</p>}>{target!.kind === 'sessions' ? <WorkoutAttachments ctx={ctx} session={target!}/> : <Attachments ctx={ctx} target={{ kind: target!.kind, id: target!.id }} purpose="training" capture/>}</React.Suspense>);
    }}>{caption}</Button>;
}
