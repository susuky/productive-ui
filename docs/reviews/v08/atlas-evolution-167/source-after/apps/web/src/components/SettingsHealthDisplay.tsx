import * as React from 'react';
import type { UIContext } from '../lib/context.ts';
import { latestPreference } from '../../../../packages/domain/preferences.ts';
import { healthDisplay, DISPLAY_SOURCES, type HealthDisplay, type DisplaySource } from '../lib/health-display.ts';
import { Button } from './ui.tsx';
import { t } from '../lib/i18n.ts';

export function SettingsHealthDisplay({ctx}:{ctx:UIContext}){
    const saved=healthDisplay(ctx.rows),row=latestPreference(ctx.rows,'health_display');
    const [value,setValue]=React.useState(saved),[busy,setBusy]=React.useState(false),[error,setError]=React.useState('');
    const editing=React.useRef(false),owner=React.useRef(ctx.user.id);
    React.useEffect(()=>{
        if(owner.current!==ctx.user.id){owner.current=ctx.user.id;editing.current=false;}
        if(!editing.current)setValue(saved);
    },[ctx.user.id,saved.main,saved.pulse,saved.activity,saved.excludeWhoop]);
    const change=(next:(current:HealthDisplay)=>HealthDisplay)=>{editing.current=true;setValue(next);};
    const choices=DISPLAY_SOURCES.filter(([key])=>!value.excludeWhoop||key!=='whoop').map(([key,label])=><option key={key} value={key}>{t(label)}</option>);
    const field=(key:'pulse'|'activity',label:string)=><label className="field"><span>{t(label)}</span><select aria-label={t(label)} value={value[key]} onChange={e=>{const selected=e.currentTarget.value as HealthDisplay[typeof key];change(current=>({...current,[key]:selected}));}}><option value="main">{t('跟隨主要來源')}</option><option value="auto">{t('主要來源優先，自動補足缺項')}</option>{choices}</select></label>;
    return <section className="panel" id="health-display-source"><h2>{t('健康資料來源')}</h2>
        <form onSubmit={async e=>{e.preventDefault();setBusy(true);setError('');try{await ctx.write('preferences',{key:'health_display',...value},row?.id,false,row?.revision);editing.current=false;ctx.toast('已儲存');}catch(e:any){setError(e.message);}finally{setBusy(false);}}}>
            <div className="form-grid"><label className="field"><span>{t('主要來源')}</span><select aria-label={t('主要來源')} value={value.main} onChange={e=>{const selected=e.currentTarget.value as DisplaySource;change(current=>({...current,main:selected}));}}>{choices}</select></label>
            {field('pulse','心率、HRV、靜息心率')}{field('activity','步數、距離、消耗')}</div>
            <label className="checkbox"><input type="checkbox" checked={!value.excludeWhoop} onChange={e=>{const checked=e.currentTarget.checked;change(current=>({
                ...current,excludeWhoop:!checked,
                ...(!checked?{main:current.main==='whoop'?'samsung_health':current.main,pulse:current.pulse==='whoop'?'auto':current.pulse,activity:current.activity==='whoop'?'auto':current.activity}:{})
            }));}}/>{t('同步 WHOOP 新資料')}</label>
            {error&&<p role="alert" className="error-box">{t(error)}</p>}<div className="form-actions"><Button kind="primary" type="submit" disabled={busy}>{t(busy?'儲存中…':'儲存')}</Button></div>
        </form>
    </section>;
}
