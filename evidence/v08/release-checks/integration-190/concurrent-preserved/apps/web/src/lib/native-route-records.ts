import { dateInZone, displayPreferences } from '../../../../packages/domain/preferences.ts';
import type { RecordRow } from '../../../../packages/domain/types.ts';
import type { RecordQuery, Repository } from '../../../../packages/storage/repository.ts';
import { dayMove } from './api.ts';
import { dailyHealthQueries } from './daily-health.ts';
import { needsDailyHeartSamples,strainCalibrationQueries } from './wellness-scope.ts';
import { overviewMetrics,latestHeartRecordIds } from './overview-reading.ts';
import { healthRecordOrder } from './health-reading.ts';
import { usableHealthRow,healthDisplay,healthDisplayMetricSource } from '../../../../packages/domain/health-display.ts';
import { displayProvider } from '../../../../packages/domain/health-source.ts';

const activeSessions: RecordQuery = { kinds: ['sessions'], active: true };
const displaySettings: RecordQuery = { kinds: ['preferences'] };
const trainingSetup: RecordQuery = { kinds: ['preferences', 'exercises', 'plans', 'plan_versions', 'goals', 'competitions', 'training_blocks'] };

export function nativeRouteRecords(route: string) {
    const [path, search] = route.split('?');
    const query = new URLSearchParams(search);
    const selected = query.get('session');
    if (path === '/train' || path === '/exercises') return selected ? 'train:' + selected : 'train';
    if (path === '/journal') return selected ? 'journal:' + selected : 'journal';
    if (path === '/settings/connections' || path === '/settings/galaxy-watch' || path === '/settings/preferences') return 'settings';
    if (path === '/body' || path.startsWith('/body/')) return 'body';
    if (path === '/nutrition') return 'nutrition';
    if (path === '/supplements') return 'supplements';
    if (path === '/settings/memory') return 'memory';
    if (path.startsWith('/insights/exercise/') || (path === '/insights' && !query.has('report') && !query.has('workflow') && !['reports','adaptive'].includes(query.get('view') || ''))) return 'strength';
    if (path === '/plans') return query.get('view') === 'schedule' ? 'schedule' : 'plans';
    if (path === '/' || path === '/overview') return 'overview';
    return 'full';
}

function routeQueries(key: string, day: string, metrics: readonly string[]): RecordQuery[] {
    if (key === 'overview') return [
        ...dailyHealthQueries(day),
        { kinds:['sessions'],from:day,to:day,includeSessionChildren:true },
        ...(metrics.includes('vo2max')?[{kinds:['sessions','activities'],from:dayMove(day,-28),to:day} satisfies RecordQuery]:[]),
        { ...activeSessions, includeSessionChildren: true },
        { kinds: ['plans'], scheduled: true, includePlanVersions: true, from: day, to: day },
        ...((metrics.includes('edwards_trimp')||metrics.includes('vo2max'))?[{kinds:['health'],metric:'heart_rate',from:dayMove(day,metrics.includes('edwards_trimp')?-35:-28),to:day,healthSummary:true} satisfies RecordQuery]:[]),
        ...(metrics.includes('edwards_trimp')?[{kinds:['health'],metric:'strain',to:day,healthSummary:true} satisfies RecordQuery]:[]),
        ...(metrics.includes('respiratory_rate_estimated')?[{kinds:['health'],metric:'respiratory_rate',from:dayMove(day,-179),to:day,healthSummary:true} satisfies RecordQuery]:[]),
        ...metrics.flatMap((metric): RecordQuery[] => (metric==='training'||metric==='sleep'||dailyHealthQueries(day).some(scope=>scope.metric===metric)) ? [] : metric === 'sleep'
            ? [{ kinds: ['sleep'], from: dayMove(day, -8), to: dayMove(day, 2) }]
            : [{ kinds: ['health'], metric, from: dayMove(day, ['weight','body_fat','waist','vo2max'].includes(metric)?-179:-6), to: day, healthSummary: true }]),
    ];
    if (key === 'settings') return [{ kinds:['preferences','metrics'] },activeSessions,
        { kinds:['health'],from:dayMove(day,-2),to:day,healthSummary:true }];
    if (key === 'body') return [{ kinds: ['preferences', 'metrics'] }, activeSessions];
    // Date navigation, target periods and consumed batch portions need the complete nutrition history.
    // NutritionEnergy reads the selected day's activity separately, without loading raw signal history here.
    if (key === 'nutrition') return [
        { kinds: ['preferences', 'foods', 'recipes', 'meal_batches', 'meal_recognitions',
            'nutrition_records', 'nutrition_targets', 'supplement_intakes', 'body_journal', 'sessions', 'media_links'] },
        { kinds: ['health'], metric: 'weight' },
    ];
    if (key === 'supplements') return [{kinds:['preferences','supplement_products','supplement_schedules','supplement_intakes','reminder_rules','reminder_actions','sessions','nutrition_records','foods','recipes']}];
    if (key === 'memory') return [{kinds:['preferences','memories','memory_versions']}];
    if (key === 'strength') return [trainingSetup,{kinds:['sessions','blocks','sets','body_journal']},{kinds:['health'],metric:'weight'}];
    if (key === 'plans' || key === 'schedule') return [trainingSetup, activeSessions];
    if (key === 'train' || key.startsWith('train:')) {
        const selected = key.startsWith('train:') ? key.slice(6) : '';
        return [
            trainingSetup,
            { ...activeSessions, includeSessionChildren: true },
            ...(selected ? [{ kinds: ['sessions'], ids: [selected], includeSessionChildren: true } satisfies RecordQuery] : []),
        ];
    }
    const selected = key.startsWith('journal:') ? key.slice(8) : '';
    return [
        displaySettings, activeSessions, { kinds: ['exercises', 'training_blocks'] },
        { kinds: ['sessions'], limit: 1 },
        ...(selected ? [{ kinds: ['sessions'], ids: [selected] } satisfies RecordQuery] : []),
    ];
}

