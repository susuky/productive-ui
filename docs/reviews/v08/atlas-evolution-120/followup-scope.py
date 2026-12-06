import re
css_path=S/'apps/web/src/components/SetLogger.css'
css=css_path.read_text()
marker='/* A weight/reps set keeps its three values together; actions use the number gutter. */'
prefix,added=css.split(marker,1)
selector='tr:has(> .metric-weight):has(> .metric-reps)'
exclude=':not(:has(> .metric-seconds, > .metric-meters))'
added=re.sub(re.escape(selector)+r'(?!:not)',lambda _:selector+exclude,added)
scope='.routine-block .routine-table-wrap .routine-set-table '+selector+exclude
added=added.replace('.routine-block .routine-set-table .metric-cell input',scope+' .metric-cell input')
added=added.replace('.routine-block .routine-set-table .metric-reps input',scope+' .metric-reps input')
added=added.replace('.routine-block .set-effort-controls select',scope+' .set-effort-controls select')
css_path.write_text(prefix+marker+added)
(D/'followup-scope.patch').write_text(''.join(__import__('difflib').unified_diff((E/'initial-freeze/source/apps/web/src/components/SetLogger.css').read_text().splitlines(keepends=True),css_path.read_text().splitlines(keepends=True),fromfile='initial/apps/web/src/components/SetLogger.css',tofile='followup/apps/web/src/components/SetLogger.css')))
exec(compile((D/'build-candidate.py').read_text(),str(D/'build-candidate.py'),'exec'),globals())
shutil.copyfile(E/'candidate-checks.json',E/'followup-candidate-checks.json')
shutil.copyfile(E/'candidate-build.log',E/'followup-candidate-build.log')
shutil.copyfile(E/'candidate-typecheck.log',E/'followup-candidate-typecheck.log')
