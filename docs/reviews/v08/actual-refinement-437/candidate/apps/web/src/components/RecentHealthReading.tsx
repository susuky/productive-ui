import * as React from 'react';
import type {UIContext} from '../lib/context.ts';
import {useScopedRows} from '../lib/scoped-records.ts';
import {healthDefinitions,healthRecordDay,healthRecordOrder,bodyViewUrl,VITAL_METRICS} from '../lib/health-reading.ts';
import {getPreferences,number,dateTime} from '../lib/preferences.ts';
import {validDate} from '../../../../packages/domain/validate.ts';
import {coachText as c} from '../lib/coach-copy.ts';
import {Icon} from './ui.tsx';
import './RecentHealthReading.css';

export function useRecentHealth(ctx:UIContext, active=true) {
    const scoped=useScopedRows(active?ctx:undefined,active?[{kinds:['health'],limit:24,healthSummary:true}]:undefined);
    const rows=ctx.repo.readScopedView?scoped.rows||[]:ctx.rows;
    const row=active?rows.filter(row=>row.kind==='health'&&row.userId===ctx.user.id&&!row.deletedAt&&!row.data.privacyErased&&!row.data.contextPurged&&Number.isFinite(row.data.value)&&validDate(healthRecordDay(row,getPreferences().timezone))&&!['off_body','invalid','insufficient'].includes(row.data.status)).sort(healthRecordOrder).at(-1):undefined;
    const day=row?healthRecordDay(row,getPreferences().timezone):'';
    const metric=row?.data.metric||'';
    const definition=healthDefinitions([...ctx.rows,...rows],ctx.user.id).find(item=>item[0]===metric);
    const href=row?bodyViewUrl({tab:metric==='grip_strength'?'grip':VITAL_METRICS.includes(metric)?'vitals':'measurements',metric,source:'preferred',days:'custom',from:day,to:day}):'';
    return {row,day,href,label:definition?.[1]||metric,unit:row?.data.unit||definition?.[2]||'',failed:scoped.failed,retry:scoped.retry};
}

export function RecentHealthReading({reading,action}:{reading:ReturnType<typeof useRecentHealth>;action?:React.ReactNode}) {
    if(!reading.row)return null;
    const {row,day,href,label,unit}=reading;
    const side=row.data.side==='left'?c('左手','Left hand','左手'):row.data.side==='right'?c('右手','Right hand','右手'):'';
    return <section className="recent-health" aria-label={c('最近的健康紀錄','Latest health reading','最新の健康記録')}>
        <header><span>{c('最近紀錄','Latest reading','最新の記録')} · <time dateTime={day}>{dateTime(day+'T12:00:00Z',{dateStyle:'medium',timeStyle:undefined,timeZone:'UTC'})}</time></span>{action}</header>
        <a href={href} className="recent-health-open">
            <span className="recent-health-object"><strong>{label}</strong>{side&&<span>{side}</span>}</span>
            <strong className="recent-health-value">{number(row.data.value,1)}<small>{unit}</small></strong>
            <span className="recent-health-route">{c('查看紀錄','View readings','記録を見る')}<Icon name="arrow" size={20}/></span>
        </a>
    </section>;
}
