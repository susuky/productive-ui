import * as React from 'react';
import type { RecordRow } from '../../../../packages/domain/types.ts';
import { validDate } from '../../../../packages/domain/validate.ts';
import { getPreferences, today } from '../lib/preferences.ts';
import { t } from '../lib/i18n.ts';
import { calendarMonthDays, shiftCalendarMonth, workoutDateCounts } from '../lib/workout-calendar.ts';
import { useScopedRows, type RecordScopeOwner } from '../lib/scoped-records.ts';
import { Button, Icon } from './ui.tsx';
import './WorkoutCalendar.css';

export interface WorkoutCalendarProps {
    /** 傳入紀錄仍會按 userId、種類與刪除狀態篩選。 */
    sessions: readonly RecordRow[];
    userId: string;
    value?: string;
    onChange: (date: string) => void;
    className?: string;
    scope?: RecordScopeOwner;
    expanded?: boolean;
}

export function WorkoutCalendar({ sessions, userId, value, onChange, className = '', scope, expanded = true }: WorkoutCalendarProps) {
    const currentDay = today(), selected = validDate(value) ? value : '';
    const [month, setMonth] = React.useState(() => (selected || currentDay).slice(0, 7));
    const headingId = React.useId();
    React.useEffect(() => { if (selected) setMonth(selected.slice(0, 7)); }, [selected]);
    const { locale, weekStartsOn } = getPreferences();
    const days = React.useMemo(() => calendarMonthDays(month, weekStartsOn), [month, weekStartsOn]);
    const scoped = useScopedRows(scope, expanded && days.length ? [{ kinds: ['sessions'], from: days[0], to: days[days.length - 1] }] : undefined);
    const available = scoped.rows || sessions;
    const dates = React.useMemo(() => workoutDateCounts(available, userId), [available, userId]);
    const monthLabel = new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(month + '-01T12:00:00Z'));
    const dateLabel = new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long', timeZone: 'UTC' });
    const weekdayLabel = new Intl.DateTimeFormat(locale, { weekday: 'narrow', timeZone: 'UTC' });
    const previous = shiftCalendarMonth(month, -1), next = shiftCalendarMonth(month, 1);
    return <section className={'workout-calendar ' + className} aria-label={t('訓練月曆')} aria-busy={!!scope?.repo.readScopedView && expanded && !scoped.rows && !scoped.failed}>
        <header className="workout-calendar-heading">
            <button type="button" className="workout-calendar-nav previous" aria-label={t('上一個月')} disabled={previous === month} onClick={() => setMonth(previous)}><Icon name="arrow" size={20}/></button>
            <strong id={headingId} aria-live="polite" aria-atomic="true">{monthLabel}</strong>
            <button type="button" className="workout-calendar-nav" aria-label={t('下一個月')} disabled={next === month} onClick={() => setMonth(next)}><Icon name="arrow" size={20}/></button>
        </header>
        <div className="workout-calendar-weekdays" aria-hidden="true">{Array.from({ length: 7 }, (_, index) => {
            const day = (weekStartsOn + index) % 7;
            return <span key={day}>{weekdayLabel.format(new Date(Date.UTC(2026, 0, 4 + day)))}</span>;
        })}</div>
        <div className="workout-calendar-days" role="group" aria-labelledby={headingId}>{days.map(date => {
            const count = dates.get(date) || 0;
            return <button type="button" key={date} data-workout-date={date} className={'workout-calendar-day' + (date.slice(0, 7) !== month ? ' outside' : '') + (count ? ' has-training' : '') + (date === currentDay ? ' today' : '')}
                aria-pressed={date === selected} aria-current={date === currentDay ? 'date' : undefined} aria-label={dateLabel.format(new Date(date + 'T12:00:00Z')) + ' · ' + t`${count} 場訓練`}
                onClick={() => { setMonth(date.slice(0, 7)); onChange(date); }}>
                <span>{Number(date.slice(8))}</span>{count > 0 && <span className="workout-calendar-marker" aria-hidden="true"/>}
            </button>;
        })}</div>
        {scoped.failed && <p role="alert">{t('訓練紀錄暫時無法讀取')} <Button kind="text small" onClick={scoped.retry}>{t('重試')}</Button></p>}
    </section>;
}
