import * as React from 'react';
import { id } from '../../../../packages/domain/types.ts';
import type { RecordRow } from '../../../../packages/domain/types.ts';
import { validateData } from '../../../../packages/domain/validate.ts';
import { gripKilograms, summarizeGrip, type GripTestSummary } from '../../../../packages/domain/grip-strength.ts';
import { localInZone, parseLocalTime, localTimeCandidates } from '../../../../packages/domain/preferences.ts';
import type { UIContext } from '../lib/context.ts';
import { getPreferences, today, dateTime } from '../lib/preferences.ts';
import { coachText as c } from '../lib/coach-copy.ts';
import { t } from '../lib/i18n.ts';
import { Button, ControlLabel, Empty } from './ui.tsx';
import { StrengthChart } from './StrengthChart.tsx';
import './GripStrength.css';

const sideLabel = (side: string) => side === 'left' ? c('左手', 'Left', '左手') : c('右手', 'Right', '右手');
const force = (kg: number | null | undefined, unit: string) => kg == null ? '—' : (unit === 'lb' ? kg / 0.45359237 : kg).toFixed(1);
const inputForce = (kg: number, unit: string) => String(Number((unit === 'lb' ? kg / 0.45359237 : kg).toFixed(8)));
const protocolText = (label: string) => label.replace(/dynamometer/g,c('握力計','Dynamometer','握力計')).replace(/pinch/g,c('捏力','Pinch','ピンチ力'));
const testRows = (ctx: UIContext, test: GripTestSummary) => ctx.rows.filter(r => r.kind === 'health' && r.userId === ctx.user.id && !r.deletedAt && test.sourceIds.includes(r.id));

