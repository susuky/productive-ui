
def change_file(rel,old,new):
 p=SRC/rel;s=p.read_text()
 if s.count(old)!=1: raise ValueError(f'{rel}: expected 1 match, got {s.count(old)}')
 p.write_text(s.replace(old,new))
change_file('apps/web/src/lib/exercises.ts',"import { exerciseSearchNames } from './exercise-names.ts';","import { exerciseSearchNames, normalizeExerciseSearch } from './exercise-names.ts';")
change_file('apps/web/src/lib/exercises.ts',"const query = normalize(filter.query.trim());","const terms = normalizeExerciseSearch(filter.query).split(' ').filter(Boolean);")
change_file('apps/web/src/lib/exercises.ts',"(!query || catalog.searchText.get(row.id)!.includes(query))","terms.every(term => normalizeExerciseSearch(catalog.searchText.get(row.id)!).includes(term))")
change_file('apps/web/src/pages/Training.tsx',"<span>{c('設定', 'Settings', '設定')}</span></Button>}","<span>{c('筆記', 'Notes', 'メモ')}</span></Button>}")
change_file('apps/web/src/pages/Training.tsx',"const disabled = this.state.recoverySaving || this.state.saving || this.state.navigating","const readyToFinish = session?.data.status === 'active' && editorSetCount > 0 && recordedSets === editorSetCount;\n        const disabled = this.state.recoverySaving || this.state.saving || this.state.navigating")
change_file('apps/web/src/pages/Training.tsx',"<SessionActivityButton key={ctx.user.id+':'+session.id+':'+ctx.privacyGeneration}","{readyToFinish && !linkedActivity && <Button kind=\"text small\" disabled={disabled} onClick={() => this.saveSession(session, 'progress')}>{c('儲存進度', 'Save progress', '進捗を保存')}</Button>}<SessionActivityButton key={ctx.user.id+':'+session.id+':'+ctx.privacyGeneration}")
old="""<Button kind="primary" disabled={disabled} data-ux-action="save_workout" onClick={() => this.saveSession(session, session.data.status === 'active' ? 'progress' : 'save')}>{this.state.saving ? t('儲存中') : session.data.status === 'active' ? c('儲存進度', 'Save progress', '進捗を保存') : t('儲存訓練')}</Button>"""
new="""<Button kind="primary" disabled={disabled} data-ux-action={readyToFinish ? 'complete_workout' : 'save_workout'} onClick={() => this.saveSession(session, readyToFinish ? 'finish' : session.data.status === 'active' ? 'progress' : 'save')}>{this.state.saving ? t('儲存中') : readyToFinish ? c('完成訓練', 'Complete workout', 'トレーニングを完了') : session.data.status === 'active' ? c('儲存進度', 'Save progress', '進捗を保存') : t('儲存訓練')}</Button>"""
change_file('apps/web/src/pages/Training.tsx',old,new)
change_file('apps/web/src/components/SetLogger.css',".routine-block .routine-set-table tbody[data-next-set=true]{--ink:#25301e;--muted:#59644e;--surface:#e9eedc;--line:#b6c1a8;--accent:#3e5b22;background:#e9eedc;border-radius:.75rem}",".routine-block .routine-set-table tbody[data-next-set=true]{background:color-mix(in srgb,var(--accent) 7%,var(--surface));border-radius:.75rem;box-shadow:inset 3px 0 0 var(--accent)}")
change_file('apps/web/src/components/SetLogger.css',".routine-block .routine-set-table tbody[data-next-set=true] select{background:#f5f7ed;color:var(--ink);border-color:var(--line)}",".routine-block .routine-set-table tbody[data-next-set=true] select{background:var(--surface);color:var(--ink);border-color:color-mix(in srgb,var(--accent) 35%,var(--line))}")
change_file('apps/web/src/components/SetLogger.css',".routine-block .routine-set-table tbody[data-next-set=true] .set-record-control>button{background:#334823;color:#eff4e4;border-color:#334823}",".routine-block .routine-set-table tbody[data-next-set=true] .set-record-control>button{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}")
p=SRC/'apps/web/src/lib/meal-totals.ts'
p.write_text("""import type { MealIngredientInput } from '../../../../packages/domain/nutrition.ts';
import type { NutrientMeasurement } from '../../../../packages/domain/nutrient-registry.ts';

export function isMealTotalItem(item: MealIngredientInput) {
    return item.food.source.provider === 'manual-meal';
}

/** A one-off meal uses the existing embedded food snapshot and one-serving calculation. */
export function mealTotalItem(mealId: string, version: string, name: string, nutrients: NutrientMeasurement[], previous?: MealIngredientInput): MealIngredientInput {
    return {
        ...(previous || {}), id: previous?.id || mealId + ':totals',
        food: {
            ...(previous?.food || {}), schemaVersion: 1, name, version, foodType: 'dish', state: 'prepared',
            basis: { value: '1', unit: 'serving' }, nutrients,
            source: { ...(previous?.food.source || {}), provider: 'manual-meal', sourceId: previous?.food.source.sourceId || mealId, version },
        },
        quantity: { value: '1', unit: 'serving' }, inputMethod: 'manual',
    };
}
""")
change_file('apps/web/src/pages/Nutrition.tsx',"import './Nutrition.css';","import { isMealTotalItem, mealTotalItem } from '../lib/meal-totals.ts';\nimport './Nutrition.css';")
change_file('apps/web/src/pages/Nutrition.tsx',"identityReviews?: MealIdentityReviews;","entryMode?: 'ingredients' | 'totals'; manualNutrients?: NutrientMeasurement[];\n    identityReviews?: MealIdentityReviews;")
change_file('apps/web/src/pages/Nutrition.tsx',"const base = row?.data as any, baseCalculation = base?.calculation as NutritionCalculationSnapshot | undefined;","const base = row?.data as any, baseCalculation = base?.calculation as NutritionCalculationSnapshot | undefined;\n    const startingItems: MealIngredientInput[] = baseCalculation?.input.items || base?.ingredients || recipe?.ingredients || [];\n    const startingManual = mode === 'meal' && startingItems.length === 1 && isMealTotalItem(startingItems[0]) ? startingItems[0] : undefined;")
change_file('apps/web/src/pages/Nutrition.tsx',"items: structuredClone(initialRecognition ? mealRecognitionIngredients(initialRecognition) : baseCalculation?.input.items || base?.ingredients || recipe?.ingredients || []),","entryMode: mode === 'meal' && !initialRecognition && (startingManual || !startingItems.length) ? 'totals' : 'ingredients', manualNutrients: structuredClone(startingManual?.food.nutrients || []),\n        items: structuredClone(initialRecognition ? mealRecognitionIngredients(initialRecognition) : startingManual ? [] : startingItems),")
old="const calculation = React.useMemo(() => mealCalculation({ items: data.items, ...(data.portion ? { portion: data.portion } : {}), ...(data.customNutrients ? { customNutrients: data.customNutrients } : {}), ...(data.conversionRules ? { conversionRules: data.conversionRules } : {}) }), [data.items, data.portion, data.customNutrients, data.conversionRules]);"
new="""const totalsMode = mode === 'meal' && data.entryMode === 'totals' && !recognition;
    const calculation = React.useMemo(() => mealCalculation({
        items: totalsMode ? [mealTotalItem(data.entityId, data.version, data.name.trim() || t('餐點'), data.manualNutrients || [], startingManual)] : data.items,
        ...(!totalsMode && data.portion ? { portion: data.portion } : {}), ...(data.customNutrients ? { customNutrients: data.customNutrients } : {}), ...(data.conversionRules ? { conversionRules: data.conversionRules } : {}),
    }), [totalsMode, data.items, data.manualNutrients, data.name, data.version, data.portion, data.customNutrients, data.conversionRules]);
    const hasMealInput = !totalsMode || (data.manualNutrients || []).some(item => item.value !== null && item.value !== '');
"""
change_file('apps/web/src/pages/Nutrition.tsx',old,new)
change_file('apps/web/src/pages/Nutrition.tsx',"if (busy.current || mediaBusy.current || matching || identityBusy || !draft.ready || !calculation.value || unmatched.length || batch?.error)","if (busy.current || mediaBusy.current || matching || identityBusy || !draft.ready || !calculation.value || !hasMealInput || unmatched.length || batch?.error)")
old="""{mealFields}
        <Button kind={data.items.length ? '' : 'primary'}"""
