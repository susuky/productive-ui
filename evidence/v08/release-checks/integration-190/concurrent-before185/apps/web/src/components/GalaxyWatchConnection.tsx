import {watchCoverage,hasPassiveHrv,type RecordingWindow} from '../../../../packages/domain/watch-coverage.ts';
import { SamsungSleepConnection } from './SamsungSleepConnection.tsx';
import * as React from 'react';
import type { UIContext } from '../lib/context.ts';
import {importPhysiologyInputs} from '../lib/physiology-profile.ts';
import { nativeBridge } from '../lib/api.ts';
import { dateTime, getPreferences, today } from '../lib/preferences.ts';
import { exportGalaxyRaw, type GalaxyRawFormat } from '../lib/galaxy-watch-export.ts';
import { healthSourceKey } from '../lib/health-provenance.ts';
import { Button } from './ui.tsx';
import { GalaxyWatchSignals } from './GalaxyWatchSignals.tsx';
import { t } from '../lib/i18n.ts';
import {useAppRelease} from '../lib/app-release.ts';
import {WatchUpdate,WatchUpdateSetup} from './WatchUpdate.tsx';
import {coachText as c} from '../lib/coach-copy.ts';

type Tracker = { name: string; supported: boolean; lastSampleAtMs?: number; totalCount?: number; validCount?: number; error?: string };
type Watch = {
    bindingPending?:boolean; bindingError?:string; heartRateSource?:string; validIbiCount?:number; pendingBytes?:number; freeBytes?:number;
    watchId: string; deviceName?: string; appVersion?:string; appVersionCode?:number; reachable: boolean; paired: boolean; otherOwner?: boolean;
    lastHeartRateBpm?: number; lastHeartRateAtMs?: number; lastIbiMs?: number; lastIbiAtMs?: number;
    phonePending?: number; waitingAck?: number; failed?: number; lastReceivedAtMs?:number; lastUploadAtMs?: number; lastError?: string;
    sdkState?: string; recording?: boolean; offBody?: boolean; mode?: string; preferredMode?: string; lastSampleAtMs?: number; updatedAtMs?: number;
    pendingChunks?: number; unownedChunks?: number; trackers?: Tracker[];
};
type Profile = { age: number; heightCm: number; weightKg: number; gender: number };
type Phone = {
    enabled: boolean; watchId: string; watches: Watch[]; phonePending?: number; failed?: number; waitingAck?: number;
    lastReceivedAtMs?:number; lastUploadAtMs?: number; lastError?: string; layerError?: string; biaProfile?: Profile;
};
type Props = {
    standalone?:boolean; ctx: UIContext; server?: { watchId?: string; status?: string; last_success?: string }; whoopProfile?: { heightMeters?: number; weightKilograms?: number };
    reload: () => Promise<void>; disconnect: (remove: boolean) => Promise<void>;
};
const trackerLabels: Record<string, string> = {
    HEART_RATE_CONTINUOUS: '心率與搏間期', ACCELEROMETER_CONTINUOUS: '加速度', PPG_CONTINUOUS: '光體積描記（PPG）',
    SKIN_TEMPERATURE_CONTINUOUS: '皮膚溫度', SKIN_TEMPERATURE_ON_DEMAND: '單次皮膚溫度', SPO2_ON_DEMAND: '血氧',
    ECG_ON_DEMAND: '心電圖', BIA_ON_DEMAND: '身體組成', MF_BIA_ON_DEMAND: '多頻阻抗', SWEAT_LOSS: '跑步汗水流失量',
};
const modeName = (mode?: string) => mode === 'low_power' ? c('日常監測','Daily monitoring','日常のモニタリング') : mode === 'continuous' ? t('全訊號研究') : t(trackerLabels[mode || ''] || mode || '');
function shownTime(ms?: number) { return ms && Number.isFinite(ms) ? dateTime(new Date(ms)) : '—'; }

