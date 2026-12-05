import { getPreferences, measurement, number } from './preferences.ts';
import { t } from './i18n.ts';
import { chartLowerBound } from './chart-performance.ts';

const numberFormats = new Map<string, Intl.NumberFormat>();
const dateFormats = new Map<string, Intl.DateTimeFormat>();
function cachedFormat<T>(cache: Map<string, T>, key: string, create: () => T): T {
    let format = cache.get(key);
    if (!format) { if (cache.size >= 32) cache.clear(); format = create(); cache.set(key, format); }
    return format;
}

/** Numeric axes use the same legible increments at every rendered width. */
export function chartDomain(values: number[], integer = false, intervals = 3, minimumSpan = 0) {
    const finite = values.filter(Number.isFinite);
    let low = finite.reduce((value, next) => Math.min(value, next), Infinity), high = finite.reduce((value, next) => Math.max(value, next), -Infinity);
    if (!finite.length) { low = 0; high = 1; }
    const nonnegative = low >= 0;
    const spread = Math.max(high - low, minimumSpan, high === low ? Math.max(Math.abs(high) * .08, integer ? 2 : .5) : 0);
    const center = (low + high) / 2;
    low = Math.min(low, center - spread / 2); high = Math.max(high, center + spread / 2);
    const padding = spread * .06;
    const raw = (high - low + 2 * padding || 1) / intervals;
    const magnitude = 10 ** Math.floor(Math.log10(raw));
    const factor = raw / magnitude;
    const niceStep = ([1, 2, 2.5, 5, 10].find(value => factor <= value) || 10) * magnitude;
    const step = integer ? Math.max(1, Math.ceil(niceStep)) : niceStep;
    let min = Math.floor((low - padding) / step) * step, max = Math.ceil((high + padding) / step) * step;
    if (nonnegative && min < 0) min = 0;
    if (max <= min) max = min + step;
    const ticks = Array.from({ length: Math.min(9, Math.round((max - min) / step) + 1) }, (_, index) => Number((min + index * step).toPrecision(12)));
    return { min, max, step, ticks };
}

/** Use a readable minimum range for familiar health units, without clamping observations. */
export function chartMinimumSpan(unit: string, _values: number[]) {
    const u = unit.trim().toLowerCase();
    if (u === 'ms') return 20;
    if (u === 'bpm') return 10;
    if (u === 'kg') return 2;
    if (u === 'lb') return 4;
    if (u === '%') return 5;
    if (u === '°c') return 1;
    if (['步', 'steps'].includes(u)) return 1000;
    return 0;
}

/** Tick labels are spaced by the actual plot width, not the number of observations. */
export function chartTickIndexes(length: number, plotWidth: number, labelWidth = 70) {
    if (length < 1) return [];
    let count = Math.min(length, Math.max(2, Math.floor(plotWidth / labelWidth) + 1));
    while (count > 2 && Math.floor((length - 1) / (count - 1)) * plotWidth / (length - 1) < labelWidth) count--;
    return Array.from(new Set(Array.from({ length: count }, (_, i) => Math.round(i * (length - 1) / Math.max(1, count - 1)))));
}

/** Build each observed run separately: neither the trace nor its fill bridges a data gap. */
export function chartTrace<T>(points: T[], getPoint: (point: T, index: number) => { x: number; y: number } | null, connects: (index: number) => boolean, floor: number) {
    let run: { x: number; y: number }[] = [];
    const runs: { x: number; y: number }[][] = [];
    for (let i = 0; i < points.length; i++) {
        const point = getPoint(points[i], i);
        if (!point || !connects(i)) { if (run.length) runs.push(run); run = []; }
        if (point) run.push(point);
    }
    if (run.length) runs.push(run);
    const path = runs.map(r => r.map((p, i) => (i ? 'L' : 'M') + p.x + ',' + p.y).join(' ')).join(' ');
    const area = runs.filter(r => r.length > 1).map(r => r.map((p, i) => (i ? 'L' : 'M') + p.x + ',' + p.y).join(' ') + ' L' + r.at(-1)!.x + ',' + floor + ' L' + r[0].x + ',' + floor + ' Z').join(' ');
    return { path, area, isolated: runs.filter(r => r.length === 1).map(r => r[0]) };
}

