from pathlib import Path
import json,shutil,difflib
D=Path('docs/reviews/v08/atlas-evolution-167');A=D/'source-after';shutil.copytree(A,D/'source-candidate2')
p=A/'apps/web/src/styles/shell.css';s=p.read_text().replace(' .mobile-nav {display:flex;gap:0;padding-inline:4px}',' :root {scrollbar-gutter:auto}\n .mobile-nav {display:flex;gap:0;padding-inline:2px}').replace('min-inline-size:max-content;padding-inline:1px','min-inline-size:max-content;padding-inline:0');p.write_text(s)
p=A/'apps/web/src/components/PlanSchedule.tsx';s=p.read_text();start=s.index('        <div className="schedule-toolbar">');end=s.index('        {(error || scheduleError)',start)
s=s[:start]+'''        <div className="schedule-toolbar"><div className="schedule-month">{day ? <>
            <input type="date" aria-label={c('排程日期', 'Schedule date', '予定日')} value={day} onChange={event => { if (validDate(event.target.value)) navigate(event.target.value); }}/>
            <Button kind="text small" onClick={() => navigate(month)}>{c('查看整月', 'View month', '月全体を表示')}</Button>
        </> : <>
            <Button kind="icon" aria-label={c('上個月', 'Previous month', '前月')} onClick={() => navigate(shiftCalendarMonth(month, -1))}><span className="flipped"><Icon name="arrow" size={18}/></span></Button>
            <details className="schedule-period" onKeyDown={event => { if (event.key === 'Escape') { event.currentTarget.open = false; event.currentTarget.querySelector('summary')?.focus(); } }}>
                <summary aria-label={c('選擇月份與排程狀態', 'Choose month and schedule status', '月と予定の状態を選択')}><time dateTime={month}>{new Intl.DateTimeFormat(getPreferences().locale, { month:'short', year:'numeric', timeZone:'UTC' }).format(new Date(month + '-01T12:00Z'))}</time></summary>
                <div className="schedule-period-options"><div className="schedule-month-fields"><input className="schedule-year" type="number" inputMode="numeric" min="1" max="9999" aria-label={c('年份', 'Year', '年')} value={Number(month.slice(0, 4))} onChange={event => { const next = event.target.value.padStart(4, '0') + month.slice(4); if (validDate(next + '-01')) navigate(next); }}/><select aria-label={c('月份', 'Month', '月')} value={month.slice(5)} onChange={event => navigate(month.slice(0, 5) + event.target.value)}>{Array.from({ length:12 }, (_, index) => { const value = String(index + 1).padStart(2, '0'); return <option key={value} value={value}>{c((index + 1) + '月', new Intl.DateTimeFormat('en', { month:'short', timeZone:'UTC' }).format(new Date('2026-' + value + '-01T12:00Z')), (index + 1) + '月')}</option>; })}</select></div>
                <label className="field schedule-filter"><span>{c('排程狀態', 'Schedule status', '予定の状態')}</span><select aria-label={c('排程狀態', 'Schedule status', '予定の状態')} value={filter} onChange={event => navigate(month, event.target.value)}><option value="planned">{c('待訓練', 'Scheduled', '予定')}</option><option value="all">{c('全部', 'All', 'すべて')}</option></select></label>
                {month !== today().slice(0, 7) && <Button kind="text small" onClick={() => navigate(today().slice(0, 7))}>{c('本月', 'This month', '今月')}</Button>}</div>
            </details>
            <Button kind="icon" aria-label={c('下個月', 'Next month', '翌月')} onClick={() => navigate(shiftCalendarMonth(month, 1))}><Icon name="arrow" size={18}/></Button>
        </>}</div>{day && <label className="field schedule-filter"><span className="sr-only">{c('排程狀態', 'Schedule status', '予定の状態')}</span><select aria-label={c('排程狀態', 'Schedule status', '予定の状態')} value={filter} onChange={event => navigate(day, event.target.value)}><option value="planned">{c('待訓練', 'Scheduled', '予定')}</option><option value="all">{c('全部', 'All', 'すべて')}</option></select></label>}
        <Button className="schedule-add" kind="primary" aria-label={available.length ? c('新增排程', 'Schedule workouts', '予定を追加') : c('新增單日模板', 'New day template', '1日テンプレートを追加')} onClick={available.length ? showAdd : onCreateTemplate}><Icon name="plus"/><span>{available.length ? c('新增排程', 'Schedule workouts', '予定を追加') : c('新增單日模板', 'New day template', '1日テンプレートを追加')}</span></Button></div>
'''+s[end:];p.write_text(s)
p=A/'apps/web/src/components/PlanSchedule.css';s=p.read_text();s=s[:s.index('/* The month is one row;')]+'''/* Month navigation and scheduling share one toolbar; filters open from the month. */
.schedule-toolbar {position:relative}
.schedule-month {grid-template-columns:44px minmax(0,auto) 44px}
.schedule-period {min-inline-size:0}
.schedule-period>summary {min-block-size:44px;padding:8px 12px;text-align:center;color:var(--ink);font-size:1rem;line-height:1.4;white-space:normal;overflow-wrap:normal;list-style:none;border:1px solid var(--line);border-radius:var(--radius);cursor:pointer}
.schedule-period>summary::-webkit-details-marker {display:none}
.schedule-period[open]>summary {margin:0;background:var(--raised)}
.schedule-period-options {position:absolute;inset-inline-start:0;inset-block-start:calc(100% + 8px);z-index:40;inline-size:min(100%,22rem);padding:16px;background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);box-shadow:var(--shadow);display:grid;gap:12px}
.schedule-period-options .schedule-month-fields {display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
.schedule-period-options .schedule-filter select {inline-size:100%}
@media(max-width:760px) {
 .main-content .plan-schedule .schedule-toolbar {display:flex;flex-wrap:nowrap;align-items:start;gap:8px;margin-block-end:16px}
 .main-content .plan-schedule .schedule-month {flex:1;min-inline-size:0;grid-template-columns:44px minmax(0,1fr) 44px;inline-size:auto;margin:0;gap:6px}
 .main-content .plan-schedule .schedule-month>.btn:last-child {grid-column:auto;justify-self:stretch;margin:0}
 .main-content .plan-schedule .schedule-period>summary {padding-inline:4px}
 .main-content .plan-schedule .schedule-month-fields :is(input,select) {min-inline-size:0;padding-inline:8px}
 .main-content .plan-schedule .schedule-add {flex:none;inline-size:44px;min-inline-size:44px;min-block-size:44px;padding:8px;margin:0}
 .main-content .plan-schedule .schedule-add>span {display:none}
 .main-content .plan-schedule .schedule-days {gap:20px}
 .main-content .plan-schedule .schedule-day {gap:6px}
}
''';p.write_text(s)
extra={'有氧':'Cardio','腿臀':'Legs and glutes','頸':'Neck','腿後肌':'Hamstrings','BOSU 平衡球':'BOSU ball','EZ 槓':'EZ bar','上肢測功車':'Upper body ergometer','六角槓':'Trap bar','史密斯':'Smith machine','固定式腳踏車':'Stationary bike','大槌':'Sledgehammer','奧林匹克槓鈴':'Olympic barbell','抗力球':'Stability ball','橢圓機':'Elliptical machine','滑雪機':'Ski ergometer','滾筒':'Foam roller','滾輪':'Ab wheel','登階機':'Stair climber','繩索':'Rope','藥球':'Medicine ball','負重':'Weighted','輔助':'Assisted','輪胎':'Tire'}
p=A/'apps/web/src/lib/translations/en.ts';s=p.read_text();pos=s.rfind('};');s=s[:pos]+'\n'.join('    '+json.dumps(k,ensure_ascii=False)+': '+json.dumps(v)+',' for k,v in extra.items())+'\n'+s[pos:];p.write_text(s)
manifest=json.loads((D/'source-manifest.json').read_text());patch=[]
for row in manifest:
 before=Path(row['before']).read_text();after=Path(row['after']).read_text();row['afterBytes']=len(after.encode());patch.extend(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='before/'+row['path'],tofile='after/'+row['path']))
(D/'source.patch').write_text(''.join(patch));(D/'source-manifest.json').write_text(json.dumps(manifest,indent=2)+'\n');print('refined nav/calendar/English catalog')