export function GripForm({ ctx, rows = [], defaultDate, compact=false,focusReading=false,onSaved }: { ctx: UIContext; rows?: RecordRow[];defaultDate?:string;compact?:boolean;focusReading?:boolean;onSaved?:()=>void }) {
    const first = rows[0], initial = first?.data || {}, prefs = getPreferences();
    const previous = React.useMemo(() => summarizeGrip(ctx.rows, ctx.user.id, {asOf:defaultDate||today()}).measurements.at(-1)?.data, [ctx.rows, ctx.user.id, defaultDate]);
    const protocolDefaults = first?.data || previous || {};
    const timezone = initial.timezone || prefs.timezone;
    const testId = React.useRef(initial.testId || id());
    const identities = React.useRef(new Map<string, string>());
    const canonicalValues = React.useRef(new Map<string, number>());
    const initialUnit = prefs.weightUnit === 'lb' ? 'lb' : 'kg';
    const [unit, setUnit] = React.useState(initialUnit), [date, setDate] = React.useState(initial.date || defaultDate || today());
    const [clock, setClock] = React.useState(initial.measuredAt ? localInZone(initial.measuredAt, timezone).slice(11,16) : '');
    const [occurrence, setOccurrence] = React.useState('');
    const count = Math.max(compact?1:3, ...['left','right'].map(side => rows.filter(r => r.data.side === side).length));
    const [values, setValues] = React.useState<Record<string, string>>(() => {
        const out: Record<string, string> = {};
        for (const side of ['left','right']) rows.filter(r => r.data.side === side).sort((a,b) => (a.data.attempt || 1) - (b.data.attempt || 1)).forEach((r,i) => { const key = side + ':' + i; identities.current.set(key,r.id); const kg=gripKilograms(r.data.value,r.data.unit); canonicalValues.current.set(key,kg); out[key] = inputForce(kg,initialUnit); });
        return out;
    });
    const [attempts, setAttempts] = React.useState(count), [method, setMethod] = React.useState(protocolDefaults.method || 'dynamometer');
    const [device, setDevice] = React.useState(protocolDefaults.deviceLabel || ''), [handle, setHandle] = React.useState(protocolDefaults.handleSetting || '');
    const [posture, setPosture] = React.useState(protocolDefaults.measurementPoint || ''), [context, setContext] = React.useState(protocolDefaults.context || '');
    const [note, setNote] = React.useState(initial.note || ''), [busy, setBusy] = React.useState(false), [error, setError] = React.useState('');
    const firstReading = React.useRef<HTMLInputElement>(null);
    React.useEffect(() => { if (focusReading) firstReading.current?.focus(); }, [focusReading]);
    const locked = React.useRef(false), mounted = React.useRef(true), latest = React.useRef(ctx); latest.current = ctx;
    const scope = React.useRef({ owner: ctx.user.id, repo: ctx.repo, privacy: ctx.privacyGeneration });
    const current = () => mounted.current && latest.current.user.id === scope.current.owner && latest.current.repo === scope.current.repo && latest.current.privacyGeneration === scope.current.privacy && (!ctx.api.accountId || ctx.api.accountId === scope.current.owner);
    React.useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
    const save = async (event: React.FormEvent) => {
        event.preventDefault(); if (locked.current || !current()) return;
        locked.current = true; setBusy(true); setError('');
        const preservePendingWrite = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ''; };
        try {
            if (!ctx.writeBatch) throw Error(c('請重新載入後再儲存。','Reload before saving.','再読み込みしてから保存してください。'));
            const measuredAt = clock ? parseLocalTime(date + 'T' + clock, timezone, occurrence, initial.measuredAt) : undefined;
            const entries: Parameters<NonNullable<UIContext['writeBatch']>>[0] = [];
            let filled = 0;
            for (const side of ['left','right']) for (let i=0;i<attempts;i++) {
                const key = side + ':' + i, value = values[key] || '', existing = rows.find(r => r.id === identities.current.get(key));
                if (!value.trim()) { if (existing) entries.push({kind:'health',data:{},entityId:existing.id,remove:true,expectedRevision:existing.revision}); continue; }
                const entityId = identities.current.get(key) || id(); identities.current.set(key,entityId);
                const data = validateData('health', { ...existing?.data, schemaVersion:1, metric:'grip_strength', date, timezone, measuredAt,
                    precision: measuredAt ? 'timestamp' : 'date', value:canonicalValues.current.get(key) ?? gripKilograms(Number(value),unit), unit:'kg', side, provider:'manual', transport:'manual',
                    method:method.trim() || 'unknown', deviceLabel:device.trim(), handleSetting:handle.trim(), measurementPoint:posture.trim(), context:context.trim(),
                    testId:testId.current, attempt:i+1, note:note.trim(), manualInput:{value:Number(value),unit} });
                entries.push({kind:'health',data,entityId,expectedRevision:existing?.revision || 0}); filled++;
            }
            if (!filled) throw Error(c('請至少填寫一次握力。','Enter at least one grip reading.','握力を1回以上入力してください。'));
            if (!current()) return;
            window.addEventListener('beforeunload', preservePendingWrite);
            await ctx.writeBatch(entries);
            if (current()) { ctx.toast(c('握力已儲存','Grip saved','握力を保存しました')); onSaved?.();ctx.close(); }
        } catch (e: any) { if (current()) setError(e.message); }
        finally { window.removeEventListener('beforeunload', preservePendingWrite); locked.current=false; if (current()) setBusy(false); }
    };
    const timeField=<ControlLabel label={c('時間','Time','時刻')}><input type="time" value={clock} disabled={busy} onChange={e=>{setClock(e.target.value);setOccurrence('');}}/></ControlLabel>;
    return <form className={"grip-form"+(compact?" grip-quick-form":"")} onSubmit={save}>
        <div className="grip-form-top">
            <ControlLabel label={c('日期','Date','日付')}><input type="date" required max={today()} value={date} disabled={busy} onChange={e=>setDate(e.target.value)}/></ControlLabel>
            {!compact&&timeField}
            <ControlLabel label={c('單位','Unit','単位')}><select value={unit} disabled={busy} onChange={e=>{const next=e.target.value;setValues(v=>Object.fromEntries(Object.entries(v).map(([k,n])=>[k,n.trim()?inputForce(canonicalValues.current.get(k) ?? gripKilograms(Number(n),unit),next):''])));setUnit(next);}}><option value="kg">kg</option><option value="lb">lb</option></select></ControlLabel>
        </div>
        {clock && localTimeCandidates(date+'T'+clock,timezone).length>1 && <ControlLabel label={c('時段','Time occurrence','時刻の区分')}><select required value={occurrence} onChange={e=>setOccurrence(e.target.value)}><option value="">{c('選擇時段','Choose time','時刻を選択')}</option><option value="earlier">{c('較早','Earlier','早い方')}</option><option value="later">{c('較晚','Later','遅い方')}</option></select></ControlLabel>}
        <div className="grip-attempts"><span/><strong>{sideLabel('left')}</strong><strong>{sideLabel('right')}</strong>
            {Array.from({length:attempts},(_,i)=><React.Fragment key={i}><span>{i+1}</span>{['left','right'].map(side=><input key={side} aria-label={sideLabel(side)+' '+(i+1)} ref={i===0&&side==='left'?firstReading:undefined} type="number" min="0" max={unit==='lb'?1102.31:500} step="any" inputMode="decimal" placeholder="—" value={values[side+':'+i] || ''} disabled={busy} onChange={e=>{const key=side+':'+i,value=e.target.value;if(value.trim())canonicalValues.current.set(key,gripKilograms(Number(value),unit));else canonicalValues.current.delete(key);setValues(v=>({...v,[key]:value}));}}/>)}</React.Fragment>)}
        </div>
        <Button kind="text small" disabled={busy || attempts>=20} onClick={()=>setAttempts(n=>n+1)}>{c('新增一次','Add attempt','試行を追加')}</Button>
        <details open={!compact} className="grip-conditions"><summary>{compact?c('時間、量測條件與備註','Time, conditions and notes','時刻・測定条件・メモ'):c('量測條件與備註','Conditions and notes','測定条件・メモ')}</summary><div className="grip-protocol-fields">
            {compact&&timeField}
            <ControlLabel label={c('器材','Device','測定器')}><input maxLength={100} value={device} disabled={busy} onChange={e=>setDevice(e.target.value)}/></ControlLabel>
            <ControlLabel label={c('測法','Method','測定方法')}><select value={method} disabled={busy} onChange={e=>setMethod(e.target.value)}><option value="dynamometer">{c('握力計','Dynamometer','握力計')}</option><option value="pinch">{c('捏力','Pinch','ピンチ力')}</option>{!['dynamometer','pinch'].includes(method) && <option value={method}>{method}</option>}</select></ControlLabel>
            <ControlLabel label={c('握距／檔位','Handle setting','グリップ設定')}><input maxLength={100} value={handle} disabled={busy} onChange={e=>setHandle(e.target.value)}/></ControlLabel>
            <ControlLabel label={c('姿勢','Posture','姿勢')}><input maxLength={200} value={posture} disabled={busy} onChange={e=>setPosture(e.target.value)}/></ControlLabel>
            <ControlLabel label={c('測量時機','Timing','測定タイミング')}><input maxLength={100} list="grip-contexts" value={context} disabled={busy} onChange={e=>setContext(e.target.value)}/></ControlLabel>
        </div>
        <datalist id="grip-contexts"><option value={c('休息日','Rest day','休養日')}/><option value={c('訓練前','Before training','トレーニング前')}/><option value={c('訓練後','After training','トレーニング後')}/></datalist>
        <ControlLabel label={c('備註','Notes','メモ')}><textarea rows={2} maxLength={10000} value={note} disabled={busy} onChange={e=>setNote(e.target.value)}/></ControlLabel>
        </details>{error && <p role="alert" className="error-box">{t(error)}</p>}
        <div className="form-actions"><Button onClick={ctx.close} disabled={busy}>{c('取消','Cancel','キャンセル')}</Button><Button type="submit" kind="primary" disabled={busy}>{busy?c('儲存中…','Saving…','保存中…'):c('儲存','Save','保存')}</Button></div>
    </form>;
}

