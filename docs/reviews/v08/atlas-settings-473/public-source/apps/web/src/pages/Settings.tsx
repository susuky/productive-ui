import './Settings.css';
import { exerciseName } from '../lib/exercise-names.ts';
import { previewRecovery, confirmRecovery, type RecoveryPreview } from '../lib/sync-recovery.ts';
import { t } from '../lib/i18n.ts';
import { coachText as c } from '../lib/coach-copy.ts';
import * as React from 'react';
import { BackupBundles } from '../components/BackupBundles.tsx';
import { HealthImport } from '../components/HealthImport.tsx';
import { NutritionImport } from '../components/NutritionImport.tsx';
import { CoachSettings } from '../components/CoachSettings.tsx';
import { SettingsHealthSources } from '../components/SettingsHealthSources.tsx';
import { HealthConnections } from '../components/HealthConnections.tsx';
import { SettingsPreferences } from '../components/SettingsPreferences.tsx';
import { SettingsAccountDeletion } from '../components/SettingsAccountDeletion.tsx';
import { UxTraceSettings } from '../components/UxTrace.tsx';
import { ThirdPartyNotices } from '../components/ThirdPartyNotices.tsx';
import { PhoneUpdate } from '../components/PhoneUpdate.tsx';
import { Button, Heading, Field, Icon, Empty } from '../components/ui.tsx';
import { DataTable } from '../components/DataTable.tsx';
import { records } from '../lib/context.ts';
import type { UIContext } from '../lib/context.ts';
import { downloadText, formData, nativeBridge } from '../lib/api.ts';
import { fieldLabel, labels } from '../lib/presentation.ts';
import { RecordDetails } from '../components/RecordDetails.tsx';
import { SyncConflictComparison } from '../components/SyncConflictComparison.tsx';
import { latestPreference } from '../../../../packages/domain/preferences.ts';
import { exportStrengthLevelCsv, type StrengthLevelExport } from '../../../../packages/domain/strength-level-export.ts';
import { TRAINING_CSV_FORMATS, TRAINING_CSV_MAPPING_FIELDS, type TrainingCsvOptions } from '../../../../packages/domain/training-csv.ts';
const mappingLabels: Record<string, string> = { date: '日期', exercise: '動作', weight: '重量', reps: '次數', seconds: '時間（秒）', meters: '距離', sessionName: '訓練名稱', note: '筆記', rpe: 'RPE' };
const exportDifferences: Record<string, string> = { SESSION_BOUNDARY: '同日場次的分界', BLOCK_BOUNDARY: '相鄰同名動作的分界', EXERCISE_NAME_COLLISION: '同名動作的區別', NAME_SANITIZED: '動作名稱安全處理', NAME_NORMALIZED: '動作名稱前後空白' };
const exportKinds: Record<string, string> = { sessions: '整次訓練', blocks: '當次動作', exercises: '動作設定', sets: '組次' };
function settingsError(error: any, fallback: string) {
    const message = error?.message || fallback;
    return /Failed to fetch|NetworkError|fetch failed|Load failed/i.test(message)
        ? t(navigator.onLine ? '連接失敗，請重試。' : '離線 · 已存本機')
        : message;
}
export class Settings extends React.Component<{
    ctx: UIContext;
    tab?: string;
    logout: () => void;
    deleteAccount: (confirmation: string) => Promise<void>;
}, {
    tab: string;
    connections: any[];
    preview: any;
    busy: boolean;
    error: string;
    conflicts: any[];
    recovery: RecoveryPreview | null;
    exportPreview: StrengthLevelExport | null;
    importFile: { text: string; filename: string } | null;
    importOptions: TrainingCsvOptions;
}> {
    constructor(p: any) { super(p); this.state = { tab: p.tab || 'data', connections: [], preview: null, busy: false, error: '', conflicts: [], recovery: null, exportPreview: null, importFile: null, importOptions: {} }; }
    recoveryHeading = React.createRef<HTMLHeadingElement>();
    tabs = React.createRef<HTMLDivElement>();
    mounted = false;
    dataRun = 0;
    connectionRun = 0;
    dataBusy = false;
    async componentDidMount() { this.mounted = true; this.load(); this.revealSelectedTab(); window.addEventListener('online', this.load); }
    componentWillUnmount() { this.mounted = false; this.dataRun++; this.connectionRun++; window.removeEventListener('online', this.load); }
    componentDidUpdate(p: any, previousState?: Readonly<Settings['state']>) { if (p.tab !== this.props.tab && this.props.tab)
        this.setState({ tab: this.props.tab });
        if (previousState?.tab !== this.state.tab) this.revealSelectedTab();
        if (p.ctx.repo !== this.props.ctx.repo || (p.ctx.privacyGeneration || 0) !== (this.props.ctx.privacyGeneration || 0)) { this.dataRun++; this.dataBusy = false; this.setState({ connections: [], conflicts: [], recovery: null, preview: null, exportPreview: null, importFile: null, importOptions: {}, busy: false, error: '' }); this.load(); } }
    chooseTab = (tab: string) => { this.setState({ tab }); this.props.ctx.goto('/settings/' + tab); this.load(); };
    revealSelectedTab = () => {
        const tabs = this.tabs.current, selected = tabs?.querySelector<HTMLButtonElement>('[aria-pressed="true"]');
        if (!tabs || !selected) return;
        const visible = tabs.getBoundingClientRect(), active = selected.getBoundingClientRect();
        if (active.left < visible.left) tabs.scrollLeft += active.left - visible.left;
        else if (active.right > visible.right) tabs.scrollLeft += active.right - visible.right;
    };
    load = async () => { const ctx = this.props.ctx, privacyGeneration = ctx.privacyGeneration || 0, run = ++this.connectionRun; const current = () => this.mounted && run === this.connectionRun && this.props.ctx.repo === ctx.repo && ctx.api.accountId === ctx.user.id && (this.props.ctx.privacyGeneration || 0) === privacyGeneration; try {
        const connections = await ctx.api.request('/v1/connections');
        if (current()) this.setState({ connections, error: '' });
    }
    catch (error: any) { if (current()) this.setState({ error: settingsError(error, t('連接失敗，請重試。')) }); } if (!current()) return;
        try { const conflicts = await ctx.repo.conflicts(); if (current()) this.setState({ conflicts }); }
        catch (error: any) { if (current()) this.setState({ error: settingsError(error, t('暫時無法處理資料，請重試。')) }); }
    };
    runData = async (work: (ctx: UIContext, current: () => boolean) => Promise<void>) => {
        if (this.dataBusy || this.state.busy) return;
        const ctx = this.props.ctx, generation = ctx.privacyGeneration || 0, run = ++this.dataRun;
        const current = () => this.mounted && run === this.dataRun && this.props.ctx.repo === ctx.repo && (this.props.ctx.privacyGeneration || 0) === generation && ctx.api.accountId === ctx.user.id;
        if (!current()) return;
        this.dataBusy = true; this.setState({ busy: true, error: '' });
        try { await work(ctx, current); }
        catch (error: any) { if (current()) this.setState({ error: settingsError(error, t('暫時無法處理資料，請重試。')) }); }
        finally { if (run === this.dataRun) { this.dataBusy = false; if (this.mounted) this.setState({ busy: false }); } }
    };
    preview = (file: File) => this.runData(async (ctx, current) => {
        this.setState({ preview: null, importFile: null, importOptions: {} });
        const text = await file.text(); if (!current()) return;
        const importFile = { text, filename: file.name };
        this.setState({ importFile });
        const preview = await ctx.api.request('/v1/imports/preview', 'POST', importFile);
        if (current()) this.setState({ preview });
    });
    previewOptions = (form: HTMLFormElement) => this.runData(async (ctx, current) => {
        const file = this.state.importFile; if (!file) return;
        const data = formData(form), options: TrainingCsvOptions = { ...this.state.importOptions };
        for (const key of ['source', 'weightUnit', 'distanceUnit', 'dateOrder'] as const) {
            if (typeof data[key] !== 'string') continue;
            if (data[key]) Object.assign(options, { [key]: data[key] }); else delete options[key];
        }
        if (TRAINING_CSV_MAPPING_FIELDS.some(field => Object.hasOwn(data, 'mapping.' + field)))
            options.mapping = Object.fromEntries(TRAINING_CSV_MAPPING_FIELDS.flatMap(field => data['mapping.' + field] ? [[field, String(data['mapping.' + field])]] : []));
        this.setState({ importOptions: options });
        const preview = await ctx.api.request('/v1/imports/preview', 'POST', { ...file, options });
        if (current()) this.setState({ preview });
    });
    commitImport = (form: HTMLFormElement) => {
        const preview = this.state.preview, data = formData(form); if (!preview) return;
        return this.runData(async (ctx, current) => {
            const result = await ctx.api.request('/v1/imports/' + (preview.id || preview.batchId) + '/commit', 'POST', { reviewAction: data.reviewAction, acceptWarnings: true, skipInvalid: !!data.skipErrors });
            if (!current()) return; await ctx.sync(); if (!current()) return;
            this.setState({ preview: null, importFile: null, importOptions: {} }); ctx.toast(t`匯入完成：新增 ${result.created} 組、保留 ${result.preserved || 0} 組、略過 ${result.skipped || 0} 組。`);
        });
    };
    exportCsv = () => this.runData(async (ctx, current) => {
        this.setState({ exportPreview: null });
        const rows = await ctx.repo.list(); if (!current()) return;
        const exportPreview = exportStrengthLevelCsv(rows, ctx.user.id);
        if (!current()) return;
        this.setState({ exportPreview });
        if (exportPreview.report.summary.exportedSets) await downloadText('\uFEFF' + exportPreview.csv, 'training-atlas-strength-level.csv', 'text/csv');
    });
    exportDiagnostics = () => this.runData(async (_ctx, current) => {
        const native = nativeBridge(); if (!native) return;
        const report = await native.getAppDiagnostics();
        if (!current()) return;
        await downloadText(JSON.stringify(report, null, 2), 'training-atlas-diagnostics-' + new Date().toISOString().slice(0, 10) + '.json', 'application/json');
    });
    reviewRecovery = (conflict: any) => this.runData(async (ctx, current) => {
        this.setState({ recovery: null });
        const recovery = await previewRecovery(ctx.repo, ctx.api, conflict.id, current);
        if (current()) this.setState({ recovery }, () => this.recoveryHeading.current?.focus());
    });
    confirmRecovery = () => this.runData(async (ctx, current) => {
        const recovery = this.state.recovery; if (!recovery) return;
        await confirmRecovery(ctx.repo, recovery, current);
        if (!current()) return;
        this.setState({ recovery: null });
        await ctx.refresh(); if (!current()) return;
        await ctx.sync(); if (current()) await this.load();
    });
    resolveConflict = (conflict: any, choice: 'server' | 'client') => this.runData(async (ctx, current) => {
        if (choice === 'client' && conflict.server?.deletedAt) throw Error(t('這筆紀錄已刪除，請保留伺服器版本。'));
        if (conflict.status === 'rejected' && !conflict.server) { throw Error(t('請檢查並復原保留的整批編輯。')); }
        if (conflict.status === 'rejected') {
            if (choice === 'client') throw Error(t('這筆資料需要修正，請重新編輯後同步。'));
            await ctx.repo.resolveLocal(conflict.id, conflict.server);
        } else {
            const result = await ctx.api.request('/v1/sync/conflicts/' + conflict.id + '/resolve', 'POST', { choice });
            if (!current()) return;
            await ctx.repo.resolveLocal(conflict.id, result.row, result);
        }
        if (!current()) return;
        await ctx.refresh(); if (!current()) return;
        await ctx.sync(); if (!current()) return;
        await this.load();
    });
    renderSync() {
        const { ctx } = this.props;
        return <>
            {this.state.recovery && <section className="panel sync-conflict" aria-label={t('檢查整批編輯')}>
                <h2 ref={this.recoveryHeading} tabIndex={-1}>{t('檢查整批編輯')}</h2>
                <div className="button-row sync-conflict-actions">
                    <Button disabled={this.state.busy} onClick={this.confirmRecovery}>{t('確認並重新送出整批')}</Button>
                    <Button disabled={this.state.busy} onClick={() => this.setState({ recovery: null })}>{t('取消')}</Button>
                </div>
                {this.state.recovery.local.rows.map((row, index) => <SyncConflictComparison key={row.kind + row.id} local={row} server={this.state.recovery!.servers[index]} rows={ctx.rows}/>)}
            </section>}
            {this.state.conflicts.map(conflict => <section className="panel sync-conflict" key={conflict.id}>
                <h2>{(conflict.operation.kind === 'preferences' && String(conflict.operation.data?.key || '').startsWith('sleep_plan:') ? t('睡眠規劃') :
                    ({ preferences: t('偏好設定'), sets: t('訓練組次'), sessions: t('訓練場次'), exercises: t('動作'), health: t('身體量測'), sleep: t('睡眠'), memories: t('教練記憶') } as Record<string, string>)[conflict.operation.kind] || t('紀錄'))}
                    {' · '}{conflict.status === 'rejected' ? t('本機編輯已保留') : c('選擇要保留的內容', 'Choose what to keep', '残す内容を選択')}</h2>
                {conflict.reason && !['revision-mismatch', 'group-revision-mismatch'].includes(conflict.reason) && <p>{t(conflict.reason)}</p>}
                <SyncConflictComparison local={conflict.operation} server={conflict.server} rows={ctx.rows}>
                    {conflict.status === 'rejected'
                        ? <Button disabled={this.state.busy} onClick={() => this.reviewRecovery(conflict)}>{t('檢查並復原整批編輯')}</Button>
                        : (['client', 'server'] as const).filter(choice => choice === 'server' ? !!conflict.server : !conflict.server?.deletedAt).map(choice =>
                            <Button key={choice} disabled={this.state.busy} onClick={() => this.resolveConflict(conflict, choice)}>
                                {choice === 'server' ? t('保留伺服器版本') : t('套用這筆本機操作')}
                            </Button>)}
                </SyncConflictComparison>
                {conflict.server?.deletedAt && conflict.operation.kind === 'memories' && !conflict.server.data?.privacyErased && <p className="small">{t('保留伺服器版本後，可在已刪除記憶中復原。')}</p>}
            </section>)}
            {!this.state.conflicts.length && !this.state.recovery && <Empty icon="check" title={t('目前沒有同步衝突')}/>}
            <details className="sync-diagnostics">
                <summary>{c('操作與診斷', 'Activity and diagnostics', '操作と診断')}</summary>
                <UxTraceSettings repo={ctx.repo}/>
                {nativeBridge() && <Button disabled={this.state.busy} onClick={this.exportDiagnostics}><Icon name="download" size={16}/>{c('匯出診斷紀錄', 'Export diagnostics', '診断情報をエクスポート')}</Button>}
            </details>
        </>;
    }
    render() {
        const { ctx } = this.props;
        const p = this.state.preview;
        const sections = [['data', t("匯入與備份")], ['connections', c('連接服務', 'Connections', '連携サービス')], ['sync', t("同步")], ['preferences', t("偏好與權限")], ['coach', c('教練設定', 'Coach settings', 'コーチ設定')]];
        const exported = this.state.exportPreview;
        const omitted = exported?.report.fieldSummary.filter(item => !item.metadata && item.field.startsWith('data.') && labels[item.field.slice(5)] && !['status', 'setKind'].includes(item.field.slice(5))) || [];
        const differences = new Map<string, number>();
        for (const item of exported?.report.items || []) if (exportDifferences[item.code]) differences.set(item.code, (differences.get(item.code) || 0) + 1);
        if(this.state.tab==='galaxy-watch') return <><Heading title="Galaxy Watch" action={<Button onClick={()=>ctx.goto('/settings/connections')}>{t('所有連接')}</Button>}/><HealthConnections ctx={ctx} connections={this.state.connections} reload={this.load} galaxyOnly/></>;
        return <div className={'settings-page settings-' + this.state.tab}><Heading title={t("資料與設定")} action={<div className="page-heading-actions">{nativeBridge() && <Button onClick={() => ctx.modal(c('App 更新', 'App update', 'アプリの更新'), <PhoneUpdate ctx={ctx}/>)}><Icon name="download" size={16}/>{c('App 更新', 'App update', 'アプリの更新')}</Button>}{this.state.tab === 'sync' && <Button disabled={this.state.busy} onClick={() => this.runData(async (ctx, current) => { await ctx.sync(); if (current()) await this.load(); })}><Icon name="sync" size={16}/>{t("立即同步")}</Button>}{this.state.tab === 'connections' && <span className="page-coach-anchor" id="page-coach-anchor"/>}{this.state.tab === 'preferences' && <Button onClick={this.props.logout}>{t("登出此裝置")}</Button>}</div>}/><select className="settings-section-select" aria-label={t("資料與設定")} value={this.state.tab} onChange={event => this.chooseTab(event.currentTarget.value)}>{sections.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select><div className="tabs" ref={this.tabs}>{sections.map(([value, label]) => <button key={value} className={this.state.tab === value ? 'selected' : ''} aria-pressed={this.state.tab === value} onClick={() => this.chooseTab(value)}>{label}</button>)}</div>
 {this.state.error && <p className="error-box" role="alert">{t(this.state.error)}</p>}
 {this.state.tab === 'coach' ? <CoachSettings ctx={ctx}/> : this.state.tab === 'data' ? <div className="settings-data-grid"><BackupBundles ctx={ctx}/><section className="panel"><h2>{c('帶入你的紀錄','Bring your history','過去の記録を取り込む')}</h2><div className="button-row"><Button onClick={()=>ctx.modal(c('匯入健康紀錄','Import health records','健康記録を取り込む'),<HealthImport ctx={ctx}/>)}><Icon name="body" size={18}/>{c('WHOOP 與健康 CSV','WHOOP & health CSV','WHOOP と健康 CSV')}</Button><Button onClick={()=>ctx.modal(c('匯入營養紀錄','Import nutrition records','栄養記録を取り込む'),<NutritionImport ctx={ctx}/>)}><Icon name="nutrition" size={18}/>{c('匯入營養紀錄','Import nutrition records','栄養記録を取り込む')}</Button></div></section><section className="panel"><h2>{c('匯入訓練紀錄','Import workouts','トレーニング記録を取り込む')}</h2><label className="upload-zone"><Icon name="download" size={28}/><strong>{this.state.busy ? t("正在處理資料…") : t("選擇 CSV 檔案")}</strong><input aria-label={t('訓練 CSV')} type="file" accept=".csv,text/csv" disabled={this.state.busy} onChange={e => { const f = e.target.files?.[0]; if (f)
                this.preview(f); e.target.value = ''; }}/></label><details className="import-formats"><summary>{c('支援格式', 'Supported formats', '対応形式')}</summary><p className="small import-supported-formats">{['Training Atlas', ...TRAINING_CSV_FORMATS.map(format => format.name + ('mode' in format ? t('（欄位對應）') : ''))].join(' · ')}</p></details>{p && <div className="import-preview"><h3>{t("匯入預覽")}</h3>{(!!p.requiredMapping?.length || p.requiredOptions?.length > 0) && <form className="import-options" onSubmit={event => { event.preventDefault(); this.previewOptions(event.currentTarget); }}>{p.requiredMapping?.length > 0 && <><h3>{t('欄位對應')}</h3><div className="form-grid">{TRAINING_CSV_MAPPING_FIELDS.map(field => <Field key={field} label={t(mappingLabels[field])} aria-label={t(mappingLabels[field])} name={'mapping.' + field} value={this.state.importOptions.mapping?.[field] || ''} required={field === 'date' || field === 'exercise'} disabled={this.state.busy} options={[["", t(field === 'date' || field === 'exercise' ? '選擇欄位' : '不匯入')], ...(p.headers || []).map((header: string) => [header, header])]}/>)}</div></>}<div className="form-grid">{p.requiredOptions.includes('weightUnit') && <Field label={t('原檔重量單位')} aria-label={t('原檔重量單位')} name="weightUnit" value={this.state.importOptions.weightUnit || ''} required disabled={this.state.busy} options={[['', t('選擇單位')], ['kg', 'kg'], ['lb', 'lb']]}/>}{p.requiredOptions.includes('distanceUnit') && <Field label={t('原檔距離單位')} aria-label={t('原檔距離單位')} name="distanceUnit" value={this.state.importOptions.distanceUnit || ''} required disabled={this.state.busy} options={[['', t('選擇單位')], ['m', 'm'], ['km', 'km'], ['mi', 'mi']]}/>}{p.requiredOptions.includes('dateOrder') && <Field label={t('原檔日期格式')} aria-label={t('原檔日期格式')} name="dateOrder" value={this.state.importOptions.dateOrder || ''} required disabled={this.state.busy} options={[['', t('選擇日期格式')], ['dmy', t('日／月／年')], ['mdy', t('月／日／年')]]}/>}</div><Button disabled={this.state.busy} type="submit">{t('更新預覽')}</Button></form>}{p.alreadyImported ? <p className="notice">{t("這份檔案已匯入。")}</p> : !p.requiredOptions?.length && !p.requiredMapping?.length && <><RecordDetails data={p.counts || p.summary}/>{(p.errors || []).length > 0 && <div className="error-box">{t`有 ${p.errors.length} 列格式錯誤。`}<ul>{p.errors.slice(0, 10).map((error: any) => <li key={error.line}>{t`第 ${error.line} 列：${t(error.message)}`}</li>)}</ul></div>}{(p.warnings || []).map((w: any, i: number) => <p className="notice" key={i}>{typeof w === 'string' ? t(w) : t`第 ${w.line} 列：${t(w.message)}`}</p>)}<details><summary>{t("查看逐組預覽")}</summary><DataTable rows={(p.rows || []).map((r: any) => ({ line: r.line, date: r.date, name: exerciseName(r.exercise), weight: r.weight, reps: r.reps, seconds: r.seconds, meters: r.meters, status: r.decision }))}/></details>{!p.requiredOptions?.length && !p.requiredMapping?.length && <form onSubmit={e => { e.preventDefault(); this.commitImport(e.currentTarget); }}><Field name="reviewAction" label={t("無法對應的組次")} value="skip" options={[["skip", t("略過這些組次")], ["add_as_new", t("另存為新組")]]}/>{p.errors?.length > 0 && <label className="checkbox"><input type="checkbox" name="skipErrors"/>{t("略過錯誤列，匯入其餘資料")}</label>}<div className="form-actions"><Button kind="primary" type="submit" disabled={this.state.busy}>{t("確認匯入")}</Button></div></form>}</>}</div>}</section>
 <section className="panel"><h2>{t("匯出訓練 CSV")}</h2><div className="button-row"><Button disabled={this.state.busy} onClick={this.exportCsv}><Icon name="download" size={16}/>{c("下載 Strength Level CSV", "Download Strength Level CSV", "Strength Level CSV をダウンロード")}</Button></div>{exported && <div data-export-result><p role="status">{t`可匯出 ${exported.report.summary.exportedSets} 組，略過 ${exported.report.summary.skippedSets} 組。`}</p>{(!!omitted.length || !!differences.size) && <><h3>{t("欄位差異")}</h3><ul>{omitted.map(item => <li key={item.kind + item.field}>{t(exportKinds[item.kind])} · {fieldLabel(item.field.slice(5))} · {t`${item.count} 筆`}</li>)}{Array.from(differences, ([code, count]) => <li key={code}>{t(exportDifferences[code])} · {t`${count} 筆`}</li>)}</ul></>}{!!exported.report.summary.skippedSets && <p>{t("待記錄、失敗或不完整的組次不會匯出。")}</p>}</div>}</section>
 </div> :
                this.state.tab === 'connections' ? <HealthConnections ctx={ctx} connections={this.state.connections} reload={this.load}/> :
                this.state.tab === 'sync' ? this.renderSync() :
                        <><SettingsHealthSources ctx={ctx}/><SettingsPreferences ctx={ctx}/><section className="panel"><h2>{t("教練資料權限")}</h2><form key={latestPreference(ctx.rows, 'ai_access')?.id + ':' + latestPreference(ctx.rows, 'ai_access')?.revision} onSubmit={async (e) => { e.preventDefault(); const d = new FormData(e.currentTarget); const old = latestPreference(ctx.rows, 'ai_access'); await ctx.write('preferences', { key: 'ai_access', disabledCategories: ['training', 'health', 'sleep', 'memory', 'analysis', 'nutrition', 'supplements', 'media', 'coach'].filter(k => !d.has(k)) }, old?.id); await ctx.sync(); ctx.toast(t("教練資料權限已儲存。")); }}>{[['training', t("訓練紀錄")], ['health', t("身體量測與生理")], ['sleep', t("睡眠")], ['memory', t("個人記憶")], ['analysis', t("既有分析與執行流程")], ['nutrition', t('飲食與營養')], ['supplements', t('保健食品')], ['media', t('圖片與影片附件')], ['coach', t('教練對話與收藏')]].map(([v, l]) => <label key={v} className="permission-row"><span>{l}</span><input name={v} type="checkbox" defaultChecked={!latestPreference(ctx.rows, 'ai_access')?.data.disabledCategories?.includes(v)}/></label>)}<div className="form-actions"><Button type="submit" kind="primary">{t("儲存權限")}</Button></div></form></section><SettingsAccountDeletion ctx={ctx} remove={this.props.deleteAccount}/><section className="panel"><h2>{t("第三方授權")}</h2><div className="button-row"><Button onClick={() => ctx.modal(t("第三方授權"), <ThirdPartyNotices/>)}>{t("查看授權內容")}</Button></div></section></>}
 </div>;
    }
}
