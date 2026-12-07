from pathlib import Path
import shutil
ROOT=Path('/home/nvidia/ping/productive-ui')
S=ROOT/'.artifacts/atlas-evolution-208/source'
EV=ROOT/'evidence/v08/atlas-evolution-208'
def save(rel,text):
 p=S/rel; pre=EV/'preimages'/rel
 if p.exists() and not pre.exists(): pre.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(p,pre)
 p.write_text(text)
rel='apps/web/src/components/ui.tsx'
text=(S/rel).read_text()
assert '        camera:' not in text
text=text.replace('        watch:',"""        camera: <><path d="m8 5 2-3h4l2 3h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h4Z"/><circle cx="12" cy="13" r="4"/></>,
        watch:""",1)
save(rel,text)
rel='apps/web/src/components/MediaAttachments.tsx'
text=(S/rel).read_text()
old='<label className={fileButtonClass}>{captureLabel}<input'
new='<label className={fileButtonClass + \' media-capture-button\'} title={captureLabel}><Icon name="camera" size={19}/><input'
assert text.count(old)==1
save(rel,text.replace(old,new))
rel='apps/web/src/components/MediaAttachments.css'
text=(S/rel).read_text().replace(' .media-actions {flex-direction:column}\n','')
text+="""
.media-attachments .media-upload-actions>.media-capture-button {inline-size:44px;min-inline-size:44px;padding:8px}
"""
save(rel,text)
rel='apps/web/src/components/TodayOverview.tsx'
text=(S/rel).read_text()
old="{workout&&<span className=\"today-workout-scope\">{workoutPreview.length} {c('個動作','exercises','種目')}</span>}"
assert text.count(old)==1
text=text.replace(old,'')
text=text.replace("{workoutPreview.length} {c('個動作','exercises','種目')} · <strong>{loggedSets}</strong> / {workoutSets.length} {c('組','sets','セット')}", "{workoutPreview.length} {c('個動作',workoutPreview.length===1?'exercise':'exercises','種目')}")
save(rel,text)
rel='apps/web/src/components/TodayWorkspace.css'
extra="""
/* Intrinsic text widths determine wrapping at large text sizes. */
.main-content .today-health-hero.is-empty .health-score-rings {display:flex;flex-wrap:wrap;gap:8px 24px}
.main-content .today-health-hero.is-empty .health-score-ring {flex:1 1 max-content}
.main-content .today-overview .overview-exercise-progress {display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,11em),1fr))}
.main-content .today-overview .overview-exercise-progress>button {min-inline-size:0;max-inline-size:100%;white-space:normal;overflow-wrap:break-word}
.main-content .today-overview .overview-exercise-progress>button>span {white-space:normal;max-inline-size:100%}
.main-content .today-overview .overview-activity .section-heading>.btn {min-inline-size:0;max-inline-size:100%;white-space:normal;text-align:start}
@media(max-width:760px) {
 .main-content .today-health-hero.is-empty .health-score-rings {gap:4px 16px}
 .main-content .today-health-hero.is-empty .today-monitors {display:flex;flex-wrap:wrap;gap:2px 16px}
 .main-content .today-health-hero.is-empty .today-monitor {flex:1 1 9em}
 .main-content .today-overview:not(.is-first-day) .today-heading {flex-wrap:wrap}
 .main-content .today-overview:not(.is-first-day) .today-heading-identity {flex:1 1 8em}
 .main-content .today-overview:not(.is-first-day) .today-heading-actions {margin-inline-start:auto}
 .main-content .today-overview:not(.is-first-day) .today-heading .training-date>.training-date-compact {white-space:normal}
}
"""
save(rel,(S/rel).read_text()+extra)
(EV/'text2-refinement.css').write_text(extra)
print('REFINED media controls, duplicate workout counts, intrinsic text wrapping')
