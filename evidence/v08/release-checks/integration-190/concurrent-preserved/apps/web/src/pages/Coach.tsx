import { CoachProgramDraft } from '../components/TrainingProgram.tsx';
import { dateTime } from '../lib/preferences.ts';
import { t } from '../lib/i18n.ts';
import * as React from 'react';
import { Button, Heading, Icon } from '../components/ui.tsx';
import { records } from '../lib/context.ts';
import type { UIContext } from '../lib/context.ts';
import { id } from '../../../../packages/domain/types.ts';
import { CoachProposalResultLink, PlanFollowUpAction } from '../components/CoachFollowUps.tsx';
import { CoachProposalPreview } from '../components/CoachProposalPreview.tsx';
import { CoachPlanDraftEditor } from '../components/CoachPlanDraftEditor.tsx';
import { CoachWorkoutDraftEditor } from '../components/CoachWorkoutDraftEditor.tsx';
import type { RecordRow } from '../../../../packages/domain/types.ts';
import { RecordDetails } from '../components/RecordDetails.tsx';
import { watchCoachEvents } from '../lib/coach-events.ts';
import { CoachMarkdown } from '../components/CoachMarkdown.tsx';
import { CoachActivity, CoachActivityHistory } from '../components/CoachActivity.tsx';
import { coachRouteLabel } from '../lib/coach-activity.ts';
import { dateInZone } from '../../../../packages/domain/preferences.ts';
import { getPreferences } from '../lib/preferences.ts';
import { sameCoachPage, PAGE_COACH_CONTEXT_MODE } from '../../../../packages/domain/coach-page.ts';
import type { PageCoachContext } from '../../../../packages/domain/coach-page.ts';
import { coachText as c } from '../lib/coach-copy.ts';
import { openCoachBookmark } from '../components/CoachBookmarkForm.tsx';
import { exportDocument, analysisDocumentSection } from '../lib/document-export.ts';
import { downloadAnalysisSourceFiles } from '../lib/analysis-source-export.ts';
import type { DocumentSection } from '../lib/document-export.ts';
import { NutritionProposal } from '../components/NutritionProposal.tsx';
import { cacheMedia, uploadPendingMedia } from '../lib/media.ts';
import type { CoachUiAction } from '../../../../packages/domain/coach-a2ui.ts';
import { CoachA2UI } from '../components/CoachA2UI.tsx';
import { SourceReferences } from '../components/SourceReferences.tsx';
import { CoachVideoEvidence } from '../components/CoachVideoEvidence.tsx';
import {CoachRecoveryStatus} from '../components/CoachRecoveryStatus.tsx';
import {dailyHealthQueries} from '../lib/daily-health.ts';
import {readScopedRows} from '../lib/scoped-records.ts';
import {recoveryAdviceFromRows,workoutRecoveryPrompt,recoveryTaskDraft} from '../lib/workout-recovery.ts';
import {validDate} from '../../../../packages/domain/validate.ts';
import './Coach.css';
interface CoachRun { jobId: string; status: string; createdAt?: string; message: string }
interface CoachOutcome { jobId: string; userMessageId: string; status: string; error?: string }
interface CoachProps {
    ctx: UIContext; hint?: any; initialText?: string; selectedConversationId?: string; selectedMessageId?: string;
    embedded?: boolean; visible?: boolean; page?: PageCoachContext; storageKey?: string; requestKey?: string; autoStart?: boolean;
    activeRun?: { conversationId: string; jobId: string; status: string };
    onRunStateChange?: (state: { jobId: string; status: string; error?: string }) => void;
}
function pageContext(props: CoachProps) {
    const pageHint = { ...props.hint, ...(props.embedded ? { contextMode: PAGE_COACH_CONTEXT_MODE } : {}) };
    return { ...(props.page ? { page: props.page } : {}), ...(Object.keys(pageHint).length ? { pageHint } : {}) };
}
function recentConversations(props: CoachProps) {
    return records(props.ctx, 'conversations').filter(row => row.userId === props.ctx.user.id)
        .sort((a, b) => String(b.updatedAt || b.createdAt).localeCompare(String(a.updatedAt || a.createdAt)) || b.id.localeCompare(a.id));
}
type ConversationSelection = string | { conversationId: string; state: 'new' };
function rememberedConversation(props: CoachProps, value: unknown): { id: string; blank: boolean } | undefined {
    const remembered = typeof value === 'string' ? value : (value as ConversationSelection & { state?: string })?.state === 'new'
        ? (value as { conversationId: string }).conversationId : undefined;
    if (typeof remembered !== 'string') return;
    if (recentConversations(props).some(row => row.id === remembered)) return { id: remembered, blank: false };
    // Only an explicit, locally saved blank draft may resume before its first message creates a record.
    if (typeof value === 'object' && value && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(remembered) &&
        !props.ctx.rows.some(row => row.kind === 'conversations' && row.id === remembered)) return { id: remembered, blank: true };
}
function initialConversation(props: CoachProps) {
    const conversations = recentConversations(props);
    if (props.selectedConversationId && (props.embedded || conversations.some(row => row.id === props.selectedConversationId))) return props.selectedConversationId;
    if (!props.embedded) return conversations[0]?.id || id();
    return conversations.filter(row => row.data.context?.pageHint?.contextMode === PAGE_COACH_CONTEXT_MODE).filter(row => props.page ? sameCoachPage(row.data.context?.page, props.page) : !!props.storageKey && row.data.context?.pageHint?.scopeKey === props.storageKey)
        .sort((a, b) => String(b.updatedAt || b.createdAt).localeCompare(String(a.updatedAt || a.createdAt)))[0]?.id || id();
}
function coachTasks() {
    return [
        [c('訓練回顧', 'Training review', 'トレーニングの振り返り'), c('請回顧最近一週的健力訓練，對照課表、實際表現與目標，指出最值得調整的一件事，並附上依據。', 'Review my last week of powerlifting against my plan, performance and goals. Identify the most useful adjustment and cite the records behind it.', '直近1週間のパワーリフティングを計画・実績・目標と比較し、最も優先すべき調整を根拠となる記録とともに教えてください。')],
        [c('備賽檢視', 'Meet preparation', '大会準備'), c('請對照下一場比賽目標、目前訓練週期與最近兩期三項表現，找出各項差距，提出下一週最優先的一項調整，以及下次如何確認有改善。', 'Compare my next meet goal and current training cycle with my last two periods of squat, bench and deadlift performance. Identify each gap, the highest-priority adjustment for next week, and how to check whether it helped.', '次の大会目標と現在のトレーニング期を、直近2期間のスクワット・ベンチプレス・デッドリフトの実績と比較し、各種目の差、来週最優先の調整、その効果の確認方法を教えてください。')],
        [c('恢復狀況', 'Recovery', '回復状況'), c('請整理最近一週的睡眠、身體日記與生理數據，連同訓練負荷分析恢復狀況，告訴我下一次訓練前需要注意什麼。', 'Review my last week of sleep, body journal and physiological data alongside training load. Explain my recovery pattern and what to consider before my next workout.', '直近1週間の睡眠・体調日誌・生理データをトレーニング負荷と合わせて確認し、回復状況と次のトレーニング前に気をつける点を教えてください。')],
        [c('營養檢視', 'Nutrition review', '栄養の確認'), c('請檢視最近一週的飲食、保健食品與體重變化，對照我的攝取目標及訓練，列出最優先調整的事項。', 'Review my last week of food, supplements and bodyweight changes against my intake targets and training. List the highest-priority adjustments.', '直近1週間の食事・サプリメント・体重変化を摂取目標とトレーニングに照らして確認し、優先して調整すべき点を教えてください。')],
    ];
}

