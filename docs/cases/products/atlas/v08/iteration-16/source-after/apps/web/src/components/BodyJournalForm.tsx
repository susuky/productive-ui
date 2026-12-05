import * as React from 'react';
import { id, DomainError } from '../../../../packages/domain/types.ts';
import type { RecordRow } from '../../../../packages/domain/types.ts';
import { validateData } from '../../../../packages/domain/validate.ts';
import type { UIContext } from '../lib/context.ts';
import { today,getPreferences } from '../lib/preferences.ts';
import { localInZone,parseLocalTime } from '../../../../packages/domain/preferences.ts';
import { t } from '../lib/i18n.ts';
import { bodyQuestions, bodyQuestionInputs, bodyQuestionInputAnswers, readBodyJournalDraft, writeBodyJournal } from '../lib/body-questions.ts';
import type { BodyJournalDraft } from '../lib/body-questions.ts';
import { Button } from './ui.tsx';
import './BodyJournalForm.css';

type Props = { ctx: UIContext; row?: RecordRow; defaultDate?: string };
export class BodyJournalForm extends React.Component<Props, { draft: BodyJournalDraft | null; busy: boolean; error: string }> {
    owner: { repo: UIContext['repo']; userId: string; generation: number; rowId?: string };
    mounted = false;
    locked = false;
    queue: Promise<unknown> = Promise.resolve();
    draftKey: string;
    constructor(props: Props) {
        super(props); this.state = { draft: null, busy: false, error: '' };
        this.owner = { repo: props.ctx.repo, userId: props.ctx.user.id, generation: props.ctx.privacyGeneration || 0, rowId: props.row?.id };
        this.draftKey = 'body-journal-draft:' + (props.row?.id || (props.defaultDate ? 'new:' + props.defaultDate : 'new'));
    }
    owns = () => this.props.ctx.repo === this.owner.repo && this.props.ctx.user.id === this.owner.userId && (this.props.ctx.privacyGeneration || 0) === this.owner.generation && this.props.row?.id === this.owner.rowId;
    current = () => this.mounted && this.owns();
    async componentDidMount() {
        this.mounted = true;
        try {
            const { ctx, row } = this.props;
            if (row && (row.userId !== this.owner.userId || row.deletedAt)) throw new DomainError('BODY_JOURNAL_UNAVAILABLE', '這筆日記已刪除或無法編輯，輸入仍保留。');
            const raw = await this.owner.repo.meta<BodyJournalDraft>(this.draftKey);
            if (!this.current()) return;
            const draft: BodyJournalDraft = raw ? readBodyJournalDraft(raw) : {
                schemaVersion: 1, entityId: row?.id || id(), baseRevision: row?.revision || 0,
                values: { nutritionComplete:row?.data.nutritionComplete===true?'true':'false',date: row?.data.date || this.props.defaultDate || today(), ...Object.fromEntries(['energy', 'fatigue', 'stress', 'discomfort', 'note'].map(key => [key, row?.data[key] == null ? '' : String(row.data[key])])) } as BodyJournalDraft['values'],
                answers: bodyQuestionInputs(bodyQuestions(ctx.rows, this.owner.userId), row?.data.answers),
            };
            if (row && draft.entityId !== row.id) throw Error('保留的日記暫時無法讀取，請重新開啟。');
            this.setState({ draft });
        } catch (error: any) { if (this.current()) this.setState({ error: error.code === 'BODY_JOURNAL_UNAVAILABLE' ? error.message : '保留的日記暫時無法讀取，請重新開啟。' }); }
    }
    componentWillUnmount() { this.mounted = false; }
    persist = (draft: BodyJournalDraft | null) => {
        const pending = this.queue.catch(() => {}).then(() => this.current() ? this.owner.repo.meta(this.draftKey, draft, this.owner.generation) : undefined);
        this.queue = pending;
        pending.catch(() => { if (this.current()) this.setState({ error: '輸入尚未保留，請重試儲存日記。' }); });
        return pending;
    };
    change = (draft: BodyJournalDraft) => { if (!this.current() || this.locked) return; this.setState({ draft, error: '' }); void this.persist(draft); };
    save = async () => {
        if (!this.current() || this.locked || !this.state.draft) return;
        this.locked = true; this.setState({ busy: true, error: '' });
        const draft = this.state.draft, { ctx, row } = this.props;
        try {
            const v = draft.values;
            const data = validateData('body_journal', { ...row?.data, date: v.date, nutritionComplete:v.nutritionComplete==='true', ...Object.fromEntries(['energy', 'fatigue', 'stress'].map(key => [key, (v[key as keyof typeof v] || '').trim() === '' ? null : Number(v[key as keyof typeof v])])), discomfort: v.discomfort, note: v.note,
                ...(draft.answers.length || row?.data.answers !== undefined ? { answers: bodyQuestionInputAnswers(draft.answers) } : {}) });
            const attempt = { ...draft, attemptData: data };
            this.setState({ draft: attempt }); await this.persist(attempt);
            if (!this.current()) return;
            const saved = await writeBodyJournal(ctx, draft, data, this.current);
            if (!saved || !this.current()) return;
            await this.persist(null); if (this.current()) ctx.close();
        } catch (error: any) { if (this.current()) this.setState({ error: ['INVALID_BODY_QUESTION', 'INVALID_DATE', 'BODY_JOURNAL_CHANGED', 'BODY_JOURNAL_UNAVAILABLE'].includes(error.code) ? error.message : error.code === 'INVALID_NUMBER' ? '精神、疲勞與壓力需為 0–10。' : '日記尚未儲存，輸入仍保留，請再試一次。' }); }
        finally { this.locked = false; if (this.current()) this.setState({ busy: false }); }
    };
    render() {
        if (!this.owns()) return <p role="alert">{t('帳號已變更，請重新開啟紀錄。')}</p>;
        const { draft, busy, error } = this.state;
        if (!draft) return <p role={error ? 'alert' : 'status'}>{t(error || '正在讀取日記…')}</p>;
        const field = (key: keyof BodyJournalDraft['values'], label: string, type = 'text', props: Record<string, any> = {}) => <label className="field"><span>{t(label)}</span>{type === 'textarea' ? <textarea name={key} value={draft.values[key]} disabled={busy} maxLength={20000} onChange={event => this.change({ ...draft, values: { ...draft.values, [key]: event.target.value } })}/> : <input name={key} type={type} value={draft.values[key]} disabled={busy} {...props} onChange={event => this.change({ ...draft, values: { ...draft.values, [key]: event.target.value } })}/>}</label>;
        return <form className="body-journal-form" onSubmit={event => { event.preventDefault(); void this.save(); }}>
            {field('date', '日期', 'date', { required: true })}
            {draft.answers.length > 0 && <fieldset style={{ border: 0, padding: 0, minWidth: 0 }}><legend>{t('習慣')}</legend><div className="form-grid">{draft.answers.map((input, index) => {
                const q = input.definition, change = (value: string) => this.change({ ...draft, answers: draft.answers.map((item, i) => i === index ? { ...item, value } : item) });
                return <div className="field" key={input.questionId} style={{ minWidth: 0, overflowWrap: 'anywhere' }}>{q.type==='boolean'?<span id={'question:'+q.id}>{q.label}</span>:<label htmlFor={'answer:' + q.id}>{q.label}{q.unit ? `（${q.unit}）` : ''}</label>}{q.type === 'boolean' ? <span className="journal-answer-buttons" role="group" aria-labelledby={'question:'+q.id}>{[['true','是'],['false','否'],['','未回答']].map(([value,label])=><Button key={value} kind={input.value===value?'small primary':'small'} aria-pressed={input.value===value} disabled={busy} onClick={()=>change(value)}>{t(label)}</Button>)}</span> : <><input id={'answer:' + q.id} name={'answer:' + q.id} type="number" inputMode="decimal" min={q.min ?? -1e12} max={q.max ?? 1e12} step={q.step ?? 'any'} value={input.value} disabled={busy} placeholder={t('未回答')} onChange={event => change(event.target.value)}/>{(q.min !== undefined || q.max !== undefined) && <small>{t('範圍')}：{q.min ?? '—'}–{q.max ?? '—'}{q.step !== undefined ? ` · ${t('間隔')} ${q.step}` : ''}</small>}</>}</div>;
            })}</div></fieldset>}
            <div className="form-grid">{field('energy', '精神 0–10', 'number', { min: 0, max: 10, step: 'any' })}{field('fatigue', '疲勞 0–10', 'number', { min: 0, max: 10, step: 'any' })}{field('stress', '壓力 0–10', 'number', { min: 0, max: 10, step: 'any' })}{field('discomfort', '痠痛／不適部位', 'text', { maxLength: 20000 })}</div>
            <details className="journal-event-times"><summary>行為時間</summary>{draft.answers.map((input,index)=><label className="field" key={input.questionId}><span>{input.definition.label}</span><input type="datetime-local" value={input.at?localInZone(input.at,getPreferences().timezone):''} disabled={busy} onChange={event=>{try{const at=event.target.value?parseLocalTime(event.target.value,getPreferences().timezone):undefined;this.change({...draft,answers:draft.answers.map((a,i)=>i===index?{...a,at}:a)});}catch(error:any){this.setState({error:error.message});}}}/></label>)}</details>
            <label className="wellness-check"><input type="checkbox" checked={draft.values.nutritionComplete==='true'} disabled={busy} onChange={event=>this.change({...draft,values:{...draft.values,nutritionComplete:event.target.checked?'true':'false'}})}/>這天的飲食已全部記錄</label>{field('note', '備註', 'textarea')}{error && <p className="error-box" role="alert">{t(error)}</p>}<div className="form-actions"><Button disabled={busy} onClick={this.props.ctx.close}>取消</Button><Button type="submit" kind="primary" disabled={busy}>{t(busy ? '儲存中' : '儲存日記')}</Button></div>
        </form>;
    }
}
