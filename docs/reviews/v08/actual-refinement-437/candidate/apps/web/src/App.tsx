import {ActivityProvider,ActivityDock} from './components/ActivityController.tsx';
import { clearMediaPreview, mediaSyncState, pruneMediaPreviews } from './lib/media.ts';
import * as React from 'react';
import { createPortal } from 'react-dom';
const loadWellness = () => import('./pages/Wellness.tsx');
const Wellness = React.lazy(() => loadWellness().then(module => ({ default: module.Wellness })));
import { displayPreferences, DEFAULT_DISPLAY, latestPreference } from '../../../packages/domain/preferences.ts';
import { setPresentationPreferences,today } from './lib/preferences.ts';
import { t, ensureLocale } from './lib/i18n.ts';
import { coachText } from './lib/coach-copy.ts';
import { deliverCoachNotifications, closeCoachNotifications } from './lib/notifications.ts';
import { Api, globalMeta, clearAccountMetadata, nativeBridge, formData } from './lib/api.ts';
import { openRepository } from '../../../packages/storage/repository.ts';
import type { Repository } from '../../../packages/storage/repository.ts';
import { SyncClient } from '../../../packages/sync/client.ts';
import { SyncScheduler } from '../../../packages/sync/scheduler.ts';
import { SupplementReminderScheduler } from './lib/reminders.ts';
import { RestTimerScheduler } from './lib/rest-timers.ts';
import { id, requireId } from '../../../packages/domain/types.ts';
import type { Kind, RecordRow } from '../../../packages/domain/types.ts';
import { Button, Icon, Modal, Field } from './components/ui.tsx';
import type { UIContext } from './lib/context.ts';
import {refreshConnectedHealth,type HealthRefreshResult,type HealthRefreshState} from './lib/health-refresh.ts';
import {importPhysiologyInputs} from './lib/physiology-profile.ts';
import {refreshConnectedCloudHealth} from './lib/cloud-health-refresh.ts';
import {healthDisplay} from '../../../packages/domain/health-display.ts';
import { AppNavigation } from './lib/app-navigation.ts';
import { MobileHeader } from './components/MobileHeader.tsx';
import { PageErrorBoundary } from './components/PageErrorBoundary.tsx';
import { nativeRecordDay, nativeRouteRecords, readNativeRouteRecords } from './lib/native-route-records.ts';
let overviewModule: Promise<typeof import('./pages/Overview.tsx')> | undefined;
const DailyHealthDetail=React.lazy(()=>import('./pages/DailyHealthDetail.tsx').then(m=>({default:m.DailyHealthDetail})));
const HealthMonitor=React.lazy(()=>import('./pages/HealthMonitor.tsx').then(m=>({default:m.HealthMonitor})));
const loadOverview = () => overviewModule ||= import('./pages/Overview.tsx');
const Overview = React.lazy(() => loadOverview().then(module => ({ default: module.Overview })));
const loadNativeOverview = () => import('./pages/NativeOverview.tsx');
const NativeOverview = React.lazy(() => loadNativeOverview().then(module => ({ default: module.NativeOverview })));
const loadTraining = () => import('./pages/Training.tsx');
const Training = React.lazy(() => loadTraining().then(module => ({ default: module.Training })));
const Journal = React.lazy(() => import('./pages/Journal.tsx').then(module => ({ default: module.Journal })));
const Body = React.lazy(() => import('./pages/Body.tsx').then(module => ({ default: module.Body })));
const AdaptiveReview = React.lazy(() => import('./pages/AdaptiveReview.tsx').then(module => ({ default: module.AdaptiveReview })));
const CycleAnalysis = React.lazy(() => import('./pages/CycleAnalysis.tsx').then(module => ({ default: module.CycleAnalysis })));
const TechniqueReviewPage = React.lazy(() => import('./components/TechniqueReview.tsx').then(module => ({ default: module.TechniqueReviewPage })));
const Plans = React.lazy(() => import('./pages/Plans.tsx').then(module => ({ default: module.Plans })));
const Insights = React.lazy(() => import('./pages/Insights.tsx').then(module => ({ default: module.Insights })));
const ExerciseInsights = React.lazy(() => import('./pages/ExerciseInsights.tsx').then(module => ({ default: module.ExerciseInsights })));
const ExerciseAnalysis = React.lazy(() => import('./pages/ExerciseAnalysis.tsx').then(module => ({ default: module.ExerciseAnalysis })));
import { LazyCoach as Coach } from './components/LazyCoach.tsx';
const Bookmarks = React.lazy(() => import('./pages/Bookmarks.tsx').then(module => ({ default: module.Bookmarks })));
const Nutrition = React.lazy(() => import('./pages/Nutrition.tsx').then(module => ({ default: module.Nutrition })));
const Supplements = React.lazy(() => import('./pages/Supplements.tsx').then(module => ({ default: module.Supplements })));
const Reports = React.lazy(() => import('./pages/Reports.tsx').then(module => ({ default: module.Reports })));
import { PageCoach } from './components/PageCoach.tsx';
import type { PageCoachView, PageCoachRequest } from './lib/page-coach.ts';
const Memory = React.lazy(() => import('./pages/Memory.tsx').then(module => ({ default: module.Memory })));
import { UxTraceCapture } from './components/UxTrace.tsx';
const Settings = React.lazy(() => import('./pages/Settings.tsx').then(module => ({ default: module.Settings })));
import { Reauthenticate } from './components/Reauthenticate.tsx';
import { GoogleSignIn } from './components/GoogleSignIn.tsx';
import { NativeStorageRecovery } from './components/NativeStorageRecovery.tsx';
import { drainAnalysisRequests } from './lib/analysis-requests.ts';
import { readableExerciseDefinitions } from '../../../packages/domain/exercise-settings.ts';
import { mergeLocalRecords } from './lib/local-records.ts';
import { prepareRecordView, recordRowsByKind } from './lib/record-view.ts';
const recordingNav = [['/overview', 'home', '今日'], ['/train', 'train', '訓練'], ['/body/today', 'body', '健康'], ['/nutrition', 'nutrition', '飲食與營養'], ['/journal', 'journal', '日誌'], ['/plans', 'clock', '課表'], ['/supplements', 'supplements', '保健食品']];
const analysisNav = [['/insights', 'chart', '分析'], ['/technique', 'journal', '影片與技術'], ['/reports', 'chart', '自訂分析報告'], ['/coach', 'coach', '教練'], ['/bookmarks', 'bookmark', '收藏']];
const settingsNav = [['/settings/galaxy-watch','heart','Galaxy Watch'],['/settings/data', 'settings', '資料與設定']];
const mobileNav = recordingNav.slice(0, 4).map(([url, icon, label]) => [url, icon, url === '/nutrition' ? '飲食' : label]);
const mobilePaths = new Set(mobileNav.map(([url]) => url));
const activeRoute = (path: string, url: string) => {
    const current = path.split('?')[0] || '/overview';
    if (url === '/overview' && current === '/') return true;
    if(url==='/settings/galaxy-watch') return current==='/settings/galaxy-watch';
    if(url==='/settings/data' && current==='/settings/galaxy-watch') return false;
    const root = url.startsWith('/body') ? '/body' : url.startsWith('/settings') ? '/settings' : url;
    return current === root || current.startsWith(root + '/') || root === '/train' && current === '/exercises';
};
// Keep one sync control in the existing desktop sidebar or mobile navigation bar.
function ShellSyncStatus({ children }: { children: React.ReactNode }) {
    const [target, setTarget] = React.useState<HTMLElement | null>(null);
    React.useLayoutEffect(() => {
        const desktop = window.matchMedia('(min-width: 761px)');
        const update = () => setTarget(desktop.matches ? document.getElementById('desktop-sync-slot') : null);
        update();
        desktop.addEventListener('change', update);
        return () => desktop.removeEventListener('change', update);
    }, []);
    return target ? createPortal(children, target) : children;
}

