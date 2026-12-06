
p=SRC/'apps/web/src/pages/Nutrition.tsx';s=p.read_text()
start=s.index('function NutritionRecordDetail(');end=s.index('<RecognitionHistory ctx={ctx}',start)
replacement="""function MealDetailTitle({ title }: { title: string }) {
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
        <div className="nutrition-actions"><Button onClick={() => ctx.modal(t('修改餐點'), <MealForm ctx={ctx} row={row}/>)}>{t('修改餐點')}</Button><Button onClick={() => { const recipe = snapshotRecipe(data.calculation, data.name); ctx.modal(t('複製餐點'), <MealForm ctx={ctx} recipe={recipe}/>); }}>{t('複製餐點')}</Button></div>
        <dl className="meal-record-macros">{NUTRIENTS.filter(def => ['energy', 'protein', 'carbohydrate', 'fat'].includes(def.id)).map(def => { const total = data.calculation.totals[def.id]; return <div key={def.id}><dt>{t(def.name)}</dt><dd>{nutrientNumber(total?.amount)} <small>{def.unit}</small>{total && !total.complete && total.amount !== null && <small className="nutrition-partial">{t('部分資料')}</small>}</dd></div>; })}</dl>
        {data.note && <p className="meal-record-note">{data.note}</p>}
        <details className="nutrition-details"><summary>{c('查看所有營養素', 'View all nutrients', 'すべての栄養素を見る')}</summary><NutrientSummary totals={data.calculation.totals} custom={data.calculation.input.customNutrients}/></details>
        {ingredients.length > 0 && <details className="nutrition-details meal-record-ingredients"><summary>{t('食材')} · {ingredients.length}</summary>{ingredients.map(item => <section className="meal-ingredient-row" key={item.id}><strong>{foodDisplayName(item.food)}</strong><span>{item.quantity.value} {item.quantity.unit === 'serving' ? t('份') : item.quantity.unit} · {[t(foodStateLabel(item.quantityState || item.food.state)), item.cookingMethod].filter(Boolean).join(' · ')}</span><FoodSource food={item.food} showBasis={false}/></section>)}</details>}
        """
s=s[:start]+replacement+s[end:];p.write_text(s)
change_file('apps/web/src/components/NutritionFields.tsx',"export function FoodSource({ food }: { food: FoodRevision })","export function FoodSource({ food, showBasis = true }: { food: FoodRevision; showBasis?: boolean })")
old="""return <small className="muted">{provider && provider + ' · '}{food.basis.value} {food.basis.unit}{food.state === 'raw' ? ' · ' + t('生重') : food.state === 'cooked' ? ' · ' + t('熟重') : ''}{estimate && ' · ' + estimate}{food.source.provider === 'photo' && !food.nutrients.length ? ' · ' + c('營養值未填', 'Nutrition not entered', '栄養値未入力') : ''}</small>;"""
new="""return <small className="muted">{[provider, showBasis ? food.basis.value + ' ' + food.basis.unit : '', showBasis && food.state === 'raw' ? t('生重') : showBasis && food.state === 'cooked' ? t('熟重') : '', estimate, food.source.provider === 'photo' && !food.nutrients.length ? c('營養值未填', 'Nutrition not entered', '栄養値未入力') : ''].filter(Boolean).join(' · ')}</small>;"""
change_file('apps/web/src/components/NutritionFields.tsx',old,new)
p=SRC/'apps/web/src/pages/Nutrition.css'
p.write_text(p.read_text()+"""
/* Meal totals and prose stay together; secondary detail follows the note. */
.meal-entry-mode { display:flex; gap:4px; margin-block:4px 12px; padding:4px; border:1px solid var(--line); border-radius:12px; }
.meal-entry-mode > .btn { flex:1; min-inline-size:0; min-block-size:44px; border:0; background:transparent; color:var(--muted); white-space:normal; }
.meal-entry-mode > .btn.selected { background:var(--raised); color:var(--accent); }
.meal-editor .meal-note-editor { field-sizing:content; block-size:auto; min-block-size:10lh; max-block-size:none; line-height:1.65; resize:vertical; }
.meal-record { gap:16px; }
.meal-record-meta { margin:0; color:var(--muted); font-size:.8125rem; line-height:1.5; }
.meal-record-macros { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:12px; padding-block:12px; margin:0; border-block:1px solid var(--line); }
.meal-record-macros > div { min-inline-size:0; }
.meal-record-macros dt { color:var(--muted); font-size:.8125rem; }
.meal-record-macros dd { margin:4px 0 0; font-size:1.375rem; line-height:1.3; font-weight:600; font-variant-numeric:tabular-nums; }
.meal-record-macros > div:first-child dd { color:var(--accent); }
.meal-record-macros dd small { font-size:.75rem; font-weight:400; color:var(--muted); }
.meal-record-note { white-space:pre-wrap; overflow-wrap:anywhere; margin:0; line-height:1.7; max-inline-size:66ch; }
.meal-record .nutrition-details { margin:0; border-block-start:0; }
.meal-ingredient-row { display:grid; gap:4px; padding:12px 0; border-block-start:1px solid var(--line); overflow-wrap:anywhere; }
.meal-ingredient-row > span, .meal-ingredient-row > small { color:var(--muted); font-size:.875rem; }
.meal-ingredient-row > small:empty { display:none; }
.modal:has(.meal-detail-title) > header { align-items:flex-start; }
.modal:has(.meal-detail-title) > header h2 { min-inline-size:0; flex:1; }
.meal-detail-title { display:flex; align-items:flex-start; gap:4px; min-inline-size:0; }
.meal-detail-title-text { flex:1; min-inline-size:0; display:-webkit-box; -webkit-box-orient:vertical; -webkit-line-clamp:2; overflow:hidden; }
.meal-detail-title[data-expanded=true] .meal-detail-title-text { display:block; overflow:visible; -webkit-line-clamp:unset; }
.meal-title-toggle { display:grid; place-items:center; flex:0 0 44px; inline-size:44px; min-block-size:44px; padding:8px; border:0; border-radius:8px; background:transparent; color:inherit; cursor:pointer; }
.meal-title-toggle[hidden] { display:none; }
.meal-title-toggle svg { transform:rotate(90deg); }
.meal-detail-title[data-expanded=true] .meal-title-toggle svg { transform:rotate(-90deg); }
.meal-title-toggle:focus-visible { outline:2px solid var(--accent); outline-offset:2px; }
@container nutrition (inline-size < 41rem) {
  .nutrition-page .nutrition-date-navigation { flex-wrap:nowrap; }
  .nutrition-page .nutrition-date-navigation > input[type=date] { flex:1 1 0; }
}
@container nutrition (inline-size < 21rem) {
  .nutrition-page .nutrition-stat-grid, .meal-record-macros { grid-template-columns:repeat(2,minmax(0,1fr)); gap:12px 16px; }
  .nutrition-page .nutrition-stat strong { flex-wrap:nowrap; }
}
""")
result={'detailImplemented':True,'cssFieldSizing':page.evaluate("CSS.supports('field-sizing','content')")}
