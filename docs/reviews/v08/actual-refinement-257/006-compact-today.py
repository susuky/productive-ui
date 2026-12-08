from pathlib import Path
import shutil,difflib,json,datetime
R=Path('/home/nvidia/ping/productive-ui');W=R/'.artifacts/actual-refinement-257';S=W/'atlas-source';E=R/'evidence/v08/actual-refinement-257';D=R/'docs/reviews/v08/actual-refinement-257'
rel=Path('apps/web/src/components/TodayOverview.tsx');p=S/rel;before=p.read_text()
oldStart="{events.length?events.map(row=>{"
oldEnd="}):<a className=\"today-log-empty\" href={'#/body/journal?date='+date}>{c('記錄身體與生活','Log your day','体調と生活を記録')}<Icon name=\"plus\" size={18}/></a>}"
assert before.count(oldStart)==1 and before.count(oldEnd)==1
after=before.replace(oldStart,"{events.map(row=>{").replace(oldEnd,"})}")
pre=E/'preimages'/rel;pre.parent.mkdir(parents=True,exist_ok=True);pre.write_text(before)
p.write_text(after)
over=E/'overlay'/rel;over.parent.mkdir(parents=True,exist_ok=True);over.write_text(after)
patch=''.join(difflib.unified_diff(before.splitlines(keepends=True),after.splitlines(keepends=True),fromfile='a/'+str(rel),tofile='b/'+str(rel)))
(D/'atlas-today-257.patch').write_text(patch)
notices=W/'baseline-dist/third-party-notices';dest=S/'docs/third-party-notices'
assert notices.is_dir()
shutil.copytree(notices,dest)
(D/'vite-private.config.ts').write_text("import base from '/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-257/atlas-source/apps/web/vite.config.ts';\nexport default { ...base, cacheDir: '/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-257/vite-cache' };\n")
summary={'changedFiles':[str(rel)],'saveLogicChanged':False,'scope':'Remove duplicate empty Today log row; retain header Add entry, Journal, quick actions and all populated event rows.','noticeSource':str(notices.resolve()),'noticeCopy':str(dest),'baselineRetainedAttempts':9,'candidateOutput':str(W/'atlas-dist'),'changedAtUTC':datetime.datetime.now(datetime.timezone.utc).isoformat()}
(E/'change-summary.json').write_text(json.dumps(summary,indent=2))
print(patch)
