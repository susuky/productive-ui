import * as React from 'react';
import { Button, Icon } from './ui.tsx';
import type { UIContext } from '../lib/context.ts';
import { t } from '../lib/i18n.ts';
import { coachText as c } from '../lib/coach-copy.ts';

interface Observation { id: string; title: string; kind: 'daily' | 'weekly' | 'postWorkout'; status: string; from: string; to: string; content: string | null; error?: string | null; readAt: string | null }
interface Feed { preferences: { enabled: boolean; daily: boolean; weekly: boolean }; items: Observation[] }
const statuses: Record<string, string> = { queued: '準備中', running: '回顧中', completed: '已完成', failed: '未完成', cancelled: '已停止' };
const titles = { daily: '今日觀察', weekly: '每週回顧', postWorkout: '這次訓練' };
export function ProactiveOverview({ ctx }: { ctx: UIContext }) {
    const [savedFeed, setFeed] = React.useState<{ userId: string; value: Feed } | null>(null), [busy, setBusy] = React.useState(false), [error, setError] = React.useState(''), [reload, setReload] = React.useState(0);
    const feed = savedFeed && savedFeed.userId === ctx.user.id ? savedFeed.value : null;
    const repository = React.useRef<UIContext['repo'] | null>(ctx.repo); repository.current = ctx.repo;
    React.useEffect(() => { repository.current = ctx.repo; return () => { repository.current = null; }; }, [ctx.repo]);
    React.useEffect(() => { setError(''); }, [ctx.user.id]);
    React.useEffect(() => {
        let active = true;
        ctx.api.request('/v1/coach/observations').then(value => { if (active) setFeed({ userId: ctx.user.id, value }); }).catch(error => { if (active) setError(error.message); });
        return () => { active = false; };
    }, [ctx.user.id, ctx.rows, reload]);
    const generate = async (kind: 'daily' | 'weekly') => {
        if (busy) return;
        const current = () => repository.current === ctx.repo;
        setBusy(true); setError('');
        try {
            await ctx.sync();
            if (!current()) return;
            const result = await ctx.api.request('/v1/coach/observations', 'POST', { kind });
            if (!current()) return;
            if (result.status === 'skipped') setError(result.reason);
            await ctx.sync(); if (current()) setReload(count => count + 1);
        } catch (error: any) { if (current()) setError(error.message); }
        finally { setBusy(false); }
    };
    const open = async (item: Observation) => {
        const current = () => repository.current === ctx.repo;
        try {
            if (item.status === 'completed') await ctx.api.request(`/v1/coach/observations/${item.id}/read`, 'POST', {});
            if (!current()) return;
            await ctx.sync();
            if (current()) ctx.goto('/coach/' + item.id);
        } catch (error: any) { if (current()) setError(error.message); }
    };
    const visibleError=!navigator.onLine?c('目前離線，連線後重新整理回顧。','Offline. Refresh reviews when connected.','オフラインです。接続後に回顧を更新してください。'):/Failed to fetch|NetworkError|fetch failed/i.test(error)?c('無法連線，請重新整理回顧。','Could not connect. Refresh reviews to retry.','接続できません。回顧を更新して再試行してください。'):error;
    if (feed && !feed.items.length && !feed.preferences.enabled && !error) return null;
    return <section className="panel"><div className="section-heading"><h2>{t('教練回顧')}</h2><Button kind="small" onClick={() => ctx.goto('/settings/coach')}>{t('回顧設定')}</Button></div>
        {feed?.items.slice(0, 3).map(item => <article className="version" key={item.id}><div className="section-heading"><h3>{t(titles[item.kind])}</h3><span className={'pill ' + (item.status === 'completed' ? 'accent' : '')}>{t(statuses[item.status] || item.status)}</span></div><p className="small">{item.from === item.to ? item.from : `${item.from} — ${item.to}`}</p>{item.content && <p className="preserve">{item.content}</p>}{item.status === 'failed' && item.error && <p className="error-box">{t(item.error)}</p>}<Button kind="small" onClick={() => open(item)}>{t('查看回顧')}</Button></article>)}
        {feed && !feed.items.length && <p className="muted">{feed.preferences.enabled ? t('目前還沒有回顧。') : t('自動回顧已關閉')}</p>}
        {error && <p className="error-box" role="alert">{t(visibleError)}</p>}
        <div className="button-row">{feed?.preferences.enabled && ctx.config.coachEnabled && <>{feed.preferences.daily && <Button disabled={busy} onClick={() => generate('daily')}>{busy ? t('安排中…') : t('產生今日觀察')}</Button>}{feed.preferences.weekly && <Button disabled={busy} onClick={() => generate('weekly')}>{t('產生每週回顧')}</Button>}</>}<Button kind="small" onClick={() => { setError(''); setReload(count => count + 1); }}>{t('重新整理')}</Button></div>
    </section>;
}