export function nativeRecordDay(rows: RecordRow[], timezone?: string) {
    return dateInZone(new Date(), displayPreferences(rows, timezone).timezone);
}

function linkedRouteRecords(key: string, rows: RecordRow[]): RecordQuery[] {
    const values = (candidates: unknown[]) => [...new Set(candidates.filter((id): id is string => typeof id === 'string' && id.length > 0))];
    if (key === 'overview') {
        const exercises = values(rows.filter(row => !row.deletedAt && !row.data.privacyErased && !row.data.contextPurged)
            .flatMap(row => ['blocks', 'sets'].includes(row.kind) ? [row.data.exerciseId] : []));
        const links:RecordQuery[]=exercises.length?[{kinds:['exercises'],ids:exercises}]:[];
        if(overviewMetrics(rows,rows[0]?.userId||'').includes('heart_rate')){
            const ids=latestHeartRecordIds(rows,nativeRecordDay(rows));
            if(ids.length)links.push({kinds:['health'],ids});
        }
        return links;
    }
    if (key.startsWith('train')) {
        const assets = values(rows.filter(row => !row.deletedAt).flatMap(row => row.kind === 'media_links' ? [row.data.mediaId]
            : ['sessions', 'blocks', 'sets'].includes(row.kind) && Array.isArray(row.data.attachmentIds) ? row.data.attachmentIds : []));
        return assets.length ? [{ kinds: ['media_assets'], ids: assets }] : [];
    }
    if (key === 'schedule') {
        const sessions = values(rows.flatMap(row => row.kind === 'plans' && !row.deletedAt && Array.isArray(row.data.schedule)
            ? row.data.schedule.map((entry: { sessionId?: string }) => entry.sessionId) : []));
        return sessions.length ? [{ kinds: ['sessions'], ids: sessions }] : [];
    }
    return [];
}

export async function readNativeRouteRecords(repo: Repository, key: string, currentRows: RecordRow[], user: { id: string; timezone?: string }) {
    let day = nativeRecordDay(currentRows, user.timezone);
    let metrics = key === 'overview' ? overviewMetrics(currentRows, user.id) : [];
    for (let attempt = 0; attempt < 3; attempt++) {
        const view = await repo.readScopedView!(routeQueries(key, day, metrics), { allMedia: true });
        if (key === 'overview') {
            const actualDay = nativeRecordDay(view.rows, user.timezone), selected = overviewMetrics(view.rows, user.id);
            if (actualDay !== day || selected.length !== metrics.length || selected.some((metric, index) => metric !== metrics[index])) {
                day = actualDay;
                metrics = selected;
                continue;
            }
        }
        const links = linkedRouteRecords(key, view.rows);
        if(key==='overview'&&metrics.includes('edwards_trimp'))
            links.push(...strainCalibrationQueries(view.rows,day,displayPreferences(view.rows,user.timezone).timezone));
        if(key==='overview'&&needsDailyHeartSamples(view.rows,day,displayPreferences(view.rows,user.timezone).timezone))
            links.push({kinds:['health'],metric:'heart_rate',from:dayMove(day,-1),to:day});
        if (!links.length) return { day, view };
        const linked = await repo.readScopedView!(links, { allMedia: true });
        if (linked.version === view.version) {
            const rows = new Map([...view.rows, ...linked.rows].map(row => [row.kind + ':' + row.id, row]));
            return { day, view: { ...linked, rows: [...rows.values()] } };
        }
    }
    throw Object.assign(Error('LOCAL_VIEW_CHANGED'), { code: 'LOCAL_VIEW_CHANGED' });
}
