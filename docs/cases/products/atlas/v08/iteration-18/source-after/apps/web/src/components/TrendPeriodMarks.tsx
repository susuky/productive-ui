import * as React from 'react';
import { trendBlockChange, type HealthAveragePeriod } from '../lib/health-trends.ts';

export function TrendPeriodMarks({periods, bounds, y, format, top, bottom, labelScale=1}:{
    periods:readonly HealthAveragePeriod[];
    bounds:(period:HealthAveragePeriod)=>[number,number]; y:(value:number)=>number; format:(value:number)=>string; top:number; bottom:number; labelScale?:number;
}) {
    return <>{periods.map((period,index)=>{
        const [left,right]=bounds(period),width=right-left;
        if(width<4)return null;
        const inset=Math.min(3,width/10), level=y(period.value), center=(left+right)/2;
        const change=trendBlockChange(periods,index),direction=change==null||change===0?'flat':change>0?'up':'down';
        const value=format(period.value),delta=change==null||change===0?'':(change>0?'+':'−')+Math.abs(change)+'%';
        // Keep the labels inside the chart; use the opposite side near the plot edge.
        const valueY=level-9*labelScale>=top?level-9*labelScale:level+15*labelScale;
        const deltaY=level+17*labelScale<=bottom&&valueY<level?level+17*labelScale:valueY>level?valueY+14*labelScale:level-23*labelScale;
        return <g key={period.from} className="chart-average-period" data-direction={direction} data-from={period.from} data-to={period.to}>
            <title>{period.from+' – '+period.to+' · '+value+(delta?' · '+delta:'')}</title>
            <line x1={left+inset} x2={right-inset} y1={level} y2={level} className="chart-period-trend"/>
            {width>=Math.max(18,value.length*6.3*labelScale+3)&&<text x={center} y={valueY} textAnchor="middle" className="chart-period-value">{value}</text>}
            {delta&&width>=delta.length*6*labelScale+3&&deltaY>=top&&deltaY<=bottom+2&&<text x={center} y={deltaY} textAnchor="middle" className="chart-period-change">{delta}</text>}
        </g>;
    })}</>;
}
