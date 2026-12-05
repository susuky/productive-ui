import * as React from 'react';
import './WellnessCharts.css';
import './Chart.css';
import {chartTrendBlocks,weeklyActivityBars} from '../lib/health-trends.ts';
import {TrendPeriodMarks} from './TrendPeriodMarks.tsx';
import { chartAxisNumber, chartDomain, chartMinimumSpan, chartTickIndexes, chartTrace } from '../lib/chart-options.ts';
import {stressDistribution} from '../../../../packages/domain/stress-distribution.ts';
import { getPreferences } from '../lib/preferences.ts';
import {coachText as c} from '../lib/coach-copy.ts';

const fmt = (n: number, digits = 1) => new Intl.NumberFormat(getPreferences().locale, { maximumFractionDigits: digits }).format(n);
function usePlotWidth(){
    const ref=React.useRef<HTMLDivElement>(null),[width,setWidth]=React.useState(300),[axisFont,setAxisFont]=React.useState(14);
    React.useLayoutEffect(()=>{const node=ref.current;if(!node)return;const measure=()=>{if(node.clientWidth>0)setWidth(node.clientWidth);const label=node.querySelector(".chart-axis-label");if(label)setAxisFont(parseFloat(getComputedStyle(label).fontSize)||14);};measure();const observer=new ResizeObserver(measure);observer.observe(node);return()=>observer.disconnect();},[]);
    return {ref,width,axisFont};
}
export type DailyPoint = { date: string; value: number | null; sourceKey?:string; source?:string };
export function DailyTrend({ points, from, to, unit, label, baseline,baselineLabel=c('基準','Baseline','基準'),height=124,selectedDate,onSelectDate,percentDomain=false,weeklyTotal=false,periodMarks=true,seriesColor,chartType,onOpenDate,narrowHeight,periodLegend=false }: {
    points: DailyPoint[]; from: string; to: string; unit: string; label: string; baseline?: number | null;baselineLabel?:string;height?:number;selectedDate?:string|null;onSelectDate?:(date:string|null)=>void;percentDomain?:boolean;weeklyTotal?:boolean;periodMarks?:boolean;seriesColor?:string;chartType?:'line'|'bar';onOpenDate?:(date:string)=>void;narrowHeight?:number;periodLegend?:boolean;
}) {
    const {ref,width,axisFont}=usePlotWidth();
    const plotHeight=Math.max(width<420?narrowHeight??height:height,axisFont*8.5);
    const fillId = React.useId().replace(/:/g, '');
    const touch = React.useRef<{ x: number; y: number; moving: boolean; cancelled: boolean } | null>(null);
    const byDate = new Map(points.map(p => [p.date, p]));
    const data: DailyPoint[] = [];
    for (let time = Date.parse(from), end = Date.parse(to); time <= end; time += 86400000) {
        const date = new Date(time).toISOString().slice(0, 10); data.push(byDate.get(date) ?? {date,value:null});
    }
    const [selection, setSelection] = React.useState<number | null>(null), [hovered, setHovered] = React.useState<number | null>(null);
    React.useEffect(() => { setSelection(null); setHovered(null); }, [from, to]);
    const controlled = selectedDate === undefined ? selection : selectedDate === null ? null : data.findIndex(p => p.date === selectedDate);
    const picked = hovered ?? (controlled != null && controlled >= 0 ? controlled : null);
    const select = (index: number | null) => { setSelection(index); setHovered(null); onSelectDate?.(index === null ? null : data[index].date); };
    const dailyBars=!weeklyTotal&&(chartType==='bar'||chartType!=='line'&&["步","steps"].includes(unit.toLowerCase()));
    const barChart=weeklyTotal||dailyBars;
    const blockDays=data.length<=31?7:30;
    const periods=periodMarks&&data.length>=28?chartTrendBlocks(data,from,to,blockDays,weeklyTotal):[];
    const bars=weeklyTotal?weeklyActivityBars(data,from,to):[];
    const values = weeklyTotal ? bars.map(p=>p.value) : data.flatMap(p => p.value == null || !Number.isFinite(p.value) ? [] : [p.value]);
    const timeText=(minutes:number)=>Math.floor(Math.round(minutes)/60)+':'+String(Math.round(minutes)%60).padStart(2,'0');
    const chartValue=(v:number)=>weeklyTotal?timeText(v):fmt(v,unit==='步'?0:unit==='h'?1:0);
    const periodValues=periods.map(p=>p.value);
    const indexFor=(date:string)=>Math.round((Date.parse(date)-Date.parse(from))/86400000);
    const hasBaseline = baseline != null && Number.isFinite(baseline);
    const domain = percentDomain ? { min: 0, max: 100, step: 25, ticks: [0,25,50,75,100] } :
        chartDomain(values.concat(barChart?[0]:[],periodValues,hasBaseline ? [baseline!] : []), false, plotHeight < 150 ? 2 : 4, chartMinimumSpan(unit, values));
    const left = Math.max(44, ...domain.ticks.map(v => (weeklyTotal?timeText(v):chartAxisNumber(v, domain.step)).length * axisFont * .62 + 12)), right=8, plotWidth=Math.max(1,width-left-right);
    const top = periods.length?Math.max(27,axisFont*2):Math.max(12,axisFont), bottom = plotHeight - axisFont - 14;
    const x = (i: number) => left + (barChart ? (i+.5)/Math.max(1,data.length) : data.length === 1 ? .5 : i / Math.max(1, data.length - 1)) * plotWidth;
    const y = (v: number) => bottom - (v - domain.min) / (domain.max - domain.min) * (bottom - top);
    const trace = chartTrace(data, (p,i) => p.value != null && Number.isFinite(p.value) ? {x:x(i),y:y(p.value)} : null, i => i > 0 && data[i-1].sourceKey === data[i].sourceKey, bottom);
    const point = picked === null ? null : data[Math.min(picked, data.length - 1)];
    const selectedWeek=weeklyTotal&&point?bars.find(b=>b.from<=point.date&&b.to>=point.date):undefined;
    const reading=weeklyTotal?(selectedWeek?timeText(selectedWeek.value)+' h':c('缺測','Missing','欠測')):point?.value==null?c('缺測','Missing','欠測'):[fmt(point.value),unit].filter(Boolean).join(' ');
    const inspect = (e: React.PointerEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const ratio=Math.max(0, Math.min(1, (e.clientX - rect.left - left) / Math.max(1,rect.width-left-right)));
        return barChart?Math.min(data.length-1,Math.floor(ratio*data.length)):Math.round(ratio*(data.length-1));
    };
    const ticks = chartTickIndexes(data.length, plotWidth, Math.max(width < 420 ? 68 : 90,axisFont*4.5));
    const current = picked ?? data.length - 1;
    const activePoint = data[current];
    const showDots = !periods.length && data.length <= 30;
    const widthPerDay=plotWidth/Math.max(1,barChart?data.length:data.length-1);
    const boundsFor=(p:{from:string;to:string}):[number,number]=>[Math.max(left,x(indexFor(p.from))-.5*widthPerDay),Math.min(width-right,x(indexFor(p.to))+.5*widthPerDay)];
    const beginInspect = (e: React.PointerEvent<HTMLDivElement>) => {
        if (e.pointerType === 'touch') touch.current = { x:e.clientX,y:e.clientY,moving:false,cancelled:false };
        else if (e.button === 0) select(inspect(e));
    };
    const moveInspect = (e: React.PointerEvent<HTMLDivElement>) => {
        const start=touch.current;
        if(e.pointerType==='touch' && start) {
            const dx=Math.abs(e.clientX-start.x),dy=Math.abs(e.clientY-start.y);
            if(!start.moving && dy>dx+6) start.cancelled=true;
            if(!start.cancelled && (start.moving || dx>dy+6)) { start.moving=true;select(inspect(e)); }
        } else if(e.buttons) select(inspect(e));
        else if(e.pointerType==='mouse' && selectedDate===undefined) setHovered(inspect(e));
    };
    const endInspect = (e: React.PointerEvent<HTMLDivElement>) => {
        if(touch.current && !touch.current.cancelled) select(inspect(e));
        touch.current=null;
    };
    return <div className={"daily-trend"+(periods.length?" daily-trend-periods":"")+(barChart?" daily-trend-bars":"")+(weeklyTotal?" daily-trend-weekly":"")} ref={ref} style={seriesColor?{"--trend-series":seriesColor} as React.CSSProperties:undefined}>
        {selectedDate === undefined ? <div className="trend-readout" aria-live="polite"><span>{selectedWeek ? selectedWeek.from.slice(5).replace('-','/')+'–'+selectedWeek.to.slice(5).replace('-','/') : point ? point.date.slice(5).replace('-', '/') : from.slice(5).replace('-', '/') + '–' + to.slice(5).replace('-', '/')}</span>
            <span>{point ? reading : baseline != null ? baselineLabel+' ' + fmt(baseline) + ' ' + unit : unit}</span></div> : (baseline != null || periodLegend&&periods.length>0) && <div className="trend-readout trend-baseline">{periodLegend&&periods.length>0&&<span className="trend-period-key" title={c('各段有效日期的平均；百分比相對前一段','Mean of observed days in each block; percentage versus the previous block','区間内の記録日の平均・前区間比')}><i aria-hidden="true"/>{blockDays}{c('日平均 · %較前段','-day mean · % vs prior','日平均 · 前区間比%')}</span>}{baseline != null&&<span>{baselineLabel+' ' + fmt(baseline) + ' ' + unit}</span>}</div>}
        {values.length ? <div className="daily-trend-plot" style={{height:plotHeight}} role="slider" tabIndex={0} aria-label={label} aria-valuemin={0} aria-valuemax={Math.max(0, data.length - 1)} aria-valuenow={current}
            aria-valuetext={point ? point.date + ' ' + reading : activePoint ? activePoint.date + ' ' + (weeklyTotal?(bars.find(b=>b.from<=activePoint.date&&b.to>=activePoint.date)?timeText(bars.find(b=>b.from<=activePoint.date&&b.to>=activePoint.date)!.value)+' h':c('缺測','Missing','欠測')):activePoint.value==null?c('缺測','Missing','欠測'):fmt(activePoint.value)+' '+unit) : to}
            onPointerDown={beginInspect} onPointerMove={moveInspect} onPointerUp={endInspect} onPointerCancel={()=>{touch.current=null;}} onPointerLeave={() => setHovered(null)}
            onKeyDown={e => { if(e.key==='Enter'&&onOpenDate&&activePoint){e.preventDefault();onOpenDate(activePoint.date);return;} const n = controlled ?? data.length - 1; if (e.key === 'ArrowLeft') select(Math.max(0, n - 1)); else if (e.key === 'ArrowRight') select(Math.min(data.length - 1, n + 1)); else if (e.key === 'Home') select(0); else if (e.key === 'End') select(data.length - 1); else if (e.key === 'Escape') select(null); else return; e.preventDefault(); }}>
            <svg viewBox={'0 0 '+width+' '+plotHeight} width="100%" height={plotHeight} style={{height:'100%'}} aria-hidden="true">
                <defs><linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="currentColor" stopOpacity=".16"/><stop offset="100%" stopColor="currentColor" stopOpacity="0"/></linearGradient></defs>
                {domain.ticks.map(v=><g key={v}><line x1={left} x2={width-right} y1={y(v)} y2={y(v)} className="trend-grid"/><text className="chart-axis-label" x={left-9} y={y(v)+4} textAnchor="end">{weeklyTotal?timeText(v):chartAxisNumber(v,domain.step)}</text></g>)}
                {!barChart&&!periods.length&&<path d={trace.area} fill={'url(#'+fillId+')'}/>}
                {hasBaseline && <line x1={left} x2={width-right} y1={y(baseline!)} y2={y(baseline!)} className="trend-reference"/>}
                {weeklyTotal?bars.map(b=>{const [a,z]=boundsFor(b),barWidth=(z-a)*.72;return <rect key={b.from} x={(a+z-barWidth)/2} y={y(b.value)} width={barWidth} height={Math.max(0,y(0)-y(b.value))} rx="2" className={'trend-week-bar'+(selectedWeek===b?' is-selected':'')} data-week-from={b.from} data-week-to={b.to}><title>{b.from+' – '+b.to+' · '+timeText(b.value)}</title></rect>}):dailyBars?data.map((p,i)=>p.value!=null&&Number.isFinite(p.value)&&<rect key={p.date} x={x(i)-widthPerDay*.36} y={y(p.value)} width={widthPerDay*.72} height={Math.max(0,y(0)-y(p.value))} rx={Math.min(2,widthPerDay*.15)} className={'trend-day-bar'+(picked===i?' is-selected':'')} data-day={p.date}><title>{p.date+' · '+fmt(p.value,0)+' '+unit}</title></rect>):<path d={trace.path} className="trend-line"/>}
                {!barChart&&(showDots ? data.map((p, i) => p.value != null && Number.isFinite(p.value) && <circle key={p.date} cx={x(i)} cy={y(p.value)} r={current===i?(picked===null?4:5):data.length<=14?2.8:1.8} className={current===i?'trend-selected':'trend-observation'}/>) : trace.isolated.filter(p=>p.x!==x(current)).map((p,i)=><circle key={i} cx={p.x} cy={p.y} r="2.5" className="trend-observation"/>))}
                {picked !== null && <line x1={x(picked)} x2={x(picked)} y1={top} y2={bottom} className="trend-cursor"/>}
                {!barChart && !showDots && activePoint?.value != null && Number.isFinite(activePoint.value) && <circle cx={x(current)} cy={y(activePoint.value)} r={picked===null?4:5} className="trend-selected"/>}
                {periods.length>0&&<TrendPeriodMarks periods={periods} bounds={boundsFor} y={y} format={chartValue} top={top} bottom={bottom} labelScale={axisFont/14}/>}
                {ticks.map(i => <text key={i} className="chart-axis-label trend-date-label" x={x(i)} y={plotHeight-5} textAnchor={data.length===1?'middle':i===0?'start':i===data.length-1?'end':'middle'}>{data[i].date.slice(5).replace('-','/')}</text>)}
            </svg>
        </div> : <div className="trend-empty">{c('這段期間沒有紀錄','No records in this period','この期間の記録はありません')}</div>}
    </div>;
}

