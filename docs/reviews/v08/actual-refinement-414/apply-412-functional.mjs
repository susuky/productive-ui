import { readFile, writeFile, mkdir } from 'node:fs/promises';

// The seven inspected files use materialized effective 408 / 396 sources.
// Run from the existing 414 controller. No product data or draft handlers change.
const sourceRoot = new URL('./materials/apps/web/src/', import.meta.url);
const outputRoot = new URL('./candidate-shared/apps/web/src/', import.meta.url);
const changes = [
  {
    "path": "pages/Plans.tsx",
    "replacements": [
      [
        "        {restored && <p role=\"status\" className=\"small muted\">{c('已還原未儲存的草稿', 'Unsaved draft restored', '未保存の下書きを復元しました')}</p>}\n        {source.current.copy && <p role=\"status\" className=\"small muted\">{c('已切換為新課表，請按「儲存新課表」。', 'New plan draft ready. Select Save new plan.', '新しいプランの下書きです。「新しいプランを保存」を押してください。')}</p>}\n        {ready && <div className=\"plan-form-scroll\" hidden={picking}><fieldset className=\"plan-form-fields\" disabled={saving || picking || !ready}>",
        "        {ready && <div className=\"plan-form-scroll\" hidden={picking}>\n            {restored && <p role=\"status\" className=\"small muted\">{c('已還原未儲存的草稿', 'Unsaved draft restored', '未保存の下書きを復元しました')}</p>}\n            {source.current.copy && <p role=\"status\" className=\"small muted\">{c('已切換為新課表，請按「儲存新課表」。', 'New plan draft ready. Select Save new plan.', '新しいプランの下書きです。「新しいプランを保存」を押してください。')}</p>}\n            <fieldset className=\"plan-form-fields\" disabled={saving || picking || !ready}>"
      ],
      [
        "<div className=\"form-actions plan-form-actions\"><span role=\"status\" aria-live=\"polite\">",
        "<div className=\"form-actions plan-form-actions plan-completion\"><span role=\"status\" aria-live=\"polite\">"
      ],
      [
        "<Button disabled={saving || !ready} onClick={requestClose}>{t('關閉')}</Button>",
        "<Button kind=\"plan-close-action\" disabled={saving || !ready} onClick={requestClose}>{t('關閉')}</Button>"
      ],
      [
        "<Button disabled={saving || !ready} onClick={discard}>{c('捨棄草稿', 'Discard draft', '下書きを破棄')}</Button>",
        "<details className=\"plan-draft-actions\"><summary aria-label={t('更多操作')} title={t('更多操作')}><Icon name=\"more\" size={20}/></summary><div><Button disabled={saving || !ready} onClick={discard}>{c('捨棄草稿', 'Discard draft', '下書きを破棄')}</Button></div></details>"
      ]
    ],
    "append": ""
  },
  {
    "path": "pages/PlanEditor.css",
    "replacements": [],
    "append": "\n/* Keep the native editor's completion controls outside its one scrolling body. */\n.plan-draft-actions { position:relative; flex:none; }\n.plan-draft-actions > summary { display:flex; align-items:center; justify-content:center; inline-size:44px; min-block-size:44px; padding:0; border:1px solid var(--line); border-radius:var(--radius); cursor:pointer; list-style:none; }\n.plan-draft-actions > summary::-webkit-details-marker { display:none; }\n.plan-draft-actions > summary:focus-visible { outline:2px solid var(--accent); outline-offset:3px; }\n.plan-draft-actions > div { position:absolute; z-index:2; inset-block-end:calc(100% + 8px); inset-inline-end:0; inline-size:max-content; max-inline-size:calc(100vw - 24px); padding:8px; background:var(--surface); border:1px solid var(--line); border-radius:var(--radius); box-shadow:0 8px 24px rgb(0 0 0 / .12); }\n.plan-draft-actions > div > .btn { inline-size:100%; white-space:normal; text-align:start; }\n@media (max-width:600px) {\n dialog.modal-backdrop:has(.plan-form) { padding:0; overflow:clip; align-items:stretch; }\n .modal:has(.plan-form) { inline-size:100%; max-inline-size:100%; block-size:var(--modal-viewport-height,100dvh); max-block-size:var(--modal-viewport-height,100dvh); border:0; border-radius:0; }\n .modal:has(.plan-form) > .modal-content { flex:1 1 auto; min-block-size:0; }\n .plan-form { flex:1 1 auto; min-block-size:0; overflow:clip; }\n .plan-form > .plan-form-scroll { flex:1 1 auto; min-block-size:0; overflow-y:auto; overflow-x:clip; overscroll-behavior:contain; scrollbar-gutter:auto; padding:12px; }\n .plan-form > .plan-form-scroll > p { margin-block:0 12px; }\n .plan-form > p { margin-inline:12px; }\n .plan-form .plan-form-fields,.plan-form .plan-metadata { min-inline-size:0; }\n .plan-form .plan-target-card { padding:12px; }\n .plan-form :is(input,select,textarea) { padding-inline:10px; }\n .plan-form .plan-metadata textarea { inline-size:100%; field-sizing:content; max-block-size:none; min-block-size:8em; overflow:hidden; resize:none; }\n .plan-form .plan-form-actions { flex:none; position:static; padding:12px 12px max(12px,env(safe-area-inset-bottom,0px)); }\n .plan-form .plan-completion { display:grid; grid-template-columns:44px minmax(0,1fr); align-items:center; gap:8px; }\n .plan-form .plan-completion > span { grid-column:1/-1; }\n .plan-form .plan-completion > span:empty { display:none; }\n .plan-form .plan-completion > .plan-close-action { display:none; }\n .plan-form .plan-completion > .btn:not(.primary):not(.plan-close-action) { grid-column:1/-1; }\n .plan-form .plan-completion > .primary { grid-column:2; grid-row:2; min-inline-size:0; white-space:normal; }\n .plan-form .plan-completion:not(:has(> span:not(:empty))) > .primary { grid-row:1; }\n .plan-form .plan-completion > .plan-draft-actions { grid-column:1; grid-row:2; }\n .plan-form .plan-completion:not(:has(> span:not(:empty))) > .plan-draft-actions { grid-row:1; }\n .plan-form .plan-draft-actions > div { inset-inline-start:0; inset-inline-end:auto; }\n .plan-form .plan-exercise-picker { padding-inline:12px; }\n}\n"
  },
  {
    "path": "pages/Journal.tsx",
    "replacements": [
      [
        "    dateInput = React.createRef<HTMLInputElement>();",
        "    dateInput = React.createRef<HTMLInputElement>();\n    periodControl = React.createRef<HTMLButtonElement>();"
      ],
      [
        "    openDay = (anchor: string) => this.setState({ anchor, anchorFallback: anchor, view: 'day', limit: 30 }, () => this.dateInput.current?.focus({ preventScroll: true }));",
        "    openDay = (anchor: string) => this.setState({ anchor, anchorFallback: anchor, view: 'day', limit: 30 }, () => this.periodControl.current?.focus({ preventScroll: true }));"
      ],
      [
        "<div className=\"tabs\">{[['week', t(\"週檢視\")], ['day', c(\"日\", \"Day\", \"日\")], ['month', t(\"月\")], ['year', t(\"年\")], ['range', c(\"自訂區間\", \"Custom range\", \"日付範囲\")], ['cycle', t(\"訓練週期\")], ['exercise', t(\"動作\")], ['compare', t(\"對照\")]].map(([v, l]) => <button key={v} className={s.view === v ? 'selected' : ''} aria-pressed={s.view === v} onClick={() => this.setState({ view: v, filtersOpen: v === 'exercise' || s.filtersOpen })}>{l}</button>)}</div>",
        "<select className=\"journal-view-select\" aria-label={c(\"日誌檢視\", \"Journal view\", \"日誌表示\")} value={s.view} onChange={e => this.setState({ view: e.target.value, filtersOpen: ['range', 'exercise', 'cycle'].includes(e.target.value) || s.filtersOpen })}>{[['week', t(\"週檢視\")], ['day', c(\"日\", \"Day\", \"日\")], ['month', t(\"月\")], ['year', t(\"年\")], ['range', c(\"自訂區間\", \"Custom range\", \"日付範囲\")], ['cycle', t(\"訓練週期\")], ['exercise', t(\"動作\")], ['compare', t(\"對照\")]].map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>"
      ],
      [
        "<div className=\"range-controls journal-date-controls\">{s.view !== 'compare' && (['range', 'exercise', 'cycle'].includes(s.view) ? <><input aria-label={t(\"起始日期\")} type=\"date\" value={cycle?.data.from || s.from} disabled={!!cycle} onChange={e => this.setState({ from: e.target.value })}/><span>{t(\"至\")}</span><input aria-label={t(\"結束日期\")} type=\"date\" value={cycle?.data.to || s.to} disabled={!!cycle} onChange={e => this.setState({ to: e.target.value })}/></> : <input ref={this.dateInput} aria-label={t(\"跳到日期\")} type=\"date\" value={s.anchor || ''} onChange={e => this.setAnchor(e.target.value)}/>)}<button className=\"link\" onClick={() => void this.recent(all.at(-1)?.data.date)}>{t(\"最近紀錄\")}</button><Button kind=\"icon journal-bookmark-action\" aria-label={t(\"收藏目前期間\")} title={t(\"收藏目前期間\")} disabled={!datesReady || s.bookmarkBusy} onClick={this.beginBookmark}><Icon name=\"bookmark\" size={18}/></Button>{s.view === 'cycle' && <select aria-label={c(\"選擇訓練週期\", \"Choose a training cycle\", \"トレーニング期間を選択\")} value={cycle?.id || ''} onChange={e => this.selectCycle(e.target.value)}><option value=\"\">{c(\"選擇訓練週期\", \"Choose a training cycle\", \"トレーニング期間を選択\")}</option>{cycles.map(c => <option value={c.id} key={c.id}>{c.data.name}</option>)}</select>}</div>",
        ""
      ],
      [
        "        {bookmarks.length > 0 && <div className=\"journal-saved-periods\">\n            {bookmarks.length > 0 && <label className=\"journal-bookmark-picker\"><select aria-label={t('收藏閱讀期間')} value={s.selectedBookmark} disabled={s.bookmarkBusy || !bookmarks.length} onChange={e => this.selectBookmark(e.target.value)}><option value=\"\">{t(bookmarks.length ? '選擇收藏期間' : '尚無收藏期間')}</option>{bookmarks.map(bookmark => <option key={bookmark.id} value={bookmark.id}>{bookmark.name}</option>)}</select></label>}\n            \n            {s.selectedBookmark && <Button kind=\"text\" disabled={s.bookmarkBusy} onClick={() => this.saveBookmark(true)}>{t('移除收藏')}</Button>}\n        </div>}\n",
        ""
      ],
      [
        "            <div className=\"journal-filter-actions\"><label className=\"checkbox journal-health-toggle\"><input type=\"checkbox\" checked={s.health} onChange={e => this.setState({ health: e.target.checked })}/>{t(\"同期身體資訊\")}</label>{filterCount > 0 && <Button kind=\"text\" onClick={this.clearFilters}>{t('清除篩選')}</Button>}</div>",
        "            <div className=\"journal-filter-actions\"><label className=\"checkbox journal-health-toggle\"><input type=\"checkbox\" checked={s.health} onChange={e => this.setState({ health: e.target.checked })}/>{t(\"同期身體資訊\")}</label>{filterCount > 0 && <Button kind=\"text\" onClick={this.clearFilters}>{t('清除篩選')}</Button>}</div>\n            {!searching && <><div className=\"range-controls journal-date-controls\">{s.view !== 'compare' && (['range', 'exercise', 'cycle'].includes(s.view) ? <><input aria-label={t(\"起始日期\")} type=\"date\" value={cycle?.data.from || s.from} disabled={!!cycle} onChange={e => this.setState({ from: e.target.value })}/><span>{t(\"至\")}</span><input aria-label={t(\"結束日期\")} type=\"date\" value={cycle?.data.to || s.to} disabled={!!cycle} onChange={e => this.setState({ to: e.target.value })}/></> : <input ref={this.dateInput} aria-label={t(\"跳到日期\")} type=\"date\" value={s.anchor || ''} onChange={e => this.setAnchor(e.target.value)}/>)}<button className=\"link\" onClick={() => void this.recent(all.at(-1)?.data.date)}>{t(\"最近紀錄\")}</button><Button kind=\"icon journal-bookmark-action\" aria-label={t(\"收藏目前期間\")} title={t(\"收藏目前期間\")} disabled={!datesReady || s.bookmarkBusy} onClick={this.beginBookmark}><Icon name=\"bookmark\" size={18}/></Button>{s.view === 'cycle' && <select aria-label={c(\"選擇訓練週期\", \"Choose a training cycle\", \"トレーニング期間を選択\")} value={cycle?.id || ''} onChange={e => this.selectCycle(e.target.value)}><option value=\"\">{c(\"選擇訓練週期\", \"Choose a training cycle\", \"トレーニング期間を選択\")}</option>{cycles.map(c => <option value={c.id} key={c.id}>{c.data.name}</option>)}</select>}</div>\n{bookmarks.length > 0 && <div className=\"journal-saved-periods\">\n            {bookmarks.length > 0 && <label className=\"journal-bookmark-picker\"><select aria-label={t('收藏閱讀期間')} value={s.selectedBookmark} disabled={s.bookmarkBusy || !bookmarks.length} onChange={e => this.selectBookmark(e.target.value)}><option value=\"\">{t(bookmarks.length ? '選擇收藏期間' : '尚無收藏期間')}</option>{bookmarks.map(bookmark => <option key={bookmark.id} value={bookmark.id}>{bookmark.name}</option>)}</select></label>}\n            \n            {s.selectedBookmark && <Button kind=\"text\" disabled={s.bookmarkBusy} onClick={() => this.saveBookmark(true)}>{t('移除收藏')}</Button>}\n        </div>}</>}"
      ],
      [
        "<p className=\"journal-period-label\">{from === to ? from : `${from} — ${to}`}</p>",
        "<button ref={this.periodControl} type=\"button\" className=\"journal-period-label\" aria-label={t(\"跳到日期\")} aria-expanded={s.filtersOpen} aria-controls=\"journal-filter-panel\" onClick={() => this.setState({ filtersOpen: true }, () => this.dateInput.current?.focus({ preventScroll: true }))}><span>{from === to ? from : `${from} — ${to}`}</span><Icon name=\"calendar\" size={16}/></button>"
      ]
    ],
    "append": ""
  },
  {
    "path": "pages/Journal.css",
    "replacements": [],
    "append": "\n/* Period tools share the existing filter panel; the record stays near the top. */\n.journal-toolbar { display:grid; grid-template-columns:minmax(8em,12em) minmax(0,1fr); align-items:center; gap:12px; margin-block-end:12px; }\n.journal-view-select { min-inline-size:0; inline-size:100%; min-block-size:44px; }\n.journal-toolbar > .journal-controls { min-inline-size:0; }\n.journal-period-bar > .period-nav { flex-basis:100%; }\n.journal-shell .period-nav button.journal-period-label { display:inline-flex; align-items:center; justify-content:center; gap:8px; min-block-size:44px; max-inline-size:100%; padding:0; border:0; background:transparent; line-height:1.4; cursor:pointer; white-space:normal; }\n.journal-period-label > span { min-inline-size:0; overflow-wrap:anywhere; }\n.journal-period-label > svg { flex:none; }\n.journal-shell .journal-filter-panel .journal-date-controls { display:flex; flex-wrap:wrap; align-items:center; gap:8px; max-inline-size:100%; margin:12px 0; padding:0; }\n.journal-shell .journal-filter-panel .journal-saved-periods { margin:0; padding-block-start:12px; flex-wrap:wrap; }\n@container (inline-size < 44rem) {\n .journal-toolbar { grid-template-columns:minmax(0,1fr); }\n}\n"
  },
  {
    "path": "pages/Wellness.tsx",
    "replacements": [
      [
        "    const loadAvailable=!!(view.heartSeconds&&view.maximum.value);",
        "    const loadAvailable=!!(view.heartSeconds&&view.maximum.value);\n    const emptyHealth=tab==='today'&&ready&&!view.sleep&&sleepMinutes==null&&score==null\n        &&!loadAvailable&&!view.latestStress&&!view.passiveHrv&&view.hrvReading.value==null&&view.currentNight?.rhr==null\n        &&view.steps.steps==null&&view.energy.totalKcal==null&&view.intake.kcal==null&&!view.activities.length\n        &&!view.stepDays.some(point=>point.value!=null)&&!gripSummary?.left&&!gripSummary?.right\n        &&!rows.some(row=>['health','sleep','measurements','activities'].includes(row.kind));"
      ],
      [
        "{tab==='today'&&<div className=\"wellness-dashboard\">",
        "{tab==='today'&&<div className={'wellness-dashboard'+(emptyHealth?' wellness-dashboard--empty':'')}>"
      ]
    ],
    "append": ""
  },
  {
    "path": "pages/Wellness.css",
    "replacements": [],
    "append": "\n/* With no readings or history, keep actions and destinations without empty charts. */\n.wellness-dashboard--empty { display:flex; flex-direction:column; gap:12px; }\n.wellness-dashboard--empty .wellness-performance { display:block; }\n.wellness-dashboard--empty .health-score-rings,.wellness-dashboard--empty .wellness-vitals { display:none; }\n.wellness-dashboard--empty .wellness-sleep { order:-1; }\n.wellness-dashboard--empty .today-monitors { margin:0; gap:8px; }\n.wellness-dashboard--empty .today-monitor { min-block-size:0; padding:12px; gap:0; }\n.wellness-dashboard--empty .today-monitor > strong,.wellness-dashboard--empty .today-monitor > small { display:none; }\n.wellness-dashboard--empty .wellness-empty { min-block-size:0; padding:12px 0; gap:12px; align-items:flex-start; text-align:start; }\n.wellness-dashboard--empty .wellness-metrics { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:8px; }\n.wellness-dashboard--empty .wellness-metrics > section { padding:12px; min-block-size:0; }\n.wellness-dashboard--empty .wellness-metrics > section > header { margin:0; }\n.wellness-dashboard--empty .wellness-metrics > section > :not(header),.wellness-dashboard--empty .wellness-metrics .metric-note,.wellness-dashboard--empty .wellness-stress { display:none; }\n.wellness-dashboard--empty .wellness-grip { grid-template-columns:minmax(0,1fr) auto; }\n.wellness-dashboard--empty .wellness-grip .grip-home-value { display:none; }\n.wellness-dashboard--empty .wellness-grip .grip-home-link,.wellness-dashboard--empty .wellness-grip > .btn { grid-column:auto; }\n@media (max-width:600px) { .wellness-dashboard--empty .wellness-metrics { grid-template-columns:minmax(0,1fr); } }\n"
  },
  {
    "path": "pages/Supplements.tsx",
    "replacements": [
      [
        "import { t } from '../lib/i18n.ts';",
        "import { t } from '../lib/i18n.ts';\nimport { coachText as c } from '../lib/coach-copy.ts';"
      ],
      [
        "        <nav className=\"nutrition-tabs\" aria-label={t('保健食品頁面')}>{[['today', '今日'], ['history', '紀錄'], ['schedules', '排程'], ['products', '品項']].map(([key, label]) => <Button key={key} kind={tab === key ? 'selected' : ''} aria-label={key === 'products' ? t('我的保健食品') : undefined} aria-pressed={tab === key} onClick={() => { setTab(key); setSearch(''); }}>{t(label)}</Button>)}</nav>",
        "        <nav className=\"nutrition-tabs\" aria-label={t('保健食品頁面')}>{[['today', t('今日')], ['history', t('紀錄')], ['schedules', c('排程', 'Schedule', 'スケジュール')], ['products', c('品項', 'Products', '製品')]].map(([key, label]) => <Button key={key} kind={tab === key ? 'selected' : ''} aria-label={key === 'products' ? t('我的保健食品') : undefined} aria-pressed={tab === key} onClick={() => { setTab(key); setSearch(''); }}>{label}</Button>)}</nav>"
      ]
    ],
    "append": ""
  }
];

for (const change of changes) {
  let source = await readFile(new URL(change.path, sourceRoot), 'utf8');
  for (const [before, after] of change.replacements) {
    const at = source.indexOf(before);
    if (at < 0 || at !== source.lastIndexOf(before)) throw new Error('Expected one inspected snippet in ' + change.path);
    source = source.slice(0, at) + after + source.slice(at + before.length);
  }
  source += change.append;
  const target = new URL(change.path, outputRoot);
  await mkdir(new URL('.', target), { recursive: true });
  await writeFile(target, source, 'utf8');
  console.log(change.path);
}
