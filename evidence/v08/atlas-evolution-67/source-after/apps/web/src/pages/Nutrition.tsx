import * as React from 'react';
import { id, stableJson, type RecordRow } from '../../../../packages/domain/types.ts';
import { stableId } from '../../../../packages/domain/stable-id.ts';
import { NUTRIENTS, type NutrientDefinition, type NutrientMeasurement } from '../../../../packages/domain/nutrient-registry.ts';
import { allocateMealBatch, calculateMealNutrition, calculateNutritionTarget, calculateNutritionTargetPeriod, confirmMealRecognition, hashNutritionSnapshot, mealRecognitionIngredients, preserveConsumedMealAllocations, updateMealBatchFromRecord, validateFoodRevision, validateNutritionRecord, validateNutritionTarget, validateRecipeRevision, type FoodRevision, type FoodState, type MealAllocation, type MealBatch, type MealCalculationInput, type MealIngredientInput, type MealRecognitionDraft, type NutritionCalculationSnapshot, type NutritionRecord, type NutritionTargetRevision, type NutritionTargetRule, type QuantityUnit, type RecipeRevision } from '../../../../packages/domain/nutrition.ts';
import { Button, Empty, Heading, Icon } from '../components/ui.tsx';
import { FoodSource, NutrientFields, NutrientSummary, NutritionLabel, DiscardNutritionDraft, IngredientRetentionFields } from '../components/NutritionFields.tsx';
import { MediaAttachments } from '../components/MediaAttachments.tsx';
import { ActionMenu } from '../components/ActionMenu.tsx';
import { NutritionReferenceEditor, NutritionReferencePanel } from '../components/NutritionReferences.tsx';
import type { UIContext } from '../lib/context.ts';
import { records } from '../lib/context.ts';
import { dayMove } from '../lib/api.ts';
import { getPreferences, number, today } from '../lib/preferences.ts';
import { convertUnit, validTimezone } from '../../../../packages/domain/preferences.ts';
import { t } from '../lib/i18n.ts';
import { coachText as c } from '../lib/coach-copy.ts';
import { batchNutritionRecordId, currentClock, MEAL_SLOTS, mealSlotLabel, nutrientNumber, nutritionOccurredAt, nutritionSummary, snapshotRecipe, useNutritionDraft, useNutritionRecordDraft, useNutritionOwner } from '../lib/nutrition.ts';
import { uploadPendingMedia } from '../lib/media.ts';
import { autoSelectMealFoods, editMealFoodEnergy, recentMealFoods, selectMealFood, unmatchedMealIngredients } from '../lib/meal-review.ts';
import { confirmMealFoodIdentity, findMealIdentityFood, mealIdentityAttention, mealIdentityCorrections, mealIdentityReviews, mealRecognitionSaveVersion, type MealIdentityReviews } from '../lib/meal-identity-review.ts';
import { MealIdentityReview } from '../components/MealIdentityReview.tsx';
import { compareNutritionTarget } from '../lib/nutrition-target-display.ts';
import { foodDisplayName } from '../lib/nutrition-food-display.ts';
import {NutritionEnergy} from '../components/NutritionEnergy.tsx';
import {NutritionDayComplete} from '../components/NutritionDayComplete.tsx';
import {NutritionCheckIn} from '../components/NutritionCheckIn.tsx';
import { isMealTotalItem, mealTotalItem } from '../lib/meal-totals.ts';
import './Nutrition.css';

const QUANTITY_UNITS: QuantityUnit[] = ['g', 'kg', 'mg', 'ml', 'l', 'serving', 'item', 'portion'];
const foodStateLabel = (state: string) => ({ raw: '生重', cooked: '熟重', as_sold: '商品原狀', prepared: '已製備' }[state] || state);
const statusLabel = (status: string) => ({ consumed: '已攝取', planned: '待確認攝取', discarded: '已丟棄', cancelled: '已取消' }[status] || status);
function summaryNutrientNumber(value: string | null | undefined, nutrientId: string) {
    if (value === null || value === undefined) return '—';
    const amount = Number(value);
    return Number.isFinite(amount) ? number(amount, nutrientId === 'energy' ? 0 : 1) : value;
}
function mealDiaryIdentity(data: NutritionRecord) {
    const { items, portion } = data.calculation.input;
    const scale = portion ? Number(portion.numerator) / Number(portion.denominator) : 1;
    const ingredientItems = items.filter(item => !isMealTotalItem(item));
    const quantityLabel = (item: MealIngredientInput) => {
        const quantity = number(Number(item.quantity.value) * scale);
        const unit = item.quantity.unit === 'portion' ? item.food.portions?.find(portion => portion.id === item.quantity.portionId)?.name || t('份')
            : item.quantity.unit === 'serving' ? t('份') : item.quantity.unit === 'item' ? c('個', 'items', '個') : item.quantity.unit;
        return quantity + ' ' + unit;
    };
    const ingredients = ingredientItems.slice(0, 2).map(item => foodDisplayName(item.food) + ' ' + quantityLabel(item)).join(' · ') + (ingredientItems.length > 2 ? ' +' + (ingredientItems.length - 2) : '');
    const name = data.name.trim();
    const title = name && !['餐點', 'Meal', '食事', '照片餐點', 'Meal from photo', '写真からの食事'].includes(name) ? name : ingredients || t('餐點');
    const namedIngredient = ingredientItems.length === 1 && foodDisplayName(ingredientItems[0].food) === title;
    return { title, ingredients: title === ingredients || namedIngredient ? '' : ingredients, portion: namedIngredient ? quantityLabel(ingredientItems[0]) : '' };
}
const PORTION_FIELDS = [
    { key: 'itemGrams', label: '每個克數', units: ['item'] },
    { key: 'servingGrams', label: '每份克數', units: ['serving'] },
    { key: 'densityGramsPerMl', label: '密度（g/ml）', units: ['ml', 'l'] },
] as const;
function mealCalculation(input: MealCalculationInput) {
    try { return { value: calculateMealNutrition(input), error: '', code: '' }; }
    catch (error: any) { return { value: null, error: error.message, code: error.code }; }
}

export function FoodForm({ ctx, row, seed, onSaved }: { ctx: UIContext; row?: RecordRow; seed?: FoodRevision; onSaved?: (food: FoodRevision) => void | Promise<void> }) {
    const initial = (row?.data || seed) as FoodRevision | undefined, foodId = React.useRef(row?.id || id());
    const draft = useNutritionRecordDraft<FoodRevision>(ctx, 'nutrition:food:' + ctx.user.id + ':' + (row?.id || (seed ? seed.source.provider + ':' + seed.source.sourceId : 'new')), row, () => structuredClone(initial || { schemaVersion: 1, name: '', version: id(), foodType: 'ingredient', state: 'raw', basis: { value: '100', unit: 'g' }, nutrients: [], source: { provider: 'private', sourceId: foodId.current, version: '1' } }), foodId.current);
    const data = draft.value, setData = draft.setValue;
    const [saving, setSaving] = React.useState(false), [error, setError] = React.useState(''), active = useNutritionOwner(ctx), busy = React.useRef(false);
    if (!draft.ready) return <p role="status">{t(draft.error || '讀取本機草稿…')}</p>;
    return <form className="nutrition-form" onSubmit={async event => { event.preventDefault(); if (busy.current) return; busy.current = true; setSaving(true); setError(''); try { const version = id(), editable = { ...data }; if (!editable.brand?.trim()) delete editable.brand; if (!editable.barcode?.trim()) delete editable.barcode; const food = validateFoodRevision({ ...editable, version, source: { provider: 'private', sourceId: draft.entityId, version, ...(initial ? { raw: { previousProvider: initial.source.provider, previousSourceId: initial.source.sourceId, previousVersion: initial.source.version, origin: (initial.source.raw as any)?.origin || { provider: initial.source.provider, sourceId: initial.source.sourceId, version: initial.source.version, ...(initial.source.reference ? { reference: initial.source.reference } : {}) } } } : {}) } }); const saved = await draft.write('foods', food, draft.entityId, false, draft.sourceRevision); await draft.clear(); if (!active()) return; ctx.toast(t('食品已保存於本機')); if (onSaved) await onSaved(saved.data as FoodRevision); else ctx.close(); } catch (error: any) { if (active()) setError(error.message); } finally { busy.current = false; if (active()) setSaving(false); } }}>
        <fieldset disabled={saving || draft.committed}><div className="nutrition-grid"><NutritionLabel label="食品名稱"><input required value={data.name} onChange={event => setData({ ...data, name: event.target.value })}/></NutritionLabel><NutritionLabel label="品牌"><input value={data.brand || ''} onChange={event => setData({ ...data, brand: event.target.value })}/></NutritionLabel><NutritionLabel label="食物類型"><select value={data.foodType} onChange={event => setData({ ...data, foodType: event.target.value as FoodRevision['foodType'] })}>{[['ingredient', '食材'], ['dish', '料理'], ['branded', '品牌商品'], ['drink', '飲品']].map(([key, label]) => <option key={key} value={key}>{t(label)}</option>)}</select></NutritionLabel><NutritionLabel label="生熟狀態"><select value={data.state} onChange={event => setData({ ...data, state: event.target.value as FoodState })}>{['raw', 'cooked', 'as_sold', 'prepared'].map(value => <option key={value} value={value}>{t(foodStateLabel(value))}</option>)}</select></NutritionLabel><NutritionLabel label="營養標示基準數量"><input required inputMode="decimal" value={data.basis.value} onChange={event => setData({ ...data, basis: { ...data.basis, value: event.target.value } })}/></NutritionLabel><NutritionLabel label="標示基準單位"><select value={data.basis.unit} onChange={event => setData({ ...data, basis: { value: data.basis.value, unit: event.target.value as QuantityUnit } })}>{QUANTITY_UNITS.filter(unit => unit !== 'portion').map(unit => <option key={unit}>{unit}</option>)}</select></NutritionLabel></div>
        <NutrientFields quickMacros value={data.nutrients} custom={data.customNutrients} onChange={nutrients => setData(previous => ({ ...previous, nutrients }))} onCustomChange={customNutrients => setData(previous => ({ ...previous, customNutrients }))}/>
        <details><summary>{t('條碼與份量換算')}</summary><div className="nutrition-grid"><NutritionLabel label="條碼"><input value={data.barcode || ''} onChange={event => setData({ ...data, barcode: event.target.value })}/></NutritionLabel>{[['servingGrams', '每份克數'], ['itemGrams', '每個克數'], ['densityGramsPerMl', '密度（g/ml）']].map(([key, label]) => <NutritionLabel key={key} label={label}><input inputMode="decimal" value={(data as any)[key] ?? ''} onChange={event => { const next = { ...data }; if (event.target.value) (next as any)[key] = event.target.value; else delete (next as any)[key]; setData(next); }}/></NutritionLabel>)}</div>
            {(data.portions || []).map((portion, i) => <div className="nutrition-grid" key={portion.id}><NutritionLabel label="自訂份量名稱"><input value={portion.name} onChange={event => setData({ ...data, portions: data.portions!.map((item, index) => index === i ? { ...item, name: event.target.value } : item) })}/></NutritionLabel><NutritionLabel label="份量克數"><input inputMode="decimal" value={portion.grams} onChange={event => setData({ ...data, portions: data.portions!.map((item, index) => index === i ? { ...item, grams: event.target.value } : item) })}/></NutritionLabel><Button onClick={() => setData({ ...data, portions: data.portions!.filter((_, index) => index !== i) })}>{t('移除份量')}</Button></div>)}<Button onClick={() => setData({ ...data, portions: [...data.portions || [], { id: id(), name: '', grams: '' }] })}>{t('新增自訂份量')}</Button>
        </details><NutritionLabel label="備註"><textarea value={data.note || ''} onChange={event => setData({ ...data, note: event.target.value })}/></NutritionLabel></fieldset>
        {(error || draft.error) && <p role="alert" className="error-box">{t(error || draft.error)}</p>}<div className="nutrition-actions sticky"><DiscardNutritionDraft ctx={ctx} clear={draft.clear} disabled={saving}/><Button onClick={ctx.close} disabled={saving}>{t('取消')}</Button><Button type="submit" kind="primary" disabled={saving}>{t(saving ? '儲存中…' : row ? '儲存' : '儲存')}</Button></div>
    </form>;
}