type StressPoint = { start: number; end: number; score: number | null; status: string };
const stressLabels = () => ({
    low: c('低', 'Low', '低'), moderate: c('中', 'Moderate', '中'), high: c('高', 'High', '高'),
    excluded: c('睡眠／活動', 'Sleep / activity', '睡眠／活動'), off_body: c('離腕', 'Off wrist', '非装着'),
    unknown: c('資料不足', 'Insufficient data', 'データ不足'), missing: c('缺測', 'Missing', '欠測'),
    baseline_needed: c('尚無紀錄', 'No reading', '記録なし'), future: c('尚未到此時段', 'Upcoming', 'これから'),
});
const stressDuration = (minutes: number) => {
    const rounded = Math.round(minutes);
    if (minutes > 0 && rounded === 0) return fmt(minutes * 60, 0) + c(' 秒', ' sec', '秒');
    const hours = Math.floor(rounded / 60), rest = rounded % 60;
    return hours ? hours + 'h' + (rest ? ' ' + rest + 'm' : '') : rest + 'm';
};
export function StressChart({ points, start, end, excluded = [], observedUntil = end }: {
    points: StressPoint[]; start: number; end: number; excluded?: { start: number; end: number }[]; observedUntil?: number;
}) {
    const {ref,width}=usePlotWidth();
    const [at, setAt] = React.useState<number | null>(null);
    React.useEffect(() => setAt(null), [start, end]);
    const summary = React.useMemo(() => stressDistribution(points, start, end, excluded, observedUntil), [points, start, end, excluded, observedUntil]);
    const current = at === null ? null : summary.segments.find(p => p.start <= at && p.end > at);
    const labels = stressLabels();
    const time = (n: number) => new Intl.DateTimeFormat(getPreferences().locale,{timeZone:getPreferences().timezone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(n);
    const duration = Math.max(1, end - start);
    const pick = (e: React.PointerEvent<HTMLDivElement>) => { const r = e.currentTarget.getBoundingClientRect(); setAt(start + Math.max(0, Math.min(.999999, (e.clientX - r.left - 24) / Math.max(1, r.width - 32))) * duration); };
    const ticks = [0, 6, 12, 18, 24];
    const left=24,right=8,plotWidth=Math.max(1,width-left-right);
    const x=(n:number)=>left+(n-start)/duration*plotWidth;
    const reading = current?.score != null ? fmt(current.score) + ' / 3' : labels[current?.state || 'missing'];
    const bands = ['low', 'moderate', 'high'] as const;
    const inspectBand = (key: typeof bands[number]) => { const p = summary.segments.find(p => p.state === key); if (p) setAt((p.start + p.end) / 2); };
    return <div className="stress-chart" ref={ref}>
        <div className="stress-distribution" aria-label={c('靜息時段分布', 'Resting stress distribution', '安静時の分布')}>
            {bands.map(key => <button key={key} type="button" className={'stress-band stress-'+key} disabled={summary.bands[key]===0}
                aria-pressed={current?.state === key} onClick={() => inspectBand(key)}>
                <span><i aria-hidden="true"/>{labels[key]}</span><strong>{summary.observedMinutes > 0 ? stressDuration(summary.bands[key]) : '—'}</strong>
            </button>)}
        </div>
        {summary.observedMinutes > 0 && <div className="stress-distribution-track" aria-hidden="true">
            {bands.map(key => <span key={key} className={'stress-'+key} style={{flex:summary.bands[key]}}/>)}
        </div>}

        <div className="trend-readout" aria-live="polite"><span>{at === null ? c('靜息時段', 'Resting periods', '安静時') : time(at)}</span><span>{at === null ? '0–3' : reading}</span></div>
        <div className="stress-timeline" role="slider" tabIndex={0} aria-label={c('靜息生理喚醒時間軸', 'Resting arousal timeline', '安静時覚醒度のタイムライン')} aria-valuemin={0} aria-valuemax={Math.max(0,Math.round(duration / 60000) - 1)} aria-valuenow={Math.floor(((at ?? start) - start) / 60000)} aria-valuetext={at === null ? c('選擇時段', 'Choose a time', '時刻を選択') : time(at) + ' ' + reading}
            onPointerDown={pick} onPointerMove={e => { if (e.buttons || e.pointerType === 'mouse') pick(e); }} onPointerLeave={()=>setAt(null)} onKeyDown={e => { if (e.key === 'ArrowLeft') setAt(Math.max(start, (at ?? start) - 300000)); else if (e.key === 'ArrowRight') setAt(Math.min(end - 1, (at ?? start) + 300000)); else if (e.key === 'Home') setAt(start); else if (e.key === 'End') setAt(end - 1); else if (e.key === 'Escape') setAt(null); else return; e.preventDefault(); }}>
            <svg viewBox={'0 0 '+width+' 116'} width="100%" height="116" aria-hidden="true">
                {[0, 1, 2, 3].map(v => <g key={v}><text x="10" y={91 - v * 26}>{v}</text><line x1={left} x2={width-right} y1={87 - v * 26} y2={87 - v * 26} className="trend-grid"/></g>)}
                {summary.segments.map(p => p.score !== null
                    ? <rect key={p.start} className={'stress-'+p.state} x={x(p.start)} y={87 - Math.max(2,p.score * 26)} width={Math.max(.5, (p.end - p.start) / duration * plotWidth)} height={Math.max(2, p.score * 26)}/>
                    : <rect key={p.start} className={'stress-gap stress-'+p.state} x={x(p.start)} y="89" width={Math.max(.5, (p.end-p.start)/duration*plotWidth)} height="5"/>)}
                {ticks.map(h => <text key={h} x={left+h/24*plotWidth} y="110" textAnchor={h === 0 ? 'start' : h === 24 ? 'end' : 'middle'}>{time(start + h / 24 * duration)}</text>)}
                {at !== null && <line x1={x(at)} x2={x(at)} y1="4" y2="94" className="trend-cursor"/>}
            </svg>
        </div>
        {summary.observedMinutes === 0 && <p className="metric-note" role="status">{summary.baselineMinutes > 0
            ? c('尚無壓力紀錄', 'No stress readings yet', 'ストレス記録なし')
            : summary.elapsedMinutes === 0 ? c('這天尚未開始', 'This day has not started', 'この日はまだ始まっていません')
            : summary.excludedMinutes === summary.elapsedMinutes ? c('這段期間皆為睡眠／活動', 'This period is all sleep or activity', 'この期間はすべて睡眠／活動です')
            : c('這天沒有可分析的靜息資料', 'No analysable resting data for this day', 'この日の分析可能な安静時データはありません')}</p>}
    </div>;
}
