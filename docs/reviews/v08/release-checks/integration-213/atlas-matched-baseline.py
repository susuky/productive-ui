BEFORE_DIST=ROOT/'.artifacts/release-integration-213/atlas-dist-before-qualified'
start_server('runtime-before',24561,BEFORE_DIST)
ctxb,pageb=browser('before')
sign_in(pageb,'Atlas213Verification',24561,'runtime-before')
import_original(pageb,24561)
matched_home(pageb,24561,'before')
pageb.goto('about:blank')
close_browser('before')
stop_server('runtime-before')
metrics=[]
for variant in ['desktop','390','320','text2-desktop']:
 pair=[]
 for side in ['before','after']:
  data=json.loads((EV/'screens'/(side+'-home-'+variant+'.json')).read_text())
  control=next(c for c in data['controls'] if c['tag']=='BUTTON' and c['text']=='Continue workout')
  pair.append({'side':side,'viewport':data['viewport'],'document':data['scroll'],'primary':control['rect'],'rootFont':data['rootFont']})
 metrics.append({'variant':variant,'pair':pair})
(EV/'matched-home-metrics.json').write_text(json.dumps(metrics,ensure_ascii=False,indent=2))
print('MATCHED_HOME_METRICS',json.dumps(metrics,ensure_ascii=False),flush=True)
pagef.goto('http://127.0.0.1:24560/#/body/vitals?metric=rhr')
ui(pagef)
