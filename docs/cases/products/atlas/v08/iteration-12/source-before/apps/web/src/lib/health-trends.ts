export interface HealthTrendInput { id?: string; date: string; value: number }
export interface DailyHealthPoint { date: string; value: number; ids: string[]; sampleCount: number }
export interface HealthTrendPeriod {
    startDate: string; endDate: string; average: number | null; observedDays: number;
    totalDays: number; sampleCount: number; coverage: number;
}
export interface HealthTrendOptions { startDate: string; endDate: string; metric?: string; unit?: string }
export interface HealthAveragePeriod { from: string; to: string; value: number }
const DAY = 86_400_000;
const AVERAGE_PERIOD_DAYS = 30;
function calendarDay(value: string): string | null {
    const day = typeof value === 'string' ? value.slice(0, 10) : '';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
    const stamp = Date.parse(day + 'T00:00:00Z');
    return Number.isFinite(stamp) && new Date(stamp).toISOString().slice(0, 10) === day ? day : null;
}
const stamp = (day: string) => Date.parse(day + 'T00:00:00Z');
const move = (day: string, days: number) => new Date(stamp(day) + days * DAY).toISOString().slice(0, 10);
function average(values: number[]) { return values.length ? values.reduce((sum, value) => sum + value / values.length, 0) : null; }
function quantile(values: number[], fraction: number): number | null {
    if (!values.length) return null;
    const sorted = values.slice().sort((a, b) => a - b), position = (sorted.length - 1) * fraction;
    const lower = Math.floor(position), upper = Math.ceil(position);
    return sorted[lower] + (sorted[upper] - sorted[lower]) * (position - lower);
}
function summarize(points: DailyHealthPoint[], startDate: string, endDate: string): HealthTrendPeriod {
    const observed = points.filter(point => point.date >= startDate && point.date <= endDate);
    const totalDays = Math.round((stamp(endDate) - stamp(startDate)) / DAY) + 1;
    return { startDate, endDate, average: average(observed.map(point => point.value)), observedDays: observed.length,
        totalDays, sampleCount: observed.reduce((sum, point) => sum + point.sampleCount, 0),
        coverage: observed.length / totalDays };
}
function comparison(current: HealthTrendPeriod, previous: HealthTrendPeriod, unit?: string) {
    const difference = current.average == null || previous.average == null ? null : current.average - previous.average;
    return { difference, relativePercent: difference == null || previous.average === 0 ? null : difference / Math.abs(previous.average!) * 100,
        differenceUnit: unit === '%' ? 'percentage-points' as const : unit || '' };
}

/** Start at the visible first day and average only observed days in each 30-day block. */
export function healthAveragePeriods(points: readonly DailyHealthPoint[], period: HealthTrendPeriod, blockDays = AVERAGE_PERIOD_DAYS): HealthAveragePeriod[] {
    const origin = stamp(period.startDate), buckets = new Map<number, { sum: number; count: number }>();
    for (const point of points) {
        if (point.date < period.startDate || point.date > period.endDate) continue;
        const block = Math.floor((stamp(point.date) - origin) / (blockDays * DAY));
        const bucket = buckets.get(block) || { sum: 0, count: 0 };
        bucket.sum += point.value;
        bucket.count++;
        buckets.set(block, bucket);
    }
    return [...buckets].map(([block, { sum, count }]) => ({
        from: move(period.startDate, block * blockDays),
        to: move(period.startDate, Math.min(period.totalDays, (block + 1) * blockDays) - 1),
        value: sum / count,
    }));
}

/** Calendar dates are supplied in the user's chosen timezone. Each observed day has equal weight. */
export function prepareHealthTrend(input: readonly HealthTrendInput[]) {
    const valid = input.flatMap((point, index) => {
        const date = calendarDay(point.date);
        return date && typeof point.value === 'number' && Number.isFinite(point.value) ? [{ ...point, date, index, measured: Date.parse(point.date) }] : [];
    }).sort((a, b) => a.date.localeCompare(b.date) || (Number.isFinite(a.measured) && Number.isFinite(b.measured) ? a.measured - b.measured : 0) || a.index - b.index);
    const buckets = new Map<string, typeof valid>();
    for (const point of valid) { const bucket = buckets.get(point.date) || []; bucket.push(point); buckets.set(point.date, bucket); }
    const dailyPoints: DailyHealthPoint[] = [...buckets].map(([date, points]) => ({ date, value: average(points.map(point => point.value))!,
        ids: points.flatMap(point => point.id ? [point.id] : []), sampleCount: points.length }));
    // Sparse gap markers preserve missing days without allocating an unbounded calendar array.
    const rollingPoints: { date: string; value: number | null }[] = [];
    let first = 0, sum = 0;
    for (let index = 0; index < dailyPoints.length; index++) {
        const point = dailyPoints[index], cutoff = stamp(point.date) - 6 * DAY;
        sum += point.value;
        while (first < index && stamp(dailyPoints[first].date) < cutoff) { sum -= dailyPoints[first].value; first++; }
        if (index && stamp(point.date) - stamp(dailyPoints[index - 1].date) > DAY) rollingPoints.push({ date: move(dailyPoints[index - 1].date, 1), value: null });
        rollingPoints.push({ date: point.date, value: sum / (index - first + 1) });
    }
    return { valid, dailyPoints, rollingPoints };
}