type GalaxyWindow = RecordingWindow & {
    windowStartAt: string; status: 'usable' | 'insufficient'; reasons: string[]; coverageRatio: number; validRatio: number; restSuitability?:string;
    passiveHrv?:NonNullable<RecordingWindow['passiveHrv']>&{reasons?:string[];measuredAt?:string|null;rawIbiCount?:number;sdkNormalIbiCount?:number};
};
const qualityReason: Record<string, string> = {
    recording_session_changed: '跨越兩段錄製', unknown_measurement_clock: '缺少量測時間來源',
    off_body: '手錶離腕', movement: '動作干擾', conflicting_data_point: '同時刻的樣本不一致', overlapping_ibi_blocks: '搏間期時段重疊',
    unknown_batch_timing: '缺少批次取樣時間', unresolved_batch_timing: '無法還原批次時序', incomplete_sdk_batch_points: '批次取樣不完整',
    insufficient_coverage: '涵蓋時間不足', insufficient_valid_ibi: '有效搏間期比例偏低', insufficient_pairs: '有效相鄰搏數不足',
    measurement_gap: '取樣中斷', inconsistent_ibi_duration: '搏間期總時長不符', no_usable_ibi_sequence: '缺少有效搏間期',
};
/** The background result owns its own diagnostics; acquisition fields also serve nightly analysis. */
export function GalaxyWindowSamples({rows}:{rows:GalaxyWindow[]}) {
    return <details><summary>{t('最近 6 段取樣')}</summary><ul className="galaxy-trackers">{rows.slice(0,6).map(w => {
        const passive=w.passiveHrv,usable=hasPassiveHrv(w),at=usable&&passive?.measuredAt?passive.measuredAt:w.windowStartAt;
        const reasons=(passive?.reasons||[]).map(reason=>t(qualityReason[reason]||reason));
        return <li key={w.windowStartAt}><span><time dateTime={at}>{dateTime(at)}</time>
            <small>{c('心率涵蓋率','Heart rate coverage','心拍数のカバー率')} {Math.round((w.heartCoverageRatio||0)*100)}%
                {typeof passive?.sdkNormalIbiCount==='number'&&typeof passive.rawIbiCount==='number'&&<> · {c('SDK 正常搏間期','SDK-normal intervals','SDK 正常心拍間隔')} {passive.sdkNormalIbiCount}/{passive.rawIbiCount}</>}</small></span>
            <span>{usable?'HRV '+passive!.value!.toFixed(1)+' ms':passive?(reasons.join('、')||c('本段無背景 HRV','No background HRV in this segment','この区間の背景 HRV はありません')):c('尚無背景分析','No background analysis yet','背景の解析はまだありません')}
                {passive&&<small>{usable&&<>{c('背景有效片段估算','Background segment estimate','背景の有効区間から推定')} · </>}{c('有效相鄰搏數','Valid adjacent beat pairs','有効な隣接心拍ペア')} {passive.validPairCount}</small>}</span></li>;
    })}</ul></details>;
}