export function FoodSearch({ ctx, onSelect, onClose, initialQuery = '' }: { ctx: UIContext; onSelect: (food: FoodRevision) => void; onClose: () => void; initialQuery?: string }) {
    const [query, setQuery] = React.useState(initialQuery), [source, setSource] = React.useState('all'), [remote, setRemote] = React.useState<FoodRevision[]>([]), [searching, setSearching] = React.useState(false), [error, setError] = React.useState(''), [creating, setCreating] = React.useState(false), active = useNutritionOwner(ctx);
    const recent = React.useMemo(() => recentMealFoods(ctx.rows, ctx.user.id), [ctx.rows, ctx.user.id]);
    const showRecent = !query.trim() && recent.length > 0;
    const available = records(ctx, 'foods').map(row => row.data as FoodRevision).filter(food => !query || `${food.name} ${foodDisplayName(food)} ${food.brand || ''} ${food.barcode || ''}`.toLocaleLowerCase().includes(query.toLocaleLowerCase()));
    React.useEffect(() => {
        const controller = new AbortController(); setRemote([]); setError(''); setSearching(false);
        const term = query.trim();
        if (!navigator.onLine || (term.length < 2 && !/\p{Script=Han}/u.test(term))) return;
        const timeout = setTimeout(() => {
            setSearching(true);
            ctx.api.request('/v1/nutrition/foods/search?query=' + encodeURIComponent(term) + '&source=' + source, 'GET', undefined, { signal: controller.signal }).then(result => {
                if (controller.signal.aborted || !active()) return;
                setRemote((result.foods || []).slice(0, 100));
            }).catch(error => { if (!controller.signal.aborted && active()) setError(error.message); }).finally(() => { if (!controller.signal.aborted && active()) setSearching(false); });
        }, 350);
        return () => { controller.abort(); clearTimeout(timeout); };
    }, [query, source, ctx.repo]);
    const all = [...available, ...remote].filter(food => !showRecent || !recent.slice(0, 8).some(item => item.food.source.provider === food.source.provider && item.food.source.sourceId === food.source.sourceId && item.food.state === food.state)).filter((food, index, foods) => foods.findIndex(item => item.source.provider === food.source.provider && item.source.sourceId === food.source.sourceId && item.version === food.version) === index);
    if (creating) {
        const returnToSearch = () => setCreating(false);
        return <><Button onClick={returnToSearch}>{t('返回搜尋')}</Button><FoodForm ctx={{ ...ctx, close: returnToSearch }} onSaved={onSelect}/></>;
    }
    return <section className="nutrition-food-search"><div className="nutrition-actions"><Button onClick={onClose}>{t('返回餐點')}</Button><Button onClick={() => setCreating(true)}>{t('建立私人食材')}</Button></div><NutritionLabel label="搜尋食品或條碼"><input autoFocus type="search" value={query} onChange={event => { setSource('all'); setQuery(event.target.value); }}/></NutritionLabel>
        <label className="btn">{t('拍攝條碼')}<input className="nutrition-file-input" type="file" accept="image/*" capture="environment" onChange={async event => { const file = event.target.files?.[0]; event.target.value = ''; if (!file) return; const BarcodeDetector = (globalThis as any).BarcodeDetector; if (!BarcodeDetector) { setError(t('此裝置請輸入商品條碼，或使用營養標示辨識。')); return; } try { const bitmap = await createImageBitmap(file); try { const result = await new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128'] }).detect(bitmap); if (active()) { if (!result[0]?.rawValue) throw Error(t('沒有辨識到條碼，請重新拍攝或輸入數字。')); setSource('barcode'); setQuery(result[0].rawValue); } } finally { bitmap.close(); } } catch (error: any) { if (active()) setError(error.message); } }}/></label>
        {!navigator.onLine && <p role="status" className="muted">{t('離線搜尋已保存的食品。')}</p>}{searching && <p role="status">{t('搜尋食品資料庫…')}</p>}{error && <p role="alert" className="error-box">{t(error)}</p>}<div className="nutrition-search-results">{showRecent && <section className="nutrition-recent-foods" aria-label={c('最近食材', 'Recent foods', '最近の食材')}><h3>{c('最近食材', 'Recent foods', '最近の食材')}</h3>{recent.slice(0, 8).map((item, index) => {
            const unit = item.quantity.unit === 'item' ? c('個', 'items', '個') : item.quantity.unit === 'serving' ? t('份') : item.quantity.unit === 'portion' ? item.food.portions?.find(portion => portion.id === item.quantity.portionId)?.name || t('份') : item.quantity.unit;
            return <button type="button" className="nutrition-food-result nutrition-recent-food" key={index} onClick={() => onSelect(structuredClone(item.food))}><strong>{foodDisplayName(item.food)}</strong><span>{number(Number(item.quantity.value))} {unit}{item.quantity.unit === 'item' && item.food.itemGrams && <> · {number(Number(item.food.itemGrams))} g/{c('個', 'item', '個')}</>}</span></button>;
        })}</section>}{all.slice(0, 100).map((food, index) => <button type="button" className="nutrition-food-result" key={food.source.provider + food.source.sourceId + index} onClick={() => onSelect(structuredClone(food))}><strong>{foodDisplayName(food)}</strong>{food.brand && <span>{food.brand}</span>}<FoodSource food={food}/></button>)}{!all.length && !showRecent && !searching && !error && <p className="muted">{t(query ? '沒有符合的食品，可建立私人食材。' : '輸入食品名稱或選擇已保存的食材。')}</p>}</div>
    </section>;
}

interface MealDraftState {
    entityId: string; confirmationId: string; version: string; name: string; date: string; time: string; timezone: string; slot: string; customSlot: string; status: NutritionRecord['status']; note: string;
    sourceRevision: number; recognitionRevision: number; parentBatchRevision: number; portion?: MealCalculationInput['portion']; items: MealIngredientInput[]; customNutrients?: NutrientDefinition[]; conversionRules?: MealCalculationInput['conversionRules']; attachmentIds: string[];
    entryMode?: 'ingredients' | 'totals'; manualNutrients?: NutrientMeasurement[];
    identityReviews?: MealIdentityReviews;
    recognitionRow?: RecordRow; photoDraftKey?: string; photoReview?: { requestId: string; attachmentIds: string[] };
    yieldGrams: string; servings: string; allocations: MealAllocation[]; unmatched: MealRecognitionDraft['items'];
}
export function mealDraftKeys(ownerId: string, mode: 'meal' | 'recipe' | 'batch', date: string, rowId?: string, recognitionId?: string, recipeVersion?: string) {
    const legacyKey = 'nutrition:draft:' + ownerId + ':' + mode + ':' + (recognitionId ? (rowId || 'new') + ':recognition:' + recognitionId : rowId || (recipeVersion ? 'recipe:' + recipeVersion : 'new'));
    return { legacyKey, key: rowId || recognitionId || mode === 'recipe' ? legacyKey : legacyKey + ':date:' + date };
}

export function MealForm({ ctx, row, recipe, recognition: initialRecognition, recognitionRow: initialRecognitionRow, initialDate = today(), mode = 'meal', recoveryKey, photoDraftKey, confirmConsumption = false, focusNote = false }: { ctx: UIContext; row?: RecordRow; recipe?: RecipeRevision; recognition?: MealRecognitionDraft; recognitionRow?: RecordRow; initialDate?: string; mode?: 'meal' | 'recipe' | 'batch'; recoveryKey?: string; photoDraftKey?: string; confirmConsumption?: boolean; focusNote?: boolean }) {
    const base = row?.data as any, baseCalculation = base?.calculation as NutritionCalculationSnapshot | undefined;
    const startingItems: MealIngredientInput[] = baseCalculation?.input.items || base?.ingredients || recipe?.ingredients || [];
    const startingManual = mode === 'meal' && startingItems.length === 1 && isMealTotalItem(startingItems[0]) ? startingItems[0] : undefined;
    const linkedRecognitionRow = initialRecognitionRow || ctx.rows.find(source => source.kind === 'meal_recognitions' && !source.deletedAt && source.id === base?.recognitionId);
    const keys = mealDraftKeys(ctx.user.id, mode, initialDate, row?.id, initialRecognitionRow?.id, recipe?.version);
    const { legacyKey } = keys, key = recoveryKey || keys.key;
    const initialId = React.useMemo(() => row?.id || id(), [ctx.repo, ctx.user.id, ctx.privacyGeneration, key]);
    const recoveryScope = React.useMemo(() => ({}), [ctx.repo, ctx.user.id, ctx.privacyGeneration, key]);
    const activeDraftOwner = useNutritionOwner(ctx);
    const [olderDraft, setOlderDraft] = React.useState<{ scope: object; value?: MealDraftState; error?: string } | null>(null);
    React.useEffect(() => {
        let alive = true;
        setOlderDraft(null);
        if (key === legacyKey) return;
        ctx.repo.meta<MealDraftState | null>(legacyKey).then(value => {
            if (alive && activeDraftOwner() && value && !ctx.rows.some(row => row.id === value.entityId)) setOlderDraft({ scope: recoveryScope, value });
        }).catch(() => {
            if (alive && activeDraftOwner()) setOlderDraft({ scope: recoveryScope, error: c('無法讀取舊草稿，請重新開啟。', 'Could not load the older draft. Reopen to retry.', '以前の下書きを読み込めません。開き直してください。') });
        });
        return () => { alive = false; };
    }, [recoveryScope]);
    const recoverable = olderDraft?.scope === recoveryScope ? olderDraft : null;
    const recoveredDraft = recoverable?.value;
    const startingCalculation = initialRecognition ? initialRecognition.calculation : baseCalculation, startingPortion = initialRecognition ? initialRecognition.calculation?.input.portion : baseCalculation?.input.portion || base?.portion || recipe?.portion;
    const draft = useNutritionDraft<MealDraftState>(ctx, key, () => ({ entityId: initialId, ...(photoDraftKey ? { photoDraftKey } : {}), sourceRevision: initialRecognition?.targetRecordRevision || row?.revision || 0, recognitionRevision: linkedRecognitionRow?.revision || 0, parentBatchRevision: ctx.rows.find(parent => parent.kind === 'meal_batches' && !parent.deletedAt && parent.id === base?.batchId)?.revision || 0, ...(startingPortion ? { portion: startingPortion } : {}), confirmationId: id(), version: id(), name: base?.name || recipe?.name || (initialRecognition ? t('照片餐點') : ''), date: base?.date || initialDate, time: currentClock(base?.occurredAt, base?.timezone), timezone: base?.timezone || getPreferences().timezone,
        slot: MEAL_SLOTS.some(([key]) => key === base?.mealSlot) ? base.mealSlot : base?.mealSlot ? 'custom' : 'lunch', customSlot: base?.mealSlot || '', status: base?.status || 'consumed', note: base?.note || '',
        entryMode: mode === 'meal' && !initialRecognition && (startingManual || !startingItems.length) ? 'totals' : 'ingredients', manualNutrients: structuredClone(startingManual?.food.nutrients || []),
        items: structuredClone(initialRecognition ? mealRecognitionIngredients(initialRecognition) : startingManual ? [] : startingItems),
        ...((startingCalculation?.input.customNutrients || (!initialRecognition && (base?.customNutrients || recipe?.customNutrients))) ? { customNutrients: startingCalculation?.input.customNutrients || base?.customNutrients || recipe?.customNutrients } : {}),
        ...((startingCalculation?.input.conversionRules || (!initialRecognition && (base?.conversionRules || recipe?.conversionRules))) ? { conversionRules: startingCalculation?.input.conversionRules || base?.conversionRules || recipe?.conversionRules } : {}),
        attachmentIds: [...new Set([...(base?.attachmentIds || []), ...(initialRecognition?.attachmentIds || []), ...ctx.rows.filter(link => link.kind === 'media_links' && !link.deletedAt && link.data.targetKind === 'nutrition_records' && link.data.targetId === row?.id).map(link => link.data.mediaId)])] as string[], yieldGrams: String(base?.yieldGrams || recipe?.yieldGrams || ''), servings: String(base?.servings || recipe?.servings || ''), allocations: base?.allocations ? preserveConsumedMealAllocations(base, base, ctx.rows.filter(child => child.kind === 'nutrition_records' && !child.deletedAt && child.data.batchId === row?.id).map(child => child.data as NutritionRecord)).allocations : [], unmatched: initialRecognition ? unmatchedMealIngredients(initialRecognition.items, mealRecognitionIngredients(initialRecognition)) : [] }));
    const data = draft.value, status = confirmConsumption ? 'consumed' : data.status;
    const [noteFocused, setNoteFocused] = React.useState(focusNote);
    const noteRef = React.useRef<HTMLTextAreaElement>(null), formRef = React.useRef<HTMLFormElement>(null);
    const [openedAt] = React.useState(() => new Date().toISOString());
    const time = React.useMemo(() => {
        if (!confirmConsumption || data.status === 'consumed') return data.time;
        return validTimezone(data.timezone) ? currentClock(openedAt, data.timezone) : '';
    }, [confirmConsumption, data.status, data.time, data.timezone, openedAt]);
    const unmatched = unmatchedMealIngredients(data.unmatched, data.items), change = (patch: Partial<MealDraftState>) => draft.setValue(value => ({ ...value, ...patch }));
    const recognitionRow = data.recognitionRow || linkedRecognitionRow, recognition = (recognitionRow?.data as MealRecognitionDraft | undefined) || initialRecognition;
    const identityReviews = mealIdentityReviews(recognition, data.items, data.identityReviews);
    const identityAttention = mealIdentityAttention(recognition, data.items, identityReviews);
    const latestDraft = React.useRef(data); latestDraft.current = data;
    const startPhotoReview = async (rows: RecordRow[]) => {
        const attachmentIds = rows.filter(row => row.data.mediaType === 'image').map(row => row.id);
        if (!attachmentIds.length) return;
        await draft.persist({ ...latestDraft.current, attachmentIds: [...new Set([...latestDraft.current.attachmentIds, ...attachmentIds])], photoReview: { requestId: id(), attachmentIds } });
    };
    const applyRecognition = async (result: RecordRow) => {
        const recognized = result.data as MealRecognitionDraft, items = mealRecognitionIngredients(recognized), input = recognized.calculation?.input;
        const next = { ...latestDraft.current, ...(latestDraft.current.photoReview ? { photoDraftKey: key + ':photo:' + latestDraft.current.photoReview.requestId } : {}), recognitionRow: result, recognitionRevision: result.revision, version: id(), confirmationId: id(), items, identityReviews: {}, unmatched: unmatchedMealIngredients(recognized.items, items), attachmentIds: [...new Set([...latestDraft.current.attachmentIds, ...recognized.attachmentIds])] };
        delete next.photoReview; delete next.portion; delete next.customNutrients; delete next.conversionRules;
        if (input?.portion) next.portion = input.portion;
        if (input?.customNutrients) next.customNutrients = input.customNutrients;
        if (input?.conversionRules) next.conversionRules = input.conversionRules;
        await draft.persist(next);
    };
    const [search, setSearch] = React.useState<string | null>(null), [searchQuery, setSearchQuery] = React.useState<string | null>(null), [saving, setSaving] = React.useState(false), [mediaSaving, setMediaSaving] = React.useState(false), [error, setError] = React.useState(''), busy = React.useRef(false), mediaBusy = React.useRef(false), active = useNutritionOwner(ctx);
    React.useLayoutEffect(() => {
        if (!draft.ready || search !== null || data.photoReview) return;
        formRef.current?.closest('.modal-content')?.scrollTo(0, 0);
        formRef.current?.closest('.modal')?.scrollTo(0, 0);
        if (noteFocused) noteRef.current?.focus({ preventScroll: true });
    }, [noteFocused, draft.ready, search, !!data.photoReview]);
    const mediaBusyChange = (value: boolean) => { mediaBusy.current = value; setMediaSaving(value); };
    const [matching, setMatching] = React.useState(false), [identityBusy, setIdentityBusy] = React.useState<string | null>(null);
    const identityRequest = React.useRef<AbortController | null>(null);
    React.useEffect(() => () => identityRequest.current?.abort(), []);
    const recentFoods = React.useMemo(() => recentMealFoods(ctx.rows, ctx.user.id), [ctx.rows, ctx.user.id]);
    const chooseFood = (itemId: string, food: FoodRevision) => draft.setValue(current => ({
        ...current, ...selectMealFood(current, itemId, food, recentFoods),
        identityReviews: recognition?.items.some(item => item.id === itemId)
            ? confirmMealFoodIdentity(mealIdentityReviews(recognition, current.items, current.identityReviews), itemId, recognition.items.find(item => item.id === itemId)!.name)
            : current.identityReviews,
    }));
    const chooseIdentityCandidate = async (itemId: string, name: string) => {
        if (identityRequest.current) return;
        const controller = new AbortController(); identityRequest.current = controller; setIdentityBusy(itemId); setError('');
        try {
            const source = recognition?.items.find(item => item.id === itemId);
            const food = await findMealIdentityFood(name, source?.state, [...records(ctx, 'foods').map(row => row.data as FoodRevision), ...data.items.map(item => item.food)], async query => {
                if (!navigator.onLine) return [];
                const result = await ctx.api.request('/v1/nutrition/foods/search?source=all&query=' + encodeURIComponent(query), 'GET', undefined, { signal: controller.signal });
                return result.foods || [];
            });
            if (controller.signal.aborted || !active()) return;
            if (food) chooseFood(itemId, food);
            else { setSearchQuery(name); setSearch(itemId); }
        } catch (cause: any) {
            if (!controller.signal.aborted && active()) { setSearchQuery(name); setSearch(itemId); }
        } finally {
            if (identityRequest.current === controller) identityRequest.current = null;
            if (active()) setIdentityBusy(null);
        }
    };
    React.useEffect(() => {
        if (!draft.ready || !recognition || !unmatched.length) { setMatching(false); return; }
        const controller = new AbortController(); setMatching(true);
        const originalIds = new Set(unmatched.map(item => item.id));
        void autoSelectMealFoods({ items: data.items, unmatched }, recognitionRow?.id || data.entityId, data.version, records(ctx, 'foods').map(row => row.data as FoodRevision), async query => {
            if (!navigator.onLine) return [];
            const result = await ctx.api.request('/v1/nutrition/foods/search?source=tfda&query=' + encodeURIComponent(query), 'GET', undefined, { signal: controller.signal });
            return result.foods || [];
        }).then(review => {
            if (controller.signal.aborted || !active()) return;
            draft.setValue(current => {
                const pending = new Set(unmatchedMealIngredients(current.unmatched, current.items).map(item => item.id));
                const items = [...current.items, ...review.items.filter(item => originalIds.has(item.id) && pending.has(item.id))];
                return { ...current, items, unmatched: unmatchedMealIngredients(current.unmatched, items) };
            });
        }).catch(failure => { if (!controller.signal.aborted && active()) setError(failure.message); }).finally(() => { if (!controller.signal.aborted && active()) setMatching(false); });
        return () => controller.abort();
    }, [draft.ready, recognitionRow?.id, ctx.repo]);
    const totalsMode = mode === 'meal' && data.entryMode === 'totals' && !recognition;
    const calculation = React.useMemo(() => mealCalculation({
        items: totalsMode ? [mealTotalItem(data.entityId, data.version, data.name.trim() || t('餐點'), data.manualNutrients || [], startingManual)] : data.items,
        ...(!totalsMode && data.portion ? { portion: data.portion } : {}), ...(data.customNutrients ? { customNutrients: data.customNutrients } : {}), ...(data.conversionRules ? { conversionRules: data.conversionRules } : {}),
    }), [totalsMode, data.items, data.manualNutrients, data.name, data.version, data.portion, data.customNutrients, data.conversionRules]);
    const hasMealInput = !totalsMode || (data.manualNutrients || []).some(item => item.value !== null && item.value !== '');

    const ingredientCalculations = React.useMemo(() => data.items.map(item => mealCalculation({ items: [item], ...(data.customNutrients ? { customNutrients: data.customNutrients } : {}), ...(data.conversionRules ? { conversionRules: data.conversionRules } : {}) })), [data.items, data.customNutrients, data.conversionRules]);
    const batch = React.useMemo(() => { if (mode !== 'batch' || !calculation.value) return null; try { return { value: allocateMealBatch({ schemaVersion: 1, name: data.name || t('批次料理'), date: data.date, timezone: data.timezone, calculation: calculation.value, ...(data.yieldGrams ? { yieldGrams: data.yieldGrams } : {}), ...(data.servings ? { servings: data.servings } : {}), allocations: data.allocations }), error: '' }; } catch (error: any) { return { value: null, error: error.message }; } }, [mode, calculation.value, data.allocations, data.yieldGrams, data.servings, data.date, data.timezone, data.name]);
    const itemChange = (itemId: string, patch: Partial<MealIngredientInput>) => change({ items: data.items.map(item => { if (item.id !== itemId) return item; const next = { ...item, ...patch }; if (patch.quantity) { delete next.quantityEstimate; next.inputMethod = 'manual'; } return next; }) });
    const submit = async () => {
        if (busy.current || mediaBusy.current || matching || identityBusy || !draft.ready || !calculation.value || !hasMealInput || unmatched.length || batch?.error) return; busy.current = true; setSaving(true); setError('');
        try {
            if (recognition?.status !== 'confirmed' && recognition?.targetRecordId && (data.entityId !== recognition.targetRecordId || data.sourceRevision !== recognition.targetRecordRevision)) throw Error(t('原始餐點已變更，請重新開啟並建立新的辨識版本。'));
            const snapshot = calculation.value, name = data.name.trim() || t('餐點');
            if (mode === 'recipe') {
                const recipe = validateRecipeRevision({ ...snapshotRecipe(snapshot, name), version: data.version, ...(data.yieldGrams ? { yieldGrams: data.yieldGrams } : {}), ...(data.servings ? { servings: data.servings } : {}), note: data.note });
                await draft.write('recipes', recipe, data.entityId, false, data.sourceRevision);
            } else if (mode === 'batch') {
                if (!ctx.writeBatch) throw Error(t('批次寫入尚未就緒，請重新開啟。'));
                const existingMeals = ctx.rows.filter(child => child.kind === 'nutrition_records' && !child.deletedAt && child.data.batchId === data.entityId);
                const mealBatch = preserveConsumedMealAllocations({ schemaVersion: 1, name, date: data.date, timezone: data.timezone, calculation: snapshot, allocations: data.allocations, ...(data.yieldGrams ? { yieldGrams: data.yieldGrams } : {}), ...(data.servings ? { servings: data.servings } : {}), note: data.note }, row?.data as MealBatch | undefined, existingMeals.map(child => child.data as NutritionRecord));
                const allocation = allocateMealBatch(mealBatch);
                const entries: Parameters<NonNullable<UIContext['writeBatch']>>[0] = [{ kind: 'meal_batches', entityId: data.entityId, data: mealBatch, expectedRevision: data.sourceRevision }];
                for (const part of allocation.allocations) { const entityId = batchNutritionRecordId(data.entityId, part.id), existing = ctx.rows.find(row => row.id === entityId); if (existing?.data.status === 'consumed' && !existing.deletedAt || existing?.deletedAt && part.status === 'cancelled') continue; const meal: NutritionRecord = { ...(existing?.data as NutritionRecord | undefined), schemaVersion: 1, name, status: part.status, date: part.date, timezone: data.timezone, mealSlot: part.mealSlot, calculation: part.calculation, batchId: data.entityId, allocationId: part.id, ...(part.consumedAt ? { occurredAt: part.consumedAt } : {}), note: part.note || data.note }; if (part.status !== 'consumed') delete meal.occurredAt; entries.push({ kind: 'nutrition_records', entityId, data: validateNutritionRecord(meal), expectedRevision: existing?.revision || 0 }); }
                for (const existing of ctx.rows.filter(row => row.kind === 'nutrition_records' && !row.deletedAt && row.data.batchId === data.entityId && row.data.status !== 'consumed' && !mealBatch.allocations.some(part => part.id === row.data.allocationId))) entries.push({ kind: 'nutrition_records', entityId: existing.id, data: { ...existing.data, status: 'cancelled' }, expectedRevision: existing.revision });
                await draft.writeBatch(entries);
            } else {
                const occurredAt = status === 'consumed' ? nutritionOccurredAt(data.date, time, data.timezone) : undefined;
                const recognitionVersion = recognition && recognitionRow ? mealRecognitionSaveVersion(recognition, { id: recognitionRow.id, revision: data.recognitionRevision, recordId: data.entityId, recordRevision: data.sourceRevision, draftVersion: data.version }) : undefined;
                const record = validateNutritionRecord({ ...(base?.batchId ? { batchId: base.batchId, allocationId: base.allocationId } : {}), schemaVersion: 1, name, date: data.date, timezone: data.timezone, status, mealSlot: data.slot === 'custom' ? data.customSlot : data.slot, ...(occurredAt ? { occurredAt } : {}), calculation: snapshot, attachmentIds: data.attachmentIds, note: data.note, ...(recognitionVersion ? { recognitionId: recognitionVersion.entityId } : base?.recognitionId ? { recognitionId: base.recognitionId } : {}) });
                const removedLinks = ctx.rows.filter(link => link.kind === 'media_links' && !link.deletedAt && link.data.targetKind === 'nutrition_records' && link.data.targetId === data.entityId && !data.attachmentIds.includes(link.data.mediaId)).map(link => ({ kind: 'media_links' as const, entityId: link.id, data: {}, remove: true, expectedRevision: link.revision }));
                const dependentEntries: Parameters<NonNullable<UIContext['writeBatch']>>[0] = [...removedLinks];
                if (record.batchId) { const parent = ctx.rows.find(parent => parent.kind === 'meal_batches' && !parent.deletedAt && parent.id === record.batchId); if (!parent) throw Error(t('找不到餐點原有的分餐，請重新開啟料理。')); dependentEntries.push({ kind: 'meal_batches', entityId: parent.id, data: updateMealBatchFromRecord(parent.data as MealBatch, record), expectedRevision: data.parentBatchRevision }); }
                if (recognition && recognitionRow && recognitionVersion) {
                    if (!ctx.writeBatch) throw Error(t('批次寫入尚未就緒，請重新開啟。'));
                    const at = new Date().toISOString(), corrections = [...recognition.corrections, ...recognition.items.filter(item => !data.items.some(current => current.id === item.id)).map(item => ({ itemId: item.id, field: 'removed_ingredient', before: item, after: null, at })), ...data.items.flatMap(item => { const original = recognition.items.find(row => row.id === item.id); const after = { quantity: item.quantity, food: item.food, cookingMethod: item.cookingMethod || '' }; return stableJson(original || null) === stableJson(after) ? [] : [{ itemId: item.id, field: 'confirmed_ingredient', before: original || null, after, at }]; }), ...mealIdentityCorrections(identityReviews, recognition, data.items, at)];
                    const pending: MealRecognitionDraft = { ...recognition, ...recognitionVersion.target, status: 'ready', version: data.version, calculation: snapshot, corrections, items: data.items.map(item => ({ ...(recognition.items.find(row => row.id === item.id) || { id: item.id, name: item.food.name }), name: item.food.name, selectedFood: item.food })) };
                    delete pending.confirmation;
                    const confirmed = await confirmMealRecognition(pending, { version: data.version, calculationHash: await hashNutritionSnapshot(snapshot), operationId: data.confirmationId, confirmedAt: at });
                    await draft.writeBatch([{ kind: 'meal_recognitions', entityId: recognitionVersion.entityId, data: confirmed, expectedRevision: recognitionVersion.expectedRevision }, { kind: 'nutrition_records', entityId: data.entityId, data: record, expectedRevision: data.sourceRevision }, ...dependentEntries]);
                } else if (dependentEntries.length && ctx.writeBatch) await draft.writeBatch([{ kind: 'nutrition_records', entityId: data.entityId, data: record, expectedRevision: data.sourceRevision }, ...dependentEntries]);
                else if (dependentEntries.length) throw Error(t('批次寫入尚未就緒，請重新開啟。'));
                else await draft.write('nutrition_records', record, data.entityId, false, data.sourceRevision);
            }
            if (data.photoDraftKey) await ctx.repo.meta(data.photoDraftKey, null, ctx.privacyGeneration || 0);
            await draft.clear(); if (active()) { ctx.toast(t('已保存於本機')); ctx.close(); if (mode === 'meal' && !row && recipe) ctx.goto('/nutrition?date=' + data.date); }
        } catch (error: any) { if (active()) setError(error.message); }
        finally { busy.current = false; if (active()) setSaving(false); }
    };
    if (!draft.ready) return <p role={draft.error ? 'alert' : 'status'}>{t(draft.error || '讀取本機草稿…')}</p>;
    if (data.photoReview) return <MealPhotoForm ctx={ctx} targetRow={row} initialDate={data.date} initialAttachmentIds={data.photoReview.attachmentIds} initialText={data.note} draftKey={key + ':photo:' + data.photoReview.requestId} autoStart onRecognized={applyRecognition} onBack={() => { const next = { ...latestDraft.current }; delete next.photoReview; draft.setValue(next); }}/>;
    if (search !== null) return <FoodSearch ctx={ctx} initialQuery={searchQuery ?? data.unmatched.find(item => item.id === search)?.name ?? data.items.find(item => item.id === search)?.food.name ?? ''} onClose={() => { setSearch(null); setSearchQuery(null); }} onSelect={food => { chooseFood(search, food); setSearch(null); setSearchQuery(null); }}/ >;
    const mealFields = <><div className={"nutrition-grid" + (mode === 'meal' ? ' meal-primary-fields' : '')}>
        <NutritionLabel label={mode === 'recipe' ? '食譜名稱' : '餐點名稱'}><input value={data.name} onChange={event => change({ name: event.target.value })}/></NutritionLabel>
        {mode !== 'recipe' && <NutritionLabel label="日期"><input type="date" required readOnly={!row && !recipe && !recognitionRow && !recoveryKey && mode === 'meal'} value={data.date} onChange={event => change({ date: event.target.value })}/></NutritionLabel>}
        {mode === 'meal' && <><NutritionLabel label="餐次"><select value={data.slot} onChange={event => change({ slot: event.target.value })}>{MEAL_SLOTS.map(([key, label]) => <option key={key} value={key}>{t(label)}</option>)}</select></NutritionLabel>{data.slot === 'custom' && <NutritionLabel label="自訂餐次名稱"><input required value={data.customSlot} onChange={event => change({ customSlot: event.target.value })}/></NutritionLabel>}</>}
    </div>
    {mode !== 'recipe' && <details data-meal-settings onInvalidCapture={event => { event.currentTarget.open = true; }}><summary>{mode === 'meal' ? <>{time} · {t(statusLabel(status))} · {c('時間設定', 'Time settings', '時刻の設定')}{draft.restored && <> · <span role="status">{c('已恢復草稿', 'Draft restored', '下書きを復元しました')}</span></>}</> : t('時間設定')}</summary><div className="nutrition-grid">
        {mode === 'meal' && <>{!confirmConsumption && <NutritionLabel label="攝取狀態"><select value={data.status} onChange={event => change({ status: event.target.value as NutritionRecord['status'] })}>{['consumed', 'planned', 'discarded', 'cancelled'].map(status => <option key={status} value={status}>{t(statusLabel(status))}</option>)}</select></NutritionLabel>}{status === 'consumed' && <NutritionLabel label="攝取時間"><input type="time" value={time} onChange={event => change({ time: event.target.value, status })}/></NutritionLabel>}</>}
        <NutritionLabel label="時區"><input required value={data.timezone} onChange={event => change({ timezone: event.target.value })}/></NutritionLabel>
    </div></details>}</>;
    return <form ref={formRef} className={'nutrition-form meal-editor' + (noteFocused ? ' is-note-focused' : '')} onInvalidCapture={event => { const target = event.target as HTMLElement; setNoteFocused(false); requestAnimationFrame(() => target.focus()); }} onSubmit={event => { event.preventDefault(); return submit(); }}>
        {recoverable?.error && <p role="alert" className="error-box">{recoverable.error}</p>}
        {recoveredDraft && key !== legacyKey && <div className="nutrition-info"><span>{c('尚有未完成草稿', 'Unfinished draft', '未完了の下書き')} · {recoveredDraft.date} · {recoveredDraft.name}</span><Button onClick={() => ctx.modal(c('恢復草稿', 'Resume draft', '下書きを再開'), <MealForm key={legacyKey} ctx={ctx} row={row} recipe={recipe} mode={mode} initialDate={recoveredDraft.date} recoveryKey={legacyKey}/>)}>{c('恢復草稿', 'Resume draft', '下書きを再開')}</Button></div>}
        <MealIdentityReview items={identityAttention} busyId={identityBusy} disabled={saving || draft.committed}
            onConfirm={itemId => change({ identityReviews: confirmMealFoodIdentity(identityReviews, itemId, recognition!.items.find(item => item.id === itemId)!.name) })}
            onCandidate={chooseIdentityCandidate} onSearch={itemId => { setSearchQuery(''); setSearch(itemId); }}/>
        {recognition && calculation.value && <NutrientSummary compact totals={calculation.value.totals} custom={data.customNutrients}/>}
        <fieldset disabled={saving || draft.committed}>
        {mealFields}
        {mode === 'meal' && !recognition && <div className="meal-entry-mode" role="group" aria-label={c('營養輸入方式', 'Nutrition entry', '栄養の入力方法')}><Button kind={totalsMode ? 'selected' : ''} aria-pressed={totalsMode} onClick={() => change({ entryMode: 'totals' })}>{c('本餐營養', 'Meal totals', '食事の栄養')}</Button><Button kind={!totalsMode ? 'selected' : ''} aria-pressed={!totalsMode} onClick={() => change({ entryMode: 'ingredients' })}>{c('依食材計算', 'By ingredient', '食材から計算')}</Button></div>}
        {totalsMode && <NutrientFields quickMacros value={data.manualNutrients || []} custom={data.customNutrients} onChange={manualNutrients => change({ manualNutrients })} onCustomChange={customNutrients => change({ customNutrients })}/>}
        {!totalsMode && <><Button kind={data.items.length ? '' : 'primary'} onClick={() => setSearch('new')} disabled={data.items.length >= 100}>{t('新增食材')}</Button>
        {data.portion && <div className="nutrition-info"><div className="nutrition-grid"><NutritionLabel label="比例分子"><input inputMode="decimal" value={data.portion.numerator} onChange={event => change({ portion: { ...data.portion!, numerator: event.target.value } })}/></NutritionLabel><NutritionLabel label="比例分母"><input inputMode="decimal" value={data.portion.denominator} onChange={event => change({ portion: { ...data.portion!, denominator: event.target.value } })}/></NutritionLabel></div></div>}
        {unmatched.map(item => <section className="nutrition-item" key={item.id}><strong>{item.name}</strong><p>{item.quantityEstimate?.best} {item.quantityEstimate?.unit} · {t('待選擇食品')}</p><div className="nutrition-actions"><Button onClick={() => setSearch(item.id)}>{t('選擇食品')}</Button><Button onClick={() => change({ unmatched: data.unmatched.filter(row => row.id !== item.id) })}>{t('移除')}</Button></div></section>)}
        {data.items.map((item, index) => {
            const itemCalculation = ingredientCalculations[index];
            const portionFields = PORTION_FIELDS.filter(field => field.units.some(unit => unit === item.quantity.unit || unit === item.food.basis.unit));
            const missingPortion = portionFields.find(field => item.food[field.key] === undefined);
            return <section className="nutrition-item" key={item.id}><header><h3>{index + 1}. {foodDisplayName(item.food)}</h3><Button kind="text small" onClick={() => setSearch(item.id)}>{t('更換食品')}</Button><Button kind="text small" onClick={() => change({ items: data.items.filter(row => row.id !== item.id) })}>{t('移除')}</Button></header><FoodSource food={item.food}/>{recognition?.items.filter(source => source.id === item.id && source.identityAlternatives?.length && !identityAttention.some(row => row.item.id === item.id) && source.selectedFood?.version === item.food.version && source.selectedFood?.source.sourceId === item.food.source.sourceId).map(source => <div className="nutrition-actions" key={source.id + '-identity'}>{source.identityAlternatives!.map(name => <Button key={name} kind="small" onClick={() => { setSearchQuery(name); setSearch(item.id); }}>{c('改為' + name, 'Use ' + name, name + 'に変更')}</Button>)}</div>)}{recognition?.items.filter(source => source.id === item.id).map(source => <details key={source.id}><summary>{c('照片辨識詳情', 'Photo recognition details', '写真認識の詳細')}</summary><p className="small muted">{t('照片原始估算')} {source.quantityEstimate && <>{source.quantityEstimate.low}–{source.quantityEstimate.high} {source.quantityEstimate.unit} · {t('估計值')} {source.quantityEstimate.best}</>}{source.confidence !== undefined && <> · {t('辨識信心')} {Math.round(source.confidence * 100)}%</>}</p>{source.identityNote && <p className="small muted">{source.identityNote}</p>}</details>)}<div className="nutrition-grid nutrition-quantity"><NutritionLabel label={data.portion ? '原始料理食材數量' : '攝取數量'}><input required inputMode="decimal" value={item.quantity.value} onChange={event => itemChange(item.id, { quantity: { ...item.quantity, value: event.target.value } })}/></NutritionLabel><NutritionLabel label="單位"><select value={item.quantity.unit} onChange={event => itemChange(item.id, { quantity: { value: item.quantity.value, unit: event.target.value as QuantityUnit, ...(event.target.value === 'portion' ? { portionId: item.food.portions?.[0]?.id || '' } : {}) } })}>{QUANTITY_UNITS.filter(unit => unit !== 'portion' || item.food.portions?.length).map(unit => <option key={unit}>{unit}</option>)}</select></NutritionLabel>{item.quantity.unit === 'portion' && <NutritionLabel label="自訂份量"><select value={item.quantity.portionId} onChange={event => itemChange(item.id, { quantity: { ...item.quantity, portionId: event.target.value } })}>{item.food.portions?.map(portion => <option key={portion.id} value={portion.id}>{portion.name} · {portion.grams} g</option>)}</select></NutritionLabel>}</div>
            {recognition && <NutritionLabel label={'熱量（' + (item.food.nutrients.find(nutrient => nutrient.nutrientId === 'energy')?.unit || 'kcal') + '／' + item.food.basis.value + ' ' + item.food.basis.unit + '）'}><input inputMode="decimal" value={item.food.nutrients.find(nutrient => nutrient.nutrientId === 'energy')?.value ?? ''} onChange={event => itemChange(item.id, { food: editMealFoodEnergy(item.food, event.target.value, item.id, data.version) })}/></NutritionLabel>}
            {itemCalculation.error && <div className="nutrition-info"><p role="status">{t(itemCalculation.error)}</p>{itemCalculation.code === 'PORTION_CONVERSION_REQUIRED' && missingPortion && <Button kind="small" onClick={(event: React.MouseEvent<HTMLButtonElement>) => {
                const settings = event.currentTarget.closest('.nutrition-item')?.querySelector<HTMLDetailsElement>('details[data-ingredient-settings]');
                if (settings) {
                    settings.open = true;
                    const input = settings.querySelector<HTMLInputElement>('[data-portion-field="' + missingPortion.key + '"]');
                    input?.focus({ preventScroll: true }); input?.scrollIntoView({ block: 'center', behavior: 'instant' });
                }
            }}>{missingPortion.key === 'densityGramsPerMl' ? c('設定密度', 'Set density', 'Set density') : c('設定每份重量', 'Set portion weight', 'Set portion weight')}</Button>}</div>}
            <details data-ingredient-settings><summary>{t('食材設定')}</summary><div className="nutrition-grid"><NutritionLabel label="輸入重量狀態"><select value={item.quantityState || item.food.state} onChange={event => itemChange(item.id, { quantityState: event.target.value as FoodState })}>{['raw', 'cooked', 'as_sold', 'prepared'].map(value => <option key={value} value={value}>{t(foodStateLabel(value))}</option>)}</select></NutritionLabel><NutritionLabel label="烹調方式"><input value={item.cookingMethod || ''} onChange={event => itemChange(item.id, { cookingMethod: event.target.value })}/></NutritionLabel>{portionFields.map(field => <NutritionLabel key={field.key} label={field.label}><input inputMode="decimal" data-portion-field={field.key} value={item.food[field.key] ?? ''} onChange={event => {
                const food = { ...item.food }; if (event.target.value) food[field.key] = event.target.value; else delete food[field.key];
                itemChange(item.id, { food, inputMethod: 'manual' });
            }}/></NutritionLabel>)}<NutritionLabel label="重量基準"><select value={item.weightBasis || 'edible'} onChange={event => { const next = { ...item, weightBasis: event.target.value as 'edible' | 'as_purchased' }; if (next.weightBasis === 'edible') delete next.edibleFraction; else next.edibleFraction ??= '1'; change({ items: data.items.map(row => row.id === item.id ? next : row) }); }}><option value="edible">{t('可食部分')}</option><option value="as_purchased">{t('購買總重量')}</option></select></NutritionLabel>{item.weightBasis === 'as_purchased' && <NutritionLabel label="可食比例（0–1）"><input inputMode="decimal" value={item.edibleFraction ?? ''} onChange={event => itemChange(item.id, { edibleFraction: event.target.value })}/></NutritionLabel>}<NutritionLabel label="熟重／生重比例"><input inputMode="decimal" value={item.cookingYield?.cookedGramsPerRawGram ?? ''} onChange={event => { const next = { ...item }; if (event.target.value) next.cookingYield = { cookedGramsPerRawGram: event.target.value, source: { provider: 'user', reference: data.entityId, version: data.version } }; else delete next.cookingYield; change({ items: data.items.map(row => row.id === item.id ? next : row) }); }}/></NutritionLabel></div><IngredientRetentionFields item={item} custom={data.customNutrients} sourceId={data.entityId} sourceVersion={data.version} onChange={retention => { const next = { ...item }; if (retention) next.retention = retention; else delete next.retention; change({ items: data.items.map(row => row.id === item.id ? next : row) }); }}/>{itemCalculation.value && <NutrientSummary totals={itemCalculation.value.totals} custom={data.customNutrients} compact/>}</details>
        </section>; })}</>}
        <div className="meal-note-field"><NutritionLabel label="備註"><textarea ref={noteRef} className="meal-note-editor" rows={6} value={data.note} onChange={event => change({ note: event.target.value })}/></NutritionLabel></div>
        {mode !== 'meal' && <div className="nutrition-grid"><NutritionLabel label="料理完成總重量（g）"><input inputMode="decimal" value={data.yieldGrams} onChange={event => change({ yieldGrams: event.target.value })}/></NutritionLabel><NutritionLabel label="料理總份數"><input inputMode="decimal" value={data.servings} onChange={event => change({ servings: event.target.value })}/></NutritionLabel></div>}
        {mode === 'batch' && <section><h3>{t('分配至不同餐次')}</h3>{data.allocations.some(allocation => ctx.rows.some(row => row.kind === 'nutrition_records' && !row.deletedAt && row.data.batchId === data.entityId && row.data.allocationId === allocation.id && row.data.status === 'consumed')) && <p className="small muted">{t('已攝取餐次保留原始計算快照；需要修正時，從餐次時間軸修改。')}</p>}{data.allocations.map((part, index) => { const update = (patch: Partial<MealAllocation>) => change({ allocations: data.allocations.map(row => row.id === part.id ? { ...row, ...patch } : row) }); const allocationMode = part.cookedWeightGrams !== undefined ? 'weight' : part.servings !== undefined ? 'servings' : 'fraction'; const consumed = ctx.rows.some(child => child.kind === 'nutrition_records' && !child.deletedAt && child.data.batchId === data.entityId && child.data.allocationId === part.id && child.data.status === 'consumed'); return <fieldset className="nutrition-item" key={part.id} disabled={consumed}><strong>{t('餐盒')} {index + 1}</strong><div className="nutrition-grid"><NutritionLabel label="日期"><input type="date" value={part.date} onChange={event => update({ date: event.target.value })}/></NutritionLabel><NutritionLabel label="餐次"><select value={part.mealSlot} onChange={event => update({ mealSlot: event.target.value })}>{MEAL_SLOTS.map(([key, label]) => <option key={key} value={key}>{t(label)}</option>)}</select></NutritionLabel><NutritionLabel label="狀態"><select value={part.status} onChange={event => update({ status: event.target.value as MealAllocation['status'] })}>{['planned', 'consumed', 'discarded', 'cancelled'].map(status => <option key={status} value={status}>{t(statusLabel(status))}</option>)}</select></NutritionLabel><NutritionLabel label="分配方式"><select value={allocationMode} onChange={event => { const next = { ...part }; delete next.fraction; delete next.cookedWeightGrams; delete next.servings; if (event.target.value === 'weight') next.cookedWeightGrams = '0'; else if (event.target.value === 'servings') next.servings = '1'; else next.fraction = { numerator: '1', denominator: '2' }; change({ allocations: data.allocations.map(row => row.id === part.id ? next : row) }); }}>{[['fraction', '比例'], ['weight', '料理後重量'], ['servings', '份數']].map(([key, label]) => <option key={key} value={key}>{t(label)}</option>)}</select></NutritionLabel>{allocationMode === 'fraction' ? <><NutritionLabel label="比例分子"><input inputMode="decimal" value={part.fraction!.numerator} onChange={event => update({ fraction: { ...part.fraction!, numerator: event.target.value } })}/></NutritionLabel><NutritionLabel label="比例分母"><input inputMode="decimal" value={part.fraction!.denominator} onChange={event => update({ fraction: { ...part.fraction!, denominator: event.target.value } })}/></NutritionLabel></> : <NutritionLabel label={allocationMode === 'weight' ? '分餐重量（g）' : '分餐份數'}><input inputMode="decimal" value={allocationMode === 'weight' ? part.cookedWeightGrams : part.servings} onChange={event => update(allocationMode === 'weight' ? { cookedWeightGrams: event.target.value } : { servings: event.target.value })}/></NutritionLabel>}</div><Button onClick={() => change({ allocations: data.allocations.filter(row => row.id !== part.id) })}>{t('移除分餐')}</Button></fieldset>; })}<Button onClick={() => change({ allocations: [...data.allocations, { id: id(), date: data.date, mealSlot: 'lunch', status: 'planned', fraction: { numerator: '1', denominator: '2' } }] })}>{t('新增分餐')}</Button>{batch?.error && <p role="alert" className="error-box">{t(batch.error)}</p>}{batch?.value && <p>{t('未分配重量')} {nutrientNumber(batch.value.remainingWeightGrams)} g</p>}</section>}
        {mode === 'meal' && <MediaAttachments ctx={ctx} capture purpose="meal" onBusyChange={mediaBusyChange} onCaptured={startPhotoReview} draftOnly attachmentIds={data.attachmentIds} onRemoved={mediaId => draft.setValue(value => ({ ...value, attachmentIds: value.attachmentIds.filter(id => id !== mediaId) }))} target={{ kind: 'nutrition_records', id: data.entityId }} onAdded={rows => draft.setValue(value => ({ ...value, attachmentIds: [...new Set([...value.attachmentIds, ...rows.map(row => row.id)])] }))}/>}
        {calculation.value ? <>{!recognition && <NutrientSummary compact totals={calculation.value.totals} custom={data.customNutrients}/>}<details><summary>{c('查看所有營養素', 'View all nutrients', 'View all nutrients')}</summary><NutrientSummary totals={calculation.value.totals} custom={data.customNutrients}/></details></> : data.items.length > 0 && !ingredientCalculations.some(item => item.error === calculation.error) && <p role="status" className="nutrition-info">{t(calculation.error)}</p>}
        </fieldset><div className="nutrition-actions sticky">{(error || draft.error) && <p role="alert" className="error-box nutrition-save-status">{t(error || draft.error)}</p>}{matching ? <p role="status" className="nutrition-save-status">{c('正在帶入食材…', 'Selecting ingredients…', '食材を選択中…')}</p> : unmatched.length > 0 ? <p role="status" className="nutrition-save-status">{c('請選擇食品：', 'Choose food: ', '食品を選択：')}{unmatched.map(item => item.name).join('、')}</p> : batch?.error ? <p role="status" className="nutrition-save-status">{t(batch.error)}</p> : null}<Button type="submit" kind="primary" disabled={saving || mediaSaving || matching || !!identityBusy || !calculation.value || !hasMealInput || unmatched.length > 0 || !!batch?.error}>{t(saving ? '儲存中…' : mode === 'recipe' ? '保存食譜' : mode === 'batch' ? '保存料理與分餐' : recognition ? '確認並保存餐點' : '保存餐點')}</Button><Button className="meal-note-toggle" disabled={saving || mediaSaving} aria-label={noteFocused ? c('餐點內容', 'Meal details', '食事の内容') : c('編輯備註', 'Edit note', 'メモを編集')} title={noteFocused ? c('餐點內容', 'Meal details', '食事の内容') : c('編輯備註', 'Edit note', 'メモを編集')} onClick={() => setNoteFocused(value => !value)}><Icon name={noteFocused ? 'nutrition' : 'edit'} size={20}/></Button><ActionMenu label={c('更多操作', 'More actions', 'その他の操作')} className="meal-save-options"><div className="meal-save-menu"><Button onClick={ctx.close} disabled={saving || mediaSaving}>{t('取消')}</Button><DiscardNutritionDraft ctx={ctx} clear={draft.clear} disabled={saving || mediaSaving}/></div></ActionMenu></div>
    </form>;
}

interface PhotoDraft { requestId: string; date?: string; requestFingerprint?: string; attachmentIds: string[]; text: string; mode: 'meal' | 'label'; container: string; diameterCm: string; heightCm: string; volumeMl: string; recognitionId?: string; targetRecordId?: string; targetRecordRevision?: number; supersedesRecognitionId?: string; }
export function MealPhotoForm({ ctx, mode = 'meal', recognitionId, targetRow, initialDate = today(), initialAttachmentIds, initialText, draftKey, autoStart = false, onRecognized, onBack }: { ctx: UIContext; mode?: 'meal' | 'label'; recognitionId?: string; targetRow?: RecordRow; initialDate?: string; initialAttachmentIds?: string[]; initialText?: string; draftKey?: string; autoStart?: boolean; onRecognized?: (row: RecordRow) => Promise<void>; onBack?: () => void }) {
    const previous = ctx.rows.find(row => row.kind === 'meal_recognitions' && !row.deletedAt && row.id === (recognitionId || targetRow?.data.recognitionId))?.data;
    const photoKey = draftKey || 'nutrition:photo-draft:' + ctx.user.id + (recognitionId ? ':' + recognitionId : targetRow ? ':target:' + targetRow.id : '');
    const draft = useNutritionDraft<PhotoDraft>(ctx, photoKey, () => ({ requestId: id(), date: initialDate, ...(recognitionId ? { recognitionId } : {}), ...(targetRow ? { targetRecordId: targetRow.id, targetRecordRevision: targetRow.revision, ...(targetRow.data.recognitionId ? { supersedesRecognitionId: targetRow.data.recognitionId } : {}) } : previous?.targetRecordId ? { targetRecordId: previous.targetRecordId, targetRecordRevision: previous.targetRecordRevision, ...(previous.supersedesRecognitionId ? { supersedesRecognitionId: previous.supersedesRecognitionId } : {}) } : {}), attachmentIds: initialAttachmentIds || [...new Set([...(previous?.attachmentIds || []), ...(targetRow?.data.attachmentIds || []), ...ctx.rows.filter(row => row.kind === 'media_links' && !row.deletedAt && targetRow && row.data.targetKind === 'nutrition_records' && row.data.targetId === targetRow.id).map(row => row.data.mediaId)])], text: initialText ?? previous?.text ?? targetRow?.data.note ?? '', mode: targetRow ? 'meal' : previous?.mode || mode, container: previous?.references?.container || '', diameterCm: String(previous?.references?.diameterCm || ''), heightCm: String(previous?.references?.heightCm || ''), volumeMl: String(previous?.references?.volumeMl || '') })), data = draft.value;
    const [busy, setBusy] = React.useState(false), [status, setStatus] = React.useState(''), [error, setError] = React.useState(''), [mediaSaving, setMediaSaving] = React.useState(false), active = useNutritionOwner(ctx), request = React.useRef(false), mediaBusy = React.useRef(false);
    const mediaBusyChange = (value: boolean) => { mediaBusy.current = value; setMediaSaving(value); };
    const [result, setResult] = React.useState<RecordRow | null>(null), [applyAttempt, setApplyAttempt] = React.useState(0), [completedPhotoKey, setCompletedPhotoKey] = React.useState(photoKey);
    const [jobId, setJobId] = React.useState(''), [cancelling, setCancelling] = React.useState(false), pollNow = React.useRef<(() => Promise<void>) | null>(null);
    const latestPhoto = React.useRef(data); latestPhoto.current = data;
    React.useEffect(() => { if (!data.recognitionId || !draft.ready || result) return; let alive = true; const row = ctx.rows.find(row => row.kind === 'meal_recognitions' && !row.deletedAt && row.id === data.recognitionId); if (row?.data.items?.length) void ctx.repo.meta<{ revision: number; photoDraftKey?: string }>('nutrition:recognition-ready:' + row.id).then(marker => { if (alive && active() && marker?.revision === row.revision) { setCompletedPhotoKey(marker.photoDraftKey || photoKey); setResult(row); } }); return () => { alive = false; }; }, [data.recognitionId, draft.ready, result?.id, ctx.repo]);
    React.useEffect(() => {
        if (!data.recognitionId || !draft.ready || result) return;
        const controller = new AbortController(); let timeout: ReturnType<typeof setTimeout>, failures = 0, stopped = false, polling = false;
        const schedule = () => { if (!stopped && !controller.signal.aborted) timeout = setTimeout(poll, Math.min(60000, (document.visibilityState === 'hidden' ? 10000 : 2000) * 2 ** Math.min(failures, 5)) + Math.random() * 1000); };
        const poll = async () => {
            if (!active() || polling || stopped || controller.signal.aborted) return;
            if (!navigator.onLine) { setStatus('offline'); failures++; schedule(); return; }
            polling = true;
            try {
                const response = await ctx.api.request('/v1/nutrition/recognitions/' + encodeURIComponent(data.recognitionId!), 'GET', undefined, { signal: controller.signal });
                if (!active() || controller.signal.aborted) return; failures = 0; setStatus(response.status || ''); setError(''); if (response.jobId) setJobId(response.jobId); if (['completed', 'ready', 'failed', 'cancelled'].includes(response.status)) setCancelling(false);
                if ((['completed', 'ready', 'failed'].includes(response.status) || response.record?.data?.status === 'ready') && response.record?.data?.items?.length) { await ctx.sync({ mediaIds: [] }); if (!active() || controller.signal.aborted) return; const stored = await ctx.repo.get('meal_recognitions', response.record.id); if (!stored || stored.deletedAt || stored.revision < response.record.revision) throw Error(t('辨識已完成，正在同步草稿以供確認。')); if (!active() || controller.signal.aborted) return; const marker = await ctx.repo.meta<{ photoDraftKey?: string }>('nutrition:recognition-ready:' + stored.id), sourceKey = marker?.photoDraftKey || photoKey; await ctx.repo.meta('nutrition:recognition-ready:' + stored.id, { revision: stored.revision, photoDraftKey: sourceKey }, ctx.privacyGeneration || 0); setCompletedPhotoKey(sourceKey); if (!active() || controller.signal.aborted) return; stopped = true; setResult(stored); await ctx.refresh(); return; }
                if (['completed', 'ready'].includes(response.status) && !response.record?.data?.items?.length) { stopped = true; setStatus('failed'); setError(c('沒有辨識到食材，請重新拍照或補充內容。', 'No ingredients were found. Take another photo or add details.', '食材を認識できませんでした。写真を撮り直すか、内容を補足してください。')); return; }
                if (['failed', 'cancelled'].includes(response.status)) { stopped = true; setError(response.status === 'cancelled' ? '' : response.error || t('辨識未完成，可保留草稿重試。')); return; }
            } catch (failure: any) { if (!controller.signal.aborted && active()) { failures++; setError(failure.message); setCancelling(false); if ([404, 410].includes(failure.status)) setStatus('failed'); if ([401, 403, 404, 410].includes(failure.status)) stopped = true; } }
            finally { polling = false; schedule(); }
        };
        const online = () => { clearTimeout(timeout); failures = 0; return poll(); };
        pollNow.current = online; window.addEventListener('online', online); void poll();
        return () => { stopped = true; controller.abort(); clearTimeout(timeout); window.removeEventListener('online', online); if (pollNow.current === online) pollNow.current = null; };
    }, [data.recognitionId, draft.ready, result?.id, ctx.repo]);
    const recognize = async (input = latestPhoto.current) => {
        if (request.current || mediaBusy.current || input.recognitionId || !draft.ready) return; request.current = true; setBusy(true); setError('');
        try {
            if (!navigator.onLine) throw Error(t('照片已保存在本機，連線後可繼續辨識。'));
            if (!input.attachmentIds.length || input.attachmentIds.length > 5) throw Error(t('每次辨識可使用一至五張照片。'));
            const references = Object.fromEntries(['container', 'diameterCm', 'heightCm', 'volumeMl'].filter(key => (input as any)[key]).map(key => [key, (input as any)[key]]));
            const payload = { attachmentIds: input.attachmentIds, ...(input.text ? { text: input.text } : {}), mode: input.mode, ...(input.targetRecordId ? { targetRecordId: input.targetRecordId, targetRecordRevision: input.targetRecordRevision, ...(input.supersedesRecognitionId ? { supersedesRecognitionId: input.supersedesRecognitionId } : {}) } : {}), ...(Object.keys(references).length ? { references } : {}) }, fingerprint = stableJson(payload);
            const saved = { ...input, requestId: input.requestFingerprint && input.requestFingerprint !== fingerprint ? id() : input.requestId, requestFingerprint: fingerprint };
            await draft.persist(saved); if (!active()) return; setStatus('uploading'); await ctx.sync({ mediaIds: input.attachmentIds }); if (!active()) return; const uploaded = await uploadPendingMedia(ctx, active, input.attachmentIds); if (!active()) return; if (uploaded.pending) throw Error(c('照片上傳未完成，請重試。', 'Photo upload is incomplete. Retry.', '写真のアップロードが完了していません。再試行してください。'));
            const response = await ctx.api.request('/v1/nutrition/recognize', 'POST', { requestId: saved.requestId, ...payload });
            if (active()) { setStatus(response.status); setJobId(response.jobId || ''); await draft.persist({ ...saved, recognitionId: response.recognitionId }); }
        } catch (failure: any) { if (active()) setError(failure.message); }
        finally { request.current = false; if (active()) setBusy(false); }
    };
    const cancelRecognition = async () => {
        if (request.current || cancelling || !jobId || !data.recognitionId) return;
        request.current = true; setCancelling(true); setError('');
        try {
            await ctx.api.request('/v1/jobs/' + encodeURIComponent(jobId) + '/cancel', 'POST');
            if (active()) await pollNow.current?.();
        } catch (failure: any) { if (active()) { setError(failure.message); setCancelling(false); } }
        finally { request.current = false; }
    };
    const filesSaved = async (rows: RecordRow[]) => {
        const next = { ...latestPhoto.current, attachmentIds: [...new Set([...latestPhoto.current.attachmentIds, ...rows.filter(row => row.data.mediaType === 'image').map(row => row.id)])] };
        if (next.recognitionId && ['failed', 'cancelled'].includes(status)) { next.requestId = id(); delete next.recognitionId; delete next.requestFingerprint; }
        setStatus(''); await recognize(next);
    };
    React.useEffect(() => {
        if (draft.ready && autoStart && !data.recognitionId && !data.requestFingerprint) void recognize();
    }, [draft.ready, autoStart]);
    const target = result?.data.targetRecordId ? ctx.rows.find(row => row.kind === 'nutrition_records' && !row.deletedAt && row.id === result.data.targetRecordId) : undefined;
    const targetChanged = !!result && (data.targetRecordId && result.data.targetRecordId !== data.targetRecordId || result.data.targetRecordId && (!target || target.revision !== result.data.targetRecordRevision));
    React.useEffect(() => {
        if (!result || !onRecognized || targetChanged) return;
        let alive = true;
        setError('');
        void onRecognized(result).catch(failure => { if (alive && active()) setError(failure.message); });
        return () => { alive = false; };
    }, [result?.id, applyAttempt]);
    if (result) {
        if (targetChanged) return <section><p role="alert" className="error-box">{t('原始餐點已變更，請重新開啟並建立新的辨識版本。')}</p><Button onClick={onBack || ctx.close}>{t(onBack ? '返回餐點' : '關閉')}</Button></section>;
        if (onRecognized) return <section>{error ? <><p role="alert" className="error-box">{t(error)}</p><Button onClick={() => setApplyAttempt(value => value + 1)}>{t('重試')}</Button></> : <p role="status">{t('正在準備餐點…')}</p>}</section>;
        return result.data.mode === 'label' && result.data.items?.[0]?.selectedFood ? <FoodForm ctx={ctx} seed={result.data.items[0].selectedFood as FoodRevision} onSaved={async () => { await ctx.repo.meta(completedPhotoKey, null, ctx.privacyGeneration || 0); if (active()) ctx.close(); }}/> : <MealForm ctx={ctx} row={target} initialDate={data.date || initialDate} photoDraftKey={completedPhotoKey} recognition={result.data as MealRecognitionDraft} recognitionRow={result}/>;
    }
    if (!draft.ready) return <p role="status">{t(draft.error || '讀取本機草稿…')}</p>;
    return <section className="nutrition-form"><fieldset disabled={busy || cancelling || (!!data.recognitionId && !['failed', 'cancelled'].includes(status))}><MediaAttachments ctx={ctx} imagesOnly capture purpose="meal" onBusyChange={mediaBusyChange} onCaptured={filesSaved} onSelected={filesSaved} draftOnly attachmentIds={data.attachmentIds} onRemoved={mediaId => draft.setValue(value => ({ ...value, attachmentIds: value.attachmentIds.filter(id => id !== mediaId) }))} onAdded={rows => draft.setValue(value => ({ ...value, attachmentIds: [...new Set([...value.attachmentIds, ...rows.filter(row => row.data.mediaType === 'image').map(row => row.id)])] }))}/><p role="status">{t('已保存照片')} {data.attachmentIds.length} / 5</p>
        <NutritionLabel label="辨識類型"><select disabled={!!data.targetRecordId} value={data.mode} onChange={event => draft.setValue({ ...data, mode: event.target.value as 'meal' | 'label' })}><option value="meal">{t('餐點照片')}</option><option value="label">{t('營養標示')}</option></select></NutritionLabel><NutritionLabel label="補充食材、重量與料理方式"><textarea value={data.text} placeholder={t('例如：150 g 生重義大利麵、300 g 牛肉，這是兩餐的份量。')} onChange={event => draft.setValue({ ...data, text: event.target.value })}/></NutritionLabel><details><summary>{t('餐具與份量參考')}</summary><div className="nutrition-grid">{[['container', '餐具名稱'], ['diameterCm', '餐具直徑（cm）'], ['heightCm', '容器高度（cm）'], ['volumeMl', '容器容量（ml）']].map(([key, label]) => <NutritionLabel key={key} label={label}><input value={(data as any)[key]} onChange={event => draft.setValue({ ...data, [key]: event.target.value })}/></NutritionLabel>)}</div></details></fieldset>
        {(status || cancelling) && <p role="status">{t('辨識狀態')}：{cancelling ? c('正在停止辨識…', 'Stopping recognition…', '認識を停止中…') : t(({ uploading: '正在上傳與辨識…', offline: '離線，重新連線後繼續', queued: '等待執行', running: '正在辨識食物與份量…', completed: '已完成', failed: '未完成，可重試', cancelled: '已取消' } as Record<string, string>)[status] || status)}</p>}{data.attachmentIds.length > 5 && <p role="alert" className="error-box">{t('每次辨識可使用一至五張照片。')}</p>}{(error || draft.error) && <p role="alert" className="error-box">{t(error || draft.error)}</p>}<div className="nutrition-actions"><Button disabled={busy || mediaSaving} onClick={onBack || ctx.close}>{t(onBack ? '返回餐點' : '保留草稿')}</Button>{data.recognitionId && !['failed', 'cancelled', 'completed', 'ready'].includes(status) && <Button disabled={busy || cancelling || !jobId} onClick={() => void cancelRecognition()}>{cancelling ? c('正在停止辨識…', 'Stopping recognition…', '認識を停止中…') : c('停止辨識', 'Stop recognition', '認識を停止')}</Button>}<Button disabled={busy || cancelling || mediaSaving || (!!data.recognitionId && !['failed', 'cancelled'].includes(status)) || !data.attachmentIds.length || data.attachmentIds.length > 5} kind="primary" onClick={() => { const next = { ...data }; if (next.recognitionId) { next.requestId = id(); delete next.recognitionId; delete next.requestFingerprint; } setStatus(''); void recognize(next); }}>{t(busy ? '正在上傳與辨識…' : error || ['failed', 'cancelled'].includes(status) ? '重試辨識' : '辨識照片')}</Button></div>
    </section>;
}

export function NutritionTargetForm({ ctx, row }: { ctx: UIContext; row?: RecordRow }) {
    const draft = useNutritionRecordDraft<NutritionTargetRevision>(ctx, 'nutrition:target:' + ctx.user.id + ':' + (row?.id || 'new'), row, () => structuredClone(row ? { ...row.data, validFrom: today() > row.data.validFrom ? today() : row.data.validFrom } as NutritionTargetRevision : { schemaVersion: 1, name: t('每日攝取目標'), version: id(), validFrom: today(), rules: [] }));
    const data = draft.value, setData = draft.setValue, [error, setError] = React.useState(''), [busy, setBusy] = React.useState(false), active = useNutritionOwner(ctx);
    const weights = records(ctx, 'health').filter(row => row.data.metric === 'weight' && ['kg', 'lb'].includes(row.data.unit)).sort((a, b) => String(b.data.date).localeCompare(String(a.data.date)));
    const weightValue = (row: RecordRow) => Number(row.data.value ?? row.data.weightKg ?? row.data.weight);
    const update = (index: number, patch: Partial<NutritionTargetRule>) => setData({ ...data, rules: data.rules.map((rule, i) => i === index ? { ...rule, ...patch } : rule) });
    const submitting = React.useRef(false);
    if (!draft.ready) return <p role="status">{t(draft.error || '讀取本機草稿…')}</p>;
    return <form className="nutrition-form" onSubmit={async event => { event.preventDefault(); if (busy || submitting.current) return; submitting.current = true; setBusy(true); setError(''); try { if (draft.committed) { await draft.clear(); if (active()) ctx.close(); return; } const history = [...data.history || []]; if (row) { if (data.validFrom < row.data.validFrom) throw Error(c('新目標生效日需等於或晚於目前目標開始日。', 'Start the new target on or after the current target’s start date.', '新しい目標の開始日は現在の目標の開始日以降にしてください。')); if (data.validFrom > row.data.validFrom) { const previous: Record<string, any> = { ...row.data, ...(row.data.period === 'custom' ? { periodAnchor: row.data.periodAnchor || row.data.validFrom, periodEnd: row.data.periodEnd || row.data.validTo } : {}), validTo: row.data.validTo && row.data.validTo < data.validFrom ? row.data.validTo : dayMove(data.validFrom, -1) }; delete previous.history; history.push(previous as NutritionTargetRevision); } } const updated: NutritionTargetRevision = { ...data, version: id(), ...(history.length ? { history } : {}) }; if (updated.period && updated.period !== 'day') updated.periodAnchor = data.validFrom; else delete updated.periodAnchor; if (updated.period === 'custom') updated.periodEnd = data.validTo; else delete updated.periodEnd; if (!updated.rules.some(rule => rule.basis === 'per_kg')) delete updated.bodyweight; await draft.write('nutrition_targets', validateNutritionTarget(updated), draft.entityId, false, draft.sourceRevision); await draft.clear(); if (active()) ctx.close(); } catch (error: any) { if (active()) setError(error.message); } finally { submitting.current = false; if (active()) setBusy(false); } }}><fieldset disabled={busy || draft.committed}><div className="nutrition-grid"><NutritionLabel label="目標名稱"><input required value={data.name} onChange={event => setData({ ...data, name: event.target.value })}/></NutritionLabel><NutritionLabel label="目標週期"><select value={data.period || 'day'} onChange={event => setData({ ...data, period: event.target.value as NutritionTargetRevision['period'] })}>{[['day', '每日總量'], ['week', '每週總量'], ['custom', '自訂期間總量']].map(([value, label]) => <option key={value} value={value}>{t(label)}</option>)}</select></NutritionLabel><NutritionLabel label="開始日期"><input type="date" required value={data.validFrom} onChange={event => setData({ ...data, validFrom: event.target.value })}/></NutritionLabel><NutritionLabel label="結束日期"><input type="date" required={data.period === 'custom'} value={data.validTo || ''} onChange={event => { const next = { ...data }; if (event.target.value) next.validTo = event.target.value; else delete next.validTo; setData(next); }}/></NutritionLabel></div>
        <NutritionLabel label="營養週期目的"><select value={data.goalPhase || 'unknown'} onChange={event => setData({ ...data, goalPhase: event.target.value as NutritionTargetRevision['goalPhase'] })}>{[['unknown', '未設定／未知'], ['fat_loss', '減脂期'], ['maintenance', '維持期'], ['muscle_gain', '增肌期']].map(([value, label]) => <option key={value} value={value}>{t(label)}</option>)}</select></NutritionLabel>
        {data.period === 'week' && <p className="nutrition-info">{t('每週目標以開始日期為起點，每七天重新計算。')}</p>}{data.period === 'custom' && <p className="nutrition-info">{t('自訂目標的數量適用於完整開始與結束日期。')}</p>}
        {data.rules.map((rule, index) => <div className="nutrition-item" key={index}><div className="nutrition-grid"><NutritionLabel label="營養素"><select value={rule.nutrientId} onChange={event => update(index, { nutrientId: event.target.value, unit: NUTRIENTS.find(row => row.id === event.target.value)!.unit })}>{NUTRIENTS.map(nutrient => <option key={nutrient.id} value={nutrient.id}>{t(nutrient.name)}</option>)}</select></NutritionLabel><NutritionLabel label={t('數量') + ' (' + rule.unit + ')'}><input required inputMode="decimal" value={rule.amount} onChange={event => update(index, { amount: event.target.value })}/></NutritionLabel><NutritionLabel label="計算方式"><select value={rule.basis} onChange={event => update(index, { basis: event.target.value as NutritionTargetRule['basis'] })}><option value="fixed">{t('固定數量')}</option><option value="per_kg">{t('每公斤體重')}</option></select></NutritionLabel><NutritionLabel label="適用日"><select value={rule.dayType} onChange={event => update(index, { dayType: event.target.value as NutritionTargetRule['dayType'] })}><option value="all">{t(data.period && data.period !== 'day' ? '整個期間' : '每日')}</option><option value="training" disabled={!!data.period && data.period !== 'day'}>{t('訓練日')}</option><option value="rest" disabled={!!data.period && data.period !== 'day'}>{t('休息日')}</option></select></NutritionLabel></div><Button onClick={() => setData({ ...data, rules: data.rules.filter((_, i) => i !== index) })}>{t('移除目標')}</Button></div>)}<Button onClick={() => setData({ ...data, rules: [...data.rules, { nutrientId: 'protein', amount: '', unit: 'g', basis: 'fixed', dayType: 'all' }] })}>{t('新增營養目標')}</Button>
        {data.rules.some(rule => rule.basis === 'per_kg') && <NutritionLabel label="計算用體重紀錄"><select required value={data.bodyweight?.sourceId || ''} onChange={event => { const selected = weights.find(row => row.id === event.target.value); if (selected) setData({ ...data, bodyweight: { sourceId: selected.id, sourceRevision: selected.revision, date: selected.data.date, valueKg: String(convertUnit(weightValue(selected), selected.data.unit, 'kg')) } }); }}><option value="">{t('選擇體重紀錄')}</option>{weights.map(row => <option key={row.id} value={row.id}>{row.data.date} · {nutrientNumber(String(weightValue(row)))} {row.data.unit}</option>)}</select></NutritionLabel>}
        <details><summary>{t('參考標準與人口學條件')}</summary><NutritionReferenceEditor ctx={ctx} value={data.referenceContext} snapshot={data.referenceSnapshot} onChange={(referenceContext, referenceSnapshot) => { const next = { ...data }; if (referenceContext) next.referenceContext = referenceContext; else delete next.referenceContext; if (referenceSnapshot) next.referenceSnapshot = referenceSnapshot; else delete next.referenceSnapshot; setData(next); }}/></details></fieldset>{(error || draft.error) && <p role="alert" className="error-box">{t(error || draft.error)}</p>}<div className="nutrition-actions"><DiscardNutritionDraft ctx={ctx} clear={draft.clear} disabled={busy}/><Button onClick={ctx.close}>{t('取消')}</Button><Button type="submit" kind="primary" disabled={busy}>{t('保存目標版本')}</Button></div></form>;
}

function NutritionPeriodTarget({ ctx, target, date, view }: { ctx: UIContext; target: NutritionTargetRevision; date: string; view: 'food' | 'supplement' | 'combined' }) {
    try {
        const period = calculateNutritionTargetPeriod(target, { date, trainingDay: records(ctx, 'sessions').some(row => row.data.date === date) });
        if (period.period === 'day') return null;
        const summary = nutritionSummary(ctx.rows, period.from, period.to, view), calendarDays = Math.round((Date.parse(period.to + 'T12:00:00Z') - Date.parse(period.from + 'T12:00:00Z')) / 86400000) + 1;
        return <section className="nutrition-item"><h3>{t(period.period === 'week' ? '每週總量' : '自訂期間總量')} · {target.name}</h3><p>{period.from} — {period.to} · {t('版本')} {period.targetVersion}</p>{period.partialPeriod && <p className="nutrition-info">{t('目標改版使此週期不完整，保留攝取量與原目標，暫不比較達成率。')}</p>}<NutrientSummary totals={summary.totals} targets={period.partialPeriod ? undefined : period.values} custom={[...new Map([...summary.customNutrients, ...target.customNutrients || []].map(value => [value.id, value])).values()]} dateCoverageComplete={summary.recordedDates.length === calendarDays}/>{period.partialPeriod && <p>{Object.entries(period.values).map(([nutrientId, value]) => `${t(NUTRIENTS.find(nutrient => nutrient.id === nutrientId)?.name || nutrientId)} ${value.amount} ${value.unit}`).join(' · ')}</p>}<p className="small muted">{t('已記錄日期')} {summary.recordedDates.length}/{calendarDays} · {t('只有已攝取餐點與實際服用補充品納入統計。')}</p>{summary.recordedDates.length < calendarDays && <p className="small muted">{c('此期間還有未記錄日期，暫不比較目標差距。', 'This period has dates without intake records; target differences are unavailable.', '摂取記録のない日があるため、この期間の目標との差は表示しません。')}</p>}</section>;
    } catch (error: any) { return <p role="alert" className="error-box">{t(error.message)}</p>; }
}

function RecognitionHistory({ ctx, recognitionId }: { ctx: UIContext; recognitionId?: string }) {
    const [limit, setLimit] = React.useState(10), versions: RecordRow[] = [], visited = new Set<string>(), byId = new Map(records(ctx, 'meal_recognitions').map(row => [row.id, row]));
    let current = recognitionId;
    while (current && !visited.has(current)) { visited.add(current); const row = byId.get(current); if (!row) break; versions.push(row); current = row.data.supersedesRecognitionId; }
    if (!versions.length) return null;
    return <section><h3>{t('餐點辨識版本')}</h3>{versions.slice(0, limit).map((row, index) => { const data = row.data as MealRecognitionDraft; return <details key={row.id}><summary>{index === 0 ? t('目前採用版本') : t('歷史版本')} · <time dateTime={row.createdAt}>{new Date(row.createdAt).toLocaleString(getPreferences().locale, { timeZone: getPreferences().timezone })}</time></summary>{data.text && <p>{data.text}</p>}{data.items.map(item => <div className="nutrition-item" key={item.id}><strong>{item.name}</strong>{item.quantityEstimate && <p>{t('照片原始估算')} {item.quantityEstimate.low}–{item.quantityEstimate.high} {item.quantityEstimate.unit} · {t('估計值')} {item.quantityEstimate.best}</p>}{item.confidence !== undefined && <p>{t('辨識信心')} {Math.round(item.confidence * 100)}%</p>}{item.selectedFood && <FoodSource food={item.selectedFood}/>}</div>)}{data.corrections.length > 0 && <p>{t('人工修正次數')} {data.corrections.length}</p>}{data.confirmation && <p>{t('確認時間')} <time dateTime={data.confirmation.confirmedAt}>{new Date(data.confirmation.confirmedAt).toLocaleString(getPreferences().locale, { timeZone: getPreferences().timezone })}</time></p>}{data.calculation && <NutrientSummary totals={data.calculation.totals} custom={data.calculation.input.customNutrients} compact/>}</details>; })}{versions.length > limit && <Button onClick={() => setLimit(limit + 10)}>{t('載入更多')}</Button>}</section>;
}
function MealDetailTitle({ title }: { title: string }) {
    const text = React.useRef<HTMLSpanElement>(null);
    const [expanded, setExpanded] = React.useState(false), [overflows, setOverflows] = React.useState(false);
    const titleId = React.useId();
    React.useLayoutEffect(() => {
        const element = text.current!;
        const measure = () => setOverflows(element.scrollHeight > 2 * parseFloat(getComputedStyle(element).lineHeight) + 1);
        const observer = new ResizeObserver(measure); observer.observe(element); measure();
        return () => observer.disconnect();
    }, [title]);
    return <span className="meal-detail-title" data-expanded={expanded}><span className="meal-detail-title-text" ref={text} id={titleId}>{title}</span><button type="button" hidden={!overflows} className="meal-title-toggle" aria-controls={titleId} aria-expanded={expanded} aria-label={expanded ? c('收合餐點名稱', 'Collapse meal title', '食事名を折りたたむ') : c('展開完整餐點名稱', 'Show full meal title', '食事名をすべて表示')} onClick={() => setExpanded(value => !value)}><Icon name="arrow" size={18}/></button></span>;
}

function NutritionRecordDetail({ ctx, row }: { ctx: UIContext; row: RecordRow }) {
    const data = row.data as NutritionRecord, ingredients = data.calculation.input.items.filter(item => !isMealTotalItem(item));
    return <section className="nutrition-form meal-record">
        <p className="meal-record-meta">{data.date} · {t(mealSlotLabel(data.mealSlot))} · {t(statusLabel(data.status))} · {data.timezone}</p>
        <div className="nutrition-actions"><Button onClick={() => ctx.modal(t('修改餐點'), <MealForm ctx={ctx} row={row}/>)}>{t('修改餐點')}</Button><Button aria-label={c('編輯備註', 'Edit note', 'メモを編集')} onClick={() => ctx.modal(t('修改餐點'), <MealForm ctx={ctx} row={row} focusNote/>)}><Icon name="edit" size={18}/>{t('備註')}</Button><Button onClick={() => { const recipe = snapshotRecipe(data.calculation, data.name); ctx.modal(t('複製餐點'), <MealForm ctx={ctx} recipe={recipe}/>); }}>{t('複製餐點')}</Button></div>
        <dl className="meal-record-macros">{NUTRIENTS.filter(def => ['energy', 'protein', 'carbohydrate', 'fat'].includes(def.id)).map(def => { const total = data.calculation.totals[def.id]; return <div key={def.id}><dt>{t(def.name)}</dt><dd>{nutrientNumber(total?.amount)} <small>{def.unit}</small>{total && !total.complete && total.amount !== null && <small className="nutrition-partial">{t('部分資料')}</small>}</dd></div>; })}</dl>
        {data.note && <p className="meal-record-note">{data.note}</p>}
        <details className="nutrition-details"><summary>{c('查看所有營養素', 'View all nutrients', 'すべての栄養素を見る')}</summary><NutrientSummary totals={data.calculation.totals} custom={data.calculation.input.customNutrients}/></details>
        {ingredients.length > 0 && <details className="nutrition-details meal-record-ingredients"><summary>{t('食材')} · {ingredients.length}</summary>{ingredients.map(item => <section className="meal-ingredient-row" key={item.id}><strong>{foodDisplayName(item.food)}</strong><span>{item.quantity.value} {item.quantity.unit === 'serving' ? t('份') : item.quantity.unit} · {[t(foodStateLabel(item.quantityState || item.food.state)), item.cookingMethod].filter(Boolean).join(' · ')}</span><FoodSource food={item.food} showBasis={false}/></section>)}</details>}
        <RecognitionHistory ctx={ctx} recognitionId={data.recognitionId}/><MediaAttachments ctx={ctx} capture purpose="meal" target={{ kind: 'nutrition_records', id: row.id }} onCaptured={rows => ctx.modal(t('確認辨識餐點'), <MealPhotoForm ctx={ctx} targetRow={row} initialDate={data.date} initialAttachmentIds={rows.map(asset => asset.id)} draftKey={'nutrition:photo-draft:' + ctx.user.id + ':capture:' + rows.map(asset => asset.id).join(',')} autoStart/>)}/><div className="nutrition-actions"><Button onClick={() => ctx.modal(t('用照片重新分析'), <MealPhotoForm ctx={ctx} targetRow={row}/>)}>{t('用照片重新分析')}</Button><Button onClick={() => ctx.modal(t('保存為食譜'), <MealForm ctx={ctx} mode="recipe" recipe={snapshotRecipe(data.calculation, data.name)}/>)}>{t('保存為食譜')}</Button><Button onClick={() => ctx.modal(t('刪除餐點'), <div><p>{t('刪除此筆攝取紀錄？')}</p><Button onClick={async () => { const parent = data.batchId && ctx.rows.find(parent => parent.kind === 'meal_batches' && !parent.deletedAt && parent.id === data.batchId); if (parent) { if (!ctx.writeBatch) throw Error(t('批次寫入尚未就緒，請重新開啟。')); await ctx.writeBatch([{ kind: 'nutrition_records', entityId: row.id, data: {}, remove: true, expectedRevision: row.revision }, { kind: 'meal_batches', entityId: parent.id, data: updateMealBatchFromRecord(parent.data as MealBatch, { ...data, status: 'cancelled' }), expectedRevision: parent.revision }]); } else await ctx.write('nutrition_records', {}, row.id, true, row.revision); ctx.close(); }}>{t('確認刪除')}</Button></div>)}>{t('刪除')}</Button></div></section>; }

export function nutritionRouteState(hash: string) {
    const params = new URLSearchParams(hash.split('?')[1] || '');
    const validDate = (value: string | null) => !!value && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
    const date = validDate(params.get('date')) ? params.get('date')! : today();
    const from = validDate(params.get('from')) && params.get('from')! <= date ? params.get('from')! : date;
    const tab = params.get('tab') || 'daily', view = params.get('view') || 'combined';
    return { date, from, tab: ['daily', 'foods', 'recipes', 'targets'].includes(tab) ? tab : 'daily', view: (['food', 'supplement', 'combined'].includes(view) ? view : 'combined') as 'food' | 'supplement' | 'combined' };
}

export function Nutrition({ ctx }: { ctx: UIContext }) {
    const sourceRoute = React.useRef<{ hash: string; repo: UIContext['repo']; userId: string; privacy: number } | null>(null);
    React.useEffect(() => {
        if (typeof window === 'undefined' || typeof location === 'undefined') return;
        const openSource = () => {
            const hash = location.hash, previous = sourceRoute.current;
            const privacy = ctx.privacyGeneration || 0;
            if (previous?.hash === hash) {
                if (previous.repo !== ctx.repo || previous.userId !== ctx.user.id || previous.privacy !== privacy) ctx.close();
                sourceRoute.current = { hash, repo: ctx.repo, userId: ctx.user.id, privacy };
                return;
            }
            sourceRoute.current = { hash, repo: ctx.repo, userId: ctx.user.id, privacy };
            if (hash.split('?')[0] !== '#/nutrition') return;
            const params = new URLSearchParams(hash.split('?')[1] || '');
            const kind = params.get('kind'), record = params.get('record');
            if (!kind && !record) return;
            const copy = (zh: string, en: string) => getPreferences().locale === 'zh-TW' ? zh : en;
            const row = ['nutrition_records', 'nutrition_targets', 'foods', 'recipes', 'meal_batches'].includes(kind || '') && ctx.api.accountId === ctx.user.id ? ctx.rows.find(item => item.kind === kind && item.id === record && item.userId === ctx.user.id && !item.deletedAt && !item.data.contextPurged && !item.data.privacyErased && !item.data.tombstone) : undefined;
            if (!row) {
                ctx.modal(copy('紀錄', 'Record'), <p role="status">{copy('找不到這筆紀錄，可能已刪除。請同步後重新開啟紀錄。', 'This record is unavailable or deleted. Sync and reopen the record.')}</p>);
                return;
            }
            let content: React.ReactNode;
            switch (row.kind) {
                case 'nutrition_records': content = <NutritionRecordDetail ctx={ctx} row={row}/>; break;
                case 'foods': content = <FoodForm ctx={ctx} row={row}/>; break;
                case 'nutrition_targets': content = <NutritionTargetForm ctx={ctx} row={row}/>; break;
                default: content = <MealForm ctx={ctx} row={row} mode={row.kind === 'recipes' ? 'recipe' : 'batch'}/>;
            }
            ctx.modal(copy('紀錄', 'Record'), <React.Fragment key={ctx.user.id + ':' + row.kind + ':' + row.id}><p>{row.data.name || row.data.nameSnapshot} · {row.data.date || row.data.validFrom || row.data.startDate || row.data.from}{(row.data.to || row.data.validTo || row.data.endDate) && ` — ${row.data.to || row.data.validTo || row.data.endDate}`}</p>{content}</React.Fragment>);
        };
        openSource();
        window.addEventListener('hashchange', openSource);
        return () => window.removeEventListener('hashchange', openSource);
    }, [ctx.repo, ctx.user.id, ctx.privacyGeneration, ctx.rows]);

    const [route, setRoute] = React.useState(() => nutritionRouteState(typeof location === 'undefined' ? '' : location.hash));
    const { tab, date, from, view } = route;
    React.useEffect(() => {
        const changed = () => setRoute(nutritionRouteState(location.hash));
        window.addEventListener('hashchange', changed);
        return () => window.removeEventListener('hashchange', changed);
    }, []);
    const navigate = (patch: Partial<typeof route>) => {
        const next = { ...route, ...patch };
        ctx.goto('/nutrition?' + new URLSearchParams(next).toString());
    };
    const [error, setError] = React.useState(''), [search, setSearch] = React.useState(''), [limit, setLimit] = React.useState(50), [targetId, setTargetId] = React.useState('');
    const meals = records(ctx, 'nutrition_records').filter(row => row.data.date >= from && row.data.date <= date).sort((a, b) => String(b.data.occurredAt || b.data.date).localeCompare(String(a.data.occurredAt || a.data.date)));
    const summary = React.useMemo(() => { try { return { data: nutritionSummary(ctx.rows, from, date, view), error: '' }; } catch (error: any) { return { data: null, error: error.message }; } }, [ctx.rows, from, date, view]);
    const targets = records(ctx, 'nutrition_targets').filter(row => [...row.data.history || [], row.data].some(version => version.validFrom <= date && (!version.validTo || version.validTo >= date))).sort((a, b) => String(b.data.validFrom).localeCompare(String(a.data.validFrom)) || b.updatedAt.localeCompare(a.updatedAt));
    const target = targets.find(row => row.id === targetId) || (targets.length === 1 ? targets[0] : undefined);
    let targetValues: ReturnType<typeof calculateNutritionTarget>['values'] | undefined; try { if (target && from === date) targetValues = calculateNutritionTarget(target.data as NutritionTargetRevision, { date, trainingDay: records(ctx, 'sessions').some(row => row.data.date === date) }).values; } catch {}
    const openMeal = (mode: 'meal' | 'recipe' | 'batch' = 'meal') => ctx.modal(t(mode === 'meal' ? '新增餐點' : mode === 'recipe' ? '建立食譜' : '批次料理分餐'), <MealForm ctx={ctx} initialDate={date} mode={mode}/>);
    const foods = records(ctx, 'foods').filter(row => `${row.data.name} ${foodDisplayName(row.data as FoodRevision)} ${row.data.brand || ''}`.toLocaleLowerCase().includes(search.toLocaleLowerCase()));
    const [confirming, setConfirming] = React.useState(false), confirmationBusy = React.useRef(false), active = useNutritionOwner(ctx);
    const confirmConsumed = async (row: RecordRow) => {
        if (confirmationBusy.current) return;
        confirmationBusy.current = true; setConfirming(true); setError('');
        try {
            const draftKey = mealDraftKeys(ctx.user.id, 'meal', date, row.id).key;
            if (await ctx.repo.meta<MealDraftState | null>(draftKey)) {
                if (active()) ctx.modal(t('確認實際攝取'), <MealForm ctx={ctx} row={row} confirmConsumption/>);
                return;
            }
            const meal = row.data as NutritionRecord;
            const time = validTimezone(meal.timezone) ? currentClock(undefined, meal.timezone) : '';
            const record = validateNutritionRecord({ ...meal, status: 'consumed', occurredAt: nutritionOccurredAt(meal.date, time, meal.timezone) });
            if (record.batchId) {
                const parent = ctx.rows.find(parent => parent.kind === 'meal_batches' && !parent.deletedAt && parent.id === record.batchId);
                if (!parent) throw Error(t('找不到餐點原有的分餐，請重新開啟料理。'));
                if (!ctx.writeBatch) throw Error(t('批次寫入尚未就緒，請重新開啟。'));
                await ctx.writeBatch([
                    { kind: 'nutrition_records', entityId: row.id, data: record, expectedRevision: row.revision },
                    { kind: 'meal_batches', entityId: parent.id, data: updateMealBatchFromRecord(parent.data as MealBatch, record), expectedRevision: parent.revision },
                ]);
            } else await ctx.write('nutrition_records', record, row.id, false, row.revision);
            if (active()) ctx.toast(t('已保存於本機'));
        } catch (error: any) { if (active()) setError(error.message); }
        finally { confirmationBusy.current = false; if (active()) setConfirming(false); }
    };
    return <div className="nutrition-page"><div className="nutrition-page-tools"><Heading title={t('營養與飲食')} action={<div className="nutrition-actions">
            {tab === 'daily' && <><Button kind="icon" aria-label={t('拍照記錄')} title={t('拍照記錄')} onClick={() => ctx.modal(t('拍照記錄餐點'), <MealPhotoForm ctx={ctx} initialDate={date}/>)}><Icon name="camera" size={20}/></Button><Button kind="primary nutrition-add-meal" aria-label={t('新增餐點')} title={t('新增餐點')} onClick={() => openMeal()}><Icon name="plus" size={18}/><span>{t('新增餐點')}</span></Button></>}
            {tab === 'foods' && <><Button onClick={() => ctx.modal(t('營養標示辨識'), <MealPhotoForm ctx={ctx} mode="label"/>)}>{t('掃描營養標示')}</Button><Button kind="primary" onClick={() => ctx.modal(t('建立私人食品'), <FoodForm ctx={ctx}/>)}><Icon name="plus" size={18}/>{t('新增食品')}</Button></>}
            {tab === 'recipes' && <><Button onClick={() => openMeal('batch')}>{t('一次料理分配多餐')}</Button><Button kind="primary" onClick={() => openMeal('recipe')}><Icon name="plus" size={18}/>{t('建立食譜')}</Button></>}
            {tab === 'targets' && <Button kind="primary" onClick={() => ctx.modal(t('攝取目標'), <NutritionTargetForm ctx={ctx}/>)}><Icon name="plus" size={18}/>{t('新增目標')}</Button>}
        </div>}/>
        <nav className="nutrition-tabs" aria-label={t('營養頁面')}>{[['daily', '飲食紀錄', '紀錄'], ['foods', '食品', '食品'], ['recipes', '食譜與分餐', '食譜'], ['targets', '目標', '目標']].map(([key, label, short]) => <Button key={key} kind={tab === key ? 'selected' : ''} aria-label={t(label)} aria-pressed={tab === key} onClick={() => { navigate({ tab: key }); setLimit(50); }}><span className="nutrition-tab-full">{t(label)}</span><span className="nutrition-tab-short" aria-hidden="true">{t(short)}</span></Button>)}</nav></div>
        {tab === 'daily' && <><div className="nutrition-date-navigation">
            <Button kind="icon" aria-label={c('前一天', 'Previous day', '前日')} onClick={() => navigate({ from: dayMove(from, -1), date: dayMove(date, -1) })}><span className="flipped"><Icon name="arrow" size={18}/></span></Button>
            {from === date ? <input type="date" aria-label={t('日期')} value={date} onChange={event => { if (event.target.value) navigate({ from: event.target.value, date: event.target.value }); }}/> : <time>{from} — {date}</time>}
            <Button kind="icon" aria-label={c('後一天', 'Next day', '翌日')} onClick={() => navigate({ from: dayMove(from, 1), date: dayMove(date, 1) })}><Icon name="arrow" size={18}/></Button>
        <details className="nutrition-period-options"><summary aria-label={c('日期與選項', 'Date options', '日付のオプション')} title={c('日期與選項', 'Date options', '日付のオプション')}><Icon name="settings" size={18}/></summary><div className="nutrition-toolbar nutrition-range-toolbar"><NutritionLabel label="開始日期"><input type="date" value={from} max={date} onChange={event => navigate({ from: event.target.value })}/></NutritionLabel><NutritionLabel label="結束日期"><input type="date" value={date} min={from} onChange={event => { navigate({ date: event.target.value, ...(from === date ? { from: event.target.value } : {}) }); }}/></NutritionLabel><NutritionLabel label="攝取內容"><select value={view} onChange={event => navigate({ view: event.target.value as typeof view })}><option value="food">{c('僅飲食', 'Food-only', '食事のみ')}</option><option value="supplement">{c('僅保健食品', 'Supplement-only', 'サプリメントのみ')}</option><option value="combined">{c('飲食與保健食品合計', 'Combined', '食事とサプリメントの合計')}</option></select></NutritionLabel><Button onClick={() => navigate({ date: today(), from: today() })}>{t('今天')}</Button><Button onClick={() => navigate({ from: dayMove(date, -6) })}>{t('最近七天')}</Button>{from === date && <div className="nutrition-day-options"><NutritionDayComplete ctx={ctx} day={date}/><NutritionEnergy ctx={ctx} day={date}/>{records(ctx, 'nutrition_records').some(row => row.data.date === dayMove(date, -1) && row.data.status === 'consumed') && <Button onClick={() => ctx.modal(t('複製昨天餐點'), <div><p>{t('複製的餐點會保存為待確認，吃完後再標記已攝取。')}</p><Button kind="primary" onClick={async () => { try { if (!ctx.writeBatch) throw Error(t('批次寫入尚未就緒，請重新開啟。')); const previous = records(ctx, 'nutrition_records').filter(row => row.data.date === dayMove(date, -1) && row.data.status === 'consumed'); const entries = previous.map(row => { const data: Record<string, any> = { ...row.data, date, status: 'planned', timezone: getPreferences().timezone }; delete data.occurredAt; delete data.batchId; delete data.allocationId; delete data.recognitionId; return { kind: 'nutrition_records' as const, entityId: stableId('nutrition-copy-day', JSON.stringify([ctx.user.id, row.id, date])), data }; }).filter(entry => !ctx.rows.some(row => row.id === entry.entityId)); if (!entries.length) { ctx.toast(t`沒有可複製的餐點，或 ${date} 已建立複本。`); ctx.close(); return; } await ctx.writeBatch(entries); ctx.close(); ctx.toast(t('餐點已保存於本機，待確認攝取')); } catch (error: any) { setError(error.message); ctx.close(); } }}>{t`複製到 ${date}`}</Button></div> )}>{t('複製昨天')}</Button>}</div>}</div></details></div>
            {targets.length > 1 && <NutritionLabel label="比較目標版本"><select value={targetId} onChange={event => setTargetId(event.target.value)}><option value="">{t('此日期有多份目標，請選擇要比較的版本')}</option>{targets.map(row => <option key={row.id} value={row.id}>{row.data.name}</option>)}</select></NutritionLabel>}
            {summary.data && (summary.data.recordedDates.length > 0 || targetValues) && <><div className="nutrition-stat-grid">{['energy', 'protein', 'carbohydrate', 'fat'].map(key => { const nutrient = NUTRIENTS.find(row => row.id === key)!, total = summary.data!.totals[key], goal = targetValues?.[key], comparison = goal ? compareNutritionTarget(total, goal) : null; return <div className="nutrition-stat" key={key}><span>{t(nutrient.name)}</span><strong><span className="nutrition-stat-value">{summaryNutrientNumber(total?.amount, key)}</span><small>{nutrient.unit}</small></strong>{goal && <small className="nutrition-stat-target">{t('目標')} {summaryNutrientNumber(goal.amount, key)} {goal.unit}</small>}{comparison?.progress != null && <progress max={1} value={comparison.progress} aria-label={t(nutrient.name) + ' ' + t('目標')}/>}<span className="nutrition-stat-detail">{summary.data!.recordedDates.length > 0 && !total?.complete && <small>{t('營養資料不完整')}</small>}</span></div>; })}</div></>}
            <div className="nutrition-section-title"><h2>{t('餐點')}</h2></div>
            {meals.slice(0, limit).map(row => {
                const identity = mealDiaryIdentity(row.data as NutritionRecord);
                const metadata = [from !== date || row.data.date !== date ? row.data.date : '', t(mealSlotLabel(row.data.mealSlot)), identity.portion, nutrientNumber(row.data.calculation.totals.energy?.amount) + ' kcal', t(statusLabel(row.data.status))].filter(Boolean).join(' · ');
                return <article className="nutrition-diary-row" key={row.id}><button onClick={() => ctx.modal(<MealDetailTitle title={identity.title}/>, <NutritionRecordDetail ctx={ctx} row={row}/>)}><strong>{identity.title}</strong>{identity.ingredients && <small>{identity.ingredients}</small>}<span className="nutrition-date">{metadata}</span></button>{row.data.status === 'planned' && <Button disabled={confirming} onClick={() => confirmConsumed(row)}>{t('我已吃完')}</Button>}</article>;
            })}{meals.length > limit && <Button onClick={() => setLimit(limit + 50)}>{t('載入更多')}</Button>}{!meals.length && <Empty title={t('這天還沒有餐點紀錄')} action={<Button onClick={() => openMeal()}>{t('記錄第一餐')}</Button>}/>}
            {records(ctx, 'meal_recognitions').filter(row => row.data.mode !== 'label' && row.data.status !== 'confirmed' && row.data.status !== 'superseded').map(row => <div className="nutrition-diary-row" key={row.id}><span>{t('待確認餐點辨識')} · {row.updatedAt.slice(0, 10)}</span><Button onClick={() => ctx.modal(t('確認辨識餐點'), <MealPhotoForm ctx={ctx} recognitionId={row.id}/>)}>{t('繼續確認')}</Button></div>)}
            {summary.data && <details className="nutrition-details"><summary>{t('營養素明細')}</summary><NutrientSummary totals={summary.data.totals} targets={targetValues} custom={[...new Map([...summary.data.customNutrients, ...target?.data.customNutrients || []].map(value => [value.id, value])).values()]}/>
            {target && <NutritionPeriodTarget ctx={ctx} target={target.data as NutritionTargetRevision} date={date} view={view}/>}
            {from === date && <NutritionReferencePanel ctx={ctx} target={target?.data as NutritionTargetRevision | undefined} date={date} view={view}/>}
            </details>}
        </>}
        {tab === 'foods' && <>{records(ctx, 'meal_recognitions').filter(row => row.data.mode === 'label' && !records(ctx, 'foods').some(food => food.data.source?.raw?.origin?.sourceId === row.id || food.data.source?.raw?.previousSourceId === row.id)).map(row => <div className="nutrition-diary-row" key={row.id}><span>{t('待確認食品標示')} · {row.updatedAt.slice(0, 10)}</span><Button onClick={() => ctx.modal(t('確認食品標示'), <MealPhotoForm ctx={ctx} mode="label" recognitionId={row.id}/>)}>{t('繼續確認')}</Button></div>)}<div className="nutrition-toolbar"><NutritionLabel label="搜尋私人食品"><input type="search" value={search} onChange={event => { setSearch(event.target.value); setLimit(50); }}/></NutritionLabel></div>{foods.slice(0, limit).map(row => <section className="nutrition-diary-row" key={row.id}><div><strong>{foodDisplayName(row.data as FoodRevision)}</strong><FoodSource food={row.data as FoodRevision}/></div><div className="nutrition-actions"><Button onClick={() => ctx.modal(t('修改食品'), <FoodForm ctx={ctx} row={row}/>)}>{t('修改')}</Button><Button onClick={() => ctx.modal(t('新增餐點'), <MealForm ctx={ctx} initialDate={date} recipe={{ schemaVersion: 1, name: foodDisplayName(row.data as FoodRevision), version: id(), ingredients: selectMealFood({ items: [], unmatched: [] }, 'new', row.data as FoodRevision, recentMealFoods(ctx.rows, ctx.user.id)).items }}/ >)}>{t('加入餐點')}</Button></div></section>)}{foods.length > limit && <Button onClick={() => setLimit(limit + 50)}>{t('載入更多')}</Button>}{!foods.length && <Empty title={search ? c('找不到符合的食品', 'No matching foods', '一致する食品はありません') : c('尚無私人食品', 'No private foods yet', '登録した食品はまだありません')} action={search ? <Button onClick={() => setSearch('')}>{t('清除搜尋')}</Button> : undefined}/>}</>}
        {tab === 'recipes' && <><h2>{t('常用食譜')}</h2>{records(ctx, 'recipes').map(row => <article className="nutrition-diary-row" key={row.id}><div><strong>{row.data.name}</strong><small>{row.data.ingredients.length} {t('種食材')}</small></div><div className="nutrition-actions"><Button onClick={() => ctx.modal(t('套用食譜'), <MealForm ctx={ctx} recipe={row.data as RecipeRevision} initialDate={date}/>)}>{t('加入餐點')}</Button><Button onClick={() => ctx.modal(t('批次料理分餐'), <MealForm ctx={ctx} recipe={row.data as RecipeRevision} mode="batch" initialDate={date}/>)}>{t('分配多餐')}</Button><Button onClick={() => ctx.modal(t('修改食譜'), <MealForm ctx={ctx} row={row} mode="recipe"/>)}>{t('修改')}</Button><Button onClick={() => ctx.modal(t('複製食譜'), <MealForm ctx={ctx} recipe={{ ...row.data as RecipeRevision, name: row.data.name + t('（複本）') }} mode="recipe"/>)}>{t('複製')}</Button></div></article>)}{!records(ctx, 'recipes').length && <Empty title={c('尚無常用食譜', 'No recipes yet', 'レシピはまだありません')}/>}<h2>{t('料理與餐盒')}</h2>{records(ctx, 'meal_batches').slice(0, limit).map(row => <article className="nutrition-diary-row" key={row.id}><div><strong>{row.data.name}</strong><span>{row.data.date} · {row.data.allocations.length} {t('餐次')}</span></div><Button onClick={() => ctx.modal(t('修改料理與分餐'), <MealForm ctx={ctx} mode="batch" row={row}/>)}>{t('查看分餐')}</Button></article>)}</>}
        {tab === 'targets' && <><NutritionCheckIn ctx={ctx} day={date}/>{records(ctx, 'nutrition_targets').map(row => <article className="nutrition-diary-row" key={row.id}><div><strong>{row.data.name}</strong><span>{row.data.validFrom} — {row.data.validTo || t('持續適用')}</span><small>{row.data.rules.length} {t('個目標')}</small></div><Button onClick={() => ctx.modal(t('修改目標'), <NutritionTargetForm ctx={ctx} row={row}/>)}>{t('修改')}</Button></article>)}</>}
        {tab === 'targets' && !records(ctx, 'nutrition_targets').length && <Empty title={c('尚未設定攝取目標', 'No intake targets yet', '摂取目標はまだありません')}/>}
        {(error || summary.error) && <p role="alert" className="error-box">{t(error || summary.error)}</p>}
    </div>;
}
