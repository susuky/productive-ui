import { coachText as c } from './coach-copy.ts';
import { number } from './preferences.ts';

const englishPlural = new Intl.PluralRules('en');
const recordsLabel = (count: number) => englishPlural.select(count) === 'one' ? 'record' : 'records';
const attachmentsLabel = (count: number) => englishPlural.select(count) === 'one' ? 'attachment' : 'attachments';

export function backupDownloadMessage(recordCount: number) {
    return c(
        `已下載 ${number(recordCount)} 筆紀錄的完整備份。`,
        `Downloaded a complete backup of ${number(recordCount)} ${recordsLabel(recordCount)}.`,
        `記録 ${number(recordCount)} 件の完全バックアップをダウンロードしました。`,
    );
}

export function backupContentsMessage(recordCount: number, mediaCount: number) {
    return c(
        `${number(recordCount)} 筆紀錄 · ${number(mediaCount)} 個附件`,
        `${number(recordCount)} ${recordsLabel(recordCount)} · ${number(mediaCount)} ${attachmentsLabel(mediaCount)}`,
        `記録 ${number(recordCount)} 件 · 添付ファイル ${number(mediaCount)} 件`,
    );
}

export function backupRestoreMessage(recordCount: number, mediaCount: number) {
    return mediaCount > 0 ? c(
        `已還原 ${number(recordCount)} 筆紀錄與 ${number(mediaCount)} 個附件。`,
        `Restored ${number(recordCount)} ${recordsLabel(recordCount)} and ${number(mediaCount)} ${attachmentsLabel(mediaCount)}.`,
        `記録 ${number(recordCount)} 件と添付ファイル ${number(mediaCount)} 件を復元しました。`,
    ) : c(
        `已還原 ${number(recordCount)} 筆紀錄。`,
        `Restored ${number(recordCount)} ${recordsLabel(recordCount)}.`,
        `記録 ${number(recordCount)} 件を復元しました。`,
    );
}
