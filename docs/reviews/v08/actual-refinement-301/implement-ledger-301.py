from pathlib import Path
root=Path('/home/nvidia/ping/productive-ui')
work=root/'.artifacts/actual-refinement-301'
docs=root/'docs/reviews/v08/actual-refinement-301'
src=work/'atlas-source/apps/web/src'
def replace(path,old,new):
 text=path.read_text()
 assert old in text,(str(path),old[:120])
 path.write_text(text.replace(old,new,1))
css=(docs/'workout-ledger-prototype-v4.css').read_text().replace('/* Prototype: a workout reads as a training ledger, with one exercise per row. */','/* Workouts use one exercise per row, with previous and current sets aligned. */')
prefix='body .app-shell .main-content .training-page .workout-editor.atlas-ledger'
css+='\n'+prefix+' .session-title{display:flex;flex-direction:row-reverse;align-items:flex-start;gap:0}\n'
css+=prefix+' .session-title h1{--session-title-lines:2;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:var(--session-title-lines);overflow:hidden;min-inline-size:0;margin:0;text-wrap:wrap}\n'
css+=prefix+' .session-title[data-expanded=true] h1{display:block;-webkit-line-clamp:unset;overflow:visible}\n'
css+=prefix+' .session-title-toggle:not([hidden]){display:grid;place-items:center;flex:0 0 44px;inline-size:44px;min-block-size:44px;padding:8px}\n'
css+=prefix+' .session-title-toggle[hidden]{display:none}\n'
css+=prefix+' .workout-command-bar .training-date{display:block;margin:0}\n'
css+=prefix+' .workout-command-bar .training-date>strong,'+prefix+' .workout-command-bar .training-date>.training-date-long{display:none}\n'
css+=prefix+' .workout-command-bar .training-date>.training-date-compact{display:block;font-size:.875rem;color:var(--muted)}\n'
css+='@media(min-width:761px) and (min-height:600px){'+prefix+':has(>.workout-command-bar)>.workout-command-bar{position:sticky;inset-block-start:0;background:var(--bg);z-index:20}}\n'
css+='@media(max-width:760px){'+prefix+' .session-title h1{font-size:1.25rem;line-height:1.25;margin:0}'+prefix+'>.workout-session-header>.compact-session-top{padding-bottom:8px}'+prefix+' .workout-command-bar .training-date>.training-date-compact{font-size:.75rem}}\n'
(src/'components/WorkoutLedger.css').write_text(css)
replace(src/'pages/Training.tsx',"import './Training.css';","import './Training.css';\nimport '../components/WorkoutLedger.css';")
replace(src/'pages/Training.tsx','className="workout-editor"','className="workout-editor atlas-ledger"')
p=src/'components/SetLogger.tsx';text=p.read_text()
matches=[line for line in text.splitlines() if 'matchMedia' in line]
print('SETLOGGER_MATCHES',matches)
old=next((line for line in matches if 'useState' in line and '1100' in line),None)
assert old, matches
new=old[:old.index('React.useState(')]+'React.useState(false);'
assert old.rstrip().endswith(';'),old
p.write_text(text.replace(old,new,1))
p=src/'components/TrainingPrescription.tsx'
replace(p,'<span>{referenceLabel}</span><strong>{displayKg','<span>{max.source === "automatic" && calculatedKg == null ? c("估算 1RM", "Est. 1RM", "推定 1RM") : referenceLabel}</span><strong>{displayKg')
print('SOURCE_IMPLEMENTED',[str(p.relative_to(work)) for p in [src/'pages/Training.tsx',src/'components/SetLogger.tsx',src/'components/TrainingPrescription.tsx',src/'components/WorkoutLedger.css']])
