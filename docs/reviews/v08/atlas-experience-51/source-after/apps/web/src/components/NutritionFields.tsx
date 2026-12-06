import * as React from 'react';
import { id } from '../../../../packages/domain/types.ts';
import { NUTRIENTS, type NutrientBasis, type NutrientDefinition, type NutrientMeasurement, type NutrientStatus, type NutrientUnit } from '../../../../packages/domain/nutrient-registry.ts';
import { parseSupplementNutrients } from '../../../../packages/domain/supplement-entry.ts';
import type { NutrientTotal, FoodRevision, MealIngredientInput, RetentionFactor } from '../../../../packages/domain/nutrition.ts';
import { Button, ControlLabel, Modal } from './ui.tsx';
import { t } from '../lib/i18n.ts';
import { nutrientNumber } from '../lib/nutrition.ts';
import { compareNutritionTarget, type DisplayNutritionTarget } from '../lib/nutrition-target-display.ts';
import { coachText as c } from '../lib/coach-copy.ts';
import type { UIContext } from '../lib/context.ts';

export const NUTRIENT_UNITS: NutrientUnit[] = ['g', 'mg', 'ug', 'kcal', 'kJ', 'IU', 'ml'];
export const NUTRIENT_BASES: [NutrientBasis, string][] = [['mass', '質量'], ['elemental', '元素量'], ['active', '有效成分量'], ['compound', '化合物總量'], ['RAE', 'RAE'], ['DFE', 'DFE'], ['NE', 'NE'], ['alpha_TE', 'α-TE']];
export function NutritionLabel({ label, children }: { label: string; children: React.ReactNode }) {
    return <ControlLabel label={t(label)}>{children}</ControlLabel>;
}
export function DiscardNutritionDraft({ ctx, clear, disabled }: { ctx: UIContext; clear: () => Promise<void>; disabled?: boolean }) {
    const [confirming, setConfirming] = React.useState(false), [clearing, setClearing] = React.useState(false);
    const [error, setError] = React.useState('');
    async function discard() {
        if (clearing) return;
        setClearing(true);
        try { await clear(); ctx.close(); }
        catch (cause: any) { setError(t(cause.message)); setClearing(false); }
    }
    return <>
        <Button disabled={disabled} onClick={() => { setError(''); setConfirming(true); }}>{t('捨棄草稿')}</Button>
        {confirming && <Modal title={t('捨棄草稿')} onClose={() => { if (!clearing) setConfirming(false); }}>
            {error && <p role="alert" className="error-box">{error}</p>}
            <div className="nutrition-actions">
                <Button autoFocus disabled={clearing} onClick={() => setConfirming(false)}>{t('取消')}</Button>
                <Button disabled={clearing} onClick={discard}>{t('確認清除草稿')}</Button>
            </div>
        </Modal>}
    </>;
}
export function NutrientFields({ value, onChange, custom = [], onCustomChange, componentOptions, quickMacros = false }: { value: NutrientMeasurement[]; onChange: (value: NutrientMeasurement[]) => void; custom?: NutrientDefinition[]; onCustomChange?: (value: NutrientDefinition[]) => void; componentOptions?: { id: string; name: string }[]; quickMacros?: boolean }) {
    const [entry, setEntry] = React.useState(''), [entryError, setEntryError] = React.useState('');
    const definitions = [...NUTRIENTS, ...custom], update = (key: string, change: Partial<NutrientMeasurement>) => onChange(value.map(row => row.id === key ? { ...row, ...change } : row));
    const add = (nutrient: NutrientDefinition) => onChange([...value, { id: id(), nutrientId: nutrient.id, value: null, unit: nutrient.unit, basis: nutrient.basis, status: 'unknown' }]);
    const macros = definitions.filter(def => ['energy', 'protein', 'carbohydrate', 'fat'].includes(def.id));
    const addEntry = () => {
        const text = entry.trim(); if (!text) return;
        try {
            const parsed = parseSupplementNutrients(text);
            if (parsed.nutrients.length) {
                if (parsed.customNutrients.length && !onCustomChange) { setEntryError(t('請輸入營養素名稱與含量。')); return; }
                const known = new Set(custom.map(item => item.id));
                onCustomChange?.([...custom, ...parsed.customNutrients.filter(item => !known.has(item.id))]);
                onChange([...value, ...parsed.nutrients.map(item => ({ ...item, id: id() }))]);
            } else {
                const normalized = text.replace(/\s/g, '').toLocaleLowerCase();
                let definition = definitions.find(item => item.name.replace(/\s/g, '').toLocaleLowerCase() === normalized || item.id.toLocaleLowerCase() === normalized);
                if (!definition) {
                    if (!onCustomChange) { setEntryError(t('請輸入營養素名稱與含量。')); return; }
                    definition = { id: 'custom-' + id(), name: text, unit: 'mg', basis: 'mass', group: 'other' };
                    onCustomChange([...custom, definition]);
                }
                add(definition);
            }
            setEntry(''); setEntryError('');
        } catch (error: any) { setEntryError(error.message); }
    };
    const detailedFields = <>
        {value.map(row => <fieldset className="nutrition-nutrient-row" key={row.id}><legend>{t(definitions.find(def => def.id === row.nutrientId)?.name || row.nutrientId)}</legend><div className="nutrition-grid">
            <NutritionLabel label="含量"><input inputMode="decimal" value={row.value ?? ''} onChange={event => update(row.id, { value: event.target.value || null, status: event.target.value === '' ? 'unknown' : Number(event.target.value) === 0 ? 'zero' : ['unknown', 'not_provided', 'below_detection', 'zero'].includes(row.status) ? 'label' : row.status })}/></NutritionLabel>
            <NutritionLabel label="單位"><select value={row.unit} onChange={event => update(row.id, { unit: event.target.value as NutrientUnit })}>{NUTRIENT_UNITS.map(unit => <option key={unit}>{unit}</option>)}</select></NutritionLabel>
        </div><details><summary>{t('進階')}</summary><div className="nutrition-grid">
            <NutritionLabel label="計量基準"><select value={row.basis} onChange={event => update(row.id, { basis: event.target.value as NutrientBasis })}>{NUTRIENT_BASES.map(([basis, label]) => <option key={basis} value={basis}>{t(label)}</option>)}</select></NutritionLabel>
            <NutritionLabel label="化學形式"><input value={row.formId || ''} placeholder="D3 / 5-MTHF / glycinate" onChange={event => { const next = { ...row }; if (event.target.value) next.formId = event.target.value; else delete next.formId; onChange(value.map(item => item.id === row.id ? next : item)); }}/></NutritionLabel>
            <NutritionLabel label="成分識別碼">{componentOptions ? <select value={row.componentId || ''} onChange={event => { const next = { ...row }; if (event.target.value) next.componentId = event.target.value; else delete next.componentId; onChange(value.map(item => item.id === row.id ? next : item)); }}><option value="">{t('整份產品')}</option>{componentOptions.map(component => <option key={component.id} value={component.id}>{component.name}</option>)}</select> : <input value={row.componentId || ''} placeholder={t('同一成分的不同表示使用相同識別碼')} onChange={event => { const next = { ...row }; if (event.target.value) next.componentId = event.target.value; else delete next.componentId; onChange(value.map(item => item.id === row.id ? next : item)); }}/>}</NutritionLabel>
            <NutritionLabel label="營養定義"><input value={row.definitionBasis || ''} placeholder={t('例如 available carbohydrate 或 total carbohydrate')} onChange={event => { const next = { ...row }; if (event.target.value) next.definitionBasis = event.target.value; else delete next.definitionBasis; onChange(value.map(item => item.id === row.id ? next : item)); }}/></NutritionLabel>
            {row.status === 'below_detection' && <NutritionLabel label="檢出限"><input inputMode="decimal" value={row.detectionLimit ?? ''} onChange={event => update(row.id, { detectionLimit: event.target.value })}/></NutritionLabel>}
            <label className="nutrition-checkbox"><input type="checkbox" checked={row.primary === true} onChange={event => update(row.id, { primary: event.target.checked })}/>{t('作為此成分的主要標示數值')}</label>
        </div></details><Button kind="text small" onClick={() => onChange(value.filter(item => item.id !== row.id))}>{t('移除營養素')}</Button></fieldset>)}
        <div className="nutrition-actions"><NutritionLabel label="新增營養素"><input value={entry} placeholder={t('蛋白質 20 g')} onChange={event => setEntry(event.target.value)} onKeyDown={event => { if (event.key === 'Enter') { if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return; event.preventDefault(); addEntry(); } }}/></NutritionLabel><Button disabled={!entry.trim()} onClick={addEntry}>{t('加入')}</Button></div>
        {entryError && <p className="error-box" role="alert">{t(entryError)}</p>}
    </>;
    return <section className="nutrition-fields">
        {quickMacros && <div className="nutrition-grid nutrition-macros">{macros.map(nutrient => {
            const row = value.find(item => item.nutrientId === nutrient.id);
            return <label className="field" key={nutrient.id}><span>{t(nutrient.name)} <small>{row?.unit || nutrient.unit}</small></span><input inputMode="decimal" value={row?.value ?? ''} onChange={event => {
                const amount = event.target.value, status = amount === '' ? 'unknown' : Number(amount) === 0 ? 'zero' : row && !['unknown', 'not_provided', 'below_detection', 'zero'].includes(row.status) ? row.status : 'label';
                if (row) update(row.id, { value: amount || null, status });
                else onChange([...value, { id: id(), nutrientId: nutrient.id, value: amount || null, unit: nutrient.unit, basis: nutrient.basis, status }]);
            }}/></label>;
        })}</div>}
        {quickMacros ? <details><summary>{c('其他營養素與標示', 'Other nutrients and label details', 'その他の栄養素と表示')}</summary>{detailedFields}</details> : detailedFields}
    </section>;
}
export function NutrientSummary({ totals, compact = false, targets, custom = [], dateCoverageComplete = true }: { totals: Record<string, NutrientTotal>; compact?: boolean; targets?: Record<string, DisplayNutritionTarget>; custom?: NutrientDefinition[]; dateCoverageComplete?: boolean }) {
    const [group, setGroup] = React.useState('all'), definitions = [...NUTRIENTS, ...custom];
    const selected = compact ? definitions.filter(row => ['energy', 'protein', 'carbohydrate', 'fat', 'fiber'].includes(row.id)) : definitions.filter(row => (group === 'all' || row.group === group) && (totals[row.id]?.amount != null || !!targets?.[row.id]));
    return <section className="nutrition-summary" aria-label={t('營養素明細')}>{!compact && <NutritionLabel label="營養素類別"><select value={group} onChange={event => setGroup(event.target.value)}>{[['all', '全部營養素'], ['energy', '熱量'], ['macro', '巨量營養素'], ['fatty_acid', '脂肪酸'], ['vitamin', '維生素'], ['mineral', '礦物質'], ['amino_acid', '胺基酸'], ['other', '其他成分']].map(([key, label]) => <option key={key} value={key}>{t(label)}</option>)}</select></NutritionLabel>}
        <div className="table-scroll"><table><thead><tr><th>{t('營養素')}</th><th>{t('已知攝取量')}</th>{targets && <th>{t('目標與差距')}</th>}</tr></thead><tbody>{selected.map(def => { const total = totals[def.id], target = targets?.[def.id], comparison = target ? compareNutritionTarget(total, target, dateCoverageComplete) : undefined; return <tr key={def.id}><th scope="row">{t(def.name)}</th><td>{nutrientNumber(total?.amount)} <small>{def.unit}</small>{total && !total.complete && total.amount !== null && <span className="nutrition-partial">{t('部分資料')}</span>}{total?.quantityRange?.low !== null && total?.quantityRange && <small className="nutrition-range" title={t('依保存的食材份量上下限計算。')}>{t('份量估算區間')} {nutrientNumber(total.quantityRange.low)}–{nutrientNumber(total.quantityRange.high)} {def.unit}{!total.quantityRange.complete && <> · {t('部分資料')}</>}</small>}</td>{targets && <td>{target ? <>{nutrientNumber(target.amount)} {target.unit}{comparison?.status === 'comparable' ? <>{comparison.progress !== null && <progress max={1} value={comparison.progress} aria-label={t(def.name) + ' ' + t('目標達成')}/>}<small>{t('差距')} {nutrientNumber(comparison.difference)} {target.unit}</small></> : <small>{comparison?.status === 'insufficient_date_coverage' ? c('日期紀錄不足，暫不比較目標', 'Some dates have no intake records; target comparison is unavailable', '摂取記録のない日があるため、目標とは比較できません') : comparison?.status === 'unit_mismatch' ? c('計量單位不同，暫不比較目標', 'Units differ; target comparison is unavailable', '単位が異なるため、目標とは比較できません') : c('營養素資料不足，暫不比較目標', 'Nutrient data is incomplete; target comparison is unavailable', '栄養素データが不足しているため、目標とは比較できません')}</small>}</> : '—'}</td>}</tr>; })}</tbody></table></div>
    </section>;
}
export function IngredientRetentionFields({ item, custom = [], sourceId, sourceVersion, onChange }: { item: MealIngredientInput; custom?: NutrientDefinition[]; sourceId: string; sourceVersion: string; onChange: (retention: MealIngredientInput['retention']) => void }) {
    const [selected, setSelected] = React.useState('vitamin_c'), definitions = [...NUTRIENTS, ...custom], value = item.retention || {}, cooked = ['cooked', 'prepared'].includes(item.food.state);
    const update = (nutrientId: string, patch: Partial<RetentionFactor>) => onChange({ ...value, [nutrientId]: { ...value[nutrientId], ...patch } });
    return <details><summary>{t('烹調營養保留率')}</summary>
        {Object.entries(value).map(([nutrientId, factor]) => <fieldset className="nutrition-nutrient-row" key={nutrientId}><legend>{t(definitions.find(row => row.id === nutrientId)?.name || nutrientId)}</legend><div className="nutrition-grid"><NutritionLabel label="保留比例（0–1）"><input inputMode="decimal" value={factor.factor} onChange={event => update(nutrientId, { factor: event.target.value })}/></NutritionLabel></div><Button onClick={() => { const next = { ...value }; delete next[nutrientId]; onChange(Object.keys(next).length ? next : undefined); }}>{t('移除保留率')}</Button></fieldset>)}
        {!cooked && <div className="nutrition-actions"><NutritionLabel label="營養素"><select value={selected} onChange={event => setSelected(event.target.value)}>{definitions.map(def => <option key={def.id} value={def.id}>{t(def.name)}</option>)}</select></NutritionLabel><Button disabled={!!value[selected]} onClick={() => onChange({ ...value, [selected]: { factor: '1', source: { provider: 'user', reference: sourceId, version: sourceVersion } } })}>{t('新增保留率')}</Button></div>}
    </details>;
}
export function FoodSource({ food, showBasis = true }: { food: FoodRevision; showBasis?: boolean }) {
    const provider = ({ usda: 'USDA', tfda: 'TFDA', nutrition5k: 'Nutrition5k' } as Record<string, string>)[food.source.provider];
    const estimate = food.source.provider === 'usda' && /(?:^|,)\s*(?:NFS|NS as to)\b/i.test(food.name) ? c('資料庫平均', 'Database average', 'データベースの平均値')
        : food.nutrients.some(nutrient => nutrient.status === 'estimated') ? c('估計營養', 'Estimated nutrients', '栄養量の推定値') : '';
    return <small className="muted">{[provider, showBasis ? food.basis.value + ' ' + food.basis.unit : '', showBasis && food.state === 'raw' ? t('生重') : showBasis && food.state === 'cooked' ? t('熟重') : '', estimate, food.source.provider === 'photo' && !food.nutrients.length ? c('營養值未填', 'Nutrition not entered', '栄養値未入力') : ''].filter(Boolean).join(' · ')}</small>;
}