/** Date-window changes reuse the prepared daily history and rolling averages. */
export function healthTrendForPeriod(history: ReturnType<typeof prepareHealthTrend>, options: HealthTrendOptions) {
    const startDate = calendarDay(options.startDate), endDate = calendarDay(options.endDate);
    if (!startDate || !endDate || startDate > endDate) throw new RangeError('Invalid health trend period');
    const { valid, dailyPoints, rollingPoints } = history;
    const period = summarize(dailyPoints, startDate, endDate);
    const previousPeriod = summarize(dailyPoints, move(startDate, -period.totalDays), move(startDate, -1));
    const recentCurrent = summarize(dailyPoints, move(endDate, -6), endDate);
    const recentPrevious = summarize(dailyPoints, move(endDate, -13), move(endDate, -7));
    let low = 0, high = valid.length;
    while (low < high) { const middle = (low + high) >>> 1; if (valid[middle].date <= endDate) low = middle + 1; else high = middle; }
    const candidate = valid[low - 1], latestPoint = candidate && candidate.date >= startDate ? candidate : undefined;
    const latest = latestPoint ? { id: latestPoint.id, date: latestPoint.date, value: latestPoint.value } : null;
    const referenceDate = dailyPoints.at(-1)?.date || endDate;
    const baselineStart = move(referenceDate, -30), baselineEnd = move(referenceDate, -1);
    const baselineValues = dailyPoints.filter(point => point.date >= baselineStart && point.date <= baselineEnd).map(point => point.value);
    const baselineAvailable = baselineValues.length >= 7;
    const baseline = { referenceDate, startDate: baselineStart, endDate: baselineEnd, observedDays: baselineValues.length,
        available: baselineAvailable, median: baselineAvailable ? quantile(baselineValues, .5) : null,
        p25: baselineAvailable ? quantile(baselineValues, .25) : null, p75: baselineAvailable ? quantile(baselineValues, .75) : null };
    return { dailyPoints, rollingPoints, period, previousPeriod, comparison: comparison(period, previousPeriod, options.unit),
        latest, recent: { current: recentCurrent, previous: recentPrevious, comparison: comparison(recentCurrent, recentPrevious, options.unit) }, baseline };
}

export function buildHealthTrend(input: readonly HealthTrendInput[], options: HealthTrendOptions) {
    return healthTrendForPeriod(prepareHealthTrend(input), options);
}

/** Compare adjacent, observed blocks only; a zero denominator has no percentage. */
export function trendRelativeChange(current: number | null | undefined, previous: number | null | undefined) {
    return current == null || previous == null || !Number.isFinite(current) || !Number.isFinite(previous) || previous === 0
        ? null : Math.round((current - previous) / Math.abs(previous) * 100);
}
export function trendBlockChange(periods: readonly HealthAveragePeriod[], index: number) {
    const previous = periods[index - 1], current = periods[index];
    return previous && current && move(previous.to, 1) === current.from ? trendRelativeChange(current.value, previous.value) : null;
}

/** Logged activity is additive within a week; other daily readings are means. */
export function chartTrendBlocks(points: readonly {date:string;value:number|null}[], from:string, to:string, blockDays:number, weekly=false):HealthAveragePeriod[] {
    const history=prepareHealthTrend(points.flatMap(p=>p.value!=null&&Number.isFinite(p.value)?[{date:p.date,value:p.value}]:[]));
    const period=summarize(history.dailyPoints,from,to);
    if(!weekly)return healthAveragePeriods(history.dailyPoints,period,blockDays);
    return healthAveragePeriods(history.dailyPoints,period,blockDays).map(block=>{
        const observed=history.dailyPoints.filter(p=>p.date>=block.from&&p.date<=block.to);
        const effectiveStart=block.from===from?observed[0].date:block.from;
        const days=(stamp(block.to)-stamp(effectiveStart))/DAY+1;
        return {...block,value:observed.reduce((sum,p)=>sum+p.value,0)/days*7};
    });
}
export function weeklyActivityBars(points: readonly {date:string;value:number|null}[], from:string,to:string) {
    const daily=prepareHealthTrend(points.flatMap(p=>p.value!=null&&Number.isFinite(p.value)?[{date:p.date,value:p.value}]:[])).dailyPoints;
    const bars:{from:string;to:string;date:string;value:number}[]=[];
    for(let start=from;start<=to;start=move(start,7)){
        const end=move(start,6)>to?to:move(start,6);
        const observed=daily.filter(p=>p.date>=start&&p.date<=end);
        if(observed.length)bars.push({from:start,to:end,date:move(start,Math.floor((stamp(end)-stamp(start))/DAY/2)),value:observed.reduce((sum,p)=>sum+p.value,0)});
    }
    return bars;
}
