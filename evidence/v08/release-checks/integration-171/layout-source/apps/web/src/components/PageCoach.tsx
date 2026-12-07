import * as React from 'react';
import { createPortal } from 'react-dom';
import { LazyCoach as Coach } from './LazyCoach.tsx';
import { records, type UIContext } from '../lib/context.ts';
import type { PageCoachRequest, PageCoachView } from '../lib/page-coach.ts';
import { t } from '../lib/i18n.ts';
import { coachRuntime } from '../../../../packages/domain/coach-settings.ts';
import { coachAutomaticEnabled } from '../../../../packages/domain/proactive-settings.ts';
import { getPreferences } from '../lib/preferences.ts';
import { coachText as c } from '../lib/coach-copy.ts';
import { Button, Icon, Modal } from './ui.tsx';
import './PageCoach.css';

interface SummaryRun { conversationId: string; jobId: string; status: string; scopeKey: string }
const pageTitle = (route: string) => ({ overview: '總覽', train: '訓練紀錄', exercises: '動作庫', journal: '日誌', body: '身體', insights: '分析', plans: '課表與目標', settings: '設定', nutrition: '營養與飲食' }[route.split('/')[1]] || '目前頁面');

export function PageCoach({ ctx, route, page, request, blocked = false }: { ctx: UIContext; route: string; page?: PageCoachView; request?: PageCoachRequest; blocked?: boolean }) {
    const view = page || { key: route, title: t(pageTitle(route)), hint: { route } };
    const [open, setOpen] = React.useState(false), [visited, setVisited] = React.useState(false);
    const [anchor, setAnchor] = React.useState<HTMLElement | null>(null);
    React.useLayoutEffect(() => {
        const main = document.getElementById('main-content');
        if (!main) { setAnchor(null); return; }
        const phone = window.matchMedia('(max-width: 760px)');
        const locate = () => setAnchor(previous => {
            const pageAnchor = main?.querySelector<HTMLElement>('#page-coach-anchor') ?? null;
            const shellAnchor = phone.matches && document.querySelector('.topbar')?.getClientRects().length ? document.getElementById('shell-coach-anchor') : null;
            const target = route.startsWith('/nutrition') && phone.matches ? shellAnchor || pageAnchor : pageAnchor || shellAnchor;
            return previous === target ? previous : target;
        });
        locate();
        // Lazy route content can mount its header after the shell has rendered.
        const observer = new MutationObserver(locate);
        observer.observe(main, { childList: true, subtree: true });
        phone.addEventListener('change', locate);
        return () => { observer.disconnect(); phone.removeEventListener('change', locate); };
    }, [route]);
    const openedScope = React.useRef<string>();
    const [invocation, setInvocation] = React.useState<PageCoachRequest>();
    const [run, setRun] = React.useState<SummaryRun>();
    const [loading, setLoading] = React.useState(false), [error, setError] = React.useState('');
    const [retry, setRetry] = React.useState(0);
    const latest = React.useRef({ ctx, key: view.key }); latest.current = { ctx, key: view.key };
    const preferences = records(ctx, 'preferences');
    const runtime = coachRuntime(preferences, ctx.user.id);
    const automatic = coachAutomaticEnabled(preferences, ctx.user.id);
    const { locale, timezone } = getPreferences();
    React.useEffect(() => { setOpen(false); setVisited(false); setInvocation(undefined); setRun(undefined); setError(''); setLoading(false); }, [route, view.key]);
    React.useEffect(() => { if (request) { openedScope.current = view.key; setInvocation(request); setOpen(true); setVisited(true); } }, [request?.key]);

    React.useEffect(() => {
        if (!automatic || !view.autoAnalyze || !view.page || !ctx.config.coachEnabled || blocked) { setRun(undefined); setLoading(false); setError(''); return; }
        let live = true;
        const key = view.key, owner = ctx;
        const current = () => live && latest.current.key === key && latest.current.ctx.repo === owner.repo && latest.current.ctx.user.id === owner.user.id && latest.current.ctx.privacyGeneration === owner.privacyGeneration;
        setRun(undefined); setLoading(true); setError('');
        (async () => {
            await owner.sync().catch(() => false);
            if (!current()) return;
            const cursor = await owner.repo.meta<string>('cursor');
            if (!current()) return;
            const result = await owner.api.request('/v1/coach/page-summary', 'POST', { page: view.page, runtime, ...(cursor ? { cursor } : {}) });
            if (!current()) return;
            setRun({ ...result, scopeKey: key });
            void owner.sync().catch(() => false);
        })().catch(cause => { if (current()) setError(cause.message || t('教練暫時無法分析。')); }).finally(() => { if (current()) setLoading(false); });
        return () => { live = false; };
    }, [view.key, view.inputRevision, view.autoAnalyze, automatic, runtime.provider, runtime.model, runtime.reasoningEffort, locale, timezone, ctx.pending, ctx.config.coachEnabled, blocked, retry]);

    const requestedPage = invocation?.hint?.sessionId ? { kind: 'session' as const, id: String(invocation.hint.sessionId) } : (invocation?.hint?.analysisRunId || invocation?.hint?.analysisId) ? { kind: 'analysis' as const, id: String(invocation.hint.analysisRunId || invocation.hint.analysisId) } : view.page;
    const scopeKey = requestedPage ? requestedPage.kind + ':' + requestedPage.id : view.key;
    const active = run?.scopeKey === view.key && (!requestedPage || requestedPage.id === view.page?.id && requestedPage.kind === view.page.kind) ? run : undefined;
    const messages = active ? records(ctx, 'messages').filter(row => row.userId === ctx.user.id && row.data.conversationId === active.conversationId && row.data.role === 'assistant').sort((a, b) => a.createdAt.localeCompare(b.createdAt)) : [];
    const summary = String(messages.at(-1)?.data.content || '').replace(/[#*_`>\[\]]/g, '').split('\n').map(line => line.trim()).filter(Boolean).join(' ').slice(0, 140);
    const waiting = loading || !!active && ['queued', 'running'].includes(active.status) && !messages.length;
    const shown = open && openedScope.current === view.key;
    const reveal = () => { openedScope.current = view.key; setVisited(true); setOpen(true); };
    const launcher = !shown && !blocked ? <div className="page-coach-launcher">
            {(summary || waiting || error) && <button className="page-coach-preview" onClick={reveal}><span>{error ? t('分析未完成') : waiting ? t('正在分析…') : summary}</span><Icon name="arrow" size={16}/></button>}
            <Button kind="icon page-coach-button" onClick={reveal} aria-label={t('開啟教練')} aria-haspopup="dialog"><Icon name="coach" size={26}/><span className="page-coach-label">{t('教練')}</span></Button>
        </div> : null;
    return <>
        {anchor ? createPortal(launcher, anchor) : launcher}
        <Modal title={<span className="page-coach-title"><Icon name="coach" size={22}/>{t('教練')}</span>} open={shown && !blocked} presentation="coach-drawer" onClose={() => setOpen(false)}>
            {error && <div className="error-box" role="alert">{t(error)}<div className="button-row"><Button kind="text small" onClick={() => setRetry(value => value + 1)}>{t('重試')}</Button></div></div>}
            {(visited && openedScope.current === view.key || active) && (!automatic || !view.autoAnalyze || !ctx.config.coachEnabled || !!active || !!error) && <Coach key={scopeKey} embedded visible={open && !blocked} ctx={ctx} storageKey={scopeKey} page={requestedPage} activeRun={active} onRunStateChange={state => { setRun(previous => previous && previous.jobId === state.jobId ? { ...previous, status: state.status } : previous); if (active?.jobId === state.jobId && state.status === 'failed') setError(state.error || t('教練暫時無法分析。')); }} selectedConversationId={active?.conversationId} requestKey={invocation?.key} initialText={invocation ? invocation.text : !active && (!automatic || !view.autoAnalyze) ? t`分析目前的${view.title}。` : ''} autoStart={automatic && !invocation && !active && !view.autoAnalyze && !view.page} hint={{ ...view.hint, ...invocation?.hint, ...(view.from ? { from: view.from } : {}), ...(view.to ? { to: view.to } : {}), scopeKey }}/>}
            {loading && !active && <p className="page-coach-loading" role="status">{t('正在分析…')}</p>}
        </Modal>
    </>;
}
