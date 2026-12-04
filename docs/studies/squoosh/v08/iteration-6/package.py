from pathlib import Path
import json,difflib,shutil,subprocess,datetime
ROOT=Path('/home/nvidia/ping/productive-ui')
OUT=ROOT/'docs/studies/squoosh/v08/iteration-6'
BEFORE=ROOT/'.artifacts/v08/squoosh-iteration-6-before'
AFTER=ROOT/'.artifacts/v08/squoosh-options'
FILES=[
'src/shared/prerendered-app/Intro/index.tsx',
'src/shared/prerendered-app/Intro/style.css',
'src/client/lazy-app/Compress/Output/index.tsx',
'src/client/lazy-app/Compress/Output/style.css',
'src/client/lazy-app/Compress/Results/index.tsx',
'src/client/lazy-app/Compress/Results/style.css',
'src/client/lazy-app/Compress/style.css']
patch=''
for name in FILES:
 b=(BEFORE/name).read_text();a=(AFTER/name).read_text()
 for version,source in [('source-before',BEFORE),('source-after',AFTER)]:
  target=OUT/version/name;target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(source/name,target)
 patch+=''.join(difflib.unified_diff(b.splitlines(keepends=True),a.splitlines(keepends=True),fromfile='a/'+name,tofile='b/'+name))
(OUT/'source.patch').write_text(patch)
checked=subprocess.run(['git','apply','--check','--directory=.artifacts/v08/squoosh-iteration-6-before',str(OUT/'source.patch')],cwd=ROOT,text=True,capture_output=True)
(OUT/'patch-check.txt').write_text('git apply --check --directory=.artifacts/v08/squoosh-iteration-6-before docs/studies/squoosh/v08/iteration-6/source.patch\nExit: '+str(checked.returncode)+'\n'+checked.stdout+checked.stderr)
assert checked.returncode==0
r=json.loads((OUT/'verification.json').read_text());assert r['passed']
pairs=[];measurements=[]
for i in range(4):
 b=r['matched'][i];a=r['matched'][i+4];w,h=a['viewport']
 for kind in ['initial','fields']:
  pairs.append({'id':str(w)+'x'+str(h)+'-'+kind,'label':str(w)+' × '+str(h)+': '+kind,'viewport':{'width':w,'height':h},'before':'before-'+str(w)+'x'+str(h)+'-'+kind+'.jpg','after':'after-'+str(w)+'x'+str(h)+'-'+kind+'.jpg'})
 if (w,h) in [(1440,900),(390,640)]:
  pairs.append({'id':str(w)+'x'+str(h)+'-start','label':str(w)+' × '+str(h)+': named sample entry','viewport':{'width':w,'height':h},'before':'before-'+str(w)+'x'+str(h)+'-start.jpg','after':'after-'+str(w)+'x'+str(h)+'-start.jpg'})
 m={'viewport':[w,h],'toolbarHeight':[b['initial']['toolbar']['height'],a['initial']['toolbar']['height']],'initialPreviewHeight':[b['initial']['preview']['height'],a['initial']['preview']['height']],'initialPhotographHeight':[b['initial']['canvas']['height'],a['initial']['canvas']['height']],'editingPreviewHeight':[b['editing']['preview']['height'],a['editing']['preview']['height']],'inactiveOutputHeight':[b['editing']['results'][0]['bar']['height'],a['editing']['results'][0]['bar']['height']],'outputByteFontPx':[b['initial']['results'][1]['byteSize'],a['initial']['results'][1]['byteSize']],'savingsFontPx':[b['initial']['results'][1]['percentSize'],a['initial']['results'][1]['percentSize']],'horizontalOverflow':[b['initial']['overflow'],a['initial']['overflow']]}
 if w<600:m['visibleSettingsHeight']=[b['editing']['results'][1]['bar']['top']-b['editing']['results'][0]['bar']['bottom']-8,a['editing']['results'][1]['bar']['top']-a['editing']['results'][0]['bar']['bottom']-4]
 measurements.append(m)