export function AccountMenu({ name, logout, route }: { name: string; logout: () => Promise<void>; route: string }) {
    const [open, setOpen] = React.useState(false);
    const root = React.useRef<HTMLDivElement>(null);
    const trigger = React.useRef<HTMLButtonElement>(null);
    const menu = React.useRef<HTMLDivElement>(null);
    const menuId = React.useId();
    const close = () => { setOpen(false); trigger.current?.focus(); };
    React.useEffect(() => { setOpen(false); }, [route]);
    React.useEffect(() => {
        if (!open) return;
        menu.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
        const outside = (event: PointerEvent) => {
            if (!root.current?.contains(event.target as Node)) setOpen(false);
        };
        const escape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') { event.preventDefault(); setOpen(false); trigger.current?.focus(); }
        };
        document.addEventListener('pointerdown', outside);
        document.addEventListener('keydown', escape);
        return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape); };
    }, [open]);
    return <div className="account-menu" ref={root} onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) setOpen(false);
    }}>
        <button type="button" className="account" ref={trigger} aria-haspopup="menu" aria-expanded={open} aria-controls={open ? menuId : undefined}
            onClick={() => setOpen(value => !value)} onKeyDown={event => {
                if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); setOpen(true); }
            }}>
            <span className="avatar" aria-hidden="true">{name.slice(0, 1)}</span><strong>{name}</strong><span className="account-chevron" aria-hidden="true"><Icon name="arrow" size={16}/></span>
        </button>
        {open && <div className="account-dropdown" id={menuId} role="menu" aria-label={t('帳號')} ref={menu} onKeyDown={event => {
            const items = Array.from(menu.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') || []);
            const index = items.indexOf(document.activeElement as HTMLElement);
            let next: number;
            if (event.key === 'ArrowDown') next = (index + 1) % items.length;
            else if (event.key === 'ArrowUp') next = (index - 1 + items.length) % items.length;
            else if (event.key === 'Home') next = 0;
            else if (event.key === 'End') next = items.length - 1;
            else return;
            event.preventDefault(); items[next]?.focus();
        }}>
            <div className="account-menu-name">{name}</div>
            <a role="menuitem" href="#/settings/data" onClick={close}><Icon name="settings"/>{t('資料與設定')}</a>
            <button type="button" role="menuitem" onClick={() => { close(); void logout(); }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 4H4v16h5M13 8l4 4-4 4m-5-4h13"/></svg>{coachText('登出', 'Sign out', 'ログアウト')}</button>
        </div>}
    </div>;
}
interface State {
    user: any;
    config: any;
    rows: RecordRow[];
    route: string;
    navigationEpoch: number;
    loading: boolean;
    status: string;
    pending: number;
    toast: string;
    modal: any;
    error: string;
    hint: any;
    initialText: string;
    locale: 'zh-TW' | 'en' | 'ja';
    privacyGeneration: number;
    localRefreshOrder: number;
    nativeRecordScope?: { key: string; day?: string; version?: string };
    recordLoadError?: string;
    healthRefresh?: HealthRefreshState;
    reauthRequired: boolean;
    lockedUser: any;
    coachPage?: { view: PageCoachView; route: string; userId: string; generation: number };
    coachRequest?: PageCoachRequest;
}
export class App extends React.Component<{}, State> {
    api = new Api();
    repo?: Repository;
    navigation?: AppNavigation;
    syncClient?: SyncClient;
    deviceId = '';
    scheduler?: SyncScheduler;
    healthSyncing?: {repo:Repository;automatic:boolean;work:Promise<HealthRefreshResult[]>};
    reminderScheduler?: SupplementReminderScheduler;
    restTimers?: RestTimerScheduler;
    stopReminders?: () => void;
    debounce: any;
    toastTimer: any;
    toastRoute?: string;
    alive = true;
    notificationListener: any;
    appLinkListener: any;
    nativeRecordsListener: any;
    notificationBusy = false;
    lastNotificationCheck = 0;
    authenticating = false;
    mediaPreviewSignature = '';
    mediaPending = 0;
    fastRefreshGeneration = 0;
    private snapshotRows?: { repo: Repository; stored: RecordRow[]; rows: RecordRow[] };
    private hotRouteViews = new Map<string, { repo: Repository; scope: NonNullable<State['nativeRecordScope']>; stored: RecordRow[]; rows: RecordRow[]; privacyGeneration: number; localRefreshOrder: number }>();
    private isHotRoute = (key: string) => key === 'overview' || key === 'body' || key === 'train' || key.startsWith('train:');
    nextLocalRefreshOrder = 0;
    erasing = new Map<string, Promise<void>>();
    accountGeneration = 0;
    attachmentGeneration = 0;
    startupRequest?: AbortController;
    sessionValidation?: Promise<void>;
    sessionRetry?: ReturnType<typeof setTimeout>;
    // Wait for startup metadata before restoring a session; a string is the signed-out owner.
    signedOut: string | boolean = true;
    lastSessionCheck = 0;
    deletedAccounts = new Set<string>();
    refreshes = new WeakMap<Repository, { again: boolean; promise: Promise<void> }>();
    invalidateStartup = () => { this.accountGeneration++; this.startupRequest?.abort(); this.startupRequest = undefined; clearTimeout(this.sessionRetry); this.sessionRetry = undefined; };
    deletionChannel?: BroadcastChannel;
    constructor(p: any) { super(p); const env = (import.meta as any).env; this.api.base = env?.VITE_API_URL || (window as any).__ATLAS_API_URL__ || ''; this.state = { user: null, config: null, rows: [], navigationEpoch: 0, route: location.hash.slice(1) || '/overview', loading: true, status: '尚未連線', pending: 0, toast: '', modal: null, error: '', hint: {}, initialText: '', locale: 'zh-TW', privacyGeneration: 0, localRefreshOrder: 0, reauthRequired: false, lockedUser: null }; }
    initialMeta = async (key: string, value?: any) => {
        try { return await globalMeta(key, value); }
        catch (error: any) {
            if (!nativeBridge() || error.code !== 'DEVICE_METADATA_LOCKED') throw error;
            this.setState({ error: '裝置的登入資料無法讀取，請重新登入。' }); return undefined;
        }
    };
    deviceInitialization?: Promise<string>;
    ensureDeviceId = (prefetched?: { deviceId?: any; hasLastUser?: boolean }) => {
        if (this.deviceInitialization) return this.deviceInitialization;
        this.deviceInitialization = (async () => {
            try {
                // Read directly: an unreadable store must not be mistaken for a new device.
                let stored = prefetched ? prefetched.deviceId : await globalMeta('deviceId');
                const hasUser = prefetched ? !!prefetched.hasLastUser : !!await globalMeta('lastUser');
                if (stored == null && !this.deviceId && !this.repo && !this.state.user && !this.state.lockedUser && !hasUser) {
                    stored = id();
                    await globalMeta('deviceId', stored);
                }
                requireId(stored);
                if (this.deviceId) {
                    requireId(this.deviceId);
                    if (this.deviceId !== stored) throw Error('Device identity changed');
                }
                this.deviceId = stored;
                return stored;
            } catch {
                throw Error('無法確認此裝置的登入資料，請重新開啟應用程式。若仍無法登入，請聯絡支援並保留本機資料。');
            }
        })().finally(() => { this.deviceInitialization = undefined; });
        return this.deviceInitialization;
    };
    readStartupState = async (native: any) => {
        if (native) {
            try {
                const state = await native.startupState({ keys: ['display-language', 'serverConfig', 'lastUser', 'deviceId', 'signedOut'] });
                const errors = state?.errors || {};
                for (const key of ['display-language', 'serverConfig', 'lastUser']) {
                    if (errors[key] === 'DEVICE_METADATA_LOCKED') this.setState({ error: '裝置的登入資料無法讀取，請重新登入。' });
                }
                const meta = state?.meta || {};
                await this.ensureDeviceId({ deviceId: errors.deviceId ? undefined : meta.deviceId, hasLastUser: !!meta.lastUser });
                return [meta['display-language'], meta.serverConfig, meta.lastUser, state?.session, meta.signedOut || false] as const;
            } catch (error: any) {
                if (!error?.message?.includes('No simulated external integration') && error?.code !== 'UNIMPLEMENTED') throw error;
            }
        }
        const [locale, config, user, , session, signedOut] = await Promise.all([
            this.initialMeta('display-language'), this.initialMeta('serverConfig'), this.initialMeta('lastUser'),
            this.ensureDeviceId(), native ? native.getSession() : Promise.resolve(undefined), this.initialMeta('signedOut'),
        ]);
        return [locale, config, user, session, signedOut || false] as const;
    };
    componentDidUpdate() {
        const route = [...recordingNav, ...analysisNav, ...settingsNav].find(([url]) => activeRoute(this.state.route, url));
        const title = this.state.user && !this.state.loading
            ? `${t(route?.[2] || '總覽')} · Training Atlas`
            : 'Training Atlas';
        if (document.title !== title) document.title = title;
    }
    async componentDidMount() {
        this.navigation = new AppNavigation(() => !!this.state.user);
        this.api.onAccountDeleted = userId => this.clearDeletedAccount(userId);
        if (typeof BroadcastChannel !== 'undefined') { this.deletionChannel = new BroadcastChannel('atlas-account-deletion'); this.deletionChannel.onmessage = event => { if (event.data?.type === 'deleted' && typeof event.data.userId === 'string') this.clearDeletedAccount(event.data.userId, false).catch(error => this.toast(error.message)); }; }
        window.addEventListener('hashchange', this.routeChanged);
        window.addEventListener('online', this.online);
        window.addEventListener('offline', this.offline);
        window.addEventListener('focus', this.wakeSync);
        document.addEventListener('visibilitychange', this.wakeCachedSync);
        window.addEventListener('unhandledrejection', this.failure);
        try {
            const native = nativeBridge();
            const [locale, config, user, session, signedOut] = await this.readStartupState(native);
            if (!this.alive) return;
            this.signedOut = signedOut;
            const resolvedLocale = locale === 'en' || locale === 'zh-TW' || locale === 'ja' ? locale : this.state.locale;
            const localeReady = resolvedLocale === 'en' || resolvedLocale === 'ja' ? ensureLocale(resolvedLocale) : Promise.resolve(false);
            this.setState(previous => ({ config: config || { coachEnabled: false }, locale: resolvedLocale || previous.locale }));
            if (session && !this.signedOut) {
                this.api.token = session.token || '';
                if (session.apiUrl) this.api.base = session.apiUrl;
                if (session.sessionLocked) this.setState({ reauthRequired: true, error: t('登入已失效，請重新登入。') });
            }
            if (native) {
                void native.addListener('nativeRecordsChanged', this.onNativeRecordsChanged)
                    .then((listener: any) => { if (this.alive) this.nativeRecordsListener = listener; else void listener.remove(); }).catch(() => {});
                void native.addListener('whoopAuthorizationReturned', () => { void this.openWhoopCallback(); })
                    .then((listener: any) => { if (this.alive) this.appLinkListener = listener; else void listener.remove(); }).catch(() => {});
                void native.addListener('coachNotificationOpened', (event: any) => { if (event.userId === this.state.user?.id) this.goto('/coach/' + event.conversationId); })
                    .then((listener: any) => { if (this.alive) this.notificationListener = listener; else void listener.remove(); }).catch(() => {});
            }
            // Cached account data is usable without waiting for the network or a full sync.
            if (user && !this.signedOut && !this.deletedAccounts.has(user.id)) {
                const initialRoute = this.state.route.split('?')[0];
                if (initialRoute === '/overview' || initialRoute === '/' || !initialRoute) void (native ? loadNativeOverview() : loadOverview()).catch(() => {});
                await this.attach(user, true);
            }
            await localeReady;
        } catch (error: any) {
            if (this.alive) this.setState({ error: error.message });
        } finally {
            if (this.alive) this.setState({ loading: false });
        }
        if (this.alive) {
            void this.loadServerConfig();
            void this.validateSession();
        }
    }
    loadServerConfig = async () => {
        const base = this.api.base, controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 12000);
        try {
            const config = await this.api.request('/v1/config', 'GET', undefined, { signal: controller.signal });
            if (!this.alive || this.api.base !== base) return;
            this.setState({ config }); await this.initialMeta('serverConfig', config);
        } catch {
            if (this.alive && nativeBridge() && !this.api.base) this.setState({ error: '請先設定伺服器位置。' });
        } finally { clearTimeout(timeout); }
    };
    validateSession = (): Promise<void> => {
        if (this.signedOut === true || this.authenticating) return Promise.resolve();
        if (this.sessionValidation) return this.sessionValidation;
        clearTimeout(this.sessionRetry); this.sessionRetry = undefined;
        const generation = this.accountGeneration, retainedUser = this.state.user || this.state.lockedUser, signedOut = this.signedOut;
        const api = signedOut ? new Api() : this.api;
        if (typeof signedOut === 'string') { api.base = this.api.base; api.accountId = signedOut; }
        const controller = new AbortController(); this.startupRequest = controller;
        const current = () => this.alive && this.accountGeneration === generation && !controller.signal.aborted;
        const run = async () => {
            const timeout = setTimeout(() => controller.abort(), 12000);
            try {
                const session = await api.request('/v1/auth/session' + (signedOut ? '?refresh=0' : ''), 'GET', undefined, { signal: controller.signal });
                if (!current()) return;
                if (signedOut) {
                    if (session.user.id !== signedOut || await globalMeta('signedOut') !== signedOut || !current()) return;
                    api.csrf = session.csrf;
                    // A delayed old-account reply must leave a newer tab's cookie intact.
                    await api.request('/v1/auth/logout', 'POST', { clearCookie: false }, { signal: controller.signal });
                    return;
                }
                if (this.deletedAccounts.has(session.user.id)) return;
                // A browser cookie changed in another tab cannot upload this account's outbox.
                if (retainedUser && session.user.id !== retainedUser.id) {
                    this.setState({ reauthRequired: true, status: '需重新登入' }); return;
                }
                this.api.csrf = session.csrf;
                this.lastSessionCheck = Date.now();
                await this.rememberCleanupToken(session.user, session.cleanupToken);
                if (!current()) return;
                if (!this.repo || this.state.user?.id !== session.user.id) await this.attach(session.user, true);
                if (!current() || !this.repo || this.state.user?.id !== session.user.id) return;
                await globalMeta('lastUser', session.user);
                if (!current()) return;
                await new Promise<void>(resolve => this.setState({ user: session.user, reauthRequired: false, status: '已連線', error: '' }, resolve));
                if (current() && this.repo) this.startSync(this.repo);
            } catch (error: any) {
                if (!this.alive || this.accountGeneration !== generation || signedOut) return;
                if (error.code === 'ACCOUNT_DELETED' && error.userId) { await this.clearDeletedAccount(error.userId); return; }
                if (error.status === 401) this.setState({ reauthRequired: true, status: '需重新登入' });
                else if (retainedUser) {
                    this.setState({ status: navigator.onLine ? '同步待重試' : '離線 · 已存本機' });
                    // A cached offline launch has no sync scheduler yet. Network access can
                    // recover without an online event, or while this request is still settling.
                    clearTimeout(this.sessionRetry);
                    this.sessionRetry = setTimeout(() => {
                        this.sessionRetry = undefined;
                        if (this.alive && this.accountGeneration === generation) this.wakeSync();
                    }, 3000);
                }
                if (retainedUser) void this.checkAccountDeletion(retainedUser);
            } finally {
                clearTimeout(timeout);
                if (this.startupRequest === controller) this.startupRequest = undefined;
            }
        };
        const promise = run().finally(() => { if (this.sessionValidation === promise) this.sessionValidation = undefined; });
        this.sessionValidation = promise; return promise;
    };
    openWhoopCallback = async () => {
        const user = this.state.user, generation = this.accountGeneration, native = nativeBridge();
        if (!user || !native?.consumeWhoopCallback) return;
        try {
            const launch = await native.consumeWhoopCallback();
            if (this.alive && this.accountGeneration === generation && this.state.user?.id === user.id && launch.opened) this.goto('/settings/connections');
        } catch {}
    };
    componentWillUnmount() { this.navigation?.dispose(); this.invalidateStartup(); this.notificationListener?.remove(); this.appLinkListener?.remove(); this.nativeRecordsListener?.remove(); this.deletionChannel?.close(); this.alive = false; this.stopSync(); this.stopRestTimers(); window.removeEventListener('hashchange', this.routeChanged); window.removeEventListener('online', this.online); window.removeEventListener('offline', this.offline); window.removeEventListener('focus', this.wakeSync); document.removeEventListener('visibilitychange', this.wakeCachedSync); window.removeEventListener('unhandledrejection', this.failure); this.repo?.close(); }
    failure = (e: PromiseRejectionEvent) => { e.preventDefault(); this.toast(e.reason?.message || String(e.reason)); };
    routeChanged = () => {
        const route = location.hash.slice(1) || '/overview';
        const dismissToast = this.toastRoute !== undefined && this.toastRoute !== route;
        if (dismissToast) { clearTimeout(this.toastTimer); this.toastRoute = undefined; }
        const key = nativeRouteRecords(route);
        if (this.repo?.readScopedView) {
            const load = key === 'overview' ? loadNativeOverview : key.startsWith('train') ? loadTraining
                : ['/body/today','/body/activity','/body/journal-impact','/body/healthspan'].includes(route.split('?')[0]) ? loadWellness : undefined;
            if (load) void load().catch(() => {});
        }
        let reused = false, needsRead = false;
        this.setState(previous => {
            needsRead = !!this.repo?.readScopedView && !!previous.user && previous.nativeRecordScope?.key !== key;
            const cached = needsRead ? this.hotRouteViews.get(key) : undefined;
            reused = !!cached && cached.repo === this.repo && !previous.reauthRequired && !!cached.scope.version &&
                cached.scope.version === previous.nativeRecordScope?.version && cached.privacyGeneration === previous.privacyGeneration &&
                cached.localRefreshOrder === previous.localRefreshOrder &&
                (key !== 'overview' || cached.scope.day === nativeRecordDay(cached.rows, previous.user.timezone));
            const next = { toast: dismissToast ? '' : previous.toast, route, navigationEpoch: previous.navigationEpoch + 1, modal: null, rows: previous.rows, nativeRecordScope: previous.nativeRecordScope, recordLoadError: previous.recordLoadError };
            if (!reused || !cached) return next;
            this.snapshotRows = { repo: cached.repo, stored: cached.stored, rows: cached.rows };
            return { ...next, rows: cached.rows, nativeRecordScope: cached.scope, recordLoadError: undefined };
        }, () => {
            if (!needsRead || this.state.route !== route) return;
            if (reused) requestAnimationFrame(() => { if (this.alive && this.state.route === route) this.loadRouteRecords(); });
            else this.loadRouteRecords();
        });
        if (!this.scheduler) this.wakeSync();
    };
    loadRouteRecords = () => {
        const repo = this.repo, key = nativeRouteRecords(this.state.route);
        if (this.state.recordLoadError) this.setState({ recordLoadError: undefined });
        void this.refresh().catch(() => {
            if (this.alive && this.repo === repo && nativeRouteRecords(this.state.route) === key)
                this.setState({ recordLoadError: key });
        });
    };
    wakeSync = () => {
        if (this.state.loading || !this.state.user || this.state.reauthRequired || this.authenticating ||
            document.visibilityState === 'hidden' || !navigator.onLine) return;
        if (this.scheduler) this.scheduler.visibility();
        else void this.validateSession();
    };
    wakeCachedSync = () => {
        const scope = this.state.nativeRecordScope, user = this.state.user;
        if (user && scope?.key === 'overview' && document.visibilityState === 'visible' && scope.day !== nativeRecordDay(this.state.rows, user.timezone))
            this.loadRouteRecords();
        if (!this.scheduler) this.wakeSync();
    };
    online = () => { if (this.scheduler) this.scheduler.retry(); else void this.validateSession(); };
    offline = () => this.setState({ status: '離線 · 已存本機' });
    goto = (route: string) => { location.hash = route; };
    toast = (s: string, options?: { dismissOnNavigate?: boolean }) => { this.toastRoute = options?.dismissOnNavigate ? this.state.route : undefined; this.setState({ toast: s }); clearTimeout(this.toastTimer); this.toastTimer = setTimeout(() => this.setState({ toast: '' }), 6500); };
    stopSync() { this.snapshotRows=undefined; this.hotRouteViews.clear(); clearTimeout(this.debounce); this.scheduler?.stop(); this.scheduler = undefined; this.syncClient?.stop(); this.syncClient = undefined; this.stopReminders?.(); this.stopReminders=undefined; this.reminderScheduler=undefined; }
    stopRestTimers() { this.restTimers?.stop(); }
    startRestTimers(repo: Repository, userId: string) {
        this.restTimers?.stop();
        const current = () => this.alive && this.repo === repo && this.state.user?.id === userId;
        this.restTimers = new RestTimerScheduler({ repo, userId, current, onFinish: () => this.toast(coachText('休息時間結束', 'Rest complete', '休憩が終わりました')), onError: error => { if (current()) this.toast(error.message); } });
        this.restTimers.start();
    }
    startReminders(repo: Repository, userId: string, rows?: readonly RecordRow[]) {
        this.stopReminders?.();
        this.reminderScheduler = new SupplementReminderScheduler({
            repo, userId, current: () => this.alive && this.repo === repo && this.state.user?.id === userId,
            onOpen: () => this.goto('/supplements'), onChange: this.refresh,
        });
        this.stopReminders = this.reminderScheduler.start(rows);
    }
    startSync(repo: Repository) {
        clearTimeout(this.sessionRetry); this.sessionRetry = undefined;
        this.syncClient = new SyncClient(repo, this.api, () => { if (this.repo === repo) { this.hotRouteViews.clear(); void this.refresh().catch(error => { if (this.alive && this.repo === repo) this.toast(error.message); }); } }, status => { if (this.alive && this.repo === repo) this.setState(previous => ({ status: status === '已同步' ? '紀錄已同步 · 檢查附件' : status, reauthRequired: previous.reauthRequired || status === '需重新登入' })); });
        let lastHealthSync = -Infinity;
        this.scheduler = new SyncScheduler(this.syncClient, { synchronize: () => {
            // Frequent record pulls must not repeatedly import the phone's health sources.
            if (document.visibilityState === 'visible' && performance.now() - lastHealthSync >= 60_000) {
                lastHealthSync = performance.now();
                void this.syncForegroundHealth(repo).catch(error=>{if(this.alive&&this.repo===repo)this.toast(error.message);});
            }
            return this.sync();
        } });
        this.scheduler.start();
        if (!this.reminderScheduler && this.state.user) this.startReminders(repo,this.state.user.id);
    }
    onNativeRecordsChanged = async (event: {userId?: string}) => {
        const repo = this.repo, owner = this.state.user?.id;
        const current = () => this.alive && !!repo && this.repo === repo && !!owner && this.state.user?.id === owner && !this.state.reauthRequired;
        if (!current() || event?.userId !== owner) return;
        try { this.hotRouteViews.clear(); await this.refresh(); }
        catch (error: any) { if (current()) this.toast(error.message); }
    };
    syncForegroundHealth(repo: Repository, automatic = true): Promise<HealthRefreshResult[]> {
        const native = nativeBridge(), userId = this.state.user?.id;
        const current = () => this.alive && this.repo === repo && this.state.user?.id === userId && !this.state.reauthRequired;
        if ((!native && automatic) || !userId || !current() || document.visibilityState !== 'visible') return Promise.resolve([]);
        const existing = this.healthSyncing;
        if (existing?.repo === repo) {
            if (!automatic && existing.automatic) return existing.work.then(() => current() ? this.syncForegroundHealth(repo,false) : []);
            return existing.work;
        }
        const results: HealthRefreshResult[] = [];
        const connectionError = () => Error(coachText('連線尚未完成，請重試。','Connection incomplete. Try again.','接続が完了していません。再試行してください。'));
        const pull = async () => {
            // A source may upload while an earlier pull is already running.
            const client = this.syncClient;
            if (client?.running) await client.sync();
            if (current() && await this.sync() === false) throw connectionError();
        };
        const onSource = async (result: HealthRefreshResult) => {
            if (!current()) return;
            results.push(result);
            this.setState({healthRefresh:{busy:true,results:[...results]}});
            if (result.state === 'disabled') return;
            try { await pull(); }
            catch (error: any) { if (result.state !== 'failed') { result.state = 'failed'; result.error = error.message; } }
            if (current()) {
                try { await this.refresh(); }
                catch (error: any) { result.state = 'failed'; result.error = error.message; }
            }
            if (current()) this.setState({healthRefresh:{busy:true,results:[...results]}});
        };
        this.setState({healthRefresh:{busy:true,results:[]}});
        const work = Promise.all([
            native ? refreshConnectedHealth(native,userId,current,{automatic,onSource,onPhysiology:async(profile,source)=>{if(current())await importPhysiologyInputs(this.ctx(),profile,source,today(),current);}}) : Promise.resolve([]),
            automatic ? Promise.resolve([]) : refreshConnectedCloudHealth(this.api,userId,current,{
                excludeWhoop:healthDisplay(this.state.rows.filter(row=>row.userId===userId)).excludeWhoop,onSource
            })
        ]).then(async groups=>{
            const settled = groups.flat();
            if(current() && settled.every(result=>result.state==='disabled')) await pull();
            return settled;
        }).finally(()=>{
            if (this.healthSyncing?.work === work) this.healthSyncing = undefined;
            if (current()) this.setState({healthRefresh:{busy:false,results:[...results]}});
        });
        this.healthSyncing = {repo,automatic,work};
        return work;
    }
    async attach(user: any, offline = false) {
        const generation = this.accountGeneration, attachment = ++this.attachmentGeneration;
        const current = () => this.alive && generation === this.accountGeneration && attachment === this.attachmentGeneration && !this.deletedAccounts.has(user.id);
        if (!current()) return;
        let opened: Repository | undefined;
        try {
            this.stopSync(); this.stopRestTimers(); this.repo?.close(); this.repo = undefined;
            opened = await openRepository(user.id, this.deviceId, nativeBridge());
            if (!current()) { opened.close(); return; }
            this.repo = opened; this.api.accountId = user.id;
            if (await opened.meta('accountDeleted')) { await this.clearDeletedAccount(user.id); return; }
            if (!current()) return;
            if (!offline) await globalMeta('lastUser', user);
            if (!current()) return;
            this.startRestTimers(opened, user.id);
            await new Promise<void>(resolve => this.setState(previous => {
                const reset = !!opened?.readScopedView || previous.user?.id !== user.id;
                return { user, lockedUser: null, status: offline ? t('離線資料 · 等待登入驗證') : t('已連線'), error: '', reauthRequired: offline ? previous.reauthRequired : false,
                    rows: reset ? [] : previous.rows, healthRefresh: undefined, nativeRecordScope: reset ? undefined : previous.nativeRecordScope, recordLoadError: undefined };
            }, resolve));
            await this.refresh();
            if (!current() || this.repo !== opened) return;
            this.startReminders(opened, user.id, this.state.nativeRecordScope?.key !== 'full' && opened.readScopedView ? undefined : this.state.rows);
            void this.openWhoopCallback();
            if (nativeBridge()) void nativeBridge().consumeCoachNotification().then((launch: any) => { if (current() && launch.userId === user.id && launch.conversationId) this.goto('/coach/' + launch.conversationId); }).catch(() => {});
            if (!offline) { this.startSync(opened); await this.sync(); }
        } catch (error: any) {
            if (current() && nativeBridge() && error.code === 'LOCAL_STORAGE_LOCKED') {
                this.stopSync(); this.stopRestTimers(); this.repo?.close(); this.repo = undefined;
                this.setState({ user: null, lockedUser: user, rows: [], pending: 0, modal: null, error: t('本機資料無法解鎖。'), reauthRequired: true });
            }
            throw error;
        }
    }
    rememberCleanupToken = async (user: any, cleanupToken?: string) => {
        if (nativeBridge() && this.api.token) await nativeBridge().configureSession({ userId: user.id, deviceId: this.deviceId, token: this.api.token, ...(cleanupToken ? { cleanupToken } : {}), apiUrl: this.api.base });
        if (cleanupToken) await globalMeta('accountCleanupToken:' + user.id, cleanupToken);
    };
    checkAccountDeletion = async (user: any) => {
        const cleanupToken = await globalMeta('accountCleanupToken:' + user.id);
        if (!cleanupToken || !navigator.onLine) return false;
        let deleted = false;
        try { const result = await this.api.request('/v1/account/status', 'POST', { userId: user.id, cleanupToken }); if (result.state === 'deleted' && result.userId === user.id) { deleted = true; await this.clearDeletedAccount(user.id); } }
        catch (error: any) { if (error.code === 'ACCOUNT_DELETED' && error.userId === user.id) { deleted = true; await this.clearDeletedAccount(user.id); } else if (deleted) this.setState({ error: t('帳號已刪除，本機清理失敗，請重新開啟。') }); }
        return deleted;
    };
    clearDeletedAccount = (userId: string, broadcast = true): Promise<void> => {
        const pending = this.erasing.get(userId); if (pending) return pending;
        this.deletedAccounts.add(userId);
        if (this.state.user?.id === userId || this.state.lockedUser?.id === userId || this.api.accountId === userId) this.invalidateStartup();
        const execute = async () => {
            await clearMediaPreview(userId);
            const current = this.state.user?.id === userId || this.api.accountId === userId;
            const repo = current ? this.repo : undefined;
            if (current) { this.stopSync(); this.stopRestTimers(); this.repo = undefined; this.api.accountId = ''; this.api.token = ''; this.api.csrf = ''; this.setState({ user: null, rows: [], pending: 0, modal: null, hint: {}, initialText: '', status: '帳號已刪除', error: t('帳號已刪除。') }); }
            const target = repo || await openRepository(userId, this.deviceId, nativeBridge());
            try { await target.purgeAccount(); } finally { target.close(); }
            await closeCoachNotifications(userId);
            await clearAccountMetadata(userId);
            if (!this.state.user && !this.api.accountId) this.setState({ error: t('帳號已刪除。') });
            if (broadcast) this.deletionChannel?.postMessage({ type: 'deleted', userId });
        };
        const result = execute().finally(() => this.erasing.delete(userId)); this.erasing.set(userId, result); return result;
    };
    deleteAccount = async (confirmation: string) => {
        const userId = this.state.user?.id; if (!userId) throw Error(t('請重新登入'));
        this.stopSync();
        try { const result = await this.api.request('/v1/account/delete', 'POST', { confirm: confirmation }); if (!result.deleted || result.userId !== userId) throw Error(t('無法確認帳號刪除結果，請重試。')); await this.clearDeletedAccount(userId); }
        catch (error) { if (this.repo && this.state.user?.id === userId) this.startSync(this.repo); throw error; }
    };
    refresh = (changes?: readonly RecordRow[]): Promise<void> => {
        const repo = this.repo;
        if (!repo) return Promise.resolve();
        if (changes?.length) this.hotRouteViews.clear();
        const key = repo.readScopedView ? nativeRouteRecords(this.state.route) : 'full';
        const scopedSets = key.startsWith('train') && this.state.nativeRecordScope?.key === key && changes?.every(row => {
            if (row.kind !== 'sets') return false;
            const previous = recordRowsByKind(this.state.rows, 'sets').find(item => item.id === row.id);
            if (previous) return previous.data.sessionId === row.data.sessionId;
            return !row.deletedAt && recordRowsByKind(this.state.rows, 'sessions').some(session => session.id === row.data.sessionId) &&
                recordRowsByKind(this.state.rows, 'blocks').some(block => block.id === row.data.blockId && block.data.sessionId === row.data.sessionId && block.data.exerciseId === row.data.exerciseId) &&
                recordRowsByKind(this.state.rows, 'exercises').some(exercise => exercise.id === row.data.exerciseId);
        });
        if (changes?.length && changes.every(row => ['sets', 'sessions', 'blocks', 'body_journal', 'goals', 'nutrition_records', 'preferences'].includes(row.kind)
            || row.kind === 'exercises' && row.revision === 1 && !row.deletedAt)
            && repo.readSummary && (key === 'full' ? !repo.readScopedView || this.state.nativeRecordScope?.key === key : scopedSets)) return this.refreshLocal(repo, changes);
        // Fence any in-flight lightweight summary before authoritative sync refreshes the view.
        ++this.fastRefreshGeneration;
        const existing = this.refreshes.get(repo);
        if (existing) { existing.again = true; return existing.promise; }
        const work = { again: false, promise: Promise.resolve() };
        work.promise = (async () => {
            do { work.again = false; await this.refreshSnapshot(repo); }
            while (work.again && this.alive && this.repo === repo);
        })().finally(() => { if (this.refreshes.get(repo) === work) this.refreshes.delete(repo); });
        this.refreshes.set(repo, work); return work.promise;
    };
    /** Incremental native view; re-read all rows only for full sync, account changes or privacy fences. */
    refreshLocal = async (repo: Repository, changes: readonly RecordRow[]): Promise<void> => {
        const version = this.fastRefreshGeneration, order = ++this.nextLocalRefreshOrder, owner = this.state.user?.id, scopeKey = this.state.nativeRecordScope?.key;
        if (!owner || !repo.readSummary || changes.some(row => row.userId !== owner)) return this.refresh();
        const current = () => this.alive && this.repo === repo && this.state.user?.id === owner;
        const summary = await repo.readSummary();
        if (!current()) return;
        if (version !== this.fastRefreshGeneration) return this.refresh();
        let reload = false;
        await new Promise<void>(resolve => this.setState(previous => {
            // React can commit later. Check account/privacy/sync fences against that committed state.
            if (!current() || previous.user?.id !== owner) return null;
            reload = version !== this.fastRefreshGeneration
                || summary.privacyGeneration !== previous.privacyGeneration || order < previous.localRefreshOrder || scopeKey !== previous.nativeRecordScope?.key;
            if (reload) return null;
            const merged = mergeLocalRecords(previous.rows, changes, owner);
            if (!merged) { reload = true; return null; }
            return {
                rows: merged, localRefreshOrder: order,
                pending: summary.pending + this.mediaPending,
                status: previous.status === '已同步' && (summary.pending || this.mediaPending) ? '待同步' : previous.status,
            };
        }, resolve));
        if (!current()) return;
        if (reload) return this.refresh();
        if (version !== this.fastRefreshGeneration) return;
        const rows = this.state.rows;
        const partial = !!repo.readScopedView && this.state.nativeRecordScope?.key !== 'full';
        void this.reminderScheduler?.refresh(partial ? undefined : rows).catch(() => {});
        void this.restTimers?.refresh(rows, partial).catch(error => { if (current()) this.toast(error.message); });
    };
    refreshSnapshot = async (repo: Repository) => {
        const owner = this.state.user?.id, initialPrivacyGeneration = this.state.privacyGeneration;
        const current = () => this.alive && this.repo === repo && this.state.user?.id === owner;
        if (!owner) return;
        while (current()) {
            const localOrder = this.state.localRefreshOrder;
            const key = repo.readScopedView ? nativeRouteRecords(this.state.route) : undefined;
            const partial = !!key && key !== 'full';
            const scoped = partial ? await readNativeRouteRecords(repo, key, this.state.rows, this.state.user) : undefined;
            const view = scoped?.view ?? await repo.readView?.();
            if (!current()) return;
            if (key && key !== nativeRouteRecords(this.state.route)) continue;
            const before = view?.privacyGeneration ?? (await repo.meta<number>('privacyGeneration') || 0);
            const [stored, pendingCount] = view ? [view.rows, view.pending] as const : await Promise.all([repo.list(undefined, true), repo.pending().then(items => items.length)]);
            const attachments = view?.attachments || await mediaSyncState(repo,stored);
            if (!current()) return;
            const displayLocale = stored.filter(row => row.kind === 'preferences' && row.userId === owner && !row.deletedAt && row.data.key === 'display').at(-1)?.data?.locale || this.state.locale;
            if (displayLocale === 'en' || displayLocale === 'ja') await ensureLocale(displayLocale);
            if (!current()) return;
            if (!partial) {
                const media=stored.filter(row=>row.kind==='media_assets'&&!row.deletedAt&&row.userId===owner),signature=owner+':'+media.map(row=>row.id).sort().join(',');
                if(signature!==this.mediaPreviewSignature){this.mediaPreviewSignature=signature;void pruneMediaPreviews(owner,new Set(media.map(row=>row.id))).catch(()=>{});}
            }
            const privacyGeneration = view ? view.privacyGeneration : (await repo.meta<number>('privacyGeneration') || 0);
            if (!current()) return;
            if (!view && before !== privacyGeneration) continue;
            let localChanged = false, committed = false;
            await new Promise<void>(resolve => this.setState(previous => {
                if (!current() || previous.user?.id !== owner ||
                    previous.privacyGeneration !== initialPrivacyGeneration && previous.privacyGeneration > privacyGeneration) return null;
                if (previous.localRefreshOrder !== localOrder || key && key !== nativeRouteRecords(previous.route)) { localChanged = true; return null; }
                committed = true;
                const cached = this.snapshotRows;
                const unchangedNative = !!scoped && previous.nativeRecordScope?.key === key
                    && previous.nativeRecordScope?.day === scoped.day && previous.nativeRecordScope?.version === scoped.view.version
                    && previous.privacyGeneration === privacyGeneration;
                let rows = cached?.repo === repo && cached.rows === previous.rows && (cached.stored === stored || unchangedNative) ? cached.rows : undefined;
                if (!rows) {
                    const readable = readableExerciseDefinitions(stored, owner);
                    rows = prepareRecordView(stored.filter(row => !row.deletedAt || row.kind === 'memories' || row.kind === 'exercises' && readable.has(row.id)), owner, { previous: previous.rows });
                    this.snapshotRows = { repo, stored, rows };
                }
                const changed = privacyGeneration !== (previous.privacyGeneration || 0);
                const nativeRecordScope = key ? { key, day: scoped?.day, version: scoped?.view.version } : undefined;
                if (changed || (scoped && previous.nativeRecordScope?.version && previous.nativeRecordScope.version !== scoped.view.version)) this.hotRouteViews.clear();
                if (scoped && nativeRecordScope && this.isHotRoute(key!)) {
                    this.hotRouteViews.delete(key!);
                    this.hotRouteViews.set(key!, { repo, scope: nativeRecordScope, stored, rows, privacyGeneration, localRefreshOrder: localOrder });
                    if (this.hotRouteViews.size > 4) this.hotRouteViews.delete(this.hotRouteViews.keys().next().value!);
                }
                return { rows, pending: pendingCount+attachments.pending, status:previous.status==='已同步'&&(pendingCount||attachments.pending)?(attachments.failed?'同步待重試':'待同步'):previous.status, privacyGeneration, hint: changed ? {} : previous.hint, initialText: changed ? '' : previous.initialText, modal: changed && previous.modal?.privacySensitive ? null : previous.modal,
                    nativeRecordScope, recordLoadError: undefined };
            }, resolve));
            if (!current()) return;
            if (localChanged) continue;
            if (!committed) return;
            this.mediaPending = attachments.pending;
            ++this.fastRefreshGeneration;
            if (this.syncClient) void this.notify(); void this.reminderScheduler?.refresh(partial ? undefined : stored).catch(()=>{}); void this.restTimers?.refresh(stored, partial).catch(error => { if (current()) this.toast(error.message); }); return;
        }
    };
    notify = async () => {
        const repo = this.repo, userId = this.state.user?.id;
        if (!repo || !userId || !navigator.onLine || this.notificationBusy || Date.now() - this.lastNotificationCheck < 15000) return;
        this.notificationBusy = true; this.lastNotificationCheck = Date.now();
        const current = () => this.alive && this.repo === repo && this.state.user?.id === userId;
        try { const feed = await this.api.request('/v1/coach/notifications'); if (current()) await deliverCoachNotifications(repo, userId, feed.items || [], current); }
        catch {} finally { this.notificationBusy = false; }
    };
    sync = async (options?: { mediaIds?: string[] }) => {
        let client = this.syncClient;
        const userId = this.state.user?.id, repo = this.repo, generation = this.accountGeneration;
        const sameAccount = () => this.alive && this.accountGeneration === generation && this.repo === repo && this.state.user?.id === userId;
        if (userId && await this.checkAccountDeletion(this.state.user)) return false;
        if (!sameAccount()) return false;
        // A cached offline startup has no client until its session is validated.
        // Manual retry must also recover when the browser emits no online event.
        if (!client && userId && repo && !this.state.reauthRequired && navigator.onLine) {
            if (!this.syncClient) await this.validateSession();
            if (!sameAccount()) return false;
            client = this.syncClient;
        }
        if (!client || this.syncClient !== client) return false;
        if (this.state.reauthRequired) { client.lastResult={...client.lastResult,state:'auth',retryable:false}; return false; }
        const needsCsrf = !this.api.csrf && !this.api.token;
        const refreshSession = globalThis.document?.visibilityState === 'visible' && Date.now() - this.lastSessionCheck >= 86_400_000;
        if (needsCsrf || refreshSession) {
            try {
                const session = await this.api.request('/v1/auth/session');
                if (this.syncClient !== client) return false;
                if (session.user.id !== userId) {
                    this.stopSync();
                    this.setState({ status: '需重新登入', reauthRequired: true });
                    return false;
                }
                this.api.csrf = session.csrf;
                this.lastSessionCheck = Date.now();
                if (needsCsrf) await this.rememberCleanupToken(session.user, session.cleanupToken);
            } catch (e: any) {
                if (needsCsrf || e.status === 401) {
                    client.lastResult = {...client.lastResult, state:e.status===401?'auth':'failed', retryable:e.status!==401};
                    if (this.syncClient === client) this.setState(previous => ({ status: e.status === 401 ? '需重新登入' : navigator.onLine ? '同步待重試' : '離線 · 已存本機', reauthRequired: previous.reauthRequired || e.status === 401 }));
                    return false;
                }
            }
        }
        if (this.syncClient !== client) return false;
        if (repo && this.state.user && !nativeBridge()) {
            const { finishOfflineRestoreSync } = await import('./lib/offline-backup.ts');
            try {
                await finishOfflineRestoreSync({ repo, api: this.api, user: this.state.user }, () => sameAccount() && this.syncClient === client);
            } catch (error: any) {
                if (sameAccount()) {
                    client.lastResult = { ...client.lastResult, state: 'failed', retryable: true };
                    this.setState({ status: '同步待重試' });
                }
                return false;
            }
        }
        if (this.syncClient !== client) return false;
        await client.sync();
        if (this.syncClient === client && ['synced', 'pending', 'conflict'].includes(client.lastResult.state)) {
            const repo = this.repo;
            const current = () => this.alive && !!repo && this.repo === repo && this.syncClient === client && this.state.user?.id === userId;
            if (!current() || !repo || !userId) return false;
            try {
                // The current screen refresh and attachment sync use independent reads.
                await this.refreshes.get(repo)?.promise;
                if (!current()) return false;
                const privacyGeneration = await repo.meta<number>('privacyGeneration') || 0;
                if (!current()) return false;
                try { if (navigator.onLine) await drainAnalysisRequests({ repo, userId, privacyGeneration, current }, this.api); }
                catch { /* The queue keeps its request ID for the next attempt. */ }
                if (current() && navigator.onLine) {
                    const { uploadPendingMedia } = await import('./lib/media.ts');
                    this.setState({ status: '同步附件中' });
                    const completeRows = this.state.nativeRecordScope?.key === 'full' || !repo.readScopedView ? this.state.rows : undefined;
                    await uploadPendingMedia({repo,api:this.api,user:this.state.user}, current, options?.mediaIds, completeRows);
                }
                if (!current()) return false;
                const [attachments, pending, conflicts] = await Promise.all([
                    mediaSyncState(repo, repo.readScopedView ? undefined : this.state.rows),
                    repo.pending(), repo.conflicts(),
                ]);
                if (!current()) return false;
                const complete = !client.lastResult.hasMore && !attachments.pending && !pending.length && !conflicts.length;
                const state = attachments.auth ? 'auth' : conflicts.length ? 'conflict' : attachments.failed ? 'failed' : complete ? 'synced' : 'pending';
                client.lastResult = { ...client.lastResult, state, pending: pending.length + attachments.pending, conflicts: conflicts.length, retryable: state !== 'auth' && state !== 'conflict' && attachments.retryable };
                // lastSuccessfulAt belongs to record sync; the app indicator also waits for media.
                this.mediaPending = attachments.pending;
                if (complete && !nativeBridge()) {
                    const { finishOfflineBackupSync } = await import('./lib/offline-backup.ts');
                    if (current()) await finishOfflineBackupSync({ repo, api: this.api, user: this.state.user }, current).catch(() => {});
                }
                this.setState(previous => ({ pending: pending.length + attachments.pending, status: state === 'auth' ? '需重新登入' : state === 'conflict' ? '有衝突' : state === 'failed' ? attachments.retryable ? '同步待重試' : '同步失敗 · 需要處理' : complete ? '已同步' : '待同步', reauthRequired: previous.reauthRequired || attachments.auth }));
                return current() && complete;
            } catch (error: any) {
                if (!current()) return false;
                const auth = error.status === 401, retryable = !error.status || error.status >= 500 || [408, 409, 425, 429].includes(error.status);
                client.lastResult = { ...client.lastResult, state: auth ? 'auth' : 'failed', retryable: retryable && !auth, error: error.code || 'MEDIA_SYNC_FAILED' };
                this.setState(previous => ({ status: auth ? '需重新登入' : retryable ? '同步待重試' : '同步失敗 · 需要處理', reauthRequired: previous.reauthRequired || auth }));
                return false;
            }
        }
        return false;
    };
    write = async (kind: Kind, data: any, entityId?: string, remove = false, expectedRevision?: number) => {
        const repo = this.repo, userId = this.state.user?.id;
        if (!repo) throw Error(t("尚未登入"));
        const current = () => this.alive && this.repo === repo && this.state.user?.id === userId;
        const row = await repo.write(kind, data, entityId, remove, expectedRevision);
        if (!current()) return row;
        if (kind === 'preferences' && data.key === 'display' && !remove) { await ensureLocale(data.locale); if (!current()) return row; this.setState({ locale: data.locale }); await globalMeta('display-language', data.locale); }
        if (!current()) return row;
        await this.refresh([row]);
        if (!current()) return row;
        this.setState({ status: navigator.onLine ? t("已存本機 · 待同步") : t("離線 · 已存本機") });
        clearTimeout(this.debounce);
        this.scheduler?.dirty();
        return row;
    };
    writeBatch = async (entries: { kind: Kind; data: any; entityId?: string; remove?: boolean; expectedRevision?: number }[]) => {
        const repo = this.repo, userId = this.state.user?.id;
        if (!repo?.writeBatch) throw Error(t('請更新應用程式後再儲存。'));
        const rows = await repo.writeBatch(entries);
        if (this.alive && this.repo === repo && this.state.user?.id === userId) {
            await this.refresh(rows);
            if (!this.alive || this.repo !== repo || this.state.user?.id !== userId) return rows;
            this.setState({status: navigator.onLine ? '已存本機 · 待同步' : '離線 · 已存本機'});
            this.scheduler?.dirty();
        }
        return rows;
    };
    reauthenticate = () => {
        const user = this.state.user; if (!user || !this.repo) return;
        this.setState({ modal: { title: t('重新登入'), content: <Reauthenticate name={user.name} config={this.state.config}
            onGoogle={(onError, element, signal) => this.google(user.id, onError, element, signal)} onLogin={payload => this.login(payload, 'developer', user.id)}/> } });
    };
    login = async (payload: any, type = 'google', expectedUserId?: string, current = () => true) => {
        if (!current()) return;
        if (this.authenticating) throw Error(t('正在登入…'));
        const repo = this.repo;
        this.invalidateStartup(); this.authenticating = true; this.stopSync();
        try {
            const native = nativeBridge();
            await this.ensureDeviceId();
            if (!current()) return;
            if (!expectedUserId && !this.state.user) this.api.accountId = '';
            const result = await this.api.request('/v1/auth/' + type, 'POST', { ...payload, deviceId: this.deviceId, platform: native ? 'android' : 'web', timezone: Intl.DateTimeFormat().resolvedOptions().timeZone });
            if (!current()) {
                const rejected = new Api(); rejected.base = this.api.base; rejected.csrf = result.csrf; rejected.token = result.token || '';
                try { await rejected.request('/v1/auth/logout', 'POST', {}); } catch {}
                return;
            }
            if (expectedUserId && (result.user.id !== expectedUserId || this.repo !== repo || this.state.user?.id !== expectedUserId)) {
                // Reject the new session before it can access the retained account's outbox.
                const rejected = new Api(); rejected.base = this.api.base; rejected.csrf = result.csrf; rejected.token = result.token || '';
                this.api.csrf = '';
                try { await rejected.request('/v1/auth/logout', 'POST', {}); } catch {}
                throw Error(t`請使用「${this.state.user?.name || ''}」的帳號重新登入。`);
            }
            this.api.csrf = result.csrf;
            this.lastSessionCheck = Date.now();
            if (result.token) {
                this.api.token = result.token;
                if (native && !result.cleanupToken) await native.configureSession({ userId: result.user.id, deviceId: this.deviceId, token: result.token, apiUrl: this.api.base });
            }
            await this.rememberCleanupToken(result.user, result.cleanupToken);
            await globalMeta('signedOut', false);
            this.signedOut = false;
            if (expectedUserId && repo) {
                await globalMeta('lastUser', result.user);
                if (!this.alive || this.repo !== repo || this.state.user?.id !== expectedUserId) {
                    await clearAccountMetadata(expectedUserId);
                    throw Error(t('帳號已變更，請重新開啟紀錄。'));
                }
                this.startSync(repo);
                await new Promise<void>(resolve => this.setState({ user: result.user, reauthRequired: false, status: '已連線', error: '', modal: null }, resolve));
                await this.sync();
            } else {
                this.setState({ reauthRequired: false });
                await this.attach(result.user);
                this.setState({ error: '' });
            }
        } catch (e: any) {
            const message = type === 'developer' && ['DEV_AUTH_DISABLED', 'INVALID_NAME'].includes(e.code) ? '帳號或密碼不正確。' : e.message;
            if (expectedUserId) {
                if (this.repo === repo && this.state.user?.id === expectedUserId) this.setState({ reauthRequired: true, status: '需重新登入' });
                if (message !== e.message) e.message = message;
                throw e;
            }
            if (this.repo) this.startSync(this.repo);
            this.setState({ error: message });
        } finally { this.authenticating = false; }
    };
    googleSignIn = (onError: (message: string) => void, element?: HTMLElement, signal?: AbortSignal) => this.google(undefined, onError, element, signal);
    google = async (expectedUserId?: string, onError?: (message: string) => void, element?: HTMLElement, signal?: AbortSignal) => {
        const config = this.state.config, userId = this.state.user?.id, repo = this.repo;
        const current = () => this.alive && !signal?.aborted && this.state.user?.id === userId && this.repo === repo && this.state.config?.googleClientId === config?.googleClientId;
        let timer: ReturnType<typeof setTimeout> | undefined, generation = 0;
        const cleanup = () => { clearTimeout(timer); generation++; element?.replaceChildren(); };
        signal?.addEventListener('abort', cleanup, { once: true });
        const fail = (error: any) => { if (!current()) return; cleanup(); if (onError) onError(error.message); else this.setState({ error: error.message }); };
        try {
            if (!current()) return;
            if (!config?.googleClientId) throw Error('Google 登入目前尚未開放，請稍後再試。');
            if (nativeBridge()) {
                const challenge = await this.api.request('/v1/auth/nonce', 'POST', {});
                if (!current()) return;
                const r = await nativeBridge().signInGoogle({ clientId: config.googleClientId, nonce: challenge.nonce });
                await this.login({ credential: r.credential, challenge: challenge.challenge }, 'google', expectedUserId, current);
                return;
            }
            if (!element) return;
            if (!(window as any).google?.accounts?.id) {
                const script = document.createElement('script'); script.src = 'https://accounts.google.com/gsi/client'; script.async = true;
                await new Promise<void>((resolve, reject) => {
                    const done = (error?: Error) => { clearTimeout(timeout); signal?.removeEventListener('abort', abort); script.onload = null; script.onerror = null; if (error) { script.remove(); reject(error); } else resolve(); };
                    const abort = () => done(new Error('aborted'));
                    const timeout = setTimeout(() => done(Error('Google 登入元件無法載入，請檢查網路。')), 15000);
                    script.onload = () => done(); script.onerror = () => done(Error('Google 登入元件無法載入，請檢查網路。'));
                    signal?.addEventListener('abort', abort, { once: true }); document.head.appendChild(script);
                });
            }
            const run = async () => {
                if (!current()) return;
                const version = ++generation, expires = Date.now() + 300000;
                const challenge = await this.api.request('/v1/auth/nonce', 'POST', {});
                if (!current() || version !== generation) return;
                if (Date.now() >= expires) throw Error('登入驗證已過期');
                let consumed = false;
                const active = () => current() && version === generation && !consumed;
                const refresh = () => { if (active()) { element.replaceChildren(); run().catch(fail); } };
                const google = (window as any).google.accounts.id;
                google.initialize({ client_id: config.googleClientId, nonce: challenge.nonce, callback: async (r: any) => {
                    if (!active()) return;
                    if (Date.now() >= expires) { fail(Error('登入驗證已過期')); return; }
                    consumed = true; clearTimeout(timer); element.replaceChildren();
                    try { await this.login({ credential: r.credential, challenge: challenge.challenge }, 'google', expectedUserId, current); if (current()) await run(); }
                    catch (error) { fail(error); }
                } });
                element.replaceChildren();
                google.renderButton(element, { theme: 'outline_dark', size: 'medium', shape: 'rectangular', text: 'continue_with', locale: this.state.locale === 'zh-TW' ? 'zh_TW' : this.state.locale, width: Math.min(400, Math.floor(element.clientWidth || 320)), click_listener: () => {
                    if (!active()) return;
                    // Preserve the popup's challenge until its five-minute lifetime ends.
                    clearTimeout(timer); timer = setTimeout(() => { if (active()) fail(Error('登入驗證已過期')); }, Math.max(0, expires - Date.now()));
                } });
                timer = setTimeout(refresh, Math.max(0, expires - Date.now() - 60000));
            };
            await run();
        } catch (error) { fail(error); }
    };
    logout = async () => { if (this.state.pending && !confirm(t("還有修改尚未同步，仍要登出？")))
        return; this.signedOut = this.state.user.id; this.invalidateStartup(); this.stopSync(); this.stopRestTimers(); await globalMeta('signedOut', this.signedOut); await globalMeta('lastUser', null); await closeCoachNotifications(this.state.user.id); try {
        await this.api.request('/v1/auth/logout', 'POST', { clearCookie: false });
    }
    catch { } if (nativeBridge())
        await nativeBridge().clearSession(); this.repo?.close(); this.repo = undefined; this.syncClient = undefined; this.api.accountId = ''; this.api.token = ''; this.api.csrf = ''; this.setState({ user: null, rows: [], pending: 0, status: '已登出', modal: null }); };
    ctx(): UIContext {
        const repo = this.repo!, user = this.state.user, route = this.state.route, generation = this.state.privacyGeneration || 0;
        const version = this.state.nativeRecordScope?.version;
        const privacyRoute = route.split('?')[0];
        const privacySensitive = ['/overview', '/coach', '/insights', '/settings/memory', '/settings/coach', '/nutrition', '/bookmarks', '/reports', '/body', '/train', '/journal', '/technique'].some(path => privacyRoute === path || privacyRoute.startsWith(path + '/'));
        const current = () => this.alive && this.repo === repo && this.state.user?.id === user?.id && (!privacySensitive || generation === (this.state.privacyGeneration || 0));
        const staleContextError = () => Error(t(privacySensitive && generation !== (this.state.privacyGeneration || 0) ? '資料權限已更新，請重新開啟紀錄。' : '帳號已變更，請重新開啟紀錄。'));
        return { rows: this.state.rows, repo, restTimers: this.restTimers!, api: this.api, user, config: this.state.config || {}, syncStatus: this.state.status, pending: this.state.pending, privacyGeneration: this.state.privacyGeneration || 0,
            recordVersion: version && version + ':' + this.state.localRefreshOrder, recordSnapshotVersion: version,
            healthRefresh: this.state.healthRefresh,
            refreshHealth: () => current() ? this.syncForegroundHealth(repo,false) : Promise.resolve([]),
            refresh: () => { if (!current()) return Promise.resolve(); this.hotRouteViews.clear(); return this.refresh(); }, sync: options => current() ? this.sync(options) : Promise.resolve(),
            write: (...args) => { if (!current()) return Promise.reject(staleContextError()); return this.write(...args); },
            writeBatch: entries => { if (!current()) return Promise.reject(staleContextError()); return this.writeBatch(entries); },
            modal: (title, content) => { if (current() && route === this.state.route) this.setState({ modal: { title, content, ...(privacySensitive ? { privacySensitive: true } : {}) } }); },
            close: () => { if (current() && route === this.state.route) this.setState({ modal: null }); }, toast: (text, options) => { if (current() && (!options?.dismissOnNavigate || route === this.state.route)) this.toast(text, options); },
            ask: (hint, text) => { if (current() && generation === (this.state.privacyGeneration || 0)) this.setState({ hint, initialText: text || '', coachRequest: { key: id(), hint, text: text || '', route, userId: user.id, generation } }); },
            publishPageCoach: view => {
                if (!current() || route !== this.state.route || generation !== (this.state.privacyGeneration || 0)) return;
                this.setState(previous => {
                    const coachPage = view ? { view, route, userId: user.id, generation } : undefined;
                    return previous.coachPage===coachPage||JSON.stringify(previous.coachPage) === JSON.stringify(coachPage) ? null : { coachPage };
                });
            },
            goto: path => { if (current()) this.goto(path); },
        };
    }
    render() {
        const preferenceRows = recordRowsByKind(this.state.rows, 'preferences');
        const preferences = displayPreferences(preferenceRows.slice(), this.state.user?.timezone);
        const hasDisplay = preferenceRows.some(row => row.data.key === 'display');
        setPresentationPreferences({ ...preferences, locale: hasDisplay ? preferences.locale : this.state.locale }, this.state.rows);
        document.documentElement.lang = hasDisplay ? preferences.locale : this.state.locale;
        if (this.state.loading)
            return <div className="boot"><div className="brand-mark"><img src="/icon.svg" alt="" aria-hidden="true"/></div><h2>Training Atlas</h2><p>{t("開啟本機資料…")}</p></div>;
        if (!this.state.user)
            return <main className="login-screen atlas-entry">
                <header className="login-header"><label className="login-language"><Icon name="language" size={18}/><select aria-label={t('介面語言')} value={this.state.locale} onChange={async e => { const locale = e.target.value as 'zh-TW' | 'en' | 'ja'; await ensureLocale(locale); if (this.alive) this.setState({ locale }); globalMeta('display-language', locale); }}><option value="zh-TW">繁體中文</option><option value="en">English</option><option value="ja">日本語</option></select></label></header>
                <section className="login-story" aria-label="Training Atlas"><img className="login-mark" src="/icon.svg" alt="" aria-hidden="true"/><div className="login-wordmark"><span>Training</span><strong>Atlas</strong></div></section>
                <section className="login-box"><h1>{t('登入帳號')}</h1>
                    {(this.state.config?.googleClientId || !this.state.config?.devAuth) && <GoogleSignIn clientId={this.state.config?.googleClientId} locale={this.state.locale} onGoogle={this.googleSignIn}/>}
                    {!this.state.config?.googleClientId && !this.state.config?.devAuth && <p className="small">{t('Google 登入目前尚未開放。')}</p>}
                    {this.state.error && <div className="error-box" role="alert">{t(this.state.error)}</div>}
                    {this.state.lockedUser && nativeBridge() && <NativeStorageRecovery key={this.state.lockedUser.id} user={this.state.lockedUser} api={this.api} deviceId={this.deviceId} isCurrent={userId => this.alive && this.state.lockedUser?.id === userId} onReady={user => this.attach(user)}/>}
                    {this.state.config?.devAuth && <div className={this.state.config?.googleClientId ? "password-login" : undefined}><form className="local-login-form" onSubmit={e => { e.preventDefault(); const d = formData(e.currentTarget); this.login(d, 'developer'); }}><Field name="name" label={t('帳號')} autoComplete="username" required/><Field name="secret" label={t('密碼')} type="password" autoComplete="current-password" required/><Button type="submit" kind="primary wide">{t('登入')}</Button></form></div>}
                    {nativeBridge() && <details><summary>{t('伺服器位置')}</summary><form onSubmit={async e => { e.preventDefault(); const d = formData(e.currentTarget); this.setState({ error: '' }); try { const url = String(d.url || '').trim(); if (!/^https:\/\//.test(url)) throw Error('請輸入 https:// 開頭的伺服器網址。'); await nativeBridge().setServer({ apiUrl: url }); location.reload(); } catch (error: any) { if (this.alive) this.setState({ error: error.message || '無法設定伺服器，請重試。' }); } }}><Field label={t('伺服器網址')} name="url" value={this.api.base} required/><Button type="submit">{t('設定伺服器')}</Button></form></details>}
                </section>
            </main>;
        const ctx = this.ctx(), path = this.state.route;
        const syncLabel: Record<string,string> = { '已同步':'已同步', '紀錄已同步 · 檢查附件':'同步中', '同步附件中':'同步中', '已存本機 · 待同步':'待同步', '離線 · 已存本機':'離線', '同步待重試':'重試', '同步失敗 · 需要處理':'需處理', '需重新登入':'重新登入', '有衝突':'衝突' };
        const published = this.state.coachPage;
        const coachRequest = this.state.coachRequest?.route === path && this.state.coachRequest.userId === ctx.user.id && this.state.coachRequest.generation === (ctx.privacyGeneration || 0) ? this.state.coachRequest : undefined;
        const coachPage = published?.route === path && published.userId === ctx.user.id && published.generation === (ctx.privacyGeneration || 0) ? published.view : undefined;
        const key = nativeRouteRecords(path);
        const pageReady = !ctx.repo?.readScopedView || this.state.nativeRecordScope?.key === key;
        let page: any;
        if (!pageReady) {
            page = this.state.recordLoadError === key
                ? <div className="error-box" role="alert">{t('無法讀取本機資料。')} <Button onClick={this.loadRouteRecords}>{t('重試')}</Button></div>
                : <div className="loading-state" role="status">{t('載入中…')}</div>;
        }
        else if (path.startsWith('/train') || path === '/exercises')
            page = <Training key={path} ctx={ctx} route={path} initialTab={path === '/exercises' ? 'exercises' : 'sessions'}/>;
        else if (path.startsWith('/technique'))
            page = <TechniqueReviewPage ctx={ctx} route={path}/>;
        else if (path.startsWith('/plans'))
            page = <Plans ctx={ctx}/>;
        else if (path.startsWith('/journal'))
            page = <Journal key={path + ':' + this.state.navigationEpoch} ctx={ctx}/>;
        else if (['/body/monitor','/body/stress','/body/strain'].includes(path.split('?')[0]))
            page = <HealthMonitor ctx={ctx} route={path}/>;
        else if (['/body/today','/body/activity','/body/journal-impact','/body/healthspan'].includes(path.split('?')[0]))
            page = <Wellness key={ctx.user.id+':'+ctx.privacyGeneration} ctx={ctx} route={path}/>;
        else if (path.split('?')[0]==='/body/night'||path.split('?')[0]==='/body/recovery'&&!new URLSearchParams(path.split('?')[1]||'').has('view'))
            page=<DailyHealthDetail ctx={ctx} route={path}/>;
        else if (path.startsWith('/body'))
            page = <Body ctx={ctx} tab={path.split('/')[2] || 'measurements'}/>;
        else if (path.startsWith('/insights/exercise/'))
            page = <ExerciseAnalysis key={path.split('?')[0]} ctx={ctx} route={path}/>;
        else if (path.startsWith('/insights')) {
            const query = new URLSearchParams(path.split('?')[1] || '');
            const selected = ctx.rows.find(row => row.kind === 'analysis_runs' && row.id === query.get('report') && row.userId === ctx.user.id);
            page = query.get('view') === 'adaptive' || selected?.data.workflow === 'training_forecast' ? <AdaptiveReview ctx={ctx}/>
                : query.has('report') || query.has('workflow') || query.get('view') === 'reports'
                ? <Insights key={path.split('?')[0] + ':reports'} ctx={ctx}/>
                : query.get('view') === 'cycles' ? <CycleAnalysis ctx={ctx} route={path}/> : <ExerciseInsights ctx={ctx} route={path}/>;
        }
        else if (path.startsWith('/nutrition'))
            page = <Nutrition ctx={ctx}/>;
        else if (path.startsWith('/supplements'))
            page = <Supplements ctx={ctx}/>;
        else if (path.startsWith('/reports'))
            page = <Reports ctx={ctx} initialId={path.split('?')[0].split('/')[2]}/>;
        else if (path.startsWith('/bookmarks') || path.startsWith('/coach/bookmarks'))
            page = <Bookmarks ctx={ctx}/>;
        else if (path.startsWith('/coach'))
            page = <Coach ctx={ctx} selectedConversationId={path.split('?')[0].split('/')[2]} selectedMessageId={new URLSearchParams(path.split('?')[1] || '').get('message') || undefined} hint={this.state.hint} initialText={this.state.initialText} requestKey={this.state.coachRequest?.key}/>;
        else if (path.startsWith('/settings/memory'))
            page = <Memory ctx={ctx}/>;
        else if (path.startsWith('/settings'))
            page = <Settings ctx={ctx} tab={path.split('/')[2] || 'data'} logout={this.logout} deleteAccount={this.deleteAccount}/>;
        else if (ctx.repo?.readScopedView && key === 'overview') page = <NativeOverview ctx={ctx}/>;
        else {
            const preferred = latestPreference(ctx.rows,'dashboard')?.data.reportTemplateId;
            page = preferred && !path.includes('standard=1') && ctx.rows.some(row=>row.kind==='report_templates' && row.id===preferred && !row.deletedAt)
                ? <Reports ctx={ctx} initialId={preferred} embedded/>
                : <Overview ctx={ctx}/>;
        }
        const groups = [
            { label: coachText('日常記錄', 'Daily logging', '日々の記録'), items: recordingNav },
            { label: coachText('分析與回顧', 'Analysis & review', '分析と振り返り'), items: analysisNav },
        ];
        const moreGroups = [
            { ...groups[0], items: recordingNav.filter(([url]) => url !== '/overview' && url !== '/train') }, { ...groups[1], items: analysisNav.filter(([url]) => !mobilePaths.has(url)) },
            { label: t('設定'), items: settingsNav },
        ];
        const navigationLink = ([url, icon, label]: string[]) => <a href={'#' + (url === '/train' ? '/train?view=history' : url)} key={url} className={activeRoute(path, url) ? 'active' : ''} aria-current={activeRoute(path, url) ? 'page' : undefined}><Icon name={icon}/>{t(label)}</a>;
        const moreActive = moreGroups.some(group => group.items.some(([url]) => !mobilePaths.has(url) && activeRoute(path, url)));
        const secondaryNav = [...recordingNav.slice(4), ...analysisNav];
        const selectedSecondary = secondaryNav.find(([url]) => url !== '/plans' && activeRoute(path, url));
        return <ActivityProvider key={ctx.user.id+':'+(ctx.privacyGeneration||0)} ctx={ctx}><div className="app-shell"><UxTraceCapture repo={ctx.repo} route={path}/><a className="skip-link" href="#main-content" onClick={e => { e.preventDefault(); document.getElementById('main-content')?.focus(); }}>{t("跳至主要內容")}</a><aside className="sidebar"><a className="brand" href="#/overview"><div className="brand-mark"><img src="/icon.svg" alt="" aria-hidden="true"/></div><strong>Training Atlas</strong></a><nav aria-label={t('主要導航')}><section className="nav-group daily-nav" aria-label={groups[0].label}>{recordingNav.slice(0, 4).map(navigationLink)}</section>{selectedSecondary && <section className="nav-group selected-secondary">{navigationLink(selectedSecondary)}</section>}<details className="sidebar-secondary"><summary className="sidebar-review-summary"><a href="#/plans" className={activeRoute(path,'/plans') ? 'active' : ''} aria-current={activeRoute(path,'/plans') ? 'page' : undefined} onClick={event=>event.stopPropagation()}>{coachText('課表','Plans','プラン')}</a><span>{coachText('回顧','Review','振り返り')}</span></summary><section className="nav-group">{secondaryNav.filter(item => item !== selectedSecondary && item[0] !== '/plans').map(navigationLink)}</section></details></nav><div className="sidebar-bottom"><div className="sidebar-settings-row"><a href="#/settings/data" className={activeRoute(path,'/settings/data') ? 'active' : ''} aria-current={activeRoute(path,'/settings/data') ? 'page' : undefined}><Icon name="settings"/>{t("資料與設定")}</a><div id="desktop-sync-slot" className="sidebar-sync-slot"/></div><AccountMenu key={this.state.user.id} name={this.state.user.name} logout={this.logout} route={path}/></div></aside><div className="main-shell"><header className={'topbar' + (this.state.reauthRequired ? ' requires-reauth' : '')}><MobileHeader route={path} onBack={() => { this.navigation?.back(); }}/><div className="topbar-actions">{this.state.reauthRequired && <Button onClick={this.reauthenticate}>{t("重新登入")}</Button>}<ShellSyncStatus><button className={'sync-indicator ' + (this.state.status === '已同步' ? 'synced' : '')} onClick={() => this.state.reauthRequired ? this.reauthenticate() : this.state.status === '有衝突' ? this.goto('/settings/sync') : this.sync()} aria-label={t(this.state.status === '有衝突' ? '有衝突，開啟同步詳情' : this.state.status)} title={t(this.state.status === '有衝突' ? '查看待處理紀錄' : this.state.reauthRequired ? '重新登入並同步本機紀錄' : this.state.status === '已同步' ? '紀錄與附件皆已同步' : '立即同步')}><span className="status-dot"/><span className="sync-label" aria-hidden="true" data-label={t(syncLabel[this.state.status]||this.state.status) + (this.state.pending > 0 ? ` (${this.state.pending})` : '')}/></button></ShellSyncStatus><span id="shell-coach-anchor" className="page-coach-anchor"/></div></header><ActivityDock ctx={ctx}/><main id="main-content" tabIndex={-1} className="main-content" key={this.state.user.id + ':' + path.split('/')[1]}><PageErrorBoundary route={path}><React.Suspense fallback={<div className="loading-state" role="status">{t("載入中…")}</div>}>{page}</React.Suspense></PageErrorBoundary></main></div><nav className="mobile-nav" aria-label={t("主要導航")}><div className="mobile-nav-items">{mobileNav.map(([url, icon, label]) => <a key={url} aria-label={t(label)} href={'#' + (url === '/train' ? '/train?view=history' : url)} className={(url !== '/overview' && url !== '/train' ? 'mobile-overflow-destination ' : '') + (activeRoute(path, url) ? 'active' : '')} aria-current={activeRoute(path, url) ? 'page' : undefined}><Icon name={icon} size={20}/><span>{url === '/train' ? coachText('訓練', 'Log', '記録') : t(label)}</span></a>)}<button className={'mobile-more' + (moreActive ? ' active' : '')} aria-label={t('更多功能')} aria-haspopup="dialog" data-ux-action="open_more" onClick={()=>ctx.modal(t('更多功能'),<nav className="more-navigation" aria-label={t('更多功能')}>{moreGroups.map(group => <section className="nav-group" key={group.label} aria-label={group.label}><h2>{group.label}</h2>{group.items.map(([url,icon,label])=><a key={url} href={'#'+url} className={(mobilePaths.has(url) ? 'mobile-overflow-destination ' : '') + (activeRoute(path, url) ? 'active' : '')} aria-current={activeRoute(path, url) ? 'page' : undefined} onClick={ctx.close}><Icon name={icon}/>{t(label)}</a>)}</section>)}</nav>)}><Icon name="more"/><span>{t('更多')}</span></button></div></nav>{pageReady && !path.startsWith('/coach') && <PageCoach key={ctx.user.id + ':' + (ctx.privacyGeneration || 0)} ctx={ctx} route={path} page={coachPage} request={coachRequest} blocked={!!this.state.modal}/>}{this.state.modal && <Modal title={this.state.modal.title} onClose={() => this.setState({ modal: null })}>{this.state.modal.content}</Modal>}{this.state.toast && <div className="toast" role="status"><span>{t(this.state.toast)}</span><button onClick={() => this.setState({ toast: '' })} aria-label={t("關閉提示")}><Icon name="close" size={16}/></button></div>}</div></ActivityProvider>;
    }
}