export function GripStrength({ ctx, from='', to='' }: {ctx:UIContext;from?:string;to?:string}) {
    const [protocol,setProtocol]=React.useState(''), [shown,setShown]=React.useState(30), [unit,setUnit]=React.useState(getPreferences().weightUnit==='lb'?'lb':'kg');
    const [error,setError]=React.useState(''),[busy,setBusy]=React.useState(false);
    const deleting = React.useRef(false);
    const all=React.useMemo(()=>summarizeGrip(ctx.rows,ctx.user.id,{asOf:today()}),[ctx.rows,ctx.user.id]);
    const selected=all.protocols.some(p=>p.key===protocol)?protocol:all.latest?.protocol || '';
    const data=React.useMemo(()=>summarizeGrip(ctx.rows,ctx.user.id,{from,to,protocol:selected,asOf:today()}),[ctx.rows,ctx.user.id,from,to,selected]);
    const latest=data.latest;
    React.useEffect(()=>{setProtocol('');setShown(30);setError('');},[ctx.user.id,ctx.repo,ctx.privacyGeneration]);
    const open=(test?:GripTestSummary)=>ctx.modal(test?c('編輯握力','Edit grip','握力を編集'):c('記錄握力','Record grip','握力を記録'),<GripForm ctx={ctx} rows={test?testRows(ctx,test):[]} defaultDate={to||today()} compact={!test}/>);
    const remove=(test:GripTestSummary)=>ctx.modal(c('刪除握力紀錄','Delete grip test','握力記録を削除'),<><p>{test.date} · {sideLabel('left')} {force(test.left?.bestKg,unit)} / {sideLabel('right')} {force(test.right?.bestKg,unit)} {unit}</p><div className="button-row"><Button onClick={ctx.close}>{c('取消','Cancel','キャンセル')}</Button><Button kind="danger" onClick={async()=>{if(deleting.current)return;deleting.current=true;setBusy(true);try{if(!ctx.writeBatch)throw Error(c('請重新載入後再儲存。','Reload before saving.','再読み込みしてから保存してください。'));await ctx.writeBatch(testRows(ctx,test).map(r=>({kind:'health',data:{},entityId:r.id,remove:true,expectedRevision:r.revision})));ctx.close();}catch(e:any){setError(e.message);ctx.close();}finally{deleting.current=false;setBusy(false);}}}>{c('刪除','Delete','削除')}</Button></div></>);
    const lines=['left','right'].map(side=>({id:side,name:sideLabel(side),points:data.daily.map(d=>({date:d.date,value:(side==='left'?d.leftKg:d.rightKg)==null?null:unit==='lb'?(side==='left'?d.leftKg!:d.rightKg!)/0.45359237:(side==='left'?d.leftKg:d.rightKg)}))}));
    return <section className="grip-page">
        <div className="grip-controls"><ControlLabel label={c('測量條件','Test conditions','測定条件')}><select value={selected} onChange={e=>{setProtocol(e.target.value);setShown(30);}}>{all.protocols.map(p=><option key={p.key} value={p.key}>{protocolText(p.label) || c('未指定條件','Unspecified conditions','条件未指定')}</option>)}{!all.protocols.length && <option value="">{c('尚未記錄','No records','記録がありません')}</option>}</select></ControlLabel><div className="grip-control-tail"><ControlLabel label={c('單位','Unit','単位')}><select value={unit} onChange={e=>setUnit(e.target.value)}><option value="kg">kg</option><option value="lb">lb</option></select></ControlLabel><Button className="grip-coach-btn" onClick={()=>ctx.ask({metric:'grip_strength',from:from || all.measurements[0]?.data.date,to:to || today()},c('請分析我的左右手握力趨勢與差距，依器材、測法與測量時機比較，並結合近期硬舉、疲勞與恢復紀錄。','Analyze my left and right grip trends and asymmetry within comparable measurement conditions, alongside recent deadlifts, fatigue and recovery.','左右の握力の推移と差を同じ測定条件で比較し、最近のデッドリフト・疲労・回復も合わせて分析してください。'))}>{c('問教練','Ask coach','コーチに相談')}</Button></div></div>
        {error && <p className="error-box" role="alert">{t(error)}</p>}
        {!data.tests.length?<Empty title={c('這個期間沒有握力紀錄','No grip tests in this period','この期間の握力記録はありません')} action={<Button kind="primary" onClick={()=>open()}>{c('記錄握力','Record grip','握力を記録')}</Button>}/>:<>
            <div className="grip-latest">{(['left','right'] as const).map(side=><div key={side}><span>{sideLabel(side)}</span><strong>{force(latest?.[side]?.bestKg,unit)} <small>{unit}</small></strong><span>{c('本次最佳','Test best','今回の最高値')} · {latest?.date}</span>{latest?.[side] && <small>{c('平均','Mean','平均')} {force(latest[side]!.meanKg,unit)} · {latest[side]!.attempts} {c('次','attempts','回')}</small>}</div>)}<div><span>{c('左右差距','Asymmetry','左右差')}</span><strong>{latest?.asymmetryPercent==null?'—':latest.asymmetryPercent.toFixed(1)+'%'}</strong><span>{latest?.differenceKg==null?'—':latest.differenceKg===0?c('相同','Equal','同じ'):sideLabel(latest.differenceKg>0?'right':'left')+' +'+force(Math.abs(latest.differenceKg),unit)+' '+unit}</span><small>{c('最佳值差 ÷ 較強手','Best-value gap / stronger hand','最高値の差 ÷ 強い側')}</small></div></div>
            <div className="grip-history"><table><thead><tr><th>{c('日期','Date','日付')}</th><th>{sideLabel('left')}</th><th>{sideLabel('right')}</th><th>{c('差距','Gap','差')}</th><th>{c('操作','Actions','操作')}</th></tr></thead><tbody>{data.tests.slice().reverse().slice(0,shown).map(test=><tr key={test.id+test.protocol+test.date}><th><time>{test.date}</time>{test.measuredAt.includes('T') && <small>{dateTime(test.measuredAt,{dateStyle:undefined,timeStyle:'short'})}</small>}</th><td><span className="grip-mobile-label" aria-hidden="true">{sideLabel('left')}</span>{force(test.left?.bestKg,unit)}<small>{test.left?.attempts || 0} {c('次','attempts','回')}</small></td><td><span className="grip-mobile-label" aria-hidden="true">{sideLabel('right')}</span>{force(test.right?.bestKg,unit)}<small>{test.right?.attempts || 0} {c('次','attempts','回')}</small></td><td><span className="grip-mobile-label" aria-hidden="true">{c('差距','Gap','差')}</span>{test.asymmetryPercent==null?'—':test.asymmetryPercent.toFixed(1)+'%'}</td><td className="grip-row-actions"><Button kind="text small" onClick={()=>open(test)}>{c('編輯','Edit','編集')}</Button><Button kind="text small" disabled={busy} onClick={()=>remove(test)}>{c('刪除','Delete','削除')}</Button></td></tr>)}</tbody></table></div>
            <div className="panel"><h2>{c('每日最佳握力','Daily best grip','日ごとの最高握力')}</h2><StrengthChart lines={lines} unit={unit} label={c('左右手握力趨勢','Left and right grip strength','左右の握力推移')} from={from || data.daily[0]?.date || today()} to={to || data.daily.at(-1)?.date || today()}/></div>
            {data.tests.length>shown && <Button kind="text" onClick={()=>setShown(n=>n+30)}>{c('顯示更多','Show more','さらに表示')}</Button>}
        </>}
    </section>;
}

import './GripLayout.css';
