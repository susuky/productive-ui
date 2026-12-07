import * as React from 'react';
import { getPreferences } from '../lib/preferences.ts';
export function TrainingDate({ date, className = '' }: { date: string; className?: string }) {
 const value = new Date(date + 'T12:00Z'), locale = getPreferences().locale;
 return <time className={'training-date ' + className} dateTime={date} aria-label={new Intl.DateTimeFormat(locale, { dateStyle:'full', timeZone:'UTC' }).format(value)}><span className="training-date-compact">{new Intl.DateTimeFormat(locale, { year:'numeric', month:'2-digit', day:'2-digit', timeZone:'UTC' }).format(value)}</span><strong>{date.slice(8)}</strong><span className="training-date-long"><span>{new Intl.DateTimeFormat(locale, { month:'long', year:'numeric', timeZone:'UTC' }).format(value)}</span><span>{new Intl.DateTimeFormat(locale, { weekday:'long', timeZone:'UTC' }).format(value)}</span></span></time>;
}
