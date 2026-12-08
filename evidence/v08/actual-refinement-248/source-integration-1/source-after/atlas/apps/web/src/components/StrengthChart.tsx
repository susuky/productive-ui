import { chartAppearance } from '../lib/appearance.ts';
import * as React from 'react';
import { number } from '../lib/preferences.ts';
import { strengthCopy as copy } from '../lib/strength-view.ts';
import { chartAxisNumber, chartDateLabel, chartAxisSelection, timeChartDataZoom, chartArea } from '../lib/chart-options.ts';
import { Icon } from './ui.tsx';
import { ChartPointTooltip, chartPointAnchor } from './ChartViewport.tsx';
import { clampChartRange, chartRangeForDates, revealChartIndex, type ChartRange } from '../lib/chart-viewport.ts';
import { chartFrame, chartIndexRange } from '../lib/chart-performance.ts';
import './Chart.css';

export type StrengthChartPoint = { date: string; value: number | null; exerciseId?: string; sessionIds?: string[] };
export type StrengthChartLine = { id: string; name: string; points: StrengthChartPoint[] };
export const STRENGTH_COLORS = ['#b9f56a', '#75c9ff', '#eebf76', '#b9b4ff', '#ff9f9b', '#75dfcc'];
type Inspection = { point: StrengthChartPoint; lineIndex: number; dataIndex: number; name: string };

