import * as React from 'react';
import { getPreferences } from '../lib/preferences.ts';
export function TrainingDate({ date, className = '' }: { date: string; className?: string }) {
 const value = new Date(date + 'T12:00Z'), locale = getPreferences().locale;
 return <time className={'training-date ' + className} dateTime={date} aria-label={new Intl.DateTimeFormat(locale, { dateStyle:'full', timeZone:'UTC' }).format(value)}><strong>{date.slice(8)}</strong><span><span>{new Intl.DateTimeFormat(locale, { month:'long', year:'numeric', timeZone:'UTC' }).format(value)}</span><span>{new Intl.DateTimeFormat(locale, { weekday:'long', timeZone:'UTC' }).format(value)}</span></span></time>;
}
