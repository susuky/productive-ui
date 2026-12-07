import * as React from 'react';
import type {UIContext} from '../lib/context.ts';
import {nativeBridge} from '../lib/api.ts';
import {PHONE_APK_URL,WEAR_APK_URL} from '../lib/app-release.ts';
import {Button} from './ui.tsx';
import {coachText as c} from '../lib/coach-copy.ts';

type UpdateStatus={watchId:string;protocol:number;supported:boolean;state:string;reachable?:boolean;installedVersionCode?:number;installedVersion?:string;targetVersionCode?:number;targetVersion?:string;progress?:number|null;bytes?:number;totalBytes?:number;message?:string;updatedAtMs?:number};
type Release={versionCode:number;versionName:string;phoneUrl:string;watchUrl:string};
const activeStates=new Set(['checking','downloading','queued','receiving','ready','awaiting_permission','awaiting_confirmation','installing']);
export function WatchUpdateSetup({watchUrl=WEAR_APK_URL}:{watchUrl?:string}){
    return <div className="galaxy-setup">
        <ol>
            <li>{c('在手機與手錶的 Play 商店安裝 WearFiles。','Install WearFiles from Play Store on your phone and watch.','スマートフォンと時計のPlayストアでWearFilesをインストールします。')} <a href="https://play.google.com/store/apps/details?id=com.dertefter.wearfiles" target="_blank" rel="noreferrer">WearFiles</a></li>
            <li><a href={watchUrl}>{c('下載手錶 App','Download watch app','時計アプリをダウンロード')}</a>{c('，在手機「我的檔案」將 APK 分享給 WearFiles，選擇已配對的手錶。',', then share the APK from your phone’s Files app to WearFiles and select your paired watch.','し、スマートフォンのファイルアプリからAPKをWearFilesに共有して、ペアリング済みの時計を選びます。')}</li>
            <li>{c('在手錶 WearFiles 的「Received」開啟 APK，允許安裝並按「更新」。','On your watch, open the APK in WearFiles → Received, allow installation, then tap Update.','時計のWearFiles → ReceivedでAPKを開き、インストールを許可して「更新」を押します。')}</li>
        </ol>
        <p>{c('完成後，直接在 Training Atlas 更新手錶 App。','After this update, use Training Atlas to update your watch app.','以降はTraining Atlasから時計アプリを更新できます。')}</p>
    </div>;
}
export function WatchUpdate({ctx,watchId,installedVersion,installedVersionCode}:{ctx:UIContext;watchId:string;installedVersion?:string;installedVersionCode?:number}){
    const bridge=nativeBridge(),userId=ctx.user.id;
    const [status,setStatus]=React.useState<UpdateStatus|null>(null),[release,setRelease]=React.useState<Release|null>(null);
    const [busy,setBusy]=React.useState(false),[error,setError]=React.useState(''),[checkError,setCheckError]=React.useState(''),[needsPhone,setNeedsPhone]=React.useState(!bridge);
    const life=React.useRef<AbortController|null>(null),locked=React.useRef(false),latest=React.useRef(ctx);latest.current=ctx;
    const selected=React.useRef(watchId),releaseRequest=React.useRef<AbortController|null>(null);selected.current=watchId;
    const current=(controller=life.current)=>life.current===controller&&selected.current===watchId&&!!life.current&&!life.current.signal.aborted&&latest.current.user.id===userId&&latest.current.repo===ctx.repo&&latest.current.privacyGeneration===ctx.privacyGeneration;
    const readStatus=async()=>{
        if(!bridge)return;const controller=life.current;
        try{const value=await bridge.getWatchUpdateStatus({userId,watchId});if(current(controller)){setStatus(value);setNeedsPhone(false);if(value.state==="installed"||(value.targetVersionCode>0&&value.installedVersionCode>=value.targetVersionCode))setError("");}}
        catch(e:any){if(current(controller)){if(e.code==='UNIMPLEMENTED'||/not implemented|not available/i.test(e.message||''))setNeedsPhone(true);else throw e;}}
    };
    const check=async()=>{
        const controller=life.current;
        releaseRequest.current?.abort();const request=new AbortController();releaseRequest.current=request;
        try{
            const result=await ctx.api.request('/v1/app-release','GET',undefined,{signal:request.signal});
            if(!current(controller)||request.signal.aborted)return;setRelease(result);setCheckError('');
            await readStatus();
        }catch(e){if(current(controller)&&!request.signal.aborted)throw e;}
    };
    React.useEffect(()=>{
        const controller=new AbortController();life.current=controller;setStatus(null);setRelease(null);setError('');setCheckError('');locked.current=false;setBusy(false);
        let polling=false;
        const refresh=()=>{if(current(controller)&&!document.hidden)void check().catch(e=>{if(current(controller))setCheckError(e.message);});};
        refresh();
        const poll=async()=>{if(!current(controller)||document.hidden||polling)return;polling=true;try{await readStatus();}catch(e:any){if(current(controller))setError(e.message);}finally{polling=false;}};
        const timer=bridge?window.setInterval(poll,2000):undefined;
        document.addEventListener('visibilitychange',refresh);window.addEventListener('online',refresh);
        return()=>{controller.abort();releaseRequest.current?.abort();window.clearInterval(timer);document.removeEventListener('visibilitychange',refresh);window.removeEventListener('online',refresh);};
    },[userId,watchId,ctx.repo,ctx.privacyGeneration]);
    async function run(action:()=>Promise<void>){
        if(locked.current||!current())return;const controller=life.current;locked.current=true;setBusy(true);setError('');setCheckError('');
        try{await action();}catch(e:any){if(current(controller))setError(e.message||c('更新未完成','Update failed','更新できませんでした'));}
        finally{if(life.current===controller)locked.current=false;if(current(controller))setBusy(false);}
    }
    const installed=Math.max(status?.installedVersionCode??0,installedVersionCode??0),state=status?.targetVersionCode&&installed>=status.targetVersionCode?'installed':status?.state||'idle',active=activeStates.has(state);
    const available=!!release&&release.versionCode>installed;
    const labels:Record<string,string>={
        checking:c('檢查更新中…','Checking for updates…','更新を確認中…'),
        downloading:c('手機下載中','Downloading on phone','スマートフォンでダウンロード中'),
        queued:status?.reachable===true?c('正在傳到手錶','Transferring to watch','時計に転送中'):c('連接手錶後自動傳送','Will transfer when the watch reconnects','時計の再接続後に自動転送'),
        receiving:c('正在傳到手錶','Transferring to watch','時計に転送中'),
        ready:c('在手錶確認更新','Confirm update on your watch','時計で更新を確認'),
        awaiting_permission:c('在手錶允許安裝','Allow installation on your watch','時計でインストールを許可'),
        awaiting_confirmation:c('在手錶按「更新」','Tap Update on your watch','時計で「更新」を押す'),
        installing:c('安裝中','Installing','インストール中'),
        installed:c('更新完成','Update complete','更新完了'),
        cancelled:c('已取消','Cancelled','キャンセル済み'),
        failed:c('更新未完成','Update failed','更新できませんでした'),
        bootstrap_required:c('首次升級','First update','初回更新')
    };
    const progress=typeof status?.progress==='number'&&Number.isFinite(status.progress)?Math.max(0,Math.min(100,status.progress)):null;
    return <div className="watch-update">
        <dl className="galaxy-facts"><div><dt>{c('目前版本','Installed','現在のバージョン')}</dt><dd>{status?.installedVersion||installedVersion||'—'}</dd></div>
            {release&&<div><dt>{c('最新版本','Latest','最新バージョン')}</dt><dd>{release.versionName}</dd></div>}</dl>
        {state!=='installed'&&(error||checkError)&&<p className="error-box" role="alert">{error||checkError}</p>}
        {needsPhone?<a className="btn primary" href={release?.phoneUrl||PHONE_APK_URL}>{c('更新手機 App','Update phone app','スマートフォンアプリを更新')}</a>
            :state==='bootstrap_required'?<WatchUpdateSetup watchUrl={release?.watchUrl}/>
            :<>
                {(active||state==='installed'||state==='failed'||state==='cancelled')&&<p role="status">{labels[state]}{progress!==null&&['downloading','receiving'].includes(state)?' · '+Math.round(progress)+'%':''}</p>}
                {active&&progress!==null&&['downloading','receiving'].includes(state)&&<progress max={100} value={progress} aria-label={labels[state]}/>}
                {state==='failed'&&status?.message&&<p className="error-box" role="alert">{status.message}</p>}
                <div className="button-row">
                    {available&&!active&&<Button kind="primary" disabled={busy||!status?.supported} onClick={()=>void run(async()=>{
                        const controller=life.current;const value=await bridge.startWatchUpdate({userId,watchId,url:release!.watchUrl,versionCode:release!.versionCode,versionName:release!.versionName});
                        if(current(controller))setStatus(value);
                    })}>{c('更新手錶','Update watch','時計を更新')}</Button>}
                    {!active&&<Button kind="text" disabled={busy} onClick={()=>void run(check)}>{c('檢查更新','Check for updates','更新を確認')}</Button>}
                    {active&&state!=='installing'&&<Button kind="text" disabled={busy} onClick={()=>void run(async()=>{const controller=life.current;const value=await bridge.cancelWatchUpdate({userId,watchId});if(current(controller))setStatus(value);})}>{c('取消','Cancel','キャンセル')}</Button>}
                </div>
                {release&&!available&&!active&&state!=='installed'&&<p role="status">{c('已是最新版本','Up to date','最新です')}</p>}
            </>}
    </div>;
}
