import * as React from 'react';
import type { RecordRow } from '../../../../packages/domain/types.ts';
import type { UIContext } from '../lib/context.ts';
import { coachText as c } from '../lib/coach-copy.ts';
import { t } from '../lib/i18n.ts';
import { Button } from './ui.tsx';

const Attachments = React.lazy(() => import('./MediaAttachments.tsx').then(module => ({ default: module.MediaAttachments })));

export function TrainingMediaButton({ ctx, target, disabled = false, label, accessibleLabel }: { ctx: UIContext; target?: RecordRow; disabled?: boolean; label?: string; accessibleLabel?: string }) {
    const eligible = !!target && target.userId === ctx.user.id && !target.deletedAt && ['sessions', 'blocks', 'sets'].includes(target.kind);
    const title = target?.kind === 'sessions' ? c('訓練場次附件', 'Workout attachments', 'トレーニングの添付ファイル') : target?.kind === 'blocks' ? c('動作附件', 'Exercise attachments', '種目の添付ファイル') : c('組次附件', 'Set attachments', 'セットの添付ファイル');
    const caption = label || (target?.kind === 'sessions' ? c('場次圖片與影片', 'Workout images and videos', 'トレーニングの写真・動画') : target?.kind === 'blocks' ? c('動作圖片與影片', 'Exercise images and videos', '種目の写真・動画') : c('本組圖片與影片', 'Set images and videos', 'このセットの写真・動画'));
    return <Button kind="text small training-media-button" disabled={disabled || !eligible} aria-label={accessibleLabel || caption} title={eligible ? caption : c('儲存訓練後可加入本組附件', 'Save the workout to attach media to this set', 'トレーニングを保存すると、このセットに添付できます')} onClick={() => {
        if (!eligible) return;
        ctx.modal(title, <React.Suspense fallback={<p role="status">{t('載入中…')}</p>}><Attachments ctx={ctx} target={{ kind: target!.kind, id: target!.id }} purpose="training" capture/></React.Suspense>);
    }}>{caption}</Button>;
}