export function GalaxyWindowQuality({ ctx, watchId, lastUpload }: { ctx: UIContext; watchId: string; lastUpload: number }) {
    const [open, setOpen] = React.useState(false);
    const [range,setRange]=React.useState(()=>({from:Date.now()-86400000,to:Date.now()}));
    const [rows, setRows] = React.useState<GalaxyWindow[]|null>(null), [loading, setLoading] = React.useState(false), [error, setError] = React.useState('');
    React.useEffect(() => {
        if (!open) return;
        const controller = new AbortController();
        setLoading(true); setError(''); setRows(null);
        const to=Math.floor(Date.now()/300000)*300000,from=to-86400000;
        setRange({from,to});
        const query = new URLSearchParams({ watchId, from:new Date(from).toISOString(),to:new Date(to).toISOString(),limit:'500' });
        void ctx.api.request('/v1/health/galaxy-watch/windows?' + query, 'GET', undefined, { signal: controller.signal })
            .then(result => { if (!controller.signal.aborted) setRows(result.windows); })
            .catch(e => { if (!controller.signal.aborted) setError(e.message || t('讀取失敗')); })
            .finally(() => { if (!controller.signal.aborted) setLoading(false); });
        return () => controller.abort();
    }, [ctx.api, open, watchId, lastUpload]);
    const coverage=React.useMemo(()=>watchCoverage(rows||[],range.from,range.to),[rows,range]);
    return <details className="health-connection-manage" onToggle={e => setOpen(e.currentTarget.open)}><summary>{t('全天記錄與 HRV 品質')}</summary>
        {error ? <p role="alert" className="error-box">{error}</p> : loading||!rows ? <p role="status">{t('讀取中…')}</p> : <>
            <dl className="galaxy-coverage-facts"><div><dt>{t('24 小時心率涵蓋率')}</dt><dd>{Math.round(coverage.heartCoverage*100)}%</dd></div><div><dt>{t('可用 HRV')}</dt><dd>{coverage.usableHrvWindows}<small> / 288</small></dd></div><div><dt>{t('最長記錄中斷')}</dt><dd>{Math.round(coverage.largestGapMinutes)}<small> min</small></dd></div></dl>
            <svg className="galaxy-coverage-strip" viewBox="0 0 288 12" preserveAspectRatio="none" role="img" aria-label={t('近 24 小時記錄：綠色為可用 HRV，黃色為心率，紅色為離腕，空白為記錄中斷')}>
                <rect aria-hidden="true" width="288" height="12" fill="var(--line)"/>
                {coverage.cells.map(cell=><rect aria-hidden="true" key={cell.start} x={(cell.start-range.from)/300000} width={(cell.end-cell.start)/300000} height="12" fill={cell.offBodyMs>0?'var(--danger)':cell.hrv?'var(--accent)':cell.heart>0?'var(--warning)':'var(--line)'}><title>{dateTime(new Date(cell.start))+' · '+(cell.offBodyMs>0?t('離腕'):cell.estimatedHrv?'Atlas HRV 估算':cell.hrv?t('HRV 可用'):cell.heart>0?t('心率已記錄'):t('記錄中斷'))}</title></rect>)}
            </svg><div className="galaxy-coverage-legend"><span><i style={{background:'var(--accent)'}}/>{t('HRV 可用')}</span><span><i style={{background:'var(--warning)'}}/>{t('心率')}</span><span><i style={{background:'var(--danger)'}}/>{t('離腕')}</span></div><div className="galaxy-coverage-labels"><time>{dateTime(new Date(range.from),{dateStyle:'short',timeStyle:'short'})}</time><time>{dateTime(new Date(range.to),{dateStyle:'short',timeStyle:'short'})}</time></div>
            {coverage.offBodyHours>0&&<p>{t('離腕')} {Math.round(coverage.offBodyHours*60)} min</p>}
            {rows.length===0?<p>{c('尚無背景取樣資料','No background samples yet','背景のサンプルはまだありません')}</p>:<GalaxyWindowSamples rows={rows}/>}
        </>}
    </details>;
}

