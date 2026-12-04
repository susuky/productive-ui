import * as React from 'react';
import {Icon} from './ui.tsx';
import {coachText as c} from '../lib/coach-copy.ts';
import {t} from '../lib/i18n.ts';
import './OverviewMetricSettings.css';

export function OverviewMetricSettings({options,selected,busy,error,onChange}:{options:Iterable<[string,string]>;selected:readonly string[];busy:boolean;error:string;onChange:(code:string,selected:boolean)=>void}) {
    const [query,setQuery]=React.useState('');
    const search=React.useRef<HTMLInputElement>(null),details=React.useRef<HTMLDetailsElement>(null);
    const needle=query.trim().toLocaleLowerCase();
    const shown=[...options].filter(([code,label])=>code!=='atlas_recovery_score'&&code!=='night_hrv'&&(!needle||(label+' '+code).toLocaleLowerCase().includes(needle)));
    return <details ref={details} className="overview-metric-settings" data-overview-metrics onToggle={event=>{if(!event.currentTarget.open)setQuery('');}} onKeyDown={event=>{
        if(event.key!=='Escape'||event.nativeEvent.isComposing)return;
        event.preventDefault();event.stopPropagation();
        if(query){setQuery('');search.current?.focus();}
        else if(details.current){details.current.open=false;details.current.querySelector('summary')?.focus();}
    }}>
        <summary>{t('選擇總覽指標')}</summary>
        <div className="toolbar overview-metric-picker">
            <div className="overview-metric-search"><Icon name="search" size={18}/><input ref={search} type="search" aria-label={c('搜尋指標','Search metrics','指標を検索')} placeholder={c('搜尋指標','Search metrics','指標を検索')} value={query} onChange={event=>setQuery(event.target.value)}/>{query&&<button type="button" aria-label={c('清除搜尋','Clear search','検索をクリア')} onClick={()=>{setQuery('');search.current?.focus();}}><Icon name="close" size={17}/></button>}</div>
            <div className="overview-metric-options">{shown.map(([code,label])=><label className="checkbox" key={code}><input type="checkbox" data-metric-code={code} checked={selected.includes(code)} disabled={busy} onChange={event=>onChange(code,event.target.checked)}/><span>{label}</span></label>)}{!shown.length&&<p role="status">{c('沒有符合的指標','No matching metrics','一致する指標はありません')}</p>}</div>
        </div>
        {error&&<p role="alert" className="error-box">{t(error)}</p>}
    </details>;
}