/** A subtle directional fill for a single measured series, never a comparison or forecast. */
export function chartArea(color: string) {
    return { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color }, { offset: 1, color: 'transparent' }] }, opacity: .13 };
}

export function chartAxisNumber(value: number, step?: number) {
    const digits = step && step < 1 ? Math.min(6, Math.max(0, Math.ceil(-Math.log10(step)) + 1)) : step && !Number.isInteger(step) ? 1 : 2;
    const locale = getPreferences().locale, compact = Math.abs(value) >= 10000;
    return cachedFormat(numberFormats, `${locale}:${digits}:${compact}`, () => new Intl.NumberFormat(locale, { maximumFractionDigits: digits, ...(compact ? { notation: 'compact' as const, maximumFractionDigits: 1 } : {}) })).format(value);
}

export function chartTimestamp(value: unknown): number | null {
    const text = String(value ?? '');
    if (!/^\d{4}-\d{2}-\d{2}(?:T.*)?$/.test(text)) return null;
    const time = Date.parse(text);
    return Number.isFinite(time) ? time : null;
}

export function chartDateLabel(value: unknown, options: { time?: boolean; full?: boolean } = {}) {
    const text = String(value ?? ''), timestamp = chartTimestamp(text);
    if (timestamp == null) return text;
    const prefs = getPreferences(), dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(text);
    const format: Intl.DateTimeFormatOptions = options.time && !options.full
        ? { hour: '2-digit', minute: '2-digit', hour12: false }
        : { month: 'numeric', day: 'numeric', ...(options.full ? { year: 'numeric' as const, ...(!dateOnly ? { hour: '2-digit' as const, minute: '2-digit' as const, hour12: false } : {}) } : {}) };
    const timeZone = dateOnly ? 'UTC' : prefs.timezone;
    return cachedFormat(dateFormats, `${prefs.locale}:${timeZone}:${dateOnly}:${!!options.time}:${!!options.full}`, () => new Intl.DateTimeFormat(prefs.locale, { ...format, timeZone })).format(timestamp);
}

type AxisPoint = { seriesIndex: number; dataIndex: number; coordinate: number };
type AxisIndex = { series: any; points: AxisPoint[]; coordinates: number[]; raw: Map<number, AxisPoint>; byCoordinate: Map<number, AxisPoint[]> };
const axisIndexes = new WeakMap<object, { series: any; type: string; indexes: AxisIndex[] }>();
function axisIndex(option: any) {
    const type = option?.xAxis?.type;
    const cached = axisIndexes.get(option);
    if (cached && cached.series === option.series && cached.type === type) return cached.indexes;
    const indexes: AxisIndex[] = (option.series || []).map((series: any, seriesIndex: number) => {
        const points: AxisPoint[] = [], raw = new Map<number, AxisPoint>(), byCoordinate = new Map<number, AxisPoint[]>();
        if (!series.silent) (series.data || []).forEach((data: any, dataIndex: number) => {
            const point = data?.sourcePoint || data?.point;
            if (!point || !Number.isFinite(point.y ?? point.value)) return;
            const value = Array.isArray(data.value) ? data.value[0] : dataIndex;
            const coordinate = type === 'time' ? typeof value === 'number' ? value : Date.parse(value) : Number(value);
            if (!Number.isFinite(coordinate)) return;
            const entry = { seriesIndex, dataIndex, coordinate };
            points.push(entry); raw.set(dataIndex, entry);
            const group = byCoordinate.get(coordinate);
            if (group) group.push(entry); else byCoordinate.set(coordinate, [entry]);
        });
        points.sort((a, b) => a.coordinate - b.coordinate || a.dataIndex - b.dataIndex);
        return { series, points, coordinates: points.map(point => point.coordinate), raw, byCoordinate };
    });
    axisIndexes.set(option, { series: option.series, type, indexes });
    return indexes;
}

