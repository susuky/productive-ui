from pathlib import Path
root=Path('/home/nvidia/ping/productive-ui')
src=root/'.artifacts/actual-refinement-301/atlas-source/apps/web/src'
p=src/'components/TodayOverview.tsx'
s=p.read_text()
s=s.replace("import { TrainingDate } from './TrainingDate.tsx';","import { TrainingDate } from './TrainingDate.tsx';\nimport {ExerciseThumbnail} from './ExerciseThumbnail.tsx';\nimport {exerciseCatalog,blockExerciseMedia} from '../lib/exercises.ts';\nimport './TodayWorkoutPreview.css';",1)
anchor='export function TodayOverview('
helper="""function TodayExercisePreview({count,children}:{count:number;children:React.ReactNode}){
    const ref=React.useRef<HTMLDetailsElement>(null);
    React.useEffect(()=>{
        const desktop=window.matchMedia('(min-width: 1100px)');
        const update=()=>{if(ref.current)ref.current.open=desktop.matches;};
        update();desktop.addEventListener('change',update);
        return()=>desktop.removeEventListener('change',update);
    },[]);
    return <details ref={ref} className="today-recorded-sets today-exercise-preview"><summary><span>{count} {c('個動作',count===1?'exercise':'exercises','種目')}</span></summary>{children}</details>;
}

"""
assert anchor in s
s=s.replace(anchor,helper+anchor,1)
needle='    const workoutPreview=React.useMemo(()=>{'
assert needle in s
s=s.replace(needle,"    const previewCatalog=React.useMemo(()=>exerciseCatalog(owned,ctx.user.id),[owned,ctx.user.id]);\n"+needle,1)
old="return {id:block.id,name:exerciseName"
new="return {id:block.id,exercise,mediaId:blockExerciseMedia(previewCatalog,exercise,block).mediaId,name:exerciseName"
assert old in s
s=s.replace(old,new,1).replace('},[owned,workout?.id,workoutSets,weightUnit]);','},[owned,workout?.id,workoutSets,weightUnit,previewCatalog]);',1)
start=s.index('{workoutPreview.length>0&&<details className="today-recorded-sets">')
end=s.index('</details>}',start)+len('</details>}')
old=s[start:end]
new="""{workoutPreview.length>0&&<TodayExercisePreview count={workoutPreview.length}><ul className="today-workout-preview">{workoutPreview.map(item=><li key={item.id}><ExerciseThumbnail ctx={ctx} exercise={item.exercise} mediaId={item.mediaId} playing={false}/><div className="today-preview-exercise"><strong>{item.name}</strong><small className="today-exercise-count">{c(item.recorded+'／'+item.sets+' 組已記錄',item.recorded+'/'+item.sets+' recorded',item.sets+' セット中 '+item.recorded+' セット記録済み')}</small></div><span className="today-preview-load">{item.weight&&item.reps!=null?<>{number(item.weight.value)} <small>{item.weight.unit}{item.weightContext?' · '+item.weightContext:''}</small> × {item.reps}</>:<>{item.sets} {c('組',item.sets===1?'set':'sets','セット')}</>}</span></li>)}</ul></TodayExercisePreview>}"""
s=s[:start]+s[end:]
anchor='</div></div>\n            <div className="today-workout-footer">'
assert anchor in s
s=s.replace(anchor,'</div>'+new+'</div>\n            <div className="today-workout-footer">',1)
p.write_text(s)
prefix='body .app-shell .main-content .today-overview.atlas-today'
css=f"""/* The actual exercises occupy the existing workout surface. */
{prefix} .today-workout{{padding:22px 26px;border:1px solid var(--line);border-radius:12px;background:var(--surface);box-shadow:none}}
{prefix} .today-workout-heading{{display:flex;flex-wrap:wrap;gap:8px;align-items:center}}
{prefix} .today-workout-heading>.today-workout-progress{{flex:1 1 auto;justify-content:flex-end;gap:10px}}
{prefix} .today-workout-heading>a{{margin-inline-start:0}}
{prefix} .today-workout-main{{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);column-gap:36px;row-gap:14px;align-items:start;padding-block:8px}}
{prefix} .today-workout-content{{grid-column:1;grid-row:1;min-inline-size:0}}
{prefix} .today-workout h2{{font-size:clamp(1.5rem,2.5vw,2.375rem);line-height:1.2;letter-spacing:-.035em;font-weight:650;margin:8px 0 0}}
{prefix} .today-workout-main>.today-workout-actions{{grid-column:1;grid-row:2;display:flex;flex-wrap:wrap;gap:8px;margin:0;align-self:end}}
{prefix} .today-workout-actions>.btn.primary{{inline-size:auto;min-inline-size:0;min-block-size:48px;padding:10px 18px;border-radius:6px}}
{prefix} .today-workout-main>.today-recorded-sets{{grid-column:2;grid-row:1/3;min-inline-size:0;margin:0;border-inline-start:1px solid var(--line);padding-inline-start:24px}}
{prefix} .today-recorded-sets>summary{{display:flex;align-items:center;gap:8px;min-block-size:44px;padding:0;font-size:.8125rem;color:var(--muted);cursor:pointer}}
{prefix} .today-recorded-sets .today-workout-preview{{list-style:none;margin:0;padding:0}}
{prefix} .today-recorded-sets .today-workout-preview li{{display:grid;grid-template-columns:56px minmax(0,1fr) auto;align-items:center;gap:10px;padding:9px 0;min-inline-size:0;border:0}}
{prefix} .today-preview-exercise{{display:flex;flex-direction:column;gap:3px;min-inline-size:0}}
{prefix} .today-preview-exercise>strong{{font-size:1rem;line-height:1.3;font-weight:550;overflow-wrap:break-word}}
{prefix} .today-preview-exercise>.today-exercise-count{{font-size:.75rem;color:var(--muted)}}
{prefix} .today-preview-load{{font-size:1.125rem;font-weight:550;white-space:normal;text-align:end;line-height:1.35}}
{prefix} .today-preview-load>small{{font-size:.75rem;font-weight:400}}
{prefix} .today-workout-preview .exercise-thumbnail{{inline-size:56px;block-size:56px;min-inline-size:56px;border-radius:6px;background:var(--raised)}}
{prefix} .today-workout-preview .exercise-thumbnail>img{{inline-size:56px;block-size:56px;object-fit:contain}}
{prefix} .today-workout-footer:empty{{display:none}}
{prefix} .today-workout-footer{{display:flex;gap:8px;flex-wrap:wrap;margin:0}}
@media(max-width:1099px){{
 {prefix} .today-workout-main{{display:flex;flex-wrap:wrap;flex-direction:row;gap:8px 12px;align-items:center}}
 {prefix} .today-workout-content{{flex:1 0 100%}}
 {prefix} .today-workout-main>.today-workout-actions{{flex:1 1 auto;align-self:center;margin:0}}
 {prefix} .today-workout-main>.today-recorded-sets{{flex:0 1 auto;padding:0;border:0}}
 {prefix} .today-workout-main>.today-recorded-sets[open]{{flex-basis:100%}}
 {prefix} .today-workout h2{{margin-block:4px 12px}}
}}
@media(max-width:760px){{
 {prefix} .today-workout{{padding:14px 16px;border-radius:8px}}
 {prefix} .today-workout-heading>.today-workout-progress{{flex:1 1 auto;justify-content:flex-start;flex-wrap:wrap;gap:2px 8px}}
 {prefix} .today-workout h2{{font-size:1.5rem}}
 {prefix} .today-recorded-sets .today-workout-preview li{{grid-template-columns:44px minmax(0,1fr);gap:6px 10px}}
 {prefix} .today-workout-preview .exercise-thumbnail,{prefix} .today-workout-preview .exercise-thumbnail>img{{inline-size:44px;block-size:44px;min-inline-size:44px}}
 {prefix} .today-preview-load{{grid-column:2;text-align:start}}
}}
"""
(src/'components/TodayWorkoutPreview.css').write_text(css)
print('TODAY_IMPLEMENTED',len(s),len(css))
