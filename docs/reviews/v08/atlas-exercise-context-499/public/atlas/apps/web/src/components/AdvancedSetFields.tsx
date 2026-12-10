import * as React from 'react';
import { coachText as c } from '../lib/coach-copy.ts';
export function AdvancedSetFields({ values, onChange, disabled = false, inline = false, group = 'all' }: { values: Record<string, string>; onChange: (value: Record<string, string>) => void; disabled?: boolean; inline?: boolean; group?: 'all' | 'rest-equipment' | 'technique' }) {
    const change = (key: string, value: string) => onChange({ ...values, [key]: value });
    const input = (key: string, label: string, props: any = {}) => <label className="field" key={key}><span>{label}</span><input {...props} aria-label={label} value={values[key] || ''} disabled={disabled} onChange={event => change(key, event.target.value)}/></label>;
    const select = (key: string, label: string, options: string[][], fallback = '') => <label className="field"><span>{label}</span><select aria-label={label} value={values[key] || fallback} disabled={disabled} onChange={event => change(key, event.target.value)}>{options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}</select></label>;
    const Container = inline ? 'div' : 'details';
    return <Container className="advanced-set-fields">{!inline && <summary>{c('技術、速度與休息', 'Technique, velocity and rest', 'フォーム・速度・休憩')}</summary>}<div className="form-grid">
        {group !== 'technique' && <>{input('restSeconds', c('這組休息秒數', 'Rest seconds for this set', 'このセットの休憩秒数'), { type: 'number', min: 0, max: 3600, step: 1 })}{input('equipment', c('器材', 'Equipment', '器具'), { maxLength: 160 })}</>}
        {group !== 'rest-equipment' && <>
        {input('tempo', c('動作節奏（Tempo）', 'Tempo', 'テンポ'), { maxLength: 40, placeholder: '3–1–X–0' })}{input('pauseSeconds', c('停頓秒數', 'Pause seconds', '停止秒数'), { type: 'number', min: 0, max: 300, step: 'any' })}
        {select('rom', c('活動範圍（ROM）', 'Range of motion (ROM)', '可動域（ROM）'), [['', c('未指定', 'Unspecified', '指定なし')], ['full', c('完整', 'Full', 'フル')], ['partial', c('部分', 'Partial', 'パーシャル')], ['custom', c('自訂', 'Custom', 'カスタム')]])}
        {input('romNote', c('活動範圍說明', 'Range of motion notes', '可動域メモ'), { maxLength: 500 })}{input('variation', c('動作變化式', 'Variation', 'バリエーション'), { maxLength: 160 })}{input('gear', c('輔助裝備（逗號分隔）', 'Gear (comma separated)', '補助用具（カンマ区切り）'), { maxLength: 1000 })}
        {input('velocityValue', c('動作速度 m/s', 'Velocity m/s', '挙上速度 m/s'), { type: 'number', min: 0, max: 20, step: 'any' })}
        {select('velocityKind', c('速度類型', 'Velocity type', '速度の種類'), [['mean', c('平均', 'Mean', '平均')], ['peak', c('峰值', 'Peak', '最大')]], 'mean')}
        {values.velocityValue && <>{input('velocity_quality', c('品質註記', 'Quality notes', '品質メモ'), { maxLength: 500 })}{input('velocityStart', c('影片開始秒數', 'Video start seconds', '動画の開始秒'), { type: 'number', min: 0, max: 604800, step: 'any' })}{input('velocityEnd', c('影片結束秒數', 'Video end seconds', '動画の終了秒'), { type: 'number', min: 0, max: 604800, step: 'any' })}</>}
        <label className="field"><span>{c('技術筆記', 'Technique notes', 'フォームメモ')}</span><textarea maxLength={5000} value={values.techniqueNote || ''} disabled={disabled} onChange={event => change('techniqueNote', event.target.value)}/></label>
        </>}
    </div></Container>;
}