/** Index source points once; pointer movement then searches each visible series in O(log n). */
export function chartAxisSelection(option: any, event: any): Array<{ seriesIndex: number; dataIndex: number }> {
    const axis = (event.axesInfo || []).find((entry: any) => entry.axisDim === 'x');
    if (!option || !axis && !Number.isInteger(event.dataIndex)) return [];
    const selected = option.legend?.selected || {}, indexes = axisIndex(option);
    const visible = indexes.filter(index => !index.series.silent && selected[index.series.name] !== false);
    let anchor = visible.find(index => index === indexes[event.seriesIndex])?.raw.get(event.dataIndex);
    const target = Number(axis?.value);
    if (!anchor && Number.isFinite(target)) for (const index of visible) {
        const position = chartLowerBound(index.coordinates, target);
        for (const candidate of [index.points[position - 1], index.points[position]]) {
            if (!candidate) continue;
            const distance = Math.abs(candidate.coordinate - target), best = anchor ? Math.abs(anchor.coordinate - target) : Infinity;
            if (distance < best || distance === best && anchor && (candidate.seriesIndex < anchor.seriesIndex || candidate.seriesIndex === anchor.seriesIndex && candidate.dataIndex < anchor.dataIndex)) anchor = candidate;
        }
    }
    return anchor ? visible.flatMap(index => (index.byCoordinate.get(anchor!.coordinate) || []).map(({ seriesIndex, dataIndex }) => ({ seriesIndex, dataIndex }))) : [];
}

const displaySeriesCache = new WeakMap<object, { preferences: object; value: any }>();
export function displayChartSeries(series: any) {
    const preferences = getPreferences(), cached = displaySeriesCache.get(series);
    if (cached?.preferences === preferences) return cached.value;
    const value = { ...series, unit: measurement(0, series.unit).unit, points: (series.points || []).map((point: any) => ({ ...point,
        ...(series.binUnit && Number.isFinite(point.lower) && Number.isFinite(point.upper) ? { x: `${measurement(point.lower, series.binUnit).value.toFixed(1).replace(/\.0$/, '')}–${measurement(point.upper, series.binUnit).value.toFixed(1).replace(/\.0$/, '')}` } : {}),
        y: Number.isFinite(point.y) ? measurement(point.y, series.unit).value : null,
        ...(!series.binUnit ? { lower: Number.isFinite(point.lower) ? measurement(point.lower, series.unit).value : null, upper: Number.isFinite(point.upper) ? measurement(point.upper, series.unit).value : null } : {})
    })) };
    displaySeriesCache.set(series, { preferences, value });
    return value;
}
/** Keep direct pan and zoom on the plot without a second range control. */
export function timeChartDataZoom(start = 0, end = 100) {
    return [{ xAxisIndex: [0], filterMode: 'none', start, end, minSpan: .1, throttle: 16,
        id: 'time-inside', type: 'inside', zoomOnMouseWheel: true, moveOnMouseMove: true,
        moveOnMouseWheel: false, preventDefaultMouseMove: true }];
}

