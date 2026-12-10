import { t } from '../lib/i18n.ts';
import * as React from 'react';
import { fmt } from '../lib/api.ts';
import { chartAxisNumber, chartDateLabel, chartDomain, chartTimestamp, chartMinimumSpan, chartTickIndexes, chartTrace } from '../lib/chart-options.ts';
import { ChartPointTooltip } from './ChartViewport.tsx';
import { clampChartRange, chartRangeForDates, revealChartIndex, type ChartRange } from '../lib/chart-viewport.ts';
import { bindChartGestures } from '../lib/chart-gestures.ts';
import { getPreferences } from '../lib/preferences.ts';
import { Icon } from './ui.tsx';
import './Chart.css';
import {TrendPeriodMarks} from './TrendPeriodMarks.tsx';

type MiniChartItem = { point: any; key: string; time: number | null; originalIndex: number; gapBefore?: boolean };
type MiniChartAverages = { label: string; periods: { from: string; to: string; value: number }[]; format?: (value:number)=>string };
const CHART_DAY_MS = 86_400_000;
let chartFillSequence = 0;
export class MiniChart extends React.Component<any, { width: number; selectedKey: string | null; range: ChartRange | null; rangeKey: string }> {
    state = { width: 320, selectedKey: null as string | null, range: null as ChartRange | null, rangeKey: '' };
    container = React.createRef<HTMLDivElement>();
    readonly fillId = 'mini-trace-fill-' + ++chartFillSequence;
    observer?: ResizeObserver;
    observedContainer: HTMLDivElement | null = null;
    cachedPoints: any;
    cachedItems: MiniChartItem[] = [];
    cachedGapMs: number | undefined;
    cachedCalendarAxis: string | undefined;
    geometryKeys: unknown[] = [];
    cachedGeometry?: ReturnType<MiniChart['computeGeometry']>;
    drawingGeometry?: ReturnType<MiniChart['geometry']>;
    drawingOverlay: any;
    drawingLabelValues?: boolean;
    drawingAverages?: MiniChartAverages;
    cachedDrawing?: { path: string; area: string; isolatedPoints: Array<{ x: number; y: number; key: string }>; overlayPath: string; overlayIsolated: Array<{ x: number; y: number; key: string }>; bars: React.ReactNode; periodLines: React.ReactNode; pointValues: React.ReactNode; calendarTicks: React.ReactNode };
    itemIndexes = new Map<string, number>();
    cachedInitialItems?: MiniChartItem[];
    cachedInitialRange?: ChartRange;
    cachedInitialKey = '';
    barElements = new Map<number, SVGRectElement>();
    selectedBar: SVGRectElement | null = null;
    gestureCleanup?: () => void;
    pendingRangeNotice?: { first: any; last: any; key: string; points: any };
    measure = () => {
        const width = this.container.current?.clientWidth;
        if (width && Math.round(width) !== this.state.width) this.setState({ width: Math.round(width) });
    };
    observe = () => {
        if (this.observedContainer === this.container.current) return;
        this.observer?.disconnect(); this.observer = undefined;
        this.observedContainer = this.container.current;
        this.gestureCleanup?.();
        const svg = this.container.current?.querySelector('svg');
        if (svg) this.gestureCleanup = bindChartGestures(svg, {
            state: () => ({ ...this.range(), min: 0, max: this.items().length - 1, minSpan: 1 }),
            bounds: () => { const rect = svg.getBoundingClientRect(), g = this.geometry(); return { left: rect.left + g.left / g.width * rect.width, top: rect.top, width: g.plotWidth / g.width * rect.width, height: rect.height - g.bottom }; },
            change: this.changeRange,
            commit: this.commitRange,
            inspect: clientX => this.inspectAt(clientX, svg),
        });
        this.measure();
        if (typeof ResizeObserver !== 'undefined' && this.observedContainer) {
            this.observer = new ResizeObserver(this.measure); this.observer.observe(this.observedContainer);
        }
    };
    componentDidMount() { this.observe(); this.syncSelectedBar(); window.addEventListener('resize', this.measure); }
    componentDidUpdate() { this.observe(); this.syncSelectedBar(); }
    componentWillUnmount() { this.gestureCleanup?.(); this.observer?.disconnect(); this.barElements.clear(); this.selectedBar = null; window.removeEventListener('resize', this.measure); }
    syncSelectedBar() {
        if (!this.props.bar) return;
        const range = this.range(), selected = this.itemIndexes.get(this.state.selectedKey || '') ?? range.end;
        const index = selected >= range.start && selected <= range.end ? selected - range.start : range.end - range.start;
        const next = this.barElements.get(index) || null;
        if (this.selectedBar === next) return;
        this.selectedBar?.classList.remove('is-selected'); next?.classList.add('is-selected'); this.selectedBar = next;
    }
    items() {
        if (this.cachedPoints !== this.props.points || this.cachedGapMs !== this.props.maxGapMs || this.cachedCalendarAxis !== this.props.calendarAxis) {
            this.cachedPoints = this.props.points; this.cachedGapMs = this.props.maxGapMs; this.cachedCalendarAxis=this.props.calendarAxis;
            const source = (this.props.points || []).map((point: any, originalIndex: number): MiniChartItem => ({ point, originalIndex, key: String(point.id || `${point.date ?? point.label ?? ''}:${originalIndex}`), time: chartTimestamp((this.props.calendarAxis && point.day) || point.date || point.label) }));
            if (source.every((item: MiniChartItem) => item.time != null)) source.sort((a: MiniChartItem, b: MiniChartItem) => a.time! - b.time! || a.originalIndex - b.originalIndex);
            let gap = false, previousTime: number | null = null;
            this.cachedItems = source.flatMap((item: MiniChartItem) => {
                if (!Number.isFinite(item.point.value)) { gap = true; return []; }
                const elapsedGap = this.props.maxGapMs && item.time != null && previousTime != null && item.time - previousTime > this.props.maxGapMs;
                const value = { ...item, gapBefore: gap || !!elapsedGap }; gap = false; previousTime = item.time; return [value];
            });
            this.itemIndexes = new Map(this.cachedItems.map((item, index) => [item.key, index]));
        }
        return this.cachedItems;
    }
    rangeKey() { return `${this.props.title}:${this.props.unit}:${this.props.initialFrom || ''}:${this.props.initialTo || ''}:${this.items()[0]?.key}`; }
    range() {
        const items = this.items();
        if (this.state.range && this.state.rangeKey === this.rangeKey()) return clampChartRange(this.state.range, items.length);
        return this.initialRange();
    }
    initialRange() {
        const items = this.items();
        const key = `${this.props.initialFrom}:${this.props.initialTo}:${'initialFrom' in this.props}`;
        if (this.cachedInitialRange && this.cachedInitialItems === items && this.cachedInitialKey === key) return this.cachedInitialRange;
        this.cachedInitialItems = items; this.cachedInitialKey = key;
        return this.cachedInitialRange = chartRangeForDates(items.map(item => item.time), this.props.initialFrom, this.props.initialTo, items.length);
    }
    changeRange = (range: ChartRange) => {
        const items = this.items(), next = clampChartRange(range, items.length);
        let selected = this.itemIndexes.get(this.state.selectedKey || '') ?? -1;
        if (selected < 0) selected = next.end;
        selected = Math.max(next.start, Math.min(next.end, selected));
        const before = this.range();
        if (before.start === next.start && before.end === next.end && this.state.selectedKey === (items[selected]?.key || null)) return;
        if (before.start !== next.start || before.end !== next.end)
            this.pendingRangeNotice = { first: items[next.start]?.point, last: items[next.end]?.point, key: this.rangeKey(), points: this.props.points };
        this.setState({ range: next, rangeKey: this.rangeKey(), selectedKey: items[selected]?.key || null },()=>this.props.onInspect?.(items[selected]?.point??null));
    };
    commitRange = () => {
        const notice = this.pendingRangeNotice;
        this.pendingRangeNotice = undefined;
        if (notice && notice.key === this.rangeKey() && notice.points === this.props.points) this.props.onRangeChange?.(notice.first, notice.last);
    };
    geometry() {
        const range = this.range(), keys = [this.items(), range.start, range.end, this.state.width, this.props.bar, this.props.height, this.props.unit, this.props.referenceBand?.low, this.props.referenceBand?.high, this.props.percentDomain, this.props.calendarAxis, this.props.initialFrom, this.props.initialTo, this.props.overlayPoints, this.props.averages, getPreferences().locale, getPreferences().timezone];
        if (this.cachedGeometry && keys.every((value, index) => value === this.geometryKeys[index])) return this.cachedGeometry;
        this.geometryKeys = keys;
        return this.cachedGeometry = this.computeGeometry();
    }
    computeGeometry() {
        const range = this.range(), items = this.items().slice(range.start, range.end + 1), width = Math.max(180, this.state.width), bar = !!this.props.bar;
        const height = width < 480 ? Math.max(180, Math.min(this.props.averages ? 280 : 220, this.props.height || 204)) : this.props.height || 214;
        const integer = ['組', '次', '天', '筆', 'sets', 'reps', 'days', 'セット', '回', '日', '件'].includes(this.props.unit);
        const band = this.props.referenceBand;
        const referenceValues = band && Number.isFinite(band.low) && Number.isFinite(band.high) ? [band.low, band.high] : [];
        const firstVisibleTime = items[0]?.time, lastVisibleTime = items.at(-1)?.time;
        const overlayValues = (this.props.overlayPoints || []).filter((p: any) => { const time = chartTimestamp(p.date); return time != null && firstVisibleTime != null && lastVisibleTime != null && time >= firstVisibleTime && time <= lastVisibleTime && Number.isFinite(p.value); }).map((p: any) => p.value);
        const periodValues = (this.props.averages?.periods || []).filter((p: any) => { const from = chartTimestamp(p.from), to = chartTimestamp(p.to); return from != null && to != null && firstVisibleTime != null && lastVisibleTime != null && from <= lastVisibleTime && to >= firstVisibleTime; }).map((p: any) => p.value);
        const values = items.map(item => item.point.value).concat(bar ? [0] : [], referenceValues, overlayValues, periodValues);
        const domain = this.props.percentDomain ? { min: 0, max: 100, step: 25, ticks: [0, 25, 50, 75, 100] } : chartDomain(values, integer, width < 480 ? 3 : 4, bar ? 0 : chartMinimumSpan(this.props.unit || '', values));
        const left = Math.min(width < 480 ? 62 : 76, Math.max(38, ...domain.ticks.map(value => chartAxisNumber(value, domain.step).length * 7 + 12)));
        const right = 12, top = this.props.averages ? 27 : this.props.calendarAxis ? 18 : 14, bottom = 28, plotWidth = Math.max(1, width - left - right);
        const firstTime = items[0]?.time, lastTime = items.at(-1)?.time;
        const timed = items.every(item => item.time != null) && firstTime !== lastTime;
        const slot = plotWidth / Math.max(1, items.length), inset = bar ? slot / 2 : 0;
        const initial = this.props.calendarAxis && this.initialRange();
        const from = initial ? chartTimestamp(this.props.initialFrom) : null, to = initial ? chartTimestamp(this.props.initialTo) : null;
        const calendar = initial && range.start === initial.start && range.end === initial.end && from != null && to != null && from <= to
            ? { from, to, x: (time: number) => left + (time - from + CHART_DAY_MS / 2) / (to - from + CHART_DAY_MS) * plotWidth }
            : null;
        const x = (index: number) => {
            const time = items[index].time;
            if (calendar && time != null) return calendar.x(time);
            return left + inset + (items.length === 1 ? .5 : timed ? (time! - firstTime!) / (lastTime! - firstTime!) : index / (items.length - 1)) * (plotWidth - inset * 2);
        };
        const y = (value: number) => top + (domain.max - value) / (domain.max - domain.min) * (height - top - bottom);
        const intraday = timed && lastTime! - firstTime! < 2 * CHART_DAY_MS && items.some(item => String(item.point.date ?? item.point.label).includes('T'));
        return { items, range, width, height, bar, domain, left, right, top, bottom, plotWidth, slot, x, y, intraday, calendar };
    }
    select = (index: number) => {
        const item = this.items()[index];
        if (item && item.key !== this.state.selectedKey) {
            const before = this.range(), next = revealChartIndex(before, this.items().length, index);
            this.setState({ selectedKey: item.key, range: next, rangeKey: this.rangeKey() }, () => {
                this.props.onInspect?.(item.point);
                if (before.start !== next.start || before.end !== next.end) this.props.onRangeChange?.(this.items()[next.start]?.point, this.items()[next.end]?.point);
            });
        }
    };
    inspectAt = (clientX: number, element: SVGSVGElement) => {
        const geometry = this.geometry(), rect = element.getBoundingClientRect();
        const position = (clientX - rect.left) / rect.width * geometry.width;
        if (position < geometry.left || position > geometry.width - geometry.right) return;
        let low = 0, high = geometry.items.length - 1;
        while (low < high) { const middle = Math.floor((low + high) / 2); if (geometry.x(middle) < position) low = middle + 1; else high = middle; }
        if (low > 0 && Math.abs(geometry.x(low - 1) - position) < Math.abs(geometry.x(low) - position)) low--;
        this.select(low + geometry.range.start);
    };
    keyDown = (event: React.KeyboardEvent<SVGSVGElement>) => {
        const items = this.items();
        let index = items.findIndex(item => item.key === this.state.selectedKey);
        if (index < 0) index = this.range().end;
        const next = event.key === 'ArrowLeft' || event.key === 'ArrowDown' ? Math.max(0, index - 1) : event.key === 'ArrowRight' || event.key === 'ArrowUp' ? Math.min(items.length - 1, index + 1) : event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 : null;
        if (next != null) { event.preventDefault(); this.select(next); }
        if (event.key === 'Escape') { this.setState({ selectedKey: null }); this.props.onInspect?.(null); }
    };
    drawing(geometry: ReturnType<MiniChart['geometry']>) {
        if (this.cachedDrawing && this.drawingGeometry === geometry && this.drawingOverlay === this.props.overlayPoints && this.drawingAverages === this.props.averages && this.drawingLabelValues === this.props.labelPointValues) return this.cachedDrawing;
        const { items, plotWidth, x, y, left, bar, slot, calendar } = geometry;
        const displayIndexes = new Set<number>([0, items.length - 1]);
        const bucket = Math.max(1, Math.ceil(items.length / Math.max(1, plotWidth)));
        for (let start = 0; start < items.length; start += bucket) {
            let minimum = start, maximum = start;
            for (let index = start + 1; index < Math.min(items.length, start + bucket); index++) { if (items[index].point.value < items[minimum].point.value) minimum = index; if (items[index].point.value > items[maximum].point.value) maximum = index; }
            displayIndexes.add(minimum); displayIndexes.add(maximum);
        }
        const gaps = items.map((item, index) => { if (item.gapBefore && index > 0) { displayIndexes.add(index - 1); displayIndexes.add(index); } return item.gapBefore ? 1 : 0; });
        for (let index = 1; index < gaps.length; index++) gaps[index] += gaps[index - 1];
        const drawn = [...displayIndexes].sort((a, b) => a - b);
        const { path, area } = chartTrace(drawn.filter(index=>index>=0 && index<items.length), index => ({x:x(index),y:y(items[index].point.value)}), position => position > 0 && gaps[drawn[position]] === gaps[drawn[position-1]], geometry.height-geometry.bottom);
        const isolatedPoints = !bar ? drawn.flatMap((index, position) => {
            const prevSame = position > 0 && gaps[index] === gaps[drawn[position - 1]];
            const nextSame = position < drawn.length - 1 && gaps[drawn[position + 1]] === gaps[index];
            return !prevSame && !nextSame ? [{ x: x(index), y: y(items[index].point.value), key: items[index].key }] : [];
        }) : [];
        const rolling = this.props.overlayPoints as { date: string; value: number | null }[] | undefined;
        let overlayConnected = false;
        const firstTime = items[0]?.time, lastTime = items.at(-1)?.time;
        const overlayCoords = firstTime != null && lastTime != null && lastTime > firstTime ? (rolling || []).map((point, index) => {
            const time = chartTimestamp(point.date);
            if (point.value == null || !Number.isFinite(point.value) || time == null || time < firstTime || time > lastTime) return null;
            const px = calendar ? calendar.x(time) : left + (bar ? slot / 2 : 0) + (time - firstTime) / (lastTime - firstTime) * (plotWidth - (bar ? slot : 0));
            return { x: px, y: y(point.value), key: `overlay-${point.date}-${index}` };
        }) : [];
        const overlayPath = overlayCoords.map(coord => {
            if (!coord) { overlayConnected = false; return ''; }
            const segment = `${overlayConnected ? 'L' : 'M'}${coord.x},${coord.y}`; overlayConnected = true; return segment;
        }).join(' ');
        const overlayIsolated = overlayCoords.flatMap((coord, index) =>
            coord && !overlayCoords[index - 1] && !overlayCoords[index + 1] ? [coord] : []);
        const selected = this.itemIndexes.get(this.state.selectedKey || '') ?? geometry.range.end;
        const selectedIndex = selected >= geometry.range.start && selected <= geometry.range.end ? selected - geometry.range.start : items.length - 1;
        const bars = bar ? items.map((item, index) => <rect key={item.key} ref={node => { if (node) { this.barElements.set(index, node); if (index === selectedIndex) this.selectedBar = node; } else this.barElements.delete(index); }} x={x(index) - Math.max(2, slot * .64) / 2} y={y(item.point.value)} width={Math.max(2, slot * .64)} height={Math.max(0, y(0) - y(item.point.value))} rx={Math.min(3, slot * .16)} className={'chart-bar' + (index === selectedIndex ? ' is-selected' : '')}/>) : null;
        const averages: MiniChartAverages | undefined = this.props.averages;
        const periodLines = calendar && averages && <TrendPeriodMarks periods={averages.periods}
            bounds={period=>[calendar.x(Date.parse(period.from)-CHART_DAY_MS/2),calendar.x(Date.parse(period.to)+CHART_DAY_MS/2)]}
            y={y} format={averages.format||chartAxisNumber} top={geometry.top} bottom={geometry.height-geometry.bottom}/>;
        const positions: { x: number; y: number; halfWidth: number }[] = [];
        const pointValues = this.props.labelPointValues!==false && calendar && this.props.calendarAxis === 'day' && items.map((item, index) => {
            const px = x(index), py = y(item.point.value), value = chartAxisNumber(item.point.value);
            const halfWidth = value.length * 3.5;
            const level = [py - 9, py + 17].find(level => level < geometry.height - geometry.bottom + 8 && positions.every(other =>
                Math.abs(px - other.x) > halfWidth + other.halfWidth + 2 || Math.abs(level - other.y) >= 14));
            if (level == null) return null;
            positions.push({ x: px, y: level, halfWidth });
            return <text key={item.key} x={px} y={level} textAnchor="middle" className="chart-observation-value">{value}</text>;
        });
        let calendarTicks: React.ReactNode = null;
        if (calendar) {
            const days = (calendar.to - calendar.from) / CHART_DAY_MS + 1;
            calendarTicks = chartTickIndexes(Math.floor(days), plotWidth, 64).map(index => {
                const time = calendar.from + index * CHART_DAY_MS;
                const px = calendar.x(time);
                return <text key={time} x={px} y={geometry.height - 6} textAnchor={index===0?'start':index===days-1?'end':'middle'} className="chart-axis">{chartDateLabel(new Date(time).toISOString().slice(0, 10))}</text>;
            });
        }
        this.drawingGeometry = geometry; this.drawingOverlay = this.props.overlayPoints;
        this.drawingAverages = averages; this.drawingLabelValues = this.props.labelPointValues;
        return this.cachedDrawing = { path, area, isolatedPoints, overlayPath, overlayIsolated, bars, periodLines, pointValues, calendarTicks };
    }
    render() {
        const { title, unit = '', onPoint } = this.props;
        const formatted=(value:number)=>this.props.formatPointValue?this.props.formatPointValue(value):fmt(value,unit);
        const geometry = this.geometry();
        const { items, range, width, height, bar, domain, left, right, top, bottom, plotWidth, slot, x, y } = geometry;
        if (!items.length) return null;
        const rawIndex = (this.itemIndexes.get(this.state.selectedKey || '') ?? -1) - range.start;
        const found = rawIndex >= 0 && rawIndex < items.length ? rawIndex : -1, selectedIndex = found < 0 ? items.length - 1 : found, selected = items[selectedIndex];
        const pointLabel = (item: MiniChartItem) => chartDateLabel(item.point.date ?? item.point.label, { full: true });
        const currentItem = selected || items[items.length - 1];
        const averages: MiniChartAverages | undefined = this.props.averages;
        const selectedDay = currentItem.point.day || String(currentItem.point.date).slice(0, 10);
        const average = geometry.calendar && averages?.periods.find(period => period.from <= selectedDay && period.to >= selectedDay);
        const averageDates = average ? `${chartDateLabel(average.from)} – ${chartDateLabel(average.to)}` : '';
        const selectionText = `${pointLabel(currentItem)}: ${formatted(currentItem.point.value)}` + (average ? ` · ${averages!.label} ${averageDates}: ${formatted(average.value)}` : '');
        const showSelection = !this.props.calendarAxis || found >= 0;
        const { intraday } = geometry;
        const label = (index: number) => { const text = chartDateLabel(items[index].point.date ?? items[index].point.label, { time: intraday }); const limit = width < 480 ? 15 : 22; return text.length > limit ? text.slice(0, limit - 1) + '…' : text; };
        const tickIndexes = chartTickIndexes(items.length, plotWidth, 72);
        const firstTime = items[0]?.time, lastTime = items.at(-1)?.time;
        const timeTicks = !geometry.calendar && firstTime != null && lastTime != null && lastTime > firstTime && items.every(item=>item.time!=null)
            ? chartTickIndexes(Math.max(2, Math.floor((lastTime-firstTime)/(intraday?60000:CHART_DAY_MS))+1), plotWidth, lastTime-firstTime>366*CHART_DAY_MS?104:78).map((i,_index,all) => {
                const fraction = i/Math.max(1,all.at(-1)!);
                const time = firstTime + (lastTime-firstTime)*fraction;
                const date = new Date(time).toISOString();
                return {x:x(0)+(x(items.length-1)-x(0))*fraction,label:chartDateLabel(intraday?date:date.slice(0,10),{time:intraday,full:!intraday && lastTime-firstTime>366*CHART_DAY_MS})};
            }) : null;
        const { path, area, isolatedPoints, overlayPath, overlayIsolated, bars, periodLines, pointValues, calendarTicks } = this.drawing(geometry);
        const band = this.props.referenceBand, rolling = this.props.overlayPoints;
        const showObs = !bar && (this.props.showPoints || items.length <= 18) && (pointValues || items.length <= 45);
        return <div className={'mini-chart atlas-chart' + (bar ? ' atlas-bar-chart' : '') + (rolling ? ' has-rolling-trend' : '') + (averages ? ' has-average-periods' : '') + (this.props.calendarAxis === 'day' ? ' has-point-values' : '')} ref={this.container} data-point-count={this.items().length} data-window-count={range.end - range.start + 1} data-range-start={range.start} data-range-end={range.end}>
            <svg viewBox={`0 0 ${width} ${height}`} style={{ height, cursor: this.items().length > 1 ? 'grab' : 'crosshair' }} role="slider" tabIndex={0} aria-label={title} aria-valuemin={1} aria-valuemax={this.items().length} aria-valuenow={range.start + selectedIndex + 1} aria-valuetext={selectionText} onKeyDown={this.keyDown}
>
                <defs><linearGradient id={this.fillId} x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stopColor="var(--accent)" stopOpacity=".14"/><stop offset="100%" stopColor="var(--accent)" stopOpacity="0"/></linearGradient></defs>
                {band && Number.isFinite(band.low) && Number.isFinite(band.high) && <rect x={left} y={y(Math.min(domain.max, band.high))} width={plotWidth} height={Math.max(0, y(Math.max(domain.min, band.low)) - y(Math.min(domain.max, band.high)))} className="chart-reference-band"/>}
                {domain.ticks.map(value => <g key={value}><line x1={left} x2={width - right} y1={y(value)} y2={y(value)} className="chart-grid"/><text x={left - 9} y={y(value) + 4} textAnchor="end" className="chart-axis">{chartAxisNumber(value, domain.step)}</text></g>)}
                {!bar && !rolling && !averages && <path d={area} fill={'url(#'+this.fillId+')'}/>}
                {bar ? bars : <path d={path} className="chart-trend" vectorEffect="non-scaling-stroke"/>}
                {overlayPath && <path d={overlayPath} className="chart-rolling-trend" vectorEffect="non-scaling-stroke"/>}
                {overlayIsolated.map(pt => <circle key={pt.key} cx={pt.x} cy={pt.y} r={2.5} className="chart-rolling-point"/>)}
                {periodLines}
                {showObs && items.map((item, index) => <circle key={item.key} cx={x(index)} cy={y(item.point.value)} r={pointValues ? 4 : 2.5} className="chart-observation-point"/>)}
                {!showObs && isolatedPoints.map(pt => <circle key={pt.key} cx={pt.x} cy={pt.y} r={2.5} className="chart-observation-point"/>)}
                {pointValues}
                {found >= 0 && <line x1={x(selectedIndex)} x2={x(selectedIndex)} y1={top} y2={height - bottom} className="chart-crosshair"/>}
                {!bar && showSelection && <circle cx={x(selectedIndex)} cy={y(selected.point.value)} r={4.5} className="chart-current"/>}
                {calendarTicks || (timeTicks ? timeTicks.map((tick,i)=><text key={i} x={tick.x} y={height-6} textAnchor={i===0?'start':i===timeTicks.length-1?'end':'middle'} className="chart-axis">{tick.label}</text>) : tickIndexes.map((index, position) => <text key={index} x={tickIndexes.length === 1 ? x(index) : position === 0 ? left : position === tickIndexes.length - 1 ? width - right : x(index)} y={height - 6} textAnchor={tickIndexes.length === 1 ? 'middle' : position === 0 ? 'start' : position === tickIndexes.length - 1 ? 'end' : 'middle'} className="chart-axis">{label(index)}</text>))}
            </svg>
            {this.props.chartKey}
            {selected && found >= 0 && <ChartPointTooltip x={x(selectedIndex)} y={y(selected.point.value)} width={width} height={height}><time className="chart-tooltip-date">{pointLabel(selected)}</time><div className="chart-tooltip-row"><strong>{formatted(selected.point.value)}</strong></div>{average && <div className="chart-tooltip-row"><span>{averageDates}</span><strong>{formatted(average.value)}</strong></div>}</ChartPointTooltip>}
            {selected && (!this.props.readoutOnInspect||this.state.selectedKey!==null) && <div className="chart-readout" aria-live="polite" aria-atomic="true"><span className="chart-readout-date">{pointLabel(selected)}</span><strong>{formatted(selected.point.value)}</strong>{onPoint && <button type="button" className="chart-record-action" data-record-id={selected.point.id} onClick={() => onPoint(selected.point)} aria-label={`${t('紀錄')} · ${t('原始紀錄')} · ${pointLabel(selected)}`}>{t('紀錄')}<Icon name="arrow" size={16}/></button>}</div>}
        </div>;
    }
}