(OUT/'comparison.json').write_text(json.dumps({'baseline':'iteration 5','candidate':'iteration 6','pairs':pairs},indent=2)+'\n')
(OUT/'measurements.json').write_text(json.dumps(measurements,indent=2)+'\n')
registration=json.loads((OUT/'registration.json').read_text())
end=datetime.datetime.now(datetime.timezone.utc)
run={'startedAt':registration['startedAt'],'completedAt':end.isoformat(),'wallSeconds':(end-datetime.datetime.fromisoformat(registration['startedAt'])).total_seconds(),'instructionKind':'Feedback-informed refinement using current shipping Productive UI input','sourceFiles':FILES,'shippingInputFiles':len([p for p in (OUT/'input/productive-ui').rglob('*') if p.is_file()]),'matchedPairs':len(pairs),'groupedChecks':len(r['checks']),'auditedStates':len(r['audits']),'auditFindings':sum(len(x['findings']) for x in r['audits']),'pageErrors':len(r['errors']),'normalBuildExit':0,'patchCheckExit':checked.returncode}
(OUT/'run.json').write_text(json.dumps(run,indent=2)+'\n')
table='\n'.join('| '+str(m['viewport'][0])+' × '+str(m['viewport'][1])+' | '+str(m['toolbarHeight'][0])+' → '+str(m['toolbarHeight'][1])+' | '+str(m['initialPreviewHeight'][0])+' → '+str(m['initialPreviewHeight'][1])+' | '+(' → '.join(str(x) for x in m['visibleSettingsHeight']) if 'visibleSettingsHeight' in m else 'Desktop side panes')+' |' for m in measurements)
readme=f"""# Squoosh iteration 6 — let the photograph and output lead

[Matched pairs](comparison.json) · [Measurements](measurements.json) · [Actual replay](verification.json) · [Source patch](source.patch) · [Input and task](registration.json)

## Result

The phone toolbar now occupies **54 px instead of 102 px**. Fit and numerical zoom stay visible; Rotate, Pixelated preview and Light background share the adjacent **View options** disclosure. Its actions have visible names, a natural Tab sequence, Escape focus return, and outside-click closure. Desktop retains its direct controls.

Downloaded bytes now lead at **22 px**, with savings at **14 px**. A stable **44 × 44 px** surface identifies Download. While editing, the other output becomes a **46 px** strip retaining its file size, name and independent download; this gives the active form another 12 px without removing the comparison. At both short sizes, the visible settings region grows **98 → 158 px**, so Width and Height can be seen and operated together.

Each included sample now shows its subject and size in its existing caption. The phone drop area uses 38 px less height, allowing **all four named samples in the first 390 × 640 frame**. The same Squoosh imagery, cyan/magenta output identity, real codecs and source photograph remain in use.

## Matched before and after

Fresh browser contexts open the same included Large photo, wait for actual encoder outputs, dismiss the same initial notice and keep the default compression selection. The Edit comparison opens Resize, waits for the actual re-encode and focuses Height after the matching Width/Height sequence. Each pair uses the same content, viewport, selection and settled state.

| Viewport | Toolbar height, px | Initial preview height, px | Visible Edit settings region, px |
| --- | ---: | ---: | ---: |
{table}

The normal-height Edit photograph keeps its earlier 152 px height at 390 × 640. Short Edit previews retain iteration 5's 80 px and 40 px row allocation, while the additional working space goes to the form. Initial fitting shows the entire image in each matched viewport; the desktop photograph remains 816 × 546.25 px.

| State | Before | After |
| --- | --- | --- |
| Desktop entry | [Before](before-1440x900-start.jpg) | [After](after-1440x900-start.jpg) |
| Phone entry | [Before](before-390x640-start.jpg) | [After](after-390x640-start.jpg) |
| Desktop comparison | [Before](before-1440x900-initial.jpg) | [After](after-1440x900-initial.jpg) |
| Phone comparison | [Before](before-390x640-initial.jpg) | [After](after-390x640-initial.jpg) |
| Short phone Edit | [Before](before-390x400-fields.jpg) | [After](after-390x400-fields.jpg) |
| Small short phone Edit | [Before](before-320x360-fields.jpg) | [After](after-320x360-fields.jpg) |

The remaining four initial/Edit pairs are listed in [comparison.json](comparison.json). [View options](after-390x640-view-options.jpg) records the actual open, keyboard-operated disclosure.

![Short-phone settings and output after the refinement](after-390x400-fields.jpg)

## Completed operations

The final normal build and patch application check both exit **0**. The actual Chromium replay completes **{len(r['checks'])} grouped checks**, with **zero page errors**. The shipping skill's rendered audit reports **zero findings across six states**: loaded desktop, phone entry, loaded phone, both short editing sizes, and open View options. The audit retains its separate manual-paint records in the raw result.

The replay operates:

- Four named samples, full-image initial fitting, output-size hierarchy, stable Download, and internal toolbar/preview bounds.
- Resize Width and Height at 1440 × 900, 390 × 640, 390 × 400 and 320 × 360.
- Actual Tab navigation into unobscured short-height fields, edited values, decoded JPEG downloads, and Edit closure/reopening.
- View options through Enter, Tab, Space, Escape and outside click, including the two pressed states.
- Deliberate **100% zoom and pan**, preserving the exact scale/x/y transform through 390, 320, 800 and 1440 px viewports.
- Explicit Fit, WebP selection and a real full-image download, followed by the visible clockwise-rotation action.

| Download | Decoded dimensions | Actual bytes |
| --- | --- | ---: |
| [390 × 400 JPEG](downloads/390x400-jpeg-photo.jpg) | 1280 × 857 | 130,882 |
| [320 × 360 JPEG](downloads/320x360-jpeg-photo.jpg) | 960 × 643 | 80,922 |
| [Full WebP](downloads/webp-full-photo.webp) | 3872 × 2592 | 704,468 |

The download byte counts come from the actual saved files, decoded by Pillow. The rotated view checks the changed image dimensions; the table above describes files downloaded before that rotation.

## Decisions and observed tradeoffs

Phone Rotate/background/pixel-preview actions now cost one disclosure activation, and the opened list states what each icon does. The frequent Fit and zoom actions remain directly available. Desktop view controls remain direct.

Download changes from the larger irregular surface to a consistent 44 px target. The output byte count supplies the strong visual emphasis. Its processing indicator still conveys real encoder work; the decorative shape and entrance/exit animation are gone.

The drop area is 310 px rather than 348 px on phones, and the existing image chooser remains the first action. This fits four named choices into the 640 px first frame without a new label row. Shorter windows keep the ordinary page scrolling.

## Task and instruction provenance

This is a **feedback-informed refinement**, prompted by the remaining Squoosh findings in the frozen [cold review 8 criterion ledger](../../../../reviews/v08/polish-cold-8/criterion-ledger.md). That ledger scores the pre-iteration-5 build; its score is preserved.

Before source edits, iteration 5's source/build were copied to `.artifacts/v08/squoosh-iteration-6-before/`. The full **{run['shippingInputFiles']}-file shipping input** is retained under [input/productive-ui](input/productive-ui/SKILL.md). The implementation actually read the core, Art direction, Typography, Refinement, Frontend engineering and the rendered audit implementation. [registration.json](registration.json) records its source commit and exact read list. This experiment contributes a measured existing-product refinement, with its intervention history.

Seven handwritten source files change: the Intro, Output and Results component/style pairs, plus Compress/style.css. [source-before](source-before/) and [source-after](source-after/) preserve those exact files. Generated CSS declarations and build assets stay in the working build. Squoosh's existing [attribution](../ATTRIBUTION.txt) and [upstream license](../../UPSTREAM-LICENSE.txt) continue to apply.

## Iteration record and reproduction

The [first pass](first-pass/verification.json) completed 13 functional groups but exposed 14 entry audit findings: four 11 px size captions, eight 4.45:1 caption contrast observations, and the existing Paste/privacy targets. The first 320 px geometry also measured a 324 px intrinsic toolbar, despite the root page hiding horizontal overflow. The final pass increases caption text to 12 px, darkens the existing caption, enlarges those targets and slightly narrows Fit at the smallest width. It checks the toolbar and preview bounds directly.

The final capture also waits for Resize's actual encoder result before photographing the settled state. The first pass remains available with its original script, build log, screenshots and measurements.

After applying iterations 2–5 from the parent study and retaining the iteration-5 build, apply [source.patch](source.patch) and run:

~~~sh
npm --prefix .artifacts/v08/squoosh-options run build
/home/nvidia/miniforge3/bin/python docs/studies/squoosh/v08/iteration-6/verify.py
~~~

The replay uses the existing current-build service on **127.0.0.1:5914** and owns one temporary baseline HTTP server on an available loopback port. Its `finally` blocks close the browser, contexts and temporary server. [build.txt](build.txt), [patch-check.txt](patch-check.txt), [verify.py](verify.py) and [run.json](run.json) preserve the exact executed evidence.
"""
(OUT/'README.md').write_text(readme)
print(json.dumps({'packaged':True,'run':run,'measurements':measurements},indent=2))