export function GalaxyWatchConnection({ ctx, server, whoopProfile, reload, disconnect, standalone=false }: Props) {
    const native = nativeBridge(), userId = ctx.user.id;
    const [showSignals,setShowSignals]=React.useState(false);
    const [phone, setPhone] = React.useState<Phone | null>(null), [selected, setSelected] = React.useState('');
    const [busy, setBusy] = React.useState(''), [error, setError] = React.useState(''), [discoveryError, setDiscoveryError] = React.useState('');
    const [first, setFirst] = React.useState(today), [last, setLast] = React.useState(today), [format, setFormat] = React.useState<GalaxyRawFormat>('ndjson');
    const life = React.useRef<AbortController | null>(null), locked = React.useRef(false);
    const refresh = React.useCallback(async (signal: AbortSignal) => {
        if (!native) return;
        try {
            const result: Phone = await native.getGalaxyWatchStatus({ userId });
            if (!signal.aborted) {
                if(result.biaProfile)await importPhysiologyInputs(ctx,result.biaProfile,'galaxy_watch_bia',today(),()=>!signal.aborted);
                if (!signal.aborted) { setPhone(result); setDiscoveryError(''); }
            }
        } catch (failure: any) {
            if (!signal.aborted) setDiscoveryError(failure.message || t('無法讀取手錶狀態'));
        }
    }, [native, userId]);
    React.useEffect(() => {
        const controller = new AbortController(); life.current = controller;
        let running = false;
        const update = async () => {
            if (running || controller.signal.aborted || document.visibilityState === 'hidden') return;
            running = true;
            try { await refresh(controller.signal); } finally { running = false; }
        };
        void update();
        const timer = native ? window.setInterval(update, 15000) : undefined;
        document.addEventListener('visibilitychange', update);
        return () => { controller.abort(); window.clearInterval(timer); document.removeEventListener('visibilitychange', update); };
    }, [refresh, native]);
    async function run(key: string, action: (signal: AbortSignal) => Promise<void>) {
        const signal = life.current?.signal;
        if (locked.current || !signal || signal.aborted) return;
        locked.current = true; setBusy(key); setError('');
        try { await action(signal); }
        catch (e: any) { if (!signal.aborted) setError(e.message || t('請重試')); }
        finally {
            if (!signal.aborted) {
                locked.current = false; setBusy('');
                if (key !== 'export') { await refresh(signal); if (!signal.aborted) await reload(); }
            }
        }
    }

    const watches = phone?.watches || [];
    const watch = watches.find(x => x.watchId === selected) || watches.find(x => x.watchId === phone?.watchId)
        || watches.find(x => x.reachable) || watches[0];
    const enabled = server?.status === 'connected';
    const same = !!watch && enabled && server?.watchId === watch.watchId && phone?.enabled && phone.watchId === watch.watchId;
    const paired = Boolean(same && watch?.paired);
    const state = !native ? (enabled ? '帳號已配對' : '使用 Android App 配對') : !phone ? (discoveryError ? '無法讀取' : '讀取中…')
        : !watch ? (phone.layerError ? 'Wear OS 無法使用' : '尚未偵測到手錶') : !watch.reachable ? '手錶離線'
        : watch.bindingError ? '配對未完成' : watch.bindingPending ? '等待手錶確認' : paired ? '已連接' : same ? '等待手錶確認' : '可配對';
    const trackers = Array.isArray(watch?.trackers) ? watch.trackers : [];
    const ownedRows = ctx.rows.filter(row => !row.deletedAt && row.userId === userId && row.kind === 'health');
    const dataWatch = watch?.watchId || server?.watchId;
    const queue = watch || phone;
    const direct = ownedRows.filter(row => row.data.provider === 'galaxy_watch'
        && (!dataWatch || (row.data.watchId || row.data.originDevice?.id) === dataWatch));
    const latest = (metric: string) => direct.filter(row => row.data.metric === metric).sort((a, b) =>
        String(b.data.measuredAt || b.data.date).localeCompare(String(a.data.measuredAt || a.data.date)))[0];
    const values = ['hrv', 'heart_rate', 'spo2', 'skin_temperature'].map(metric => latest(metric)).filter(Boolean);
    const labels: Record<string, string> = { hrv: 'HRV', heart_rate: '心率', spo2: '血氧', skin_temperature: '皮膚溫度' };
    const date = getPreferences().timezone;
    const upload = Math.max(queue?.lastUploadAtMs || 0, (!dataWatch || dataWatch === server?.watchId) ? Date.parse(server?.last_success || '') || 0 : 0);
    const pair = async (claimUnowned = false, biaProfile?: Profile, preferredMode?: string) => {
        if (!watch) return;
        await native.pairGalaxyWatch({ userId, watchId: watch.watchId, claimUnowned, biaProfile, preferredMode });
    };
    const weight = ownedRows.filter(r => r.data.metric === 'weight' && r.data.unit === 'kg' && Number.isFinite(r.data.value))
        .sort((a, b) => String(b.data.measuredAt || b.data.date).localeCompare(String(a.data.measuredAt || a.data.date)))[0]?.data.value;
    const hasBia = trackers.some(x => x.supported && x.name.includes('BIA'));
    const saveProfile = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault(); const data = new FormData(e.currentTarget);
        const profile={age:Number(data.get('age')),heightCm:Number(data.get('heightCm')),weightKg:Number(data.get('weightKg')),gender:Number(data.get('gender')),ageAsOf:today()};
        void run('profile', async signal => {
            await pair(false,profile);
            if(!signal.aborted)await importPhysiologyInputs(ctx,profile,'galaxy_watch_bia',today(),()=>!signal.aborted,true);
        });
    };
    const dlRow = (name: string, value: React.ReactNode) => <div><dt>{t(name)}</dt><dd>{value}</dd></div>;

    return <section className="panel health-connection galaxy-connection" aria-labelledby="galaxy-watch-heading">
        <header className="health-connection-heading"><h2 id="galaxy-watch-heading">{standalone?t('連線狀態'):'Galaxy Watch'}</h2>
            <span className={'pill' + (paired && watch?.reachable ? ' accent' : '')}>{t(state)}</span></header>
        {watch?.bindingError && <p className="error-box" role="alert">{watch.bindingError}</p>}
        {error && <p className="error-box" role="alert">{t(error)}</p>}
        {(discoveryError || phone?.layerError) && <p className="error-box" role="status">{t(discoveryError || phone?.layerError || '')}</p>}
        {watches.length > 1 ? <label className="field">{t('手錶')}<select aria-label={t('手錶')} value={watch?.watchId || ''} onChange={e => setSelected(e.target.value)}>
            {watches.map(w => <option key={w.watchId} value={w.watchId}>{w.deviceName || 'Galaxy Watch'} · {w.watchId.slice(-4)}</option>)}</select></label>
            : watch && <p className="galaxy-device-name">{watch.deviceName || 'Galaxy Watch'}</p>}
        {native && <div className="button-row"><Button kind={!watch?'primary':''} disabled={!!busy} onClick={()=>void run('detect',signal=>refresh(signal))}>{t(busy==='detect'?'偵測中…':'重新偵測')}</Button>
            <Button kind="text" onClick={()=>ctx.modal(t('連接 Galaxy Watch'),<GalaxyWatchSetup api={ctx.api}/>)}>{t('配對方式')}</Button></div>}
        {!watch && !enabled && <p className="health-connection-capabilities">{t('在手錶開啟 Training Atlas，再於手機 App 重新偵測。')}</p>}
        {!native && <Button kind={enabled?'text':'primary'} onClick={()=>ctx.modal(t('連接 Galaxy Watch'),<GalaxyWatchSetup api={ctx.api}/>)}>{t('配對方式')}</Button>}
        {paired && watch && <dl className="galaxy-facts">
            {dlRow(watch.reachable ? '記錄狀態' : '上次回報', t(watch.offBody ? '離腕，監測已暫停' : watch.recording === true ? '記錄中' : watch.recording === false ? '已停止' : '尚未回報') + (watch.recording && watch.mode ? ' · ' + modeName(watch.mode) : ''))}
            {watch.appVersion && dlRow('手錶版本', <>{watch.appVersion + (watch.appVersionCode ? ' (' + watch.appVersionCode + ')' : '')} <Button kind="text small" onClick={()=>ctx.modal(c('更新手錶','Update watch','時計を更新'),<WatchUpdate ctx={ctx} watchId={watch.watchId} installedVersion={watch.appVersion} installedVersionCode={watch.appVersionCode}/>)}>{c('更新','Update','更新')}</Button></>)}
            {dlRow('最後取樣', shownTime(watch.lastSampleAtMs))}
            {dlRow('手機收到',shownTime(watch.lastReceivedAtMs))}
            {!!watch.lastHeartRateBpm && dlRow(watch.heartRateSource==='android'?'Android 心率':'Samsung 心率', <>{watch.lastHeartRateBpm} bpm <small>{shownTime(watch.lastHeartRateAtMs)}</small></>)}
            {!!watch.lastIbiMs && dlRow('最近有效搏間期', <>{watch.lastIbiMs} ms <small>{shownTime(watch.lastIbiAtMs)}</small></>)}
            {dlRow('手錶待確認', watch.pendingChunks ?? '—')}
            {dlRow('手機待上傳', queue?.phonePending ?? '—')}
        </dl>}
        {(enabled || upload > 0) && <p className="health-connection-last">{t('最後上傳')} <span>{upload ? shownTime(upload) : t('尚未上傳')}</span></p>}
        {(queue?.waitingAck || 0) > 0 && <p className="health-connection-last">{t('等待回傳確認')} · {queue?.waitingAck}</p>}
        {(queue?.failed || 0) > 0 && <p className="error-box" role="status">{t('上傳失敗的檔案')} · {queue?.failed}</p>}
        {queue?.lastError && <p className="error-box" role="status">{t(queue.lastError)}</p>}
        {values.length > 0 && <details className="health-connection-manage"><summary>最近量測</summary><div className="whoop-synced-metrics">{values.map(row => <button key={row.data.metric} type="button"
            onClick={() => ctx.goto('/body/vitals?metric=' + row.data.metric + '&source=' + encodeURIComponent(healthSourceKey(row.data)) + '&days=all')}>
            <span>{t(labels[row.data.metric])}<small>{row.data.measuredAt ? dateTime(row.data.measuredAt) : row.data.date}</small></span>
            <strong>{Number(Number(row.data.value).toFixed(1))} <small>{row.data.unit}</small></strong></button>)}</div></details>}
        {dataWatch && (direct.length > 0 || server?.watchId === dataWatch) && <GalaxyWindowQuality ctx={ctx} watchId={dataWatch} lastUpload={upload}/>}
        {native && watch && <div className="button-row">
            {(!paired || !!watch.bindingError) && <Button kind="primary" disabled={!!busy || !watch.reachable} onClick={() => void run('pair', () => pair())}>
                {t(watch.otherOwner ? '改配對到這個帳號' : '配對到這個帳號')}</Button>}
            {same && <Button kind={paired ? 'primary' : ''} disabled={!!busy} onClick={() => void run('sync', async signal => {
                await native.syncGalaxyWatch({ userId }); if (!signal.aborted&&await ctx.sync()===false) throw Error('健康資料已上傳，雲端資料尚未更新到手機。請重試同步。'); if (!signal.aborted) await ctx.refresh();
            })}>{t(busy === 'sync' ? '同步中…' : '立即同步')}</Button>}
            {paired && (watch.unownedChunks || 0) > 0 && <Button disabled={!!busy || !watch.reachable} onClick={() => {
                if (confirm(t('將手錶上未指定帳號的紀錄匯入目前帳號？'))) void run('claim', () => pair(true));
            }}>{t('匯入未綁定紀錄')} ({watch.unownedChunks})</Button>}
        </div>}
        {dataWatch&&<><div className="button-row"><Button onClick={()=>setShowSignals(value=>!value)}>{t(showSignals?'收合訊號':'查看訊號')}</Button></div>{showSignals&&<GalaxyWatchSignals ctx={ctx} watchId={dataWatch}/>}</>}
        {paired && watch && <details className="health-connection-manage"><summary>{t('感測器與記錄設定')}</summary>
            <dl className="galaxy-facts">{dlRow('Samsung SDK', t(watch.sdkState || '尚未回報'))}{dlRow('手錶回報時間', shownTime(watch.updatedAtMs))}
                {dlRow('待傳資料',((watch.pendingBytes||0)/1048576).toFixed(1)+' MB')}{dlRow('手錶可用空間',((watch.freeBytes||0)/1048576).toFixed(0)+' MB')}</dl>
            <label className="field">{t('下次連續記錄')}<select aria-label={t('下次連續記錄')} value={watch.preferredMode || 'low_power'} disabled={!!busy || !watch.reachable}
                onChange={e => { const choice = e.target.value; void run('mode', () => pair(false, undefined, choice)); }}>
                <option value="low_power">{c('日常監測','Daily monitoring','日常のモニタリング')}</option><option value="continuous">{t('全訊號研究')}</option></select></label>
            {trackers.length > 0 && <ul className="galaxy-trackers">{trackers.map(track => <li key={track.name}>
                <span>{t(trackerLabels[track.name] || track.name)}{track.lastSampleAtMs ? <small>{shownTime(track.lastSampleAtMs)}</small> : null}</span>
                <span>{track.error || (!track.supported ? t('裝置不支援') : track.totalCount ? (track.validCount ?? 0) + ' / ' + track.totalCount + ' ' + t('筆有效') : t('尚未取樣'))}</span>
            </li>)}</ul>}
        </details>}
        {paired && hasBia && <details className="health-connection-manage"><summary>{t('身體組成設定')}</summary>
            <form className="galaxy-inputs" key={JSON.stringify(phone?.biaProfile) || 'initial'} onSubmit={saveProfile}>
                <label className="field">{t('年齡')}<input name="age" type="number" min="0" max="200" step="1" required defaultValue={phone?.biaProfile?.age}/></label>
                <label className="field">{t('生理性別')}<select aria-label={t('生理性別')} name="gender" required defaultValue={phone?.biaProfile?.gender ?? ''}><option value="">{t('選擇')}</option>
                    <option value="0">{t('女')}</option><option value="1">{t('男')}</option></select></label>
                <label className="field">{t('身高')} (cm)<input name="heightCm" type="number" min="20" max="300" step="any" required defaultValue={phone?.biaProfile?.heightCm ?? (whoopProfile?.heightMeters ? Math.round(whoopProfile.heightMeters * 1000) / 10 : '')}/></label>
                <label className="field">{t('體重')} (kg)<input name="weightKg" type="number" min="2" max="500" step="any" required defaultValue={phone?.biaProfile?.weightKg ?? weight ?? whoopProfile?.weightKilograms}/></label>
                <Button type="submit" disabled={!!busy || !watch?.reachable}>{t('傳到手錶')}</Button>
            </form></details>}
        <details className="health-connection-manage"><summary>{t('匯出原始資料')}</summary>
            <div className="galaxy-inputs"><label className="field">{t('開始日期')}<input type="date" value={first} max={last} onChange={e => setFirst(e.target.value)}/></label>
                <label className="field">{t('結束日期')}<input type="date" value={last} min={first} onChange={e => setLast(e.target.value)}/></label>
                <label className="field">{t('格式')}<select aria-label={t('格式')} value={format} onChange={e => setFormat(e.target.value as GalaxyRawFormat)}>
                    <option value="ndjson">NDJSON</option><option value="csv">CSV</option></select></label>
                <span className="galaxy-zone">{date}</span></div>
            <div className="button-row"><Button disabled={!!busy || !first || !last || first > last} onClick={() => void run('export', signal => exportGalaxyRaw(ctx, first, last, date, format, false, signal, dataWatch))}>{t('下載')}</Button>
                {native && <Button disabled={!!busy || !first || !last || first > last} onClick={() => void run('export', signal => exportGalaxyRaw(ctx, first, last, date, format, true, signal, dataWatch))}>{t('分享檔案')}</Button>}</div>
        </details>
        {enabled && <details className="health-connection-manage"><summary>{t('管理連接')}</summary><div className="button-row">
            <Button kind="small danger" disabled={!!busy} onClick={() => void run('disconnect', () => disconnect(false))}>{t('斷開連接')}</Button>
            <Button kind="small danger" disabled={!!busy} onClick={() => void run('disconnect', () => disconnect(true))}>{t('斷開並移除副本')}</Button>
        </div></details>}
        <SamsungSleepConnection ctx={ctx}/>
    </section>;
}

export function GalaxyWatchSetup({api}:{api?:UIContext['api']}={}) {
    const release=useAppRelease(api);
    return <div className="galaxy-setup">
        <ol>
            <li>在手機開啟 Galaxy Wearable，確認手錶已連接。</li>
            <li>在手錶開啟 Training Atlas，再到手機 Training Atlas 的連線頁按「重新偵測」。</li>
            <li>選擇手錶，按「配對到這個帳號」。顯示「已連接」後，按「立即同步」讀取手錶資料。</li>
            <li>手錶日常監測會自動記錄心率與 HRV；運動時按「開始活動」。</li>
        </ol>
        <details className="health-connection-manage"><summary>安裝或更新 App</summary>
            <a className="btn" href={release.phoneUrl}>下載手機 App</a>
            <p>已支援 App 內更新的手錶，在連線頁的「手錶版本」按「更新」。首次安裝或舊版升級：</p>
            <WatchUpdateSetup watchUrl={release.watchUrl}/>
            <details><summary>Samsung 感測器設定</summary><p>手錶「設定 → 應用程式 → Health Sensor Service」，連點標題約 10 次，開啟版本下方的 Developer mode。</p></details>
        </details>
    </div>;
}