new="""{mealFields}
        {mode === 'meal' && !recognition && <div className="meal-entry-mode" role="group" aria-label={c('營養輸入方式', 'Nutrition entry', '栄養の入力方法')}><Button kind={totalsMode ? 'selected' : ''} aria-pressed={totalsMode} onClick={() => change({ entryMode: 'totals' })}>{c('本餐營養', 'Meal totals', '食事の栄養')}</Button><Button kind={!totalsMode ? 'selected' : ''} aria-pressed={!totalsMode} onClick={() => change({ entryMode: 'ingredients' })}>{c('依食材計算', 'By ingredient', '食材から計算')}</Button></div>}
        {totalsMode && <NutrientFields quickMacros value={data.manualNutrients || []} custom={data.customNutrients} onChange={manualNutrients => change({ manualNutrients })} onCustomChange={customNutrients => change({ customNutrients })}/>}
        <NutritionLabel label="備註"><textarea className="meal-note-editor" rows={6} value={data.note} onChange={event => change({ note: event.target.value })}/></NutritionLabel>
        {!totalsMode && <><Button kind={data.items.length ? '' : 'primary'}"""
change_file('apps/web/src/pages/Nutrition.tsx',old,new)
change_file('apps/web/src/pages/Nutrition.tsx',"""        </section>; })}
        {mode !== 'meal'""","""        </section>; })}</>}
        {mode !== 'meal'""")