export class Coach extends React.Component<CoachProps, {
    conversationId: string;
    draft: string;
    deepThink: boolean;
    draftLoading: boolean;
    busy: boolean;
    sending: boolean;
    runs: CoachRun[];
    outcomes: CoachOutcome[];
    job: string;
    error: string;
    events: any[];
    context: any;
    files: File[];
    imageIds: string[];
    imageSaving: boolean;
    proposalBusy: string;
    editingProposal: RecordRow | null;
    compareGroupId: string;
    exportFrom: string;
    exportTo: string;
    exportAllVersions: boolean;
    exportBusy: boolean;
    editingMessage: { id: string; text: string } | null;
}> {
    lastVideoHint = '';
    stream?: AbortController;
    exportController?: AbortController;
    generation = 0;
    alive = true;
    readyScope = '';
    restoreToken?: object;
    externalRun = '';
    autoStartRun = '';
    draftWrites: Promise<unknown> = Promise.resolve();
    draftEdit = 0;
    proposalAction?: object;
    sendAction?: object;
    queueRequest?: object;
    proposalUpdates = new Map<string, RecordRow>();
    conversationAction?: object;
    composerRef = React.createRef<HTMLTextAreaElement>();
    containerRef = React.createRef<HTMLDivElement>();
    scrollContainer?: HTMLElement;
    scrollTarget?: EventTarget;
    followingTail = true;
    scrollFrame?: number;
    forceScroll = false;
    trackScroll = () => {
        const element = this.scrollContainer;
        if (element && this.props.visible !== false) this.followingTail = element.scrollHeight - element.scrollTop - element.clientHeight <= 80;
    };
    bindScroll() {
        const ownerDocument = this.containerRef.current?.ownerDocument;
        const element = this.props.embedded ? this.containerRef.current?.closest<HTMLElement>('.modal-content') : ownerDocument?.scrollingElement as HTMLElement | undefined;
        const target = this.props.embedded ? element : ownerDocument;
        if (!element || !target || element === this.scrollContainer && target === this.scrollTarget) return;
        this.scrollTarget?.removeEventListener('scroll', this.trackScroll);
        this.scrollContainer = element; this.scrollTarget = target;
        target.addEventListener('scroll', this.trackScroll, { passive: true });
    }
    cancelScroll() {
        if (this.scrollFrame !== undefined) cancelAnimationFrame(this.scrollFrame);
        this.scrollFrame = undefined; this.forceScroll = false;
    }
    scrollTail(force = false) {
        if (!this.alive || !this.scrollContainer || this.props.visible === false || !force && !this.followingTail) return;
        const element = this.scrollContainer;
        if (element?.getClientRects().length) { element.scrollTop = element.scrollHeight; this.followingTail = true; }
    }
    scheduleScroll(force = false) {
        if (!this.scrollContainer || this.props.visible === false) return;
        this.forceScroll ||= force;
        if (this.scrollFrame !== undefined) return;
        if (typeof requestAnimationFrame === 'undefined') { this.scrollTail(this.forceScroll); this.forceScroll = false; return; }
        const { ctx } = this.props, scope = this.activeKey();
        this.scrollFrame = requestAnimationFrame(() => {
            this.scrollFrame = undefined; const forced = this.forceScroll; this.forceScroll = false;
            if (this.currentContext(ctx, scope)) this.scrollTail(forced);
        });
    }
    autoStarted = new Set<string>();
    legacyActiveKey = (props = this.props) => 'coachActiveRun:page:' + (props.page ? props.page.kind + ':' + props.page.id : props.storageKey || 'default');
    activeKey = (props = this.props) => props.embedded ? this.legacyActiveKey(props).replace(':page:', ':page:' + PAGE_COACH_CONTEXT_MODE + ':') : 'coachActiveRun';
    draftKey = (props = this.props) => props.embedded ? this.activeKey(props).replace('coachActiveRun:', 'coachDraft:') : 'coachDraft';
    conversationDraftKey = (conversationId = this.state.conversationId) => this.props.embedded ? this.draftKey() : this.draftKey() + ':conversation:' + conversationId;
    imageDraftKey = (conversationId = this.state.conversationId) => this.draftKey() + ':media:' + conversationId;
    documentDraftKey = (conversationId = this.state.conversationId) => this.draftKey() + ':files:' + conversationId;
    selectedConversationKey = () => this.draftKey() + ':selectedConversation';
    persistDraft = (draft: string, conversationId = this.state.conversationId, refreshTitle = false) => {
        const { ctx, embedded } = this.props, scope = this.activeKey(), key = this.conversationDraftKey(conversationId), context = this.state.context;
        const pending = this.draftWrites.catch(() => {}).then(async () => {
            if (!this.currentContext(ctx, scope)) return;
            await ctx.repo.meta(key, draft, ctx.privacyGeneration || 0);
            // A local conversation keeps an unsent draft reachable from the history selector.
            if (!embedded && draft.trim() && this.currentContext(ctx, scope)) {
                const conversation = await ctx.repo.get('conversations', conversationId), title = draft.trim().slice(0, 60);
                const rename = refreshTitle && conversation?.data.title !== title && !records(ctx, 'messages').some(row => row.data.conversationId === conversationId);
                if (this.currentContext(ctx, scope) && (!conversation || rename)) await ctx.write('conversations', { ...conversation?.data, title, context: conversation?.data.context ?? context }, conversationId);
                if (this.currentContext(ctx, scope) && this.state.conversationId === conversationId) await ctx.repo.meta(this.selectedConversationKey(), conversationId, ctx.privacyGeneration || 0);
            }
        });
        this.draftWrites = pending;
        return pending;
    };
    changeDraft = (draft: string) => {
        const { ctx } = this.props, scope = this.activeKey(), conversationId = this.state.conversationId, edit = ++this.draftEdit;
        this.setState({ draft });
        void this.persistDraft(draft).catch((error: any) => {
            if (!this.currentContext(ctx, scope) || this.state.conversationId !== conversationId || edit !== this.draftEdit) return;
            if (error.code === 'PRIVACY_CHANGED') this.setState({ draft: '' });
            else this.setState({ error: c('訊息草稿尚未保存，請再試一次。', 'The message draft was not saved. Please try again.', 'メッセージの下書きを保存できませんでした。再試行してください。') });
        });
    };
    recoveryTaskPrompt?: string;
    chooseTask = async (prompt: string) => {
        const {ctx}=this.props,scope=this.activeKey(),edit=this.draftEdit;
        const prompts = new Set(coachTasks().map(([, text]) => text));
        let hint=this.state.context?.pageHint;
        if(prompt===coachTasks()[2][1]){
            try{
                const {timezone}=getPreferences();
                const date=validDate(hint?.date)?hint.date:dateInZone(new Date(),timezone);
                const sessionId=hint?.sessionId;
                const rows=ctx.repo.readScopedView?await readScopedRows(ctx,[...dailyHealthQueries(date),{kinds:['sessions'],...(sessionId?{ids:[sessionId]}:{from:date,to:date}),includeSessionChildren:true}]):ctx.rows;
                if(!this.currentContext(ctx,scope)||edit!==this.draftEdit)return;
                const sessions=rows.filter(row=>row.kind==='sessions'&&row.userId===ctx.user.id&&!row.deletedAt&&row.data.date===date);
                const session=sessionId?sessions.find(row=>row.id===sessionId):sessions.sort((a,b)=>Number(b.data.status==='active')-Number(a.data.status==='active')||b.updatedAt.localeCompare(a.updatedAt))[0];
                const {advice}=recoveryAdviceFromRows(rows,ctx.user.id,date,timezone);
                prompt=workoutRecoveryPrompt(advice,session,rows);
                hint={...hint,date,...(session?{sessionId:session.id}:{})};
            }catch{
                if(this.currentContext(ctx,scope))this.setState({error:c('恢復資料尚未讀取，請再按一次。','Recovery could not load. Try again.','回復を読み込めません。再試行してください。')});
                return;
            }
        }
        const supplied=this.props.initialText;
        const previous=this.recoveryTaskPrompt||(supplied?.startsWith(c('請根據這次訓練與當日恢復','Help me choose the next step for this workout','このトレーニングと同日の回復状態'))?supplied:undefined);
        const draft=recoveryTaskDraft(this.state.draft,previous,prompt,[...prompts]);
        this.recoveryTaskPrompt=prompt;
        this.setState(previous=>({context:{...previous.context,pageHint:hint}}),()=>{
            if(draft!==this.state.draft)this.changeDraft(draft);
            this.composerRef.current?.focus();
        });
    };
    startConversation = async () => {
        if (this.conversationAction || this.state.sending || this.state.busy && !this.state.job || this.state.imageSaving || this.state.draftLoading || this.state.proposalBusy) return;
        const action = this.conversationAction = {};
        const { ctx } = this.props, scope = this.activeKey(), previousId = this.state.conversationId;
        this.restoreToken = undefined; this.stopStream();
        const generation = this.generation, current = () => this.currentContext(ctx, scope) && generation === this.generation && this.conversationAction === action && this.state.conversationId === previousId;
        this.setState({ draftLoading: true, error: '' });
        try {
            await this.persistDraft(this.state.draft, previousId, true);
            if (!current()) return;
            const empty = !this.state.draft.trim() && !this.state.files.length && !this.state.imageIds.length &&
                !recentConversations(this.props).some(row => row.id === previousId);
            const conversationId = empty ? previousId : id();
            await ctx.repo.meta(this.conversationDraftKey(conversationId), '', ctx.privacyGeneration || 0);
            if (!current()) return;
            await ctx.repo.meta(this.selectedConversationKey(), { conversationId, state: 'new' } satisfies ConversationSelection, ctx.privacyGeneration || 0);
            if (!current()) return;
            this.draftEdit++;
            this.setState({ conversationId, editingMessage: null, draft: '', deepThink: false, draftLoading: false, editingProposal: null, files: [], imageIds: [], job: '', busy: false, runs: [], outcomes: [], sending: false, events: [], context: {}, error: '', compareGroupId: '' });
            if (this.props.selectedConversationId) ctx.goto('/coach');
            this.composerRef.current?.focus();
        } catch (error: any) { if (current()) this.setState({ draftLoading: false, error: c('新對話尚未建立，請重試。', 'The new conversation could not be created. Please try again.', '新しい会話を作成できませんでした。再試行してください。') }); }
        finally { if (this.conversationAction === action) this.conversationAction = undefined; }
    };
    automaticKey = (conversationId = this.state.conversationId) => {
        const context = records(this.props.ctx, 'conversations').find(row => row.id === conversationId)?.data.context;
        const pageScope = context?.page ? context.page.kind + ':' + context.page.id : context?.pageHint?.scopeKey;
        return (pageScope ? 'coachActiveRun:page:' + (context?.pageHint?.contextMode === PAGE_COACH_CONTEXT_MODE ? PAGE_COACH_CONTEXT_MODE + ':' : '') + pageScope : this.activeKey()) + ':autoStarted';
    };
    readAutomatic = async (ctx: UIContext, conversationId = this.state.conversationId) => {
        const key = this.automaticKey(conversationId), current = await ctx.repo.meta<any>(key);
        const context = records(ctx, 'conversations').find(row => row.userId === ctx.user.id && row.id === conversationId)?.data.context;
        return current == null && context?.pageHint?.contextMode === PAGE_COACH_CONTEXT_MODE ? ctx.repo.meta<any>(key.replace(':page:' + PAGE_COACH_CONTEXT_MODE + ':', ':page:')) : current;
    };
    currentContext = (ctx: UIContext, scope = this.activeKey()) => this.alive && this.props.ctx.repo === ctx.repo && this.props.ctx.user.id === ctx.user.id && (this.props.ctx.privacyGeneration || 0) === (ctx.privacyGeneration || 0) && this.activeKey() === scope && (!ctx.api.accountId || ctx.api.accountId === ctx.user.id);
    focusedMessage = '';
    focusMessage = () => {
        const target = this.props.selectedMessageId;
        if (!target || this.focusedMessage === target) return;
        const article = document.getElementById('coach-message-' + target);
        if (article) { this.cancelScroll(); this.followingTail = false; article.focus({ preventScroll: true }); article.scrollIntoView({ block: 'center' }); this.focusedMessage = target; }
    };
    constructor(p: CoachProps) { super(p); this.state = { conversationId: initialConversation(p), draft: p.initialText || '', deepThink: false, draftLoading: false, busy: false, sending: false, runs: [], outcomes: [], job: '', error: '', events: [], context: pageContext(p), files: [], imageIds: [], imageSaving: false, proposalBusy: '', editingProposal: null, compareGroupId: '', exportFrom: '', exportTo: '', exportAllVersions: false, exportBusy: false, editingMessage: null }; }
    componentDidMount() {
        this.bindScroll(); this.scheduleScroll(true);
        this.focusMessage();
        return this.restoreScope();
    }
    restoreScope = async () => {
        const { ctx } = this.props, scope = this.activeKey(), token = this.restoreToken = {}, edit = this.draftEdit;
        this.setState({ draftLoading: true });
        try {
            let [draft, active, automatic, selected] = await Promise.all([ctx.repo.meta<string>(this.draftKey()), ctx.repo.meta<any>(scope), this.readAutomatic(ctx), this.props.embedded ? undefined : ctx.repo.meta<ConversationSelection>(this.selectedConversationKey())]);
            if (!this.currentContext(ctx, scope) || this.restoreToken !== token) return;
            if (this.props.embedded) {
                const legacyScope = this.legacyActiveKey(), legacy = await ctx.repo.meta<any>(legacyScope);
                if (!this.currentContext(ctx, scope) || this.restoreToken !== token) return;
                if (draft == null) draft = await ctx.repo.meta<string>(legacyScope.replace('coachActiveRun:', 'coachDraft:'));
                if (!this.currentContext(ctx, scope) || this.restoreToken !== token) return;
                if (draft && (!this.props.initialText || this.props.autoStart)) this.setState({ draft });
                if (draft && this.props.autoStart) this.autoStarted.add(scope);
                if (legacy?.jobId) {
                    const context = records(ctx, 'conversations').find(row => row.userId === ctx.user.id && row.id === legacy.conversationId)?.data.context;
                    const compatible = context?.pageHint?.contextMode === PAGE_COACH_CONTEXT_MODE && (this.props.page ? sameCoachPage(context.page, this.props.page) : context.pageHint.scopeKey === this.props.storageKey) && (!this.props.selectedConversationId || this.props.selectedConversationId === legacy.conversationId);
                    if (compatible && (!active || active.jobId === legacy.jobId)) {
                        active = legacy;
                        await this.saveActiveRun(ctx.repo, active, ctx.privacyGeneration || 0, scope);
                    } else if (active?.jobId !== legacy.jobId) await ctx.api.request('/v1/jobs/' + encodeURIComponent(legacy.jobId) + '/cancel', 'POST', {});
                    if (!this.currentContext(ctx, scope) || this.restoreToken !== token) return;
                    await ctx.repo.meta(legacyScope, null, ctx.privacyGeneration || 0);
                    if (!this.currentContext(ctx, scope) || this.restoreToken !== token) return;
                }
            }
            this.readyScope = scope;
            if (typeof automatic === 'string') this.autoStartRun = automatic;
            this.setState({}); this.scheduleScroll();
            const remembered = !this.props.embedded && !this.props.initialText ? rememberedConversation(this.props, selected) : undefined;
            if (this.props.selectedConversationId) await this.selectConversation(this.props.selectedConversationId, true);
            else if (remembered) await this.selectConversation(remembered.id, true, remembered.blank);
            else if (active?.jobId && active?.conversationId) {
                this.setState({ conversationId: active.conversationId, job: active.jobId, busy: true, events: active.events || [] });
                void this.watch(active.jobId, active.conversationId, active.cursor || '', active.events || []);
            }
            if (!this.currentContext(ctx, scope) || this.restoreToken !== token) return;
            if (this.props.activeRun) await this.applyActiveRun();
            if (!this.currentContext(ctx, scope) || this.restoreToken !== token) return;
            if (!this.props.embedded && !this.props.selectedConversationId) {
                const conversationId = this.state.conversationId, saved = await ctx.repo.meta<string>(this.conversationDraftKey(conversationId));
                if (!this.currentContext(ctx, scope) || this.restoreToken !== token || conversationId !== this.state.conversationId) return;
                if ((!this.props.initialText || this.props.autoStart) && edit === this.draftEdit) this.setState({ draft: typeof saved === 'string' ? saved : typeof draft === 'string' ? draft : '' });
                if (saved == null && draft && edit === this.draftEdit && (!this.props.initialText || this.props.autoStart)) {
                    await this.persistDraft(draft, conversationId);
                    if (!this.currentContext(ctx, scope) || this.restoreToken !== token) return;
                    await ctx.repo.meta(this.draftKey(), '', ctx.privacyGeneration || 0);
                }
            }
            else if (this.props.embedded && draft && (!this.props.initialText || this.props.autoStart) && edit === this.draftEdit) this.setState({ draft });
            else if (this.props.embedded && this.props.autoStart && (this.state.busy || records(ctx, 'messages').some(row => row.data.conversationId === this.state.conversationId))) this.setState({ draft: '' });
            const [imageIds, files] = await Promise.all([ctx.repo.meta<string[]>(this.imageDraftKey()), this.restoreDocuments()]);
            if (!this.currentContext(ctx, scope) || this.restoreToken !== token) return;
            this.setState({ imageIds: Array.isArray(imageIds) ? imageIds.slice(0, 5) : [], files, draftLoading: false }, () => { void this.attachHintVideos(); });
            await this.maybeAutoStart();
            if (this.currentContext(ctx, scope) && this.restoreToken === token && this.state.job) void this.refreshRuns();
        } catch (error: any) { if (this.currentContext(ctx, scope) && this.restoreToken === token) this.setState({ draftLoading: false, error: error.message }); }
    };
    maybeAutoStart = async () => {
        const { ctx } = this.props, scope = this.activeKey();
        if (!this.props.embedded || !this.props.autoStart || !ctx.config.coachEnabled || this.props.requestKey || this.props.selectedConversationId || this.readyScope !== scope || this.autoStarted.has(scope) || this.state.busy || records(ctx, 'messages').some(row => row.data.conversationId === this.state.conversationId)) return;
        this.autoStarted.add(scope);
        const generation = this.generation, current = () => this.currentContext(ctx, scope) && this.generation === generation;
        try {
            if (await ctx.repo.meta(scope + ':autoStarted') || !current()) return;
            await ctx.repo.meta(scope + ':autoStarted', true, ctx.privacyGeneration || 0);
            if (!current()) return;
            await this.send({ preventDefault() {} }, true);
        } catch (error: any) { if (current()) this.setState({ error: error.message }); }
    };
    applyActiveRun = async () => {
        const active = this.props.activeRun;
        if (!active) return;
        const { ctx } = this.props, scope = this.activeKey(), key = scope + ':' + active.conversationId + ':' + active.jobId;
        if (this.externalRun === key) return;
        this.externalRun = key;
        const running = ['queued', 'running'].includes(active.status);
        this.stopStream();
        const generation = this.generation;
        this.setState({ conversationId: active.conversationId, job: running ? active.jobId : '', busy: running, events: [], error: active.status === 'failed' ? t('教練執行失敗') : '', context: pageContext(this.props) });
        if (running) {
            try {
                await this.saveActiveRun(ctx.repo, { jobId: active.jobId, conversationId: active.conversationId, cursor: '', events: [] }, ctx.privacyGeneration || 0, scope);
                if (this.currentContext(ctx, scope) && generation === this.generation) void this.watch(active.jobId, active.conversationId);
            } catch (error: any) {
                if (this.currentContext(ctx, scope) && generation === this.generation) {
                    this.setState({ busy: false, job: '', error: error.message });
                    this.props.onRunStateChange?.({ jobId: active.jobId, status: 'failed', error: error.message });
                }
            }
        }
        if (this.currentContext(ctx, scope) && this.state.conversationId === active.conversationId) void this.refreshRuns();
    };
    stopStream() { this.generation++; this.stream?.abort(); this.stream = undefined; }
    selectConversation = async (conversationId: string, restoring = false, blank = false) => {
        if (this.props.activeRun?.conversationId === conversationId && this.state.job === this.props.activeRun.jobId && this.state.busy) return;
        if (!restoring) this.restoreToken = undefined;
        this.stopStream();
        const conversation = recentConversations(this.props).find(row => row.id === conversationId);
        if (!conversation && !blank && this.props.activeRun?.conversationId !== conversationId) {
            this.setState({ busy: false, job: '', events: [], draftLoading: false, error: t('找不到這段對話。') });
            return;
        }
        const generation = this.generation, { ctx } = this.props, repo = ctx.repo, scope = this.activeKey();
        const current = () => this.currentContext(ctx, scope) && generation === this.generation;
        let preserving = !this.props.embedded && this.state.conversationId !== conversationId && !!this.state.draft;
        try {
            if (preserving) {
                this.setState({ draftLoading: true });
                await this.persistDraft(this.state.draft, this.state.conversationId, true);
                if (!current()) return;
            }
            preserving = false;
            this.setState({ conversationId, editingMessage: null, editingProposal: null, files: [], imageIds: [], imageSaving: false, runs: [], outcomes: [], draft: this.props.embedded ? this.state.draft : this.props.requestKey ? this.props.initialText || '' : '', deepThink: false, draftLoading: !this.props.embedded, busy: false, job: '', events: [], context: this.props.embedded || this.props.page ? pageContext(this.props) : {}, error: '', proposalBusy: '', compareGroupId: '' });
            if (this.props.activeRun?.conversationId === conversationId) { await this.applyActiveRun(); return; }
            await this.draftWrites.catch(() => {});
            if (!current()) return;
            if (!this.props.embedded) await repo.meta(this.selectedConversationKey(), blank && !conversation ? { conversationId, state: 'new' } satisfies ConversationSelection : conversationId, ctx.privacyGeneration || 0);
            if (!current()) return;
            const edit = this.draftEdit;
            const [saved, global, automatic, draft, imageIds, files] = await Promise.all([repo.meta<any>(scope + ':' + conversationId), repo.meta<any>(scope), this.readAutomatic(ctx, conversationId), repo.meta<string>(this.conversationDraftKey(conversationId)), repo.meta<string[]>(this.imageDraftKey(conversationId)), this.restoreDocuments(conversationId)]);
            if (!current()) return;
            const active = saved?.jobId ? saved : global?.conversationId === conversationId ? global : null;
            this.setState(previous => ({ imageIds: Array.isArray(imageIds) ? imageIds.slice(0, 5) : [], files, draftLoading: false, draft: !this.props.embedded && !this.props.requestKey && edit === this.draftEdit ? typeof draft === 'string' ? draft : '' : previous.draft }));
            this.autoStartRun = typeof automatic === 'string' ? automatic : '';
            if (active?.conversationId === conversationId && active.jobId) {
                this.setState({ job: active.jobId, busy: true, events: active.events || [] });
                void this.watch(active.jobId, conversationId, active.cursor || '', active.events || []);
            } else if (conversation?.data.proactive?.runId) {
                const job = await ctx.api.request('/v1/jobs/' + conversation.data.proactive.runId);
                if (!current()) return;
                if (['queued', 'running'].includes(job.status)) {
                    this.setState({ job: job.id, busy: true, events: [] });
                    void this.watch(job.id, conversationId);
                } else if (job.status === 'failed' || job.status === 'cancelled') {
                    this.setState({ error: job.error || t('教練執行失敗') });
                    this.props.onRunStateChange?.({ jobId: job.id, status: job.status, ...(job.error ? { error: job.error } : {}) });
                } else if (job.status === 'completed') { await ctx.sync(); if (current()) this.props.onRunStateChange?.({ jobId: job.id, status: job.status }); }
            }
            if (current() && (this.state.job || records(ctx, 'messages').some(message => message.data.conversationId === conversationId && message.data.role === 'user' && message.data.runId))) void this.refreshRuns();
        } catch (error: any) {
            if (current()) this.setState({ draftLoading: false, error: preserving
                ? c('訊息草稿尚未保存，請重試切換對話。', 'The draft was not saved. Please retry switching conversations.', '下書きを保存できませんでした。会話の切り替えを再試行してください。')
                : c('對話草稿暫時無法讀取，請重新選取對話。', 'The conversation draft could not be loaded. Select the conversation again.', '会話の下書きを読み込めませんでした。会話を選び直してください。') });
        }
    };
    saveActiveRun = async (repo: UIContext['repo'], active: any, privacyGeneration = this.props.ctx.privacyGeneration || 0, scope = this.activeKey()) => {
        await repo.meta(scope + ':' + active.conversationId, active, privacyGeneration);
        const previous = await repo.meta<any>(scope);
        if (!previous?.jobId || previous.conversationId === active.conversationId) await repo.meta(scope, active, privacyGeneration);
    };
    clearActiveRun = async (repo: UIContext['repo'], conversationId: string, privacyGeneration = this.props.ctx.privacyGeneration || 0, scope = this.activeKey()) => {
        await repo.meta(scope + ':' + conversationId, null, privacyGeneration);
        if ((await repo.meta<any>(scope))?.conversationId === conversationId) await repo.meta(scope, null, privacyGeneration);
    };
    resumeStoredConversation = async () => {
        const { ctx } = this.props, repo = ctx.repo, generation = this.generation, scope = this.activeKey();
        const [active, selected] = await Promise.all([repo.meta<any>(scope), repo.meta<ConversationSelection>(this.selectedConversationKey())]);
        if (!this.currentContext(ctx, scope) || generation !== this.generation || this.props.selectedConversationId) return;
        const remembered = !this.props.embedded ? rememberedConversation(this.props, selected) : undefined;
        if (remembered) await this.selectConversation(remembered.id, false, remembered.blank);
        else if (active?.conversationId) await this.selectConversation(active.conversationId);
    };
    componentWillUnmount() { this.alive = false; this.exportController?.abort(); this.stopStream(); this.cancelScroll(); this.scrollTarget?.removeEventListener('scroll', this.trackScroll); }
    componentDidUpdate(p: any, previousState?: Coach['state']) {
        const { ctx } = this.props, scope = this.activeKey();
        const ownerChanged = p.ctx.repo !== this.props.ctx.repo || p.ctx.user.id !== this.props.ctx.user.id || (p.ctx.privacyGeneration || 0) !== (this.props.ctx.privacyGeneration || 0);
        const scopeChanged = this.activeKey(p) !== this.activeKey();
        if (ownerChanged || scopeChanged || previousState && previousState.conversationId !== this.state.conversationId) { this.exportController?.abort(); if (this.state.exportBusy) this.setState({ exportBusy: false }); }
        if (this.state.editingMessage && (ownerChanged || scopeChanged || previousState?.conversationId !== this.state.conversationId)) this.setState({ editingMessage: null });
        if (ownerChanged || scopeChanged) {
            this.cancelScroll(); this.proposalUpdates.clear();
            this.stopStream(); this.restoreToken = undefined; this.readyScope = ''; this.externalRun = ''; this.autoStartRun = ''; this.proposalAction = undefined; this.sendAction = undefined; this.queueRequest = undefined; this.conversationAction = undefined; this.draftWrites = Promise.resolve(); this.draftEdit++;
            this.setState({ conversationId: initialConversation(this.props), editingMessage: null, draft: ownerChanged ? '' : this.props.initialText || '', deepThink: false, draftLoading: false, job: '', events: [], busy: false, sending: false, runs: [], outcomes: [], error: '', context: ownerChanged ? this.props.page ? { page: this.props.page } : {} : pageContext(this.props), files: [], imageIds: [], imageSaving: false, proposalBusy: '', editingProposal: null, compareGroupId: '', exportFrom: '', exportTo: '', exportAllVersions: false, exportBusy: false });
            if (!ownerChanged) void this.restoreScope();
            return;
        }
        this.bindScroll();
        if (this.props.visible === false) this.cancelScroll();
        else if (p.visible === false) { this.followingTail = true; this.scheduleScroll(true); }
        else if (p.ctx.rows !== ctx.rows || previousState?.events !== this.state.events || previousState?.busy !== this.state.busy) this.scheduleScroll();
        if (p.selectedMessageId !== this.props.selectedMessageId) this.focusedMessage = '';
        this.focusMessage();
        const selected = this.props.selectedConversationId;
        const selectedArrived = selected && p.ctx.rows !== ctx.rows && !recentConversations(p).some(row => row.id === selected) && recentConversations(this.props).some(row => row.id === selected);
        if ((p.selectedConversationId !== selected || selectedArrived) && selected && (!this.props.embedded || this.readyScope === this.activeKey()))
            void this.selectConversation(selected).catch(error => { if (this.currentContext(ctx, scope)) this.setState({ error: error.message }); });
        else if (p.selectedConversationId && !this.props.selectedConversationId)
            this.resumeStoredConversation().catch(error => { if (this.currentContext(ctx, scope)) this.setState({ error: error.message }); });
        if ((p.initialText !== this.props.initialText || p.requestKey !== this.props.requestKey) && this.props.initialText && p.selectedConversationId === this.props.selectedConversationId) {
            this.setState({ context: pageContext(this.props) });
            this.changeDraft(this.props.initialText);
            void this.attachHintVideos();
        }
        if (this.readyScope === this.activeKey() && (p.activeRun?.jobId !== this.props.activeRun?.jobId || p.activeRun?.conversationId !== this.props.activeRun?.conversationId))
            void this.applyActiveRun().catch(error => { if (this.currentContext(ctx, scope)) this.setState({ busy: false, error: error.message }); });
        if (!p.autoStart && this.props.autoStart) void this.maybeAutoStart();
    }
    refreshRuns = async () => {
        const { ctx } = this.props, scope = this.activeKey(), conversationId = this.state.conversationId, request = this.queueRequest = {};
        const current = () => this.currentContext(ctx, scope) && this.state.conversationId === conversationId && this.queueRequest === request;
        try {
            const result = await ctx.api.request('/v1/coach/conversations/' + encodeURIComponent(conversationId) + '/runs');
            if (!current() || !Array.isArray(result.runs)) return;
            const runs: CoachRun[] = result.runs;
            const outcomes: CoachOutcome[] = Array.isArray(result.outcomes) ? result.outcomes : [];
            this.setState({ runs, outcomes });
            const next = runs.find(run => run.status === 'running') || runs[0];
            if (!next || next.jobId === this.state.job) return;
            this.stopStream();
            this.setState({ job: next.jobId, busy: true, events: [] });
            await this.saveActiveRun(ctx.repo, { jobId: next.jobId, conversationId, cursor: '', events: [] }, ctx.privacyGeneration || 0, scope);
            if (current() && this.state.job === next.jobId) void this.watch(next.jobId, conversationId);
        } catch { /* The accepted run remains visible while its stream reconnects. */ }
    };
    watch = async (jobId: string, conversationId: string, cursor = '', savedEvents: any[] = []) => {
        this.stopStream();
        const controller = this.stream = new AbortController(), generation = this.generation, { ctx } = this.props, scope = this.activeKey();
        const current = () => this.currentContext(ctx, scope) && generation === this.generation;
        const events = [...savedEvents], seen = new Set(events.map(event => event.id));
        try {
            await watchCoachEvents(ctx.api, jobId, controller.signal, cursor, async event => {
                if (!current()) return;
                const value = JSON.parse(event.data);
                if (event.event === 'tool') {
                    if (!seen.has(value.id)) { seen.add(value.id); events.push(value); this.setState({ events: [...events] }); }
                    await this.saveActiveRun(ctx.repo, { jobId, conversationId, cursor: event.id || cursor, events }, ctx.privacyGeneration || 0, scope);
                    if (event.id) cursor = event.id;
                } else if (event.event === 'state' && ['completed', 'failed', 'cancelled'].includes(value.status)) {
                    const synced = await ctx.sync({ mediaIds: [] }).catch(() => false);
                    if (!current()) return;
                    if (value.status === 'completed' && synced !== true) {
                        const saved = (await ctx.repo.list('messages')).some(message => message.userId === ctx.user.id && !message.deletedAt && message.data.role === 'assistant' && message.data.runId === jobId);
                        if (!current()) return;
                        if (!saved) throw Error(c('回覆已完成，正在取得結果…', 'The reply is ready. Reconnecting to retrieve it…', '回答は完了しました。再接続して取得しています…'));
                    }
                    await this.clearActiveRun(ctx.repo, conversationId, ctx.privacyGeneration || 0, scope);
                    if (current()) {
                        this.setState(previous => ({ busy: false, job: '', runs: previous.runs.filter(run => run.jobId !== jobId), error: value.status === 'failed' ? value.error || t("教練執行失敗") : '' }));
                        this.props.onRunStateChange?.({ jobId, status: value.status, ...(value.error ? { error: value.error } : {}) });
                        void this.refreshRuns();
                    }
                }
            }, connected => { if (current()) this.setState({ error: connected ? '' : t("連線中斷，正在重新連線…") }); });
        } catch (error: any) {
            if (current()) { this.setState({ busy: false, job: '', error: error.message }); this.props.onRunStateChange?.({ jobId, status: 'failed', error: error.message }); }
        }
    };
    attachHintVideos = async () => {
        const ids = this.props.hint?.videoIds;
        const token = this.props.requestKey || (Array.isArray(ids) ? ids.join(':') : '');
        if (!token || token === this.lastVideoHint || !Array.isArray(ids) || !ids.length || this.state.busy) return;
        this.lastVideoHint = token;
        await this.addExistingVideos(ids);
    };
    addExistingVideos = async (ids: string[]) => {
        const { ctx } = this.props, scope = this.activeKey(), conversationId = this.state.conversationId;
        const current = () => this.currentContext(ctx, scope) && this.state.conversationId === conversationId;
        const valid = records(ctx, 'media_assets').filter(row => row.userId === ctx.user.id && row.data.mediaType === 'video' && ids.includes(row.id));
        const selected = [...new Set([...this.state.imageIds, ...valid.map(row => row.id)])];
        const videoCount = selected.filter(id => records(ctx, 'media_assets').some(row => row.id === id && row.data.mediaType === 'video')).length;
        if (selected.length > 5 || videoCount > 2) { this.setState({ error: c('每則訊息最多 2 部影片，附件合計最多 5 個。', 'Attach up to 2 videos and 5 media files per message.', '1 件のメッセージに動画 2 本、メディア合計 5 件まで添付できます。') }); return; }
        this.setState({ imageSaving: true, error: '' });
        try {
            if (!await ctx.repo.get('conversations', conversationId)) await ctx.write('conversations', { title: this.state.draft.trim().slice(0, 60) || c('動作分析', 'Video review', '動作分析'), context: this.state.context }, conversationId);
            if (!current()) return;
            await ctx.repo.meta(this.imageDraftKey(conversationId), selected, ctx.privacyGeneration || 0);
            if (current()) this.setState({ imageIds: selected });
        } catch (error: any) { if (current()) this.setState({ error: error.message }); }
        finally { if (current()) this.setState({ imageSaving: false }); }
    };
    addVideos = async (files: File[]) => {
        if (this.state.sending || this.state.imageSaving || this.state.draftLoading || !files.length) return;
        const { ctx } = this.props, scope = this.activeKey(), conversationId = this.state.conversationId;
        const current = () => this.currentContext(ctx, scope) && this.state.conversationId === conversationId;
        const existingVideos = this.state.imageIds.filter(id => records(ctx, 'media_assets').some(row => row.id === id && row.data.mediaType === 'video')).length;
        if (existingVideos + files.length > 2 || this.state.imageIds.length + files.length > 5 || files.some(file => !['video/mp4', 'video/webm', 'video/quicktime'].includes(file.type) || !file.size || file.size > 2 * 1024 ** 3)) {
            this.setState({ error: c('每則訊息最多 2 部 MP4、WebM 或 MOV 影片，每部上限 2 GiB。', 'Attach up to 2 MP4, WebM or MOV videos, up to 2 GiB each.', 'MP4・WebM・MOV の動画を 2 本、各 2 GiB まで添付できます。') }); return;
        }
        this.setState({ imageSaving: true, error: '' });
        const ids = [...this.state.imageIds];
        try {
            if (!await ctx.repo.get('conversations', conversationId)) await ctx.write('conversations', { title: this.state.draft.trim().slice(0, 60) || c('動作分析', 'Video review', '動作分析'), context: this.state.context }, conversationId);
            for (const file of files) {
                if (!current()) return;
                const asset = await cacheMedia(ctx, file);
                if (!current()) return;
                ids.push(asset.id);
                await ctx.repo.meta(this.imageDraftKey(conversationId), ids, ctx.privacyGeneration || 0);
                if (current()) this.setState({ imageIds: [...ids] });
            }
        } catch (error: any) { if (current()) this.setState({ error: error.message }); }
        finally { if (current()) this.setState({ imageSaving: false }); }
    };
    restoreDocuments = async (conversationId = this.state.conversationId): Promise<File[]> => {
        const saved = await this.props.ctx.repo.meta<{ name: string; type: string; base64: string }[]>(this.documentDraftKey(conversationId));
        return Array.isArray(saved) ? saved.map(file => new File([Uint8Array.from(atob(file.base64), value => value.charCodeAt(0))], file.name, { type: file.type })) : [];
    };
    setDocuments = async (files: File[]) => {
        if (this.state.sending || this.state.imageSaving || this.state.draftLoading) return;
        const { ctx } = this.props, scope = this.activeKey(), conversationId = this.state.conversationId;
        const current = () => this.currentContext(ctx, scope) && this.state.conversationId === conversationId;
        if (files.reduce((sum, file) => sum + file.size, 0) > 8 * 1024 * 1024) {
            this.setState({ error: t('附件合計不可超過 8 MiB。') }); return;
        }
        if (files.some(file => !file.size || !/\.(csv|xlsx|pdf|docx)$/i.test(file.name))) {
            this.setState({ error: c('請選擇 CSV、Excel（.xlsx）、PDF 或 Word（.docx）。', 'Choose CSV, Excel (.xlsx), PDF or Word (.docx).', 'CSV、Excel（.xlsx）、PDF、Word（.docx）を選択してください。') }); return;
        }
        this.setState({ imageSaving: true, error: '' });
        try {
            if (files.length && !await ctx.repo.get('conversations', conversationId)) await ctx.write('conversations', { title: this.state.draft.trim().slice(0, 60) || files[0].name, context: this.state.context }, conversationId);
            const saved = await Promise.all(files.map(file => new Promise<{ name: string; type: string; base64: string }>((resolve, reject) => {
                const reader = new FileReader(); reader.onerror = () => reject(Error(t('無法讀取檔案，請重新選擇。')));
                reader.onload = () => resolve({ name: file.name, type: file.type, base64: String(reader.result).split(',')[1] }); reader.readAsDataURL(file);
            })));
            if (!current()) return;
            await ctx.repo.meta(this.documentDraftKey(conversationId), saved, ctx.privacyGeneration || 0);
            if (current()) this.setState({ files });
        } catch (error: any) { if (current()) this.setState({ error: error.message }); }
        finally { if (current()) await new Promise<void>(resolve => this.setState({ imageSaving: false }, resolve)); }
    };
    addAttachments = async (files: File[]) => {
        if (files.some(file => !file.type.startsWith('image/') && !/\.(csv|xlsx|pdf|docx)$/i.test(file.name))) {
            this.setState({ error: c('請選擇圖片、PDF、Excel（.xlsx）或 Word（.docx）。', 'Choose images, PDF, Excel (.xlsx) or Word (.docx).', '画像、PDF、Excel（.xlsx）、Word（.docx）を選択してください。') }); return;
        }
        const images = files.filter(file => file.type.startsWith('image/'));
        const documents = files.filter(file => !file.type.startsWith('image/'));
        if (documents.length) await this.setDocuments([...this.state.files, ...documents]);
        if (images.length) await this.addPhotos(images);
    };
    addPhotos = async (files: File[]) => {
        if (this.state.sending || this.state.imageSaving || this.state.draftLoading || !files.length) return;
        const { ctx } = this.props, scope = this.activeKey(), conversationId = this.state.conversationId, key = this.imageDraftKey(conversationId);
        const current = () => this.currentContext(ctx, scope) && this.state.conversationId === conversationId;
        if (this.state.imageIds.length + files.length > 5 || files.some(file => !['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type) || !file.size || file.size > 25 * 1024 * 1024)) {
            this.setState({ error: c('每則訊息最多 5 張 JPEG、PNG、WebP 或 GIF 圖片，每張上限 25 MB。', 'Attach up to 5 JPEG, PNG, WebP or GIF images, up to 25 MB each.', 'JPEG・PNG・WebP・GIF の画像を最大 5 枚、各 25 MB まで添付できます。') }); return;
        }
        this.setState({ imageSaving: true, error: '' });
        const images = [...this.state.imageIds];
        try {
            // Persist the conversation before attachments so its ID survives app restarts.
            if (!await ctx.repo.get('conversations', conversationId)) await ctx.write('conversations', { title: this.state.draft.trim().slice(0, 60) || c('圖片', 'Images', '画像'), context: this.state.context }, conversationId);
            for (const file of files) {
                if (!current()) return;
                const asset = await cacheMedia(ctx, file);
                images.push(asset.id);
                await ctx.repo.meta(key, images, ctx.privacyGeneration || 0);
                if (!current()) return;
                this.setState({ imageIds: [...images] });
            }
            if (current()) ctx.toast(c('圖片已保存。', 'Images saved.', '画像を保存しました。'));
        } catch (error: any) { if (current()) this.setState({ error: error.message }); }
        finally { if (current()) this.setState({ imageSaving: false }); }
    };
    removePhoto = async (mediaId: string) => {
        const { ctx } = this.props, scope = this.activeKey(), conversationId = this.state.conversationId;
        const images = this.state.imageIds.filter(value => value !== mediaId);
        try { await ctx.repo.meta(this.imageDraftKey(conversationId), images, ctx.privacyGeneration || 0); if (this.currentContext(ctx, scope) && this.state.conversationId === conversationId) this.setState({ imageIds: images }); }
        catch (error: any) { if (this.currentContext(ctx, scope)) this.setState({ error: error.message }); }
    };
    send = async (e: any, automatic = false, actionText?: string, uiAction?: CoachUiAction) => {
        e.preventDefault();
        const { ctx } = this.props, text = actionText || this.state.draft.trim() || (this.state.imageIds.some(id => records(ctx, 'media_assets').some(row => row.id === id && row.data.mediaType === 'video')) ? c('分析這組動作，回看關鍵片段，列出具體時間與下一組的調整方式。', 'Review this set, revisit key moments, and give timestamps and adjustments for the next set.', 'このセットの動作を分析し、重要な場面を再確認して、時刻と次のセットの修正点を示してください。') : this.state.imageIds.length ? c('請分析圖片，說明重要內容與判斷依據。', 'Analyze the images and explain the important details and reasoning.', '画像の重要な内容と判断の根拠を説明してください。') : this.state.files.length ? c('請閱讀附件，整理重要內容。', 'Read the attachments and explain the key content.', '添付ファイルの重要な内容を説明してください。') : ''), conversationId = this.state.conversationId, scope = this.activeKey(), draftKey = this.conversationDraftKey(conversationId);
        if (!ctx.config.coachEnabled || !text || this.sendAction || this.state.imageSaving || this.state.draftLoading) return;
        const mediaIds = actionText ? [] : [...this.state.imageIds], context = this.state.context;
        const depth = !automatic && this.state.deepThink ? { deepThink: true } : {};
        const action = this.sendAction = {};
        const current = () => this.currentContext(ctx, scope) && this.state.conversationId === conversationId && this.sendAction === action;
        this.followingTail = true; this.scheduleScroll(true);
        this.setState({ busy: true, sending: true, error: '', events: this.state.job ? this.state.events : [] });
        try {
            await this.draftWrites.catch(() => {});
            if (!current()) return;
            const conversation = await ctx.repo.get('conversations', conversationId);
            if (!current()) return;
            if (!conversation || !records(ctx, 'messages').some(message => message.data.conversationId === conversationId))
                await ctx.write('conversations', { ...conversation?.data, title: text.slice(0, 60), context: this.state.context }, conversationId);
            if (!current()) return;
            await ctx.sync({ mediaIds }).catch(() => false);
            if (!current()) return;
            if (mediaIds.length) {
                await uploadPendingMedia(ctx, current, mediaIds);
                for (const mediaId of mediaIds) {
                    if (!current()) return;
                    if (!(await ctx.api.request('/v1/media/' + mediaId + '/status')).ready) throw Error(c('附件尚未完成上傳，請連線後重試。', 'Attachments are still uploading. Retry when connected.', '添付ファイルのアップロードを完了してください。'));
                }
            }
            const cursor = await ctx.repo.meta<string>('cursor');
            if (!current()) return;
            const files = await Promise.all((actionText ? [] : this.state.files).map(file => new Promise<{name: string; base64: string}>((resolve, reject) => {
                const reader = new FileReader(); reader.onerror = () => reject(Error(t('無法讀取檔案，請重新選擇。')));
                reader.onload = () => resolve({ name: file.name, base64: String(reader.result).split(',')[1] }); reader.readAsDataURL(file);
            })));
            if (!current()) return;
            const requestKey = this.draftKey() + ':send:' + conversationId;
            const request = JSON.stringify({ text, files, mediaIds, context, ...depth, ...(uiAction ? { uiAction: { ...uiAction, timestamp: '' } } : {}) });
            const prior = await ctx.repo.meta<{ request: string; requestId: string; actionTimestamp?: string }>(requestKey);
            const requestId = prior?.request === request ? prior.requestId : id();
            if (uiAction && prior?.request === request && prior.actionTimestamp) uiAction = { ...uiAction, timestamp: prior.actionTimestamp };
            await ctx.repo.meta(requestKey, { request, requestId, ...(uiAction ? { actionTimestamp: uiAction.timestamp } : {}) }, ctx.privacyGeneration || 0);
            if (!current()) return;
            const job = await ctx.api.request('/v1/coach/ask', 'POST', { conversationId, message: text, ...depth, ...(uiAction ? { uiAction } : {}), ...(files.length ? { files } : {}), ...(mediaIds.length ? { mediaIds } : {}), requestId, context, ...(cursor ? { cursor } : {}) });
            if (!current()) return;
            if (automatic) this.autoStartRun = job.jobId;
            if (automatic) await ctx.repo.meta(scope + ':autoStarted', job.jobId, ctx.privacyGeneration || 0);
            if (!actionText) {
                await ctx.repo.meta(draftKey, '', ctx.privacyGeneration || 0);
                await ctx.repo.meta(this.imageDraftKey(conversationId), [], ctx.privacyGeneration || 0);
                await ctx.repo.meta(this.documentDraftKey(conversationId), [], ctx.privacyGeneration || 0);
            }
            await ctx.repo.meta(requestKey, null, ctx.privacyGeneration || 0);
            if (!current()) return;
            this.setState(previous => ({ busy: true, deepThink: automatic && previous.deepThink,
                runs: [...previous.runs.filter(run => run.jobId !== job.jobId), { jobId: job.jobId, status: job.status, message: text }],
                draft: actionText ? previous.draft : '', files: actionText ? previous.files : [], imageIds: actionText ? previous.imageIds : [] }));
            if (!this.state.job) {
                await this.saveActiveRun(ctx.repo, { jobId: job.jobId, conversationId, cursor: '', events: [] }, ctx.privacyGeneration || 0, scope);
                if (!current()) return;
                if (!this.state.job) {
                    this.setState({ job: job.jobId });
                    void this.watch(job.jobId, conversationId);
                }
            }
            void this.refreshRuns();
            void ctx.sync({ mediaIds: [] }).catch(() => false);
            return job.jobId as string;
        } catch (error: any) {
            if (current()) this.setState({ busy: !!this.state.job, error: error.message });
            if (uiAction) throw error;
        } finally {
            if (this.sendAction === action) { this.sendAction = undefined; if (this.currentContext(ctx, scope)) this.setState({ sending: false }); }
        }
    };
    savePlanDraft = async (body: Record<string, any>) => {
        const { ctx } = this.props, scope = this.activeKey(), conversationId = this.state.conversationId;
        let proposal = this.state.editingProposal, saved = false;
        if (!proposal || this.state.proposalBusy) return;
        const current = () => this.currentContext(ctx, scope) && this.state.conversationId === conversationId && this.state.editingProposal === proposal;
        this.setState({ proposalBusy: proposal.id, error: '' });
        try {
            const updated: RecordRow = await ctx.api.request(`/v1/proposals/${proposal.id}/revise`, 'POST', body);
            if (!current()) return;
            saved = true;
            proposal = updated;
            this.proposalUpdates.set(updated.id, updated);
            this.setState({ editingProposal: null });
            ctx.toast(t('草稿已更新。'));
            void ctx.sync().catch(() => false);
        } catch (error: any) {
            if (!current()) return;
            if (!saved && await ctx.sync().catch(() => false) === true && current()) {
                const latest = this.props.ctx.rows.find(row => row.id === proposal!.id && row.kind === 'proposals' && !row.deletedAt);
                if (latest && latest.revision > proposal!.revision) {
                    this.setState({ editingProposal: null, error: t('草稿已變更，請重新確認。') });
                    return;
                }
            }
            if (current()) this.setState({ error: error.message });
        }
        finally { if (this.currentContext(ctx, scope)) this.setState({ proposalBusy: '' }); }
    };
    applyProposal = async (proposalId: string, undo = false) => {
        if (this.state.proposalBusy) return;
        const { ctx } = this.props, scope = this.activeKey(), conversationId = this.state.conversationId, action = this.proposalAction = {};
        const current = () => this.currentContext(ctx, scope) && this.state.conversationId === conversationId && this.proposalAction === action;
        this.setState({ proposalBusy: proposalId, error: '' });
        try {
            const updated: RecordRow = await ctx.api.request('/v1/proposals/' + proposalId + '/' + (undo ? 'undo' : 'apply'), 'POST', {});
            if (!current()) return;
            this.proposalUpdates.set(updated.id, updated);
            ctx.toast(undo ? c('已復原提案。', 'Proposal undone.', '提案を取り消しました。') : t('已套用提案，可從提案紀錄復原。'));
            void ctx.sync().catch(() => false);
        } catch (error: any) { if (current()) this.setState({ error: error.message }); }
        finally { if (current()) this.setState({ proposalBusy: '' }); }
    };
    cancel = () => this.cancelRun(this.state.job);
    cancelRun = async (jobId: string) => {
        const { ctx } = this.props, scope = this.activeKey(), conversationId = this.state.conversationId;
        if (!jobId) return;
        const current = () => this.currentContext(ctx, scope) && this.state.conversationId === conversationId;
        try {
            await ctx.api.request('/v1/jobs/' + encodeURIComponent(jobId) + '/cancel', 'POST', {});
            if (!current()) return;
            this.setState(previous => ({ runs: previous.runs.filter(run => run.jobId !== jobId) }));
            void this.refreshRuns();
        } catch (error: any) { if (current()) this.setState({ error: error.message }); }
    };
    regenerate = async (message: RecordRow, editedText?: string) => {
        if (this.state.busy || this.state.sending || this.state.draftLoading || this.state.imageSaving || !this.props.ctx.config.coachEnabled) return;
        if (editedText !== undefined && (!editedText.trim() || editedText.trim() === message.data.content.trim())) return;
        const { ctx } = this.props, scope = this.activeKey(), generation = this.generation, conversationId = this.state.conversationId;
        const deepThink = this.state.deepThink;
        const current = () => this.currentContext(ctx, scope) && generation === this.generation && this.state.conversationId === conversationId;
        this.followingTail = true; this.scheduleScroll(true);
        this.setState({ busy: true, sending: true, error: '', events: [] });
        try {
            const key = 'coachRegenerateRequest:' + conversationId + ':' + message.id + (deepThink ? ':deep' : '') + (editedText === undefined ? '' : ':edit');
            const prior = await ctx.repo.meta<{ message?: string; requestId: string } | string>(key);
            const requestId = typeof prior === 'string' && editedText === undefined ? prior : typeof prior === 'object' && prior?.message === editedText ? prior.requestId : id();
            await ctx.repo.meta(key, { message: editedText, requestId }, ctx.privacyGeneration || 0);
            const cursor = await ctx.repo.meta<string>('cursor');
            if (!current()) return;
            const job = await ctx.api.request('/v1/coach/regenerate', 'POST', { conversationId, userMessageId: message.id, requestId, deepThink, ...(editedText === undefined ? {} : { message: editedText.trim() }), context: this.state.context, ...(cursor ? { cursor } : {}) });
            if (!current()) return;
            await this.saveActiveRun(ctx.repo, { jobId: job.jobId, conversationId, cursor: '', events: [] }, ctx.privacyGeneration || 0, scope);
            await ctx.repo.meta(key, null, ctx.privacyGeneration || 0);
            if (!current()) return;
            this.setState(previous => ({ job: job.jobId, sending: false, compareGroupId: editedText === undefined ? message.id : '', editingMessage: null, deepThink: !deepThink && previous.deepThink }));
            if (current()) void this.watch(job.jobId, conversationId);
            void ctx.sync().catch(() => false);
        } catch (error: any) { if (current()) this.setState({ busy: false, job: '', error: error.message }); }
        finally { if (current()) this.setState({ sending: false }); }
    };
    chooseVersion = async (group: RecordRow, selectedVersionId: string) => {
        const { ctx } = this.props, scope = this.activeKey();
        try { await ctx.write('coach_response_groups', { ...group.data, selectedVersionId }, group.id); if (this.currentContext(ctx, scope)) this.setState({ compareGroupId: '' }); }
        catch (error: any) { if (this.currentContext(ctx, scope)) this.setState({ error: error.message }); }
    };
    focusExternalResult = ({ proposalId, messageId }: { proposalId?: string; messageId?: string }) => {
        const element = document.getElementById(proposalId ? 'coach-proposal-' + proposalId : 'coach-message-' + messageId);
        element?.focus({ preventScroll: true });
        element?.scrollIntoView({ block: 'center' });
    };
    exportConversation = async (format: 'markdown' | 'pdf') => {
        if (this.exportController && !this.exportController.signal.aborted) return;
        const { ctx } = this.props, conversationId = this.state.conversationId, scope = this.activeKey();
        this.exportController?.abort(); const controller = new AbortController(); this.exportController = controller;
        const current = () => this.currentContext(ctx, scope) && this.state.conversationId === conversationId && this.exportController === controller && !controller.signal.aborted;
        this.setState({ exportBusy: true, error: '' });
        try {
            const groups = records(ctx, 'coach_response_groups').filter(row => row.data.conversationId === conversationId);
            const included = (row: RecordRow) => this.state.exportAllVersions || !groups.some(group => group.data.versionIds.includes(row.id) && group.data.selectedVersionId !== row.id);
            const timezone = getPreferences().timezone;
            const messages = records(ctx, 'messages').filter(row => { const day = dateInZone(new Date(row.createdAt), timezone); return row.data.conversationId === conversationId && included(row) && (!this.state.exportFrom || day >= this.state.exportFrom) && (!this.state.exportTo || day <= this.state.exportTo); }).sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id));
            const title = records(ctx, 'conversations').find(row => row.id === conversationId)?.data.title || c('教練對話', 'Coach conversation', 'コーチとの会話');
            if (!messages.length) throw Error(c('此日期範圍沒有訊息', 'No messages in this date range', 'この期間にメッセージはありません'));
            const sections: DocumentSection[] = [], exportedAnalyses = new Set<string>(), analysisRuns: RecordRow[] = [];
            for (const row of messages) {
                const sources = row.data.sourceRefs || [];
                sections.push({ title: (row.data.role === 'user' ? c('你', 'You', 'あなた') : c('教練', 'Coach', 'コーチ')) + ' · ' + dateTime(row.createdAt), text: row.data.content, sources, tables: [{ headers: [c('欄位', 'Field', '項目'), c('值', 'Value', '値')], rows: [['messageId', row.id], ['revision', row.revision], ['runId', row.data.runId || ''], ['model', row.data.runtime?.model || ''], ['reasoningEffort', row.data.runtime?.reasoningEffort || ''], ['tools', JSON.stringify(row.data.responseVersion?.tools || [])], ['photos', JSON.stringify(row.data.attachmentIds || [])]] }] });
                for (const ref of sources.filter((source: any) => source.kind === 'analysis_runs')) {
                    if (exportedAnalyses.has(ref.id)) continue;
                    const analysis = records(ctx, 'analysis_runs').find(value => value.id === ref.id && value.revision === ref.revision && !value.data.privacyErased);
                    if (analysis) { sections.push(await analysisDocumentSection(analysis)); exportedAnalyses.add(ref.id); analysisRuns.push(analysis); }
                    if (!current()) return;
                }
            }
            if (!current()) return;
            await downloadAnalysisSourceFiles(ctx, analysisRuns, current, controller.signal);
            if (!current()) return;
            await exportDocument({ title, filename: 'coach-' + conversationId, subtitle: [this.state.exportFrom, this.state.exportTo].filter(Boolean).join(' — '), metadata: { conversationId, timezone, exportedAt: new Date().toISOString(), allVersions: this.state.exportAllVersions, from: this.state.exportFrom || null, to: this.state.exportTo || null }, sections }, format);
        } catch (error: any) { if (current() && error.name !== 'AbortError') this.setState({ error: error.message }); }
        finally { if (current()) this.setState({ exportBusy: false }); if (this.exportController === controller) this.exportController = undefined; }
    };
    messageView = (message: RecordRow, groups: RecordRow[], comparison = false, externalDraftId?: string) => {
        const { ctx } = this.props, group = groups.find(row => row.data.versionIds.includes(message.id));
        const author = message.data.role === 'user' ? t('你') : message.data.origin === 'external' ? c('外部回覆', 'Imported reply', '外部からの回答') : t('教練');
        return <article className={'message ' + message.data.role} key={message.id} id={(comparison ? 'compare-' : 'coach-message-') + message.id} tabIndex={-1}>
            <div className="message-author">{author}{message.data.editedFrom && ' · ' + c('編輯重送', 'Edited and resent', '編集して再送')}{group && group.data.versionIds.length > 1 && ' · ' + c('版本', 'Version', '版') + ' ' + (group.data.versionIds.indexOf(message.id) + 1)}<time className="small" dateTime={message.createdAt}> · {dateTime(message.createdAt)}</time></div>
            {!comparison && this.state.editingMessage?.id === message.id ? <form className="coach-edit-message" onSubmit={event => { event.preventDefault(); void this.regenerate(message, this.state.editingMessage?.text); }}>
                <textarea autoFocus aria-label={c('編輯訊息', 'Edit message', 'メッセージを編集')} maxLength={20000} rows={Math.min(12, Math.max(3, this.state.editingMessage.text.split('\n').length + 1))} value={this.state.editingMessage.text} disabled={this.state.busy} onChange={event => this.setState({ editingMessage: { id: message.id, text: event.target.value } })} onKeyDown={event => {
                    if (event.key === 'Escape') { event.preventDefault(); this.setState({ editingMessage: null }); }
                    else if (event.key === 'Enter' && (event.ctrlKey || event.metaKey) && !event.nativeEvent.isComposing && event.nativeEvent.keyCode !== 229) { event.preventDefault(); event.currentTarget.form?.requestSubmit(); }
                }}/>
                <div className="coach-edit-actions"><Button kind="small" disabled={this.state.busy} onClick={() => this.setState({ editingMessage: null })}>{t('取消')}</Button><Button type="submit" kind="primary small" disabled={this.state.busy || !this.state.editingMessage.text.trim() || this.state.editingMessage.text.trim() === message.data.content.trim()}>{c('重送', 'Resend', '再送信')}</Button></div>
            </form> : <div className="message-text">{message.data.role === 'assistant' ? <CoachMarkdown text={message.data.content}/> : message.data.content}</div>}
            {message.data.modelRoute && <div className="coach-route">{coachRouteLabel(message.data.modelRoute)}</div>}
            {message.data.a2ui?.length > 0 && <CoachA2UI ctx={ctx} messageId={message.id} messages={message.data.a2ui} disabled={this.state.sending || this.state.imageSaving || this.state.draftLoading} onFollowUp={(text, action) => this.send({ preventDefault() {} }, false, text, action)}/>}
            {message.data.role === 'user' && this.state.outcomes.filter(outcome => outcome.userMessageId === message.id).map(outcome => <p className="coach-reply-outcome" role={outcome.status === 'failed' ? 'alert' : 'status'} key={outcome.jobId}>{outcome.status === 'failed' ? outcome.error || c('回覆未完成，請重新生成。', 'The reply failed. Regenerate to retry.', '回答を完了できませんでした。再生成してください。') : c('已停止回覆', 'Reply stopped', '回答を停止しました')}</p>)}
            {message.data.attachments?.length > 0 && <ul className="coach-file-list">{message.data.attachments.map((file: any) => <li key={file.id}><Icon name="journal" size={16}/><span>{file.name}</span></li>)}</ul>}
            {message.data.attachmentIds?.length > 0 && <ul className="coach-file-list">{message.data.attachmentIds.filter((mediaId: string) => records(ctx, 'media_assets').find(row => row.id === mediaId)?.data.mediaType !== 'video').map((mediaId: string) => <li key={mediaId}>{records(ctx, 'media_assets').find(row => row.id === mediaId)?.data.name || c('圖片', 'Image', '画像')}</li>)}</ul>}
            {!message.data.privacyErased && <CoachVideoEvidence ctx={ctx} mediaIds={message.data.attachmentIds || []} tools={message.data.responseVersion?.tools || []}/>}
            {!message.data.privacyErased && <div className="coach-message-actions button-row">
                {!message.data.privacyErased && message.data.origin !== 'external' && message.data.runId && (message.data.role === 'assistant' || message.data.role === 'user' && !(this.state.busy && this.state.job === message.data.runId) && !ctx.rows.some(row => row.kind === 'messages' && row.data.role === 'assistant' && (row.data.runId === message.data.runId || row.data.userMessageId === message.id))) && <CoachActivityHistory ctx={ctx} runId={message.data.runId}/>}
                {message.data.role === 'assistant' && !message.data.privacyErased && message.data.runId && (message.data.sourceRefs?.length > 0 || message.data.provenance?.evidenceTotal > 0) && <SourceReferences ctx={ctx} endpoint={'/v1/coach/runs/' + message.data.runId + '/references'} label={c('查看依據', 'View sources', '根拠を見る')}/>}
                {!comparison && message.data.role === 'user' && this.state.editingMessage?.id !== message.id && <>
                    <Button kind="small" disabled={this.state.busy || this.state.sending || this.state.draftLoading || !ctx.config.coachEnabled} onClick={() => this.setState({ editingMessage: { id: message.id, text: message.data.content } })}><Icon name="edit" size={16}/>{c('編輯', 'Edit', '編集')}</Button>
                    <Button kind="small" disabled={this.state.busy || this.state.sending || !ctx.config.coachEnabled} onClick={() => void this.regenerate(message)}><Icon name="sync" size={16}/>{c('重新生成回覆', 'Regenerate response', '回答を再生成')}</Button>
                </>}
                {!comparison && message.data.role === 'user' && <>
                    {externalDraftId && <Button kind="small" onClick={() => this.focusExternalResult({ proposalId: externalDraftId })}>{c('查看課表草稿', 'View program draft', 'プログラムの下書きを表示')}</Button>}
                </>}
                {!this.props.embedded && message.data.role === 'assistant' && <Button kind="small" onClick={() => openCoachBookmark(ctx, message)}><Icon name="bookmark" size={16}/>{c('收藏', 'Bookmark', '保存')}</Button>}
                {group && group.data.versionIds.length > 1 && !comparison && <Button kind="small" onClick={() => this.setState({ compareGroupId: this.state.compareGroupId === group.id ? '' : group.id })}>{c('比較版本', 'Compare versions', '版を比較')}</Button>}
                {comparison && group && <Button kind={group.data.selectedVersionId === message.id ? 'small primary' : 'small'} disabled={group.data.selectedVersionId === message.id} onClick={() => void this.chooseVersion(group, message.id)}>{group.data.selectedVersionId === message.id ? c('目前保留', 'Selected', '選択中') : c('保留這個版本', 'Select this version', 'この版を選択')}</Button>}
            </div>}
        </article>;
    };
    render() {
        const { ctx, embedded } = this.props, scope = this.activeKey();
        const messages = (embedded && this.readyScope !== scope ? [] : records(ctx, 'messages')).filter(m => m.data.conversationId === this.state.conversationId && !(m.data.role === 'user' && (m.data.origin === 'page_summary' || m.data.runId && (m.data.runId === this.autoStartRun || embedded && m.data.runId === this.props.activeRun?.jobId)))).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
        const draftTitle = !records(ctx, 'messages').some(row => row.data.conversationId === this.state.conversationId) ? this.state.draft.trim().slice(0, 60) : '';
        const groups = records(ctx, 'coach_response_groups').filter(row => row.data.conversationId === this.state.conversationId);
        const visibleMessages = messages.filter(message => message.id === this.props.selectedMessageId || !groups.some(group => group.data.versionIds.includes(message.id) && group.data.selectedVersionId !== message.id));
        if (visibleMessages.some(message => message.data.role === 'assistant' && message.data.userMessageId)) {
            const positions = new Map(visibleMessages.map((message, index) => [message.id, index]));
            const position = (message: RecordRow) => {
                const question = message.data.role === 'assistant' ? positions.get(message.data.userMessageId) : undefined;
                return question === undefined ? positions.get(message.id)! : question + 0.5;
            };
            visibleMessages.sort((a, b) => position(a) - position(b));
        }
        const comparison = groups.find(group => group.id === this.state.compareGroupId);
        const questionIds = new Set(messages.filter(message => message.data.role === 'user').map(message => message.id));
        const runIds = new Set(messages.map(message => message.data.runId).filter(Boolean));
        const allProposals = records(ctx, 'proposals').map(proposal => {
            const updated = this.proposalUpdates.get(proposal.id);
            return updated && updated.revision > proposal.revision ? updated : proposal;
        }).filter(proposal => (proposal.data.origin === 'external' && questionIds.has(proposal.data.userMessageId)) || runIds.has(proposal.data.runId) || proposal.data.runId === this.state.job)
            .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
        const proposals = allProposals.filter(proposal => proposal.data.type !== 'nutrition_draft' && !proposal.data.programProposalId);
        const externalDrafts = new Map(proposals.filter(proposal => proposal.data.origin === 'external' && proposal.data.status === 'pending').map(proposal => [proposal.data.userMessageId, proposal.id]));
        const programRows = ctx.rows.map(row => this.proposalUpdates.get(row.id) || row);
        const nutritionProposals = allProposals.filter(proposal => proposal.data.type === 'nutrition_draft');
        const liveA2ui = this.state.events.filter(e => e.tool === 'runtime.a2ui').flatMap(e => e.manifest.messages || []);
        const previews = this.state.events.filter(e => e.tool === 'runtime.message').map(e => e.manifest.text);
        const videos = records(ctx, 'media_assets').filter(row => row.userId === ctx.user.id && row.data.mediaType === 'video').sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        const hasVideos = this.state.imageIds.some(id => videos.some(video => video.id === id));
        return <div ref={this.containerRef} className={'coach-page' + (embedded ? ' coach-embedded' : '') + (!messages.length && !this.state.busy ? ' coach-empty' : '') + (proposals.some(proposal => proposal.data.status === 'pending') ? ' coach-has-proposals' : '')}>{!embedded && <Heading title={t("你的教練")} action={<div className="coach-heading-actions"><Button kind="text small" aria-label={c('教練設定', 'Coach settings', 'コーチ設定')} title={c('教練設定', 'Coach settings', 'コーチ設定')} onClick={() => ctx.goto('/settings/coach')}><Icon name="settings" size={20}/></Button><Button kind="text small" aria-label={c("收藏與待辦", "Bookmarks and actions", "ブックマークとタスク")} title={c("收藏與待辦", "Bookmarks and actions", "ブックマークとタスク")} onClick={() => ctx.goto("/bookmarks")}><Icon name="bookmark" size={20}/></Button><Button kind="primary" disabled={this.state.sending || this.state.busy && !this.state.job || this.state.imageSaving || this.state.draftLoading || !!this.state.proposalBusy} onClick={() => void this.startConversation()}><Icon name="plus"/>{t("新對話")}</Button></div>}/>}<div className="coach-controls">{!embedded && <select aria-label={t("對話紀錄")} disabled={this.state.sending || this.state.busy && !this.state.job || this.state.imageSaving || this.state.draftLoading || !!this.state.proposalBusy} value={this.state.conversationId} onChange={e => void this.selectConversation(e.target.value)}><option value={this.state.conversationId}>{draftTitle || records(ctx, 'conversations').find(c => c.id === this.state.conversationId)?.data.title || t("目前對話")}</option>{recentConversations(this.props).filter(c => c.id !== this.state.conversationId).map(c => <option key={c.id} value={c.id}>{c.data.title || dateTime(c.createdAt)}</option>)}</select>}{embedded && <Button kind="small" onClick={() => ctx.goto('/settings/coach')}>{c('教練設定', 'Coach settings', 'コーチ設定')}</Button>}{!embedded && <details className="coach-export" onKeyDown={event => { if (event.key === 'Escape') { event.currentTarget.open = false; event.currentTarget.querySelector('summary')?.focus(); event.stopPropagation(); } }}><summary className="btn small" aria-label={c('匯出對話', 'Export conversation', '会話をエクスポート')}><Icon name="download" size={16}/>{c('匯出', 'Export', 'エクスポート')}</summary><div className="coach-export-options" role="group" aria-label={c('匯出對話', 'Export conversation', '会話をエクスポート')}><div className="form-grid"><label className="field"><span>{c('開始日期', 'From', '開始日')}</span><input type="date" value={this.state.exportFrom} max={this.state.exportTo || undefined} onChange={event => this.setState({ exportFrom: event.target.value })}/></label><label className="field"><span>{c('結束日期', 'To', '終了日')}</span><input type="date" value={this.state.exportTo} min={this.state.exportFrom || undefined} onChange={event => this.setState({ exportTo: event.target.value })}/></label><label><input type="checkbox" checked={this.state.exportAllVersions} onChange={event => this.setState({ exportAllVersions: event.target.checked })}/>{c('包含所有回應版本', 'Include all response versions', 'すべての回答版を含める')}</label></div><div className="button-row"><Button kind="small" disabled={this.state.exportBusy} onClick={() => void this.exportConversation('markdown')}>Markdown</Button><Button kind="small" disabled={this.state.exportBusy} onClick={() => void this.exportConversation('pdf')}>PDF</Button></div>{this.state.exportBusy && <p role="status">{c('正在匯出…', 'Exporting…', 'エクスポート中…')}</p>}</div></details>}</div>

 {!embedded && <CoachRecoveryStatus ctx={ctx} date={this.state.context?.pageHint?.date||this.state.context?.pageHint?.to}/>}

 {comparison && <section className="panel"><div className="button-row"><h2>{c('比較回應版本', 'Compare response versions', '回答の版を比較')}</h2><Button kind="small" onClick={() => this.setState({ compareGroupId: '' })}>{c('關閉比較', 'Close comparison', '比較を閉じる')}</Button></div><div className="comparison">{comparison.data.versionIds.map((versionId: string) => messages.find(message => message.id === versionId)).filter(Boolean).map((message: RecordRow) => this.messageView(message, groups, true))}</div></section>}

 {!ctx.config.coachEnabled && <p className="coach-availability" role="status">{embedded ? t("教練目前尚未開放") : c("內建生成目前停用", "In-app generation is disabled", "アプリ内の生成は停止中です")}</p>}
 <div className="messages">{!embedded && !messages.length && !this.state.busy && <div className="coach-welcome"><h2>{c("今天想討論什麼？", "What are we working on today?", "今日は何を相談しますか？")}</h2></div>}{visibleMessages.map(message => this.messageView(message, groups, false, externalDrafts.get(message.id)))}{this.state.busy && <article className="message assistant"><div className="message-author">{t("教練 · 執行中")}</div><div className="message-text">{previews.length > 0 && <CoachMarkdown text={previews.at(-1)!}/>}</div>{liveA2ui.length > 0 && <CoachA2UI messages={liveA2ui} disabled onFollowUp={() => {}}/>}<CoachActivity events={this.state.events} running/></article>}</div>
 {this.state.runs.some(run => run.jobId !== this.state.job) && <section className="coach-queue" aria-label={c('待回覆訊息', 'Queued messages', '返答待ちのメッセージ')}><h3>{c('待回覆', 'Queued', '返答待ち')}</h3>{this.state.runs.filter(run => run.jobId !== this.state.job).map(run => <div className="simple-row" key={run.jobId}><span>{run.message}</span><Button kind="small" aria-label={c('取消待回覆訊息', 'Cancel queued message', '返答待ちを取り消す')} onClick={() => void this.cancelRun(run.jobId)}>{t('取消')}</Button></div>)}</section>}
 {!embedded && nutritionProposals.map(proposal => <NutritionProposal key={proposal.id} ctx={ctx} proposal={proposal}/>)}
 {!embedded && <>{proposals.filter(p => p.data.status === 'pending').map(p => p.data.proposalType === 'program_create' ? <CoachProgramDraft key={p.id} ctx={ctx} proposal={p} rows={programRows} busy={!!this.state.proposalBusy} onUpdate={row => { this.proposalUpdates.set(row.id, row); this.setState({}); }} onApply={() => void this.applyProposal(p.id)}/> : <section className="panel" key={p.id}><h3>{t(p.data.proposalType === 'nutrition_target' ? '攝取目標' : p.data.proposalType === 'supplement_create' ? '新增保健食品' : p.data.proposalType === 'workout_create' ? '訓練草稿' : p.data.proposalType === 'plan_create' ? '課表模板草稿' : '修改提案')}</h3>{!['plan_create', 'supplement_create'].includes(p.data.proposalType) && <p>{p.data.reason}</p>}{this.state.editingProposal?.id === p.id ? React.createElement(p.data.proposalType === 'workout_create' ? CoachWorkoutDraftEditor : CoachPlanDraftEditor, { proposal: this.state.editingProposal, rows: ctx.rows, busy: !!this.state.proposalBusy, onSave: this.savePlanDraft, onCancel: () => this.setState({ editingProposal: null, error: '' }) }) : <>{p.data.proposalType ? <CoachProposalPreview proposal={p} rows={ctx.rows}/> : <details><summary>{t("查看修改前後")}</summary><div className="comparison"><div><h4>{t("修改前")}</h4><RecordDetails data={p.data.targetKind === 'plans' ? { ...p.data.before, targets: p.data.beforeTargets } : p.data.before} rows={ctx.rows}/></div><div><h4>{t("修改後")}</h4><RecordDetails data={p.data.targetKind === 'plans' ? { ...p.data.after, targets: p.data.afterTargets } : p.data.after} rows={ctx.rows}/></div></div></details>}<div className="button-row">{['plan_create', 'workout_create'].includes(p.data.proposalType) && <Button disabled={!!this.state.proposalBusy || !!this.state.editingProposal} onClick={() => this.setState({ editingProposal: p, error: '' })}>{t('修改草稿')}</Button>}<Button disabled={!!this.state.proposalBusy || !!this.state.editingProposal} onClick={() => void this.applyProposal(p.id)}>{t(p.data.proposalType ? "確認儲存" : "套用")}</Button></div></>}</section>)}{proposals.some(p => p.data.status === 'applied') && <details className="panel" open><summary>{t("已套用的提案")}</summary>{proposals.filter(p => p.data.status === 'applied').map(p => <div className="coach-applied-proposal" key={p.id}><div className="simple-row"><span>{p.data.reason}</span><div className="button-row"><CoachProposalResultLink proposal={p}/><Button kind="small" disabled={!!this.state.proposalBusy} onClick={() => void this.applyProposal(p.id, true)}>{t("復原")}</Button></div></div><PlanFollowUpAction ctx={ctx} proposal={p}/></div>)}</details>}</>}
 {!embedded && !messages.length && !this.state.busy && <div className="coach-task-shortcuts" aria-label={c('常用教練任務', 'Common coaching tasks', 'よく使うコーチの相談')}>{coachTasks().map(([label, prompt]) => <Button key={label} kind="small" aria-pressed={this.state.draft.split('\n\n').some(part => part.trim() === prompt)} disabled={this.state.sending || this.state.imageSaving || this.state.draftLoading} onClick={() => this.chooseTask(prompt)}>{label}</Button>)}</div>}
 {this.state.error && !this.state.outcomes.some(outcome => outcome.status === 'failed' && outcome.error === this.state.error) && <div className="error-box" role="alert">{t(this.state.error)}</div>}<form className={'composer' + (this.state.files.length || this.state.imageIds.length ? ' has-files' : '')} onSubmit={this.send} onDragOver={event => { if (event.dataTransfer.types.includes('Files')) event.preventDefault(); }} onDrop={event => { if (event.dataTransfer.files.length) { event.preventDefault(); void this.addAttachments(Array.from(event.dataTransfer.files)); } }} onPaste={event => { const files = Array.from(event.clipboardData.files); if (files.length) { event.preventDefault(); void this.addAttachments(files); } }}><textarea ref={this.composerRef} disabled={this.state.sending || this.state.imageSaving || this.state.draftLoading} aria-busy={this.state.draftLoading} aria-label={t("給教練的訊息")} placeholder={t("輸入訊息…")} value={this.state.draft} onChange={e => this.changeDraft(e.target.value)} onKeyDown={e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && !e.nativeEvent.isComposing && e.nativeEvent.keyCode !== 229)
            this.send(e); }}/><div className="composer-actions">{<details className="coach-attachment-options"><summary className="btn small" aria-label={t("附件")} title={t("附件")}><Icon name="plus" size={22}/></summary><div className="coach-attachments"><label className="btn small">{c("文件", "Document", "ファイル")}<input type="file" aria-label={c("上傳 PDF、Excel 或 Word", "Upload PDF, Excel or Word", "PDF・Excel・Word を添付")} accept=".csv,.xlsx,.pdf,.docx" multiple disabled={this.state.sending || this.state.imageSaving || this.state.draftLoading || embedded && !ctx.config.coachEnabled} onChange={event => { const files = Array.from(event.target.files || []); event.target.value = ""; void this.setDocuments([...this.state.files, ...files]); }}/></label>{!embedded && <><label className="btn small">{c('影片', 'Video', '動画')}<input type="file" aria-label={c('選取訓練影片', 'Choose training videos', 'トレーニング動画を選択')} accept="video/mp4,video/webm,video/quicktime" multiple disabled={this.state.sending || this.state.imageSaving || this.state.draftLoading || !ctx.config.coachEnabled} onChange={event => { const files = Array.from(event.target.files || []); event.target.value = ''; void this.addVideos(files); }}/></label>{videos.some(video => !this.state.imageIds.includes(video.id)) && <select aria-label={c('已錄影片', 'Saved videos', '保存済み動画')} value="" disabled={this.state.sending || this.state.imageSaving || this.state.draftLoading} onChange={event => { if (event.target.value) void this.addExistingVideos([event.target.value]); }}><option value="">{c('已錄影片', 'Saved videos', '保存済み動画')}</option>{videos.filter(video => !this.state.imageIds.includes(video.id)).slice(0, 100).map(video => <option key={video.id} value={video.id}>{video.data.name}</option>)}</select>}</>}<label className="btn small">{c('圖片', 'Images', '画像')}<input type="file" aria-label={c('選取圖片', 'Choose images', '画像を選択')} accept="image/jpeg,image/png,image/webp,image/gif" multiple disabled={this.state.sending || this.state.imageSaving || this.state.draftLoading || !ctx.config.coachEnabled} onChange={event => { const files = Array.from(event.target.files || []); event.target.value = ''; void this.addPhotos(files); }}/></label><label className="btn small">{c('拍照', 'Take photo', '撮影')}<input type="file" aria-label={c('拍攝照片', 'Take a photo', '写真を撮影')} accept="image/jpeg,image/png,image/webp,image/gif" capture="environment" disabled={this.state.sending || this.state.imageSaving || this.state.draftLoading || !ctx.config.coachEnabled} onChange={event => { const files = Array.from(event.target.files || []); event.target.value = ''; void this.addPhotos(files); }}/></label></div><small>PDF / Excel / Word · 8 MB</small></details>}
            <Button kind="text small coach-deep-think" aria-pressed={this.state.deepThink} disabled={this.state.sending || !ctx.config.coachEnabled} onClick={()=>this.setState({deepThink:!this.state.deepThink})}><Icon name="coach" size={16}/>{c('深度思考','Deep Think','深く考える')}</Button><div className="coach-submit-actions">
            {this.state.busy && <Button kind="danger" disabled={!this.state.job} onClick={this.cancel}>{t("停止")}</Button>}<Button kind="primary" type="submit" title={t("Ctrl / ⌘ + Enter 傳送")} aria-keyshortcuts="Control+Enter Meta+Enter" disabled={this.state.sending || (!this.state.draft.trim() && !this.state.files.length && !this.state.imageIds.length) || !ctx.config.coachEnabled || this.state.imageSaving || this.state.draftLoading}>{t("傳送")}<Icon name="arrow" size={16}/></Button></div></div>{this.state.files.length > 0 && <ul className="coach-file-list">{this.state.files.map((file, index) => <li key={index}><span>{file.name}</span><Button kind="icon small" aria-label={t("移除附件") + ": " + file.name} disabled={this.state.sending || this.state.imageSaving} onClick={() => void this.setDocuments(this.state.files.filter((_, i) => i !== index))}><Icon name="close" size={16}/></Button></li>)}</ul>}{this.state.imageSaving && <p role="status">{c('正在保存附件…', 'Saving attachments…', '添付ファイルを保存中…')}</p>}{this.state.imageIds.length > 0 && <ul className="coach-file-list">{this.state.imageIds.map(mediaId => <li key={mediaId}><span>{records(ctx, 'media_assets').find(row => row.id === mediaId)?.data.name || c('圖片', 'Image', '画像')}</span><Button kind="icon small" aria-label={c('移除附件', 'Remove attachment', '添付ファイルを外す')} disabled={this.state.sending || this.state.imageSaving} onClick={() => void this.removePhoto(mediaId)}><Icon name="close" size={16}/></Button></li>)}</ul>}{hasVideos && <div className="coach-video-options"><label><span>{c('概覽取樣', 'Overview sampling', '概要サンプリング')}</span><select aria-label={c('概覽取樣', 'Overview sampling', '概要サンプリング')} value={this.state.context?.pageHint?.videoOverviewFps || 2} disabled={this.state.sending} onChange={event => { const videoOverviewFps = Number(event.target.value); this.setState(previous => ({ context: { ...previous.context, pageHint: { ...previous.context?.pageHint, videoOverviewFps } } })); }}>{[1, 2, 3].map(fps => <option key={fps} value={fps}>{fps} FPS</option>)}</select></label></div>}</form></div>;
    }
}