const safe = (text: unknown) => String(text ?? '').replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]!));
const intervalMethod = (series: any, point: any) => point?.quantityRange?.method === 'portion_bounds' ? 'portion_bounds' : series.role === 'forecast' ? 'prediction' : undefined;
export function analysisChartOption(input: any, options: { related?: any[]; bar?: boolean; title?: string; light?: boolean; width?: number } = {}) {
    const series = [input, ...(options.related || []).filter(row => row.unit === input.unit && row.type === input.type)].map(displayChartSeries);
    const first = series[0], scatter = first.type === 'scatter', bar = options.bar || first.type === 'bar' || first.type === 'heatmap';
    const mobile = (options.width || 700) < 480;
    const categories = [...new Set<string>(series.flatMap(row => row.points.map((point: any) => String(point.x))))];
    const dates = categories.length > 0 && categories.every(x => chartTimestamp(x) != null);
    const calendarDates = categories.every(x => /^\d{4}-\d{2}-\d{2}$/.test(x));
    if (dates) categories.sort((a, b) => chartTimestamp(a)! - chartTimestamp(b)!);
    const timeAxis = dates && !scatter;
    const times = categories.map(chartTimestamp);
    const intraday = timeAxis && times.length > 1 && times[times.length - 1]! - times[0]! < 2 * 86400000 && categories.some(value => value.includes('T'));
    const zoom = Math.max(...series.map(row => row.points.length)) > 1;
    const color = options.light ? '#53665e' : '#a6b6c5', gridColor = options.light ? '#e2e9e5' : '#334351';
    const palette = options.light ? ['#326d56', '#347ba6', '#865f1c', '#7958a2', '#b95148'] : ['#b9f56a', '#75c9ff', '#eebf76', '#b9b4ff', '#ff9f9b'];
    const values: any[] = [];
    for (const [index, row] of series.entries()) {
        const pointMap = new Map(row.points.map((point: any) => [String(point.x), point]));
        const name = row.role === 'history' ? t('歷史值') : row.role === 'forecast' ? t('預測值') : row.name?.trim() ? t(row.name) : options.title?.trim() ? options.title : t('分析結果');
        const points = scatter ? row.points : categories.map(x => pointMap.get(x));
        const predictionBounds = (point: any) => intervalMethod(row, point) === 'prediction' && Number.isFinite(point?.lower) && Number.isFinite(point?.upper);
        const coordinate = (value: any, position: number) => timeAxis ? [times[position], value] : value;
        if (points.some(predictionBounds)) {
            const common = { type: 'line', stack: 'interval-' + index, stackStrategy: 'all', showSymbol: false, silent: true, tooltip: { show: false }, lineStyle: { opacity: 0 }, emphasis: { disabled: true }, connectNulls: false };
            values.push({ ...common, name: '__lower-' + index, data: points.map((point: any, position: number) => coordinate(predictionBounds(point) ? point.lower : null, position)), areaStyle: { opacity: 0 } });
            values.push({ ...common, name: '__interval-' + index, data: points.map((point: any, position: number) => coordinate(predictionBounds(point) ? Math.max(0, point.upper - point.lower) : null, position)), areaStyle: { color: '#d8b775', opacity: .18 } });
        }
        const validCount = points.filter((point: any) => Number.isFinite(point?.y)).length;
        const isIsolated = (position: number) => Number.isFinite(points[position]?.y) && !Number.isFinite(points[position - 1]?.y) && !Number.isFinite(points[position + 1]?.y);
        const hasIsolated = !scatter && !bar && points.some((_point: any, position: number) => isIsolated(position));
        values.push({ name, type: scatter ? 'scatter' : bar ? 'bar' : 'line',
            data: points.map((point: any, position: number) => ({ value: scatter ? [point?.x, point?.y] : coordinate(point?.y ?? null, position), sourcePoint: point, sourceSeries: index, intervalMethod: intervalMethod(row, point), interval: intervalMethod(row, point) ? [point?.lower, point?.upper] : undefined, ...(hasIsolated && validCount > 20 && !isIsolated(position) ? { symbol: 'none' } : {}) })),
            ...(!scatter && !bar ? { sampling: 'lttb' } : {}),
            showSymbol: scatter || validCount === 1 || (!bar && (validCount <= 20 || hasIsolated)), showAllSymbol: false, symbol: ['circle', 'rect', 'triangle', 'diamond', 'roundRect'][index % 5], symbolSize: scatter ? 8 : validCount <= 20 && !hasIsolated ? 5 : 6, connectNulls: false,
            barMaxWidth: mobile ? 26 : 38, emphasis: { focus: 'series', scale: 1.5 },
            lineStyle: { width: 2.25, cap: 'round', join: 'round', type: row.role === 'forecast' || index > 1 ? 'dashed' : 'solid' },
            itemStyle: { color: row.role === 'forecast' ? options.light ? '#865f1c' : '#eab86c' : palette[index % palette.length] },
            ...(!scatter && !bar && series.length === 1 && row.role !== 'forecast' && !points.some(predictionBounds) ? { areaStyle: chartArea(palette[0]) } : {})
        });
    }
    return { backgroundColor: options.light ? '#fff' : 'transparent', animation: false, useUTC: true, aria: { enabled: true, label: { enabled: true, description: String(first.name?.trim() ? t(first.name) : options.title?.trim() ? options.title : t('分析結果')) } }, textStyle: { color, fontFamily: '-apple-system, BlinkMacSystemFont, "Noto Sans TC", system-ui, sans-serif' },
        ...(options.title ? { title: { text: options.title, textStyle: { color, fontSize: 15 } } } : {}),
        legend: { show: series.length > 1, type: 'scroll', data: values.filter(row => !row.silent).map(row => row.name), top: options.title ? 28 : 0, icon: 'roundRect', itemWidth: 15, itemHeight: 3, itemGap: 16, textStyle: { color, fontSize: 12 }, pageTextStyle: { color } },
        tooltip: { trigger: scatter ? 'item' : 'axis', triggerOn: 'mousemove|click', confine: true, transitionDuration: 0, padding: [10, 14], backgroundColor: options.light ? '#fff' : 'rgba(20, 30, 40, 0.98)', borderColor: gridColor, borderWidth: 1, extraCssText: options.light ? 'border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.12);' : 'border-radius:10px;box-shadow:0 12px 32px rgba(0,0,0,.45);', textStyle: { color: options.light ? '#263e36' : '#f2f5ef', fontSize: 13, lineHeight: 21 }, axisPointer: { type: 'line', lineStyle: { color, opacity: .55, type: 'dashed' } }, formatter: (raw: any) => {
            const items = (Array.isArray(raw) ? raw : [raw]).filter(item => !String(item.seriesName).startsWith('__') && item.data?.sourcePoint && Number.isFinite(item.data.sourcePoint.y));
            if (!items.length) return '';
            return safe(chartDateLabel(items[0].data.sourcePoint.x, { full: true })) + items.map(item => {
                const bounds = item.data.interval, label = item.data.intervalMethod === 'portion_bounds' ? t('份量估算區間') : t('預測區間');
                const interval = bounds?.every(Number.isFinite) ? `<br>${safe(label)}: ${number(bounds[0])}–${number(bounds[1])} ${safe(first.unit)}` : '';
                return `<br>${safe(item.seriesName)}: ${number(item.data.sourcePoint.y)} ${safe(first.unit)}${interval}`;
            }).join('');
        } },
        grid: { left: 6, right: mobile ? 10 : 18, bottom: scatter || first.binUnit ? 36 : 8, top: options.title || series.length > 1 ? 50 : 23, containLabel: true },
        dataZoom: zoom ? timeChartDataZoom() : [],
        xAxis: { type: scatter ? 'value' : timeAxis ? 'time' : 'category', splitNumber: mobile ? 3 : 6,
            ...(scatter ? { name: first.xLabel || (first.xUnit ? t(first.xUnit) : t('睡眠區間（小時）')), nameLocation: 'middle', nameGap: 29 } : timeAxis ? { boundaryGap: false } : { data: categories, boundaryGap: bar, ...(first.binUnit ? { name: first.binUnit === 'hours' ? t('小時') : measurement(0, first.binUnit).unit, nameLocation: 'middle', nameGap: 29 } : {}) }),
            axisLabel: { hideOverlap: true, showMinLabel: true, showMaxLabel: true, color, fontSize: 12, margin: 9, formatter: (value: any) => {
                if (scatter) return chartAxisNumber(Number(value));
                const date = timeAxis ? new Date(Number(value)).toISOString() : value;
                const label = chartDateLabel(timeAxis && calendarDates ? date.slice(0, 10) : date, { time: intraday });
                return label.length > (mobile ? 14 : 22) ? label.slice(0, mobile ? 13 : 21) + '…' : label;
            } }, axisTick: { show: false }, axisLine: { lineStyle: { color: gridColor } }, splitLine: { show: false }, nameTextStyle: { color, fontSize: 12 } },
        yAxis: { type: 'value', name: first.unit ? t(first.unit) : '', nameGap: 12, scale: scatter || !bar, splitNumber: mobile ? 3 : 4, minInterval: ['組','次','天','筆','sets','reps','days','セット','回','日','件'].includes(first.unit) ? 1 : undefined,
            axisLabel: { color, fontSize: 12, margin: 10, formatter: (value: number) => chartAxisNumber(value) }, nameTextStyle: { color, fontSize: 12 }, axisLine: { show: false }, axisTick: { show: false }, splitLine: { lineStyle: { color: gridColor, opacity: .6 } } },
        series: values
    };
}