change_file('apps/web/src/pages/Nutrition.tsx',"""        <NutritionLabel label="備註"><textarea value={data.note} onChange={event => change({ note: event.target.value })}/></NutritionLabel>
        {mode === 'meal'""","""        {mode === 'meal'""")
change_file('apps/web/src/pages/Nutrition.tsx',"|| !calculation.value || unmatched.length > 0 || !!batch?.error}","|| !calculation.value || !hasMealInput || unmatched.length > 0 || !!batch?.error}")
change_file('apps/web/src/pages/Nutrition.tsx',"""            <Button kind="text" onClick={() => navigate({ date: today(), from: today() })}>{t('今天')}</Button>
""","")
change_file('apps/web/src/pages/Nutrition.tsx',"""<Button onClick={() => navigate({ from: dayMove(date, -6) })}>{t('最近七天')}</Button>""","""<Button onClick={() => navigate({ date: today(), from: today() })}>{t('今天')}</Button><Button onClick={() => navigate({ from: dayMove(date, -6) })}>{t('最近七天')}</Button>""")
change_file('apps/web/src/pages/Nutrition.tsx',"ctx.modal(identity.title, <NutritionRecordDetail","ctx.modal(<MealDetailTitle title={identity.title}/>, <NutritionRecordDetail")
p=SRC/'apps/web/src/lib/context.ts';s=p.read_text();s="import type { ReactNode } from 'react';\n"+s;s=s.replace("modal: (title: string, content: any) => void;","modal: (title: ReactNode, content: any) => void;");p.write_text(s)
result={'edited':['Nutrition.tsx','Nutrition.css pending','Training.tsx','SetLogger.css','lib/exercises.ts','lib/meal-totals.ts','lib/context.ts']}
