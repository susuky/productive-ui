import * as React from 'react';
import { t } from '../lib/i18n.ts';
import { MiniChart } from './MiniChart.tsx';

type Day = { date: string; value: number };

export function OverviewActivityChart({ points, onPoint, initialFrom, initialTo }: { points: Day[]; onPoint: (point: Day) => void; initialFrom?: string; initialTo?: string }) {
    return <MiniChart bar height={160} title={t('每日記錄組數')} unit={t('組')} points={points} onPoint={onPoint} initialFrom={initialFrom} initialTo={initialTo}/>;
}
