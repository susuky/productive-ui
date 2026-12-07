import * as React from 'react';
import type { UIContext } from '../lib/context.ts';
import { nativeBridge } from '../lib/api.ts';
import { dateTime,today } from '../lib/preferences.ts';
import {importPhysiologyInputs} from '../lib/physiology-profile.ts';
import { Button } from './ui.tsx';
import {useAppRelease} from '../lib/app-release.ts';
export function SamsungSleepConnection({ ctx }: { ctx: UIContext }) {
    const native=nativeBridge(),owner=ctx.user.id,release=useAppRelease(ctx.api);
    const [state,setState]=React.useState<any>(null),[busy,setBusy]=React.useState(''),[error,setError]=React.useState('');
    const alive=React.useRef(false),locked=React.useRef(false),latest=React.useRef(ctx);latest.current=ctx;
    const current=()=>alive.current&&latest.current.user.id===owner&&latest.current.repo===ctx.repo&&latest.current.privacyGeneration===ctx.privacyGeneration;
    const refresh=async()=>{if(!native?.getSamsungDataStatus)return;const value=await native.getSamsungDataStatus({userId:owner});if(current()&&value?.userProfile)await importPhysiologyInputs(ctx,value.userProfile,'samsung_health',today(),current);if(current())setState(value);};
    const [progress,setProgress]=React.useState<any>(null);
    React.useEffect(()=>{alive.current=true;let polling=false,wasSyncing=false;
        const report=(e:any)=>{if(current())setError(e.message);};
        void refresh().catch(report);
        const visible=()=>{if(!document.hidden)void refresh().catch(report);};
        const poll=async()=>{if(!native?.getSamsungDataStatus||document.hidden||polling)return;polling=true;
            try{const value=await native.getSamsungDataStatus({userId:owner,progressOnly:true});if(!current()||typeof value?.syncing!=='boolean')return;
                setProgress(value);if(wasSyncing&&!value.syncing){await refresh();if(current()&&!locked.current)setError('');}wasSyncing=value.syncing;
            }catch{/* The full status read and the active sync own their error messages. */}finally{polling=false;}};
        const timer=native?setInterval(()=>void poll(),2000):undefined;
        document.addEventListener('visibilitychange',visible);return()=>{alive.current=false;clearInterval(timer);document.removeEventListener('visibilitychange',visible);};},[owner,ctx.repo,ctx.privacyGeneration]);
    const run=async(action:'connect'|'sync'|'full'|'disconnect')=>{
        if(locked.current||progress?.syncing||!current())return;locked.current=true;setBusy(action);setError('');setProgress(null);setState((old:any)=>old?{...old,error:null}:old);
        try{
            if(action==='connect'){
                const result=await native.connectSamsungData({userId:owner});if(!current())return;
                if(!result.granted){setError('未允許讀取健康資料。請重新授權。');return;}
                const resultSync=await native.syncSamsungData({userId:owner,full:true});
                if(resultSync?.status==='unavailable')throw Error('請安裝或更新 Samsung Health。');
            }else if(action==='disconnect'){
                await native.disableSamsungData({userId:owner});if(!current())return;
                await ctx.api.request('/v1/connections/samsung_health_data/disconnect','POST',{deleteCopy:false});
            }else{
                const result=await native.syncSamsungData({userId:owner,full:action==='full'});
                if(result?.status==='unavailable')throw Error('請安裝或更新 Samsung Health。');
            }
            if(current()&&await ctx.sync()===false)throw Error('健康資料已上傳，雲端資料尚未更新到手機。請重試同步。');
        }catch(e:any){if(current())setError(e.message);}
        finally{if(current())await refresh().catch(e=>setError(e.message));locked.current=false;if(current()){setProgress(null);setBusy('');}}
    };
    const syncing=!!busy||(progress?.syncing??state?.syncing??false);
    const active=progress?.syncing?progress:state;
    const visibleError=syncing?'':error||state?.statusError||state?.error||state?.profileError||'';
    const policyError=/2003|Could not get policy/i.test(String(visibleError));
    const dnsError=/Unable to resolve host|No address associated with hostname/i.test(String(visibleError));
    const needsApp=!native||!native.getSamsungDataStatus||state?.sdkIncluded===false;
    const unavailable=state?.sdkIncluded&&state?.available===false;
    const authorised=state?.enabled&&state?.granted;
    const permissionLabels:Record<string,string>={sleep:'睡眠',spo2:'血氧',skin_temperature:'皮溫',steps:'步數',activity:'活動與熱量',heart_rate:'心率',body_composition:'身體組成',energy_score:'活力分數',user_profile:'個人基本資料'};
    const missing=state?.permissions?Object.keys(permissionLabels).filter(key=>state.permissions[key]!==true):[];
    const status=syncing?(active?.retrying?'重新連線中…':'同步中…'):needsApp?native?'需要更新手機 App':'請在手機 App 連接':!state?error?'讀取失敗':'讀取中…':unavailable?'未安裝 Samsung Health':state.statusError?'權限讀取失敗':!state.granted?state.enabled?'需要重新授權':'尚未授權':!state.enabled?'尚未連接':state.paused?'已暫停':(error||state.error)?'同步未完成':!state.lastSuccess?'尚未同步':state.records===0?'尚無健康資料':missing.length?'部分資料已同步':'已同步';
    return <section className="samsung-sleep-connection"><header><h2>Samsung Health</h2><span role="status">{status}</span></header>
        {needsApp?native?<a href={release.phoneUrl}>更新手機 App</a>:<><p className="health-connection-capabilities">在手機的 Training Atlas 開啟連線頁，按「連接 Samsung Health」。</p><details className="health-connection-manage"><summary>安裝或更新手機 App</summary><a className="btn" href={release.phoneUrl}>下載手機 App</a></details></>:unavailable?<a href="https://play.google.com/store/apps/details?id=com.sec.android.app.shealth" target="_blank" rel="noreferrer">安裝 Samsung Health</a>:state?<div className="button-row"><Button kind="primary" disabled={syncing} onClick={()=>void run(authorised?'sync':'connect')}>{syncing?'同步中…':authorised?state.resumable?'繼續同步':'立即同步':state.enabled?'重新授權':'連接 Samsung Health'}</Button>{authorised&&missing.length>0&&<Button disabled={syncing} onClick={()=>void run('connect')}>重新授權</Button>}</div>:error?<Button onClick={()=>{setError('');void refresh().catch(e=>setError(e.message));}}>重試</Button>:null}
        {syncing&&<><p aria-live="polite">{active?.retrying?`網路重新連線（${active.retrying}/3） · 已上傳 ${active.uploadedRecords||0} 筆`:`已上傳 ${active?.uploadedRecords||0} 筆`}{active?.totalRanges>0?` · 完成 ${active.completedRanges||0}/${active.totalRanges} 時段`:''}{active?.rangeStart&&active?.rangeEnd?<small>{dateTime(active.rangeStart,{dateStyle:'short',timeStyle:undefined})}–{dateTime(active.rangeEnd,{dateStyle:'short',timeStyle:undefined})}</small>:null}</p>{(active?.canCancel||state?.canCancel)&&<Button kind="text" disabled={active?.cancelling} onClick={async()=>{try{const result=await native.cancelSamsungData({userId:owner});if(current())setProgress(result);}catch(e:any){if(current())setError(e.message);}}}>{active?.cancelling?'暫停中…':'暫停同步'}</Button>}</>}
        {state?.lastSuccess&&<dl className="sync-stages"><div><dt>最近同步</dt><dd>{dateTime(state.lastSuccess)}</dd></div><div><dt>睡眠分期</dt><dd>{state.stageIntervals} 段</dd></div>{state.metricCounts&&Object.entries(state.metricCounts).filter(([key])=>key!=='sleep').map(([key,value])=><div key={key}><dt>{({...permissionLabels,distance:'距離',total_energy_kcal:'總消耗',active_energy_kcal:'活動消耗',weight:'體重',body_fat:'體脂'} as Record<string,string>)[key]||key}</dt><dd>{String(value)} 筆</dd></div>)}{state.from&&state.to&&<div><dt>讀取範圍</dt><dd>{dateTime(state.from,{dateStyle:'short',timeStyle:undefined})}–{dateTime(state.to,{dateStyle:'short',timeStyle:undefined})}</dd></div>}</dl>}
        {authorised&&state?.lastSuccess&&state.records===0&&<p>先在手機 Samsung Health 同步手錶，再按「立即同步」。</p>}
        {visibleError&&<p className="error-box" role="alert">{policyError?'Samsung Health 拒絕讀取權限（2003）。若 Data SDK 開發者模式已開啟，請重新啟動兩個 App 後再授權。':dnsError?'無法連線至 Training Atlas，請確認網路後重試。已上傳的資料會保留。':visibleError}</p>}
        <details open={!syncing&&(policyError||state?.statusError)?true:undefined}><summary>授權設定</summary>{authorised&&missing.length>0&&<p>尚未授權：{missing.map(key=>permissionLabels[key]).join('、')}</p>}<p>Samsung Health → 設定 → 關於 Samsung Health，連點版本號 10 次 → Developer mode (Samsung Health Data SDK) → 開啟 Developer Mode for Data Read。讀取資料不需 Client ID 或 Access Code。</p>{state?.enabled&&<div className="button-row"><Button disabled={syncing} onClick={()=>void run('full')}>同步近半年</Button><Button kind="text" disabled={syncing} onClick={()=>void run('disconnect')}>中斷連接</Button></div>}</details>
    </section>;
}