export function StrengthChart({ lines, unit, label, from, to, onPoint }: { lines: StrengthChartLine[]; unit: string; label: string; from: string; to: string; onPoint?: (point: StrengthChartPoint) => void }) {
    const node = React.useRef<HTMLDivElement>(null), chart = React.useRef<any>(null);
    const [failed, setFailed] = React.useState(false), [selection, setSelection] = React.useState<Inspection[]>([]);
    const [inspecting, setInspecting] = React.useState(false);
    const [, setChartSize] = React.useState({ width: 0, height: 0 });
    const option = React.useRef<any>(null);
    const gesture = React.useRef<{ id: number; x: number; y: number; horizontal: boolean; cancelled: boolean } | null>(null);
    const dates = React.useMemo(() => [...new Set(lines.flatMap(line => line.points.filter(point => Number.isFinite(point.value)).map(point => point.date)))].sort(), [lines]);
    const dateTimes = React.useMemo(() => dates.map(date => Date.parse(date + 'T12:00:00Z')), [dates]);
    const dateIndexes = React.useMemo(() => new Map(dates.map((date, index) => [date, index])), [dates]);
    const [range, setRange] = React.useState<ChartRange>(() => chartRangeForDates(dates.map(date => Date.parse(date)), from, to));
    const zoomRef = React.useRef<{ start: number; end: number } | null>(null);
    const lower = Math.min(Date.parse((dates[0] || from) + 'T00:00:00Z'), Date.parse(from + 'T00:00:00Z'));
    const upper = Math.max(Date.parse((dates.at(-1) || to) + 'T23:59:59.999Z'), Date.parse(to + 'T23:59:59.999Z'));
    const percentTime = (time: number) => Math.max(0, Math.min(100, (time - lower) / Math.max(1, upper - lower) * 100));
    const rangeRef = React.useRef(range); rangeRef.current = range;
    const rangeKey = `${from}:${to}:${lines.map(line => line.id).join(',')}`;
    const rangeKeyRef = React.useRef(rangeKey);
    const selectionRef = React.useRef(selection); selectionRef.current = selection;
    const inspect = React.useRef<(entries: Array<{ seriesIndex: number; dataIndex: number }>) => void>(() => {});
    const percentages = (next: ChartRange) => {
        const percent = (date: string, ending = false) => Math.max(0, Math.min(100, (Date.parse(date + (ending ? 'T23:59:59Z' : 'T00:00:00Z')) - lower) / Math.max(1, upper - lower) * 100));
        return { start: next.start === 0 ? 0 : percent(dates[next.start]), end: next.end === dates.length - 1 ? 100 : percent(dates[next.end], true) };
    };
    const inspectRangeEnd = (next: ChartRange) => {
        if (selectionRef.current.length && selectionRef.current.every(item => { const index = dateIndexes.get(item.point.date) ?? -1; return index >= next.start && index <= next.end; })) return;
        const lastDate = dates[next.end];
        inspect.current(lines.flatMap((line, seriesIndex) => line.points.flatMap((point, dataIndex) => point.date === lastDate && Number.isFinite(point.value) ? [{ seriesIndex, dataIndex }] : [])));
    };
    const changeRange = (next: ChartRange) => {
        const value = clampChartRange(next, dates.length);
        rangeRef.current = value; setRange(previous => previous.start === value.start && previous.end === value.end ? previous : value);
        zoomRef.current = percentages(value);
        chart.current?.dispatchAction({ type: 'dataZoom', ...zoomRef.current });
        inspectRangeEnd(value);
    };
    React.useEffect(() => {
        let active = true, measuredCompact: boolean | null = null;
        let renderedOption: any;
        let observer: ResizeObserver | undefined;
        setSelection([]);
        if (rangeKeyRef.current !== rangeKey) { rangeKeyRef.current = rangeKey; rangeRef.current = chartRangeForDates(dates.map(date => Date.parse(date)), from, to); zoomRef.current = null; setRange(rangeRef.current); }
        const paint = () => {
            if (!chart.current || !node.current) return;
            const width = node.current.clientWidth || 320, compact = width < 480; measuredCompact = compact;
            const appearance = chartAppearance(node.current), palette = appearance?.palette ?? STRENGTH_COLORS;
            const axisColor = appearance?.color ?? '#a6b6c5', gridColor = appearance?.grid ?? '#334351';
            renderedOption = {
                animation: false, useUTC: true, backgroundColor: 'transparent', color: palette,
                aria: { enabled: true, label: { enabled: true, description: label } },
                grid: { left: 6, right: 10, top: 23, bottom: 8, containLabel: true },
                dataZoom: dates.length > 1 ? timeChartDataZoom(zoomRef.current?.start ?? percentTime(Date.parse(from + 'T00:00:00Z')), zoomRef.current?.end ?? percentTime(Date.parse(to + 'T23:59:59.999Z'))) : [],
                textStyle: { color: axisColor, fontFamily: '-apple-system, BlinkMacSystemFont, "Noto Sans TC", system-ui, sans-serif' },
                tooltip: { trigger: 'axis', triggerOn: 'mousemove|click', confine: true, showContent: false, transitionDuration: 0, axisPointer: { type: 'line', snap: true, lineStyle: { color: axisColor, type: 'dashed', opacity: .55 } } },
                xAxis: { type: 'time', min: lower, max: upper, splitNumber: compact ? 3 : 6, minInterval: 86400000,
                    axisLabel: { hideOverlap: true, showMinLabel: true, showMaxLabel: false, color: axisColor, fontSize: 12, margin: 9, formatter: (value: number) => chartDateLabel(new Date(value).toISOString().slice(0, 10)) },
                    axisTick: { show: false }, axisLine: { lineStyle: { color: gridColor } }, splitLine: { show: false } },
                yAxis: { type: 'value', name: unit, nameGap: 12, scale: true, splitNumber: compact ? 3 : 4, minInterval: ['次', 'reps'].includes(unit) ? 1 : undefined,
                    axisLabel: { color: axisColor, fontSize: 12, margin: 10, formatter: (value: number) => chartAxisNumber(value) }, nameTextStyle: { color: axisColor, fontSize: 12 }, splitLine: { lineStyle: { color: gridColor, opacity: .6 } } },
                series: lines.map((line, index) => {
                    const validCount = line.points.filter(point => point.value != null).length;
                    const isIsolated = (i: number) => Number.isFinite(line.points[i]?.value ?? NaN) && !Number.isFinite(line.points[i - 1]?.value ?? NaN) && !Number.isFinite(line.points[i + 1]?.value ?? NaN);
                    const hasIsolated = line.points.some((_point, i) => isIsolated(i));
                    return { id: line.id, name: line.name, type: 'line', smooth: false, connectNulls: false, sampling: 'lttb',
                        symbol: ['circle', 'rect', 'triangle', 'diamond', 'roundRect', 'pin'][index % 6],
                        symbolSize: validCount <= 20 && !hasIsolated ? 5 : 6,
                        showSymbol: validCount === 1 || validCount <= 20 || hasIsolated,
                        emphasis: { focus: 'series', scale: 1.6 }, lineStyle: { width: 2.25, cap: 'round', join: 'round', type: ['solid', 'dashed', 'dotted'][index % 3] },
                        ...(lines.length === 1 ? { areaStyle: chartArea(palette[0]) } : {}),
                        data: line.points.map((point, i) => ({ value: [point.date + 'T12:00:00Z', point.value], point, ...(hasIsolated && validCount > 20 && !isIsolated(i) ? { symbol: 'none' } : {}) })) };
                }),
            };
            option.current = renderedOption;
            chart.current.setOption(renderedOption, true);
            const height = chart.current.getHeight();
            setChartSize(current => current.width === width && current.height === height ? current : { width, height });
        };
        const resizeFrame = chartFrame(() => {
            if (!active || !node.current) return;
            chart.current?.resize();
            if ((node.current.clientWidth < 480) !== measuredCompact) paint();
            else if (chart.current) { const width = chart.current.getWidth(), height = chart.current.getHeight(); setChartSize(current => current.width === width && current.height === height ? current : { width, height }); }
        });
        const resize = () => resizeFrame.push(undefined);
        const zoomFrame = chartFrame<{ start: number; end: number }>(value => {
            if (!active) return;
            zoomRef.current = value; setInspecting(false);
            const span = upper - lower;
            const next = chartIndexRange(dateTimes, lower + span * value.start / 100, lower + span * value.end / 100);
            if (next.start === rangeRef.current.start && next.end === rangeRef.current.end) return;
            rangeRef.current = next; setRange(next); inspectRangeEnd(next);
        });
        inspect.current = entries => {
            if (!active) return;
            const seen = new Set<string>();
            const values = entries.flatMap(({ seriesIndex, dataIndex }) => {
                const key = `${seriesIndex}:${dataIndex}`, point = lines[seriesIndex]?.points[dataIndex];
                if (!point || !Number.isFinite(point.value) || seen.has(key)) return [];
                seen.add(key); return [{ point, lineIndex: seriesIndex, dataIndex, name: lines[seriesIndex].name }];
            });
            if (values.length && (selectionRef.current.length !== values.length || selectionRef.current.some((item, index) => item.point !== values[index].point || item.lineIndex !== values[index].lineIndex))) setSelection(values);
        };
        void import('../lib/charts.ts').then(echarts => {
            if (!active || !node.current) return;
            const instance = echarts.init(node.current); chart.current = instance; paint();
            instance.on('click', (event: any) => { if (event.data?.point) inspect.current([{ seriesIndex: event.seriesIndex, dataIndex: event.dataIndex }]); });
            instance.on('updateAxisPointer', (event: any) => inspect.current(chartAxisSelection(renderedOption, event)));
            instance.on('datazoom', (event: any) => {
                const value = event.batch?.[0] || event;
                if (!Number.isFinite(value.start) || !Number.isFinite(value.end)) return;
                zoomFrame.push({ start: value.start, end: value.end });
            });
            const lastDate = dates[rangeRef.current.end];
            inspect.current(lines.flatMap((line, seriesIndex) => line.points.flatMap((point, dataIndex) => point.date === lastDate && Number.isFinite(point.value) ? [{ seriesIndex, dataIndex }] : [])));
            if (typeof ResizeObserver !== 'undefined') { observer = new ResizeObserver(resize); observer.observe(node.current); }
            window.addEventListener('resize', resize); window.addEventListener('atlas-appearance-change', paint);
        }).catch(() => { if (active) setFailed(true); });
        return () => { active = false; resizeFrame.cancel(); zoomFrame.cancel(); observer?.disconnect(); window.removeEventListener('resize', resize); window.removeEventListener('atlas-appearance-change', paint); chart.current?.dispose(); chart.current = null; option.current = null; };
    }, [lines, unit, label, from, to]);
    const inspectPointer = (event: React.PointerEvent<HTMLDivElement>) => {
        if (!chart.current || !node.current || !dates.length) return;
        const bounds = node.current.getBoundingClientRect(), raw = chart.current.convertFromPixel({ xAxisIndex: 0 }, event.clientX - bounds.left);
        if (!Number.isFinite(raw)) return;
        const low = Date.parse(dates[rangeRef.current.start] + 'T12:00:00Z'), high = Date.parse(dates[rangeRef.current.end] + 'T12:00:00Z');
        const entries = chartAxisSelection(option.current, { axesInfo: [{ axisDim: 'x', value: Math.max(low, Math.min(high, raw)) }] });
        if (!entries.length) return;
        inspect.current(entries); setInspecting(true);
        chart.current.dispatchAction({ type: 'showTip', seriesIndex: entries[0].seriesIndex, dataIndex: entries[0].dataIndex });
    };
    const pointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
        if (event.button !== 0 || !chart.current || !node.current) return;
        const bounds = node.current.getBoundingClientRect();
        if (!chart.current.containPixel({ gridIndex: 0 }, [event.clientX - bounds.left, event.clientY - bounds.top])) return;
        gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, horizontal: event.pointerType !== 'touch', cancelled: false };
        if (event.pointerType !== 'touch') event.currentTarget.focus({ preventScroll: true });
    };
    const pointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
        const active = gesture.current;
        if (!active) {
            if (event.pointerType === 'mouse' && event.buttons === 0 && chart.current && node.current) {
                const bounds = node.current.getBoundingClientRect();
                if (chart.current.containPixel({ gridIndex: 0 }, [event.clientX - bounds.left, event.clientY - bounds.top])) inspectPointer(event);
                else setInspecting(false);
            }
            return;
        }
        if (active.id !== event.pointerId || active.cancelled) return;
        const dx = Math.abs(event.clientX - active.x), dy = Math.abs(event.clientY - active.y);
        if (!active.horizontal && dy > dx + 6) { active.cancelled = true; setInspecting(false); return; }
        if (dx > 6 || dy > 6) { active.cancelled = true; setInspecting(false); }
    };
    const pointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
        if (gesture.current?.id !== event.pointerId) return;
        if (!gesture.current.cancelled) inspectPointer(event);
        gesture.current = null;
        if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    };
    const keyboard = (event: React.KeyboardEvent<HTMLDivElement>) => {
        const items = lines.flatMap((line, seriesIndex) => line.points.flatMap((point, dataIndex) => Number.isFinite(point.value) ? [{ point, seriesIndex, dataIndex }] : [])).sort((a, b) => a.point.date.localeCompare(b.point.date) || a.seriesIndex - b.seriesIndex);
        if (!items.length) return;
        let current = items.findIndex(item => item.point === selection[0]?.point && item.seriesIndex === selection[0]?.lineIndex);
        if (current < 0) current = items.length - 1;
        const next = event.key === 'ArrowLeft' || event.key === 'ArrowDown' ? Math.max(0, current - 1) : event.key === 'ArrowRight' || event.key === 'ArrowUp' ? Math.min(items.length - 1, current + 1) : event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 : null;
        if (next != null) { event.preventDefault(); setInspecting(true); changeRange(revealChartIndex(rangeRef.current, dates.length, dates.indexOf(items[next].point.date))); inspect.current([items[next]]); chart.current?.dispatchAction({ type: 'showTip', seriesIndex: items[next].seriesIndex, dataIndex: items[next].dataIndex }); }
        if (event.key === 'Escape') { setSelection([]); setInspecting(false); chart.current?.dispatchAction({ type: 'hideTip' }); }
    };
    if (!lines.some(line => line.points.some(point => point.value != null))) return <div className="strength-chart-empty">{copy('這個期間沒有紀錄', 'No records in this period')}</div>;
    const first = selection[0], anchor = first && inspecting ? chartPointAnchor(chart.current, option.current?.series?.[first.lineIndex]?.data?.[first.dataIndex], first.lineIndex, first.dataIndex) : null;
    return <div className="strength-chart-wrap atlas-chart atlas-strength-chart" data-point-count={dates.length} data-window-count={range.end - range.start + 1} data-range-start={range.start} data-range-end={range.end}>
        {failed ? <p role="status">{copy('圖表無法載入，可查看下方數值。', 'Chart unavailable. Values are available below.')}</p> : <div ref={node} className="strength-chart chart-canvas" role="group" tabIndex={0} aria-label={label} onKeyDown={keyboard}
            onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp}
            onPointerCancel={() => { gesture.current = null; setInspecting(false); }} onLostPointerCapture={event => { if (event.target === event.currentTarget) gesture.current = null; }}
            onPointerLeave={event => { if (!gesture.current && event.pointerType === 'mouse') setInspecting(false); }}
            onFocus={() => setInspecting(true)} onBlur={() => setInspecting(false)}/>}
        {anchor && <ChartPointTooltip {...anchor}><time className="chart-tooltip-date" dateTime={first.point.date}>{chartDateLabel(first.point.date, { full: true })}</time>{selection.map(item => <div className="chart-tooltip-row" key={`${item.lineIndex}:${item.dataIndex}`}><span className="chart-series-mark" style={{ color: 'var(--appearance-chart-' + (item.lineIndex % 6) + ', ' + STRENGTH_COLORS[item.lineIndex % 6] + ')' }}/><span>{item.name}</span><strong>{number(item.point.value!, 1)} {unit}</strong></div>)}</ChartPointTooltip>}
        {selection.length > 0 && <div className="chart-inspection" aria-live="polite" aria-atomic="true"><time className="chart-readout-date" dateTime={selection[0].point.date}>{chartDateLabel(selection[0].point.date, { full: true })}</time>
            {selection.map(item => <div className="chart-inspection-row" key={`${item.lineIndex}:${item.dataIndex}`}><span className="chart-series-mark" style={{ color: 'var(--appearance-chart-' + (item.lineIndex % 6) + ', ' + STRENGTH_COLORS[item.lineIndex % 6] + ')', borderTopStyle: ['solid', 'dashed', 'dotted'][item.lineIndex % 3] as 'solid' }} aria-hidden="true"/><span className="chart-inspection-name">{item.name}</span><strong>{number(item.point.value!, 1)} {unit}</strong>{onPoint && <button type="button" className="chart-record-action" onClick={() => onPoint(item.point)} aria-label={`${copy('紀錄', 'Record')} · ${item.name} · ${item.point.date}`}>{copy('紀錄', 'Record')}<Icon name="arrow" size={16}/></button>}</div>)}
        </div>}
        {lines.length > 1 && selection.length < lines.length && <ul className="strength-chart-key">{lines.map((line, index) => <li key={line.id}><span aria-hidden="true" style={{ color: 'var(--appearance-chart-' + (index % 6) + ', ' + STRENGTH_COLORS[index % 6] + ')', borderTopStyle: ['solid', 'dashed', 'dotted'][index % 3] as 'solid' }}/>{line.name}</li>)}</ul>}
        <StrengthValues lines={lines} unit={unit} onPoint={onPoint} failed={failed}/>
    </div>;
}

const StrengthValues = React.memo(function StrengthValues({ lines, unit, onPoint, failed }: { lines: StrengthChartLine[]; unit: string; onPoint?: (point: StrengthChartPoint) => void; failed: boolean }) {
    const [open, setOpen] = React.useState(false);
    const shown = open || failed;
    const rows = React.useMemo(() => shown ? lines.flatMap(line => line.points.filter(point => point.value != null).map(point => ({ ...point, name: line.name, lineId: line.id }))).sort((a, b) => b.date.localeCompare(a.date)) : [], [lines, shown]);
    return <details className="strength-values" open={shown || undefined} onToggle={event => setOpen(event.currentTarget.open)}><summary>{copy('數值', 'Values')}</summary>{shown && <div className="strength-table-scroll"><table><thead><tr><th>{copy('日期', 'Date')}</th><th>{copy('動作', 'Exercise')}</th><th>{unit}</th></tr></thead><tbody>{rows.map(point => <tr key={point.lineId + point.date}><td>{onPoint ? <button className="strength-text-link" onClick={() => onPoint(point)}>{point.date}</button> : point.date}</td><td>{point.name}</td><td>{number(point.value!, 1)}</td></tr>)}</tbody></table></div>}</details>;
});
