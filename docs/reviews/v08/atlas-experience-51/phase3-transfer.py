#!/usr/bin/env python3
from pathlib import Path
worker=Path('/home/nvidia/ping/productive-ui/docs/reviews/v08/atlas-experience-51/atlas-worker-ready.py').read_text()
exec(worker[:worker.index("print(json.dumps({'ready'")],globals())
from collections import Counter
from zoneinfo import ZoneInfo
import struct
checks={'stage':'start'}
direct=json.loads((EVIDENCE/'direct-meal-author.json').read_text())
source=json.loads((EVIDENCE/'phase2-resume-results.json').read_text())
expected_training_note=author['training']['notes'].replace(author['training']['selectedOriginal'],author['training']['selectedReplacement'])
expected_lunch_note=author['meals'][0]['notes']+json.loads((AUTHOR_ROOT/'atlas-offline-author-addition-complete.json').read_text())['addition']
expected_direct_note=direct['notes'].replace(direct['selectedOriginal'],direct['selectedReplacement'])
def deep_diff(a,b,path='$'):
 out=[]
 if type(a)!=type(b):return [{'path':path,'expected':a,'actual':b}]
 if isinstance(a,dict):
  for k in sorted(set(a)|set(b)):
   if k not in a or k not in b:out.append({'path':path+'.'+k,'expected':a.get(k),'actual':b.get(k),'missingExpected':k not in a,'missingActual':k not in b})
   else:out.extend(deep_diff(a[k],b[k],path+'.'+k))
 elif isinstance(a,list):
  if len(a)!=len(b):out.append({'path':path+'.length','expected':len(a),'actual':len(b)})
  for i in range(min(len(a),len(b))):out.extend(deep_diff(a[i],b[i],path+'['+str(i)+']'))
 elif a!=b:out.append({'path':path,'expected':a,'actual':b})
 return out
def native_export(port,prefix):
 page.set_viewport_size({'width':1440,'height':1000});page.goto(f'http://127.0.0.1:{port}/#/settings/data',wait_until='networkidle')
 page.get_by_role('button',name='建立備份',exact=True).click()
 for _ in range(30):
  page.get_by_role('button',name='更新備份清單',exact=True).click()
  if page.get_by_text('下載',exact=True).count():break
  page.wait_for_timeout(500)
 page.get_by_text('下載',exact=True).first.wait_for(timeout=20000);snap(prefix+'-backup-ready')
 with page.expect_download(timeout=20000) as dl_info:page.get_by_text('下載',exact=True).first.click()
 dl=dl_info.value;p=EVIDENCE/(prefix+'-'+dl.suggested_filename);dl.save_as(str(p))
 b=p.read_bytes();magic=b'TRAINING-ATLAS-BACKUP\n';n=struct.unpack('<I',b[len(magic):len(magic)+4])[0];header=json.loads(b[len(magic)+4:len(magic)+4+n])
 decoded=[json.loads(line) for line in b[-header['entries'][0]['byteLength']:].decode('utf-8').splitlines() if line.strip()]
 save_json(prefix+'-header-complete.json',header);save_json(prefix+'-export-complete.json',decoded)
 return {'path':str(p),'header':header,'records':[r['value'] for r in decoded if r['type']=='record']}
def field(path,expected,actual):
 checks['authorFields'].append({'field':path,'expected':expected,'actual':actual,'equal':expected==actual})
try:
 assert source['passed'],source.get('error')
 checks['runtime']=atlas_runtime('runtime-transfer',21954,SRC/'apps/web/dist')
 launch('profile-transfer',21954);login('runtime-transfer','atlas51-transfer@example.test')
 snap('transfer-empty-home');checks['stage']='import'
 page.get_by_role('link',name='資料與設定',exact=True).click();page.get_by_text('從完整備份還原',exact=True).click()
 page.get_by_label('選擇完整備份',exact=True).set_input_files(source['native']['path']);snap('transfer-native-preview')
 page.get_by_role('button',name='確認還原或接續',exact=True).click();page.get_by_text('紀錄與媒體附件已完整還原。',exact=True).wait_for(timeout=20000);snap('transfer-native-complete')
 launch('profile-transfer',21954);checks['stage']='reopened-ui'
 page.goto('http://127.0.0.1:21954/#/training',wait_until='networkidle');page.locator('.session-item').filter(has_text=author['training']['name']).click();snap('transfer-reopened-training')
 checks['reopenedSetFields']=page.locator('.routine-block input[aria-label],.routine-block select[aria-label]').evaluate_all('(els)=>els.map(e=>({label:e.getAttribute("aria-label"),value:e.value}))')
 page.get_by_role('button',name='當日筆記與訓練設定',exact=True).click();checks['reopenedTrainingNote']=page.locator('textarea').input_value();assert checks['reopenedTrainingNote']==expected_training_note
 page.get_by_role('button',name='關閉',exact=True).click();page.goto('http://127.0.0.1:21954/#/nutrition?date=2026-12-06',wait_until='networkidle')
 checks['reopenedMeals']=[]
 for i,m in enumerate(author['meals']+[direct]):
  page.locator('.nutrition-diary-row > button').filter(has_text=m['name']).click()
  note=page.locator('.meal-record-note').text_content();expected=expected_lunch_note if i==0 else expected_direct_note if i==3 else m['notes'];assert note==expected
  page.get_by_role('button',name='修改餐點',exact=True).click();actual=page.get_by_label('備註',exact=True).input_value();assert actual==expected
  entry={'name':m['name'],'expected':expected,'rendered':note,'editedValue':actual}
  if i==3:
   entry['totalsMode']=page.get_by_role('button',name='本餐營養',exact=True).get_attribute('aria-pressed')
   entry['macroFields']={key:page.get_by_label(re.compile('^'+label)).input_value() for label,key in [('熱量','calories'),('蛋白質','protein'),('碳水化合物','carbs'),('脂肪','fat')]}
   assert entry['totalsMode']=='true';assert entry['macroFields']=={key:str(m[key]) for key in ['calories','protein','carbs','fat']}
  checks['reopenedMeals'].append(entry);snap('transfer-reopened-meal-'+str(i));page.get_by_role('button',name='關閉',exact=True).click()
 checks['restored']=native_export(21954,'entry-native-restored');checks['stage']='all-fields'
 src=source['native']['records'];dst=checks['restored']['records']
 differences=deep_diff({r['id']:r for r in src},{r['id']:r for r in dst})
 save_json('entry-native-all-record-field-differences.json',differences)
 save_json('entry-native-all-header-field-differences.json',deep_diff(source['native']['header'],checks['restored']['header']))
 checks['recordDifferences']=differences;checks['recordCounts']={'source':dict(Counter(r['kind'] for r in src)),'restored':dict(Counter(r['kind'] for r in dst))}
 checks['idsExact']=sorted(r['id'] for r in src)==sorted(r['id'] for r in dst)
 checks['dataExact']={r['id']:r['data'] for r in src}=={r['id']:r['data'] for r in dst}
 assert checks['idsExact'] and checks['dataExact']
 assert all(d['path'].endswith('.userId') for d in differences),differences
 assert len(src)==23,len(src)
 checks['authorFields']=[];session=next(r for r in src if r['kind']=='sessions')
 for key in ['name','date']:field('training.'+key,author['training'][key],session['data'][key])
 field('training.note',expected_training_note,session['data']['note']);field('training.durationSeconds',author['training']['durationMinutes']*60,session['data']['durationSeconds']);field('training.intent','training',session['data']['intent'])
 field('training.startTime',author['training']['startTime'],datetime.datetime.fromisoformat(session['data']['startAt'].replace('Z','+00:00')).astimezone(ZoneInfo('Asia/Taipei')).strftime('%H:%M'))
 field('training.status','completed',session['data']['status'])
 checks['exerciseMapping']=[]
 for i,canonical in enumerate(['Barbell Squat','Bench Press','Dumbbell Row']):
  block=next(r for r in src if r['kind']=='blocks' and r['data']['nameSnapshot']==canonical)
  exercise=next(r for r in src if r['id']==block['data']['exerciseId']);sets=sorted([r for r in src if r['kind']=='sets' and r['data']['blockId']==block['id']],key=lambda r:r['data']['position'])
  checks['exerciseMapping'].append({'authorName':author['training']['exercises'][i]['name'],'canonical':canonical,'exercise':exercise,'block':block,'sets':sets})
  field(f'exercises[{i}].sets.length',3,len(sets))
  for j,(expected,row) in enumerate(zip(author['training']['exercises'][i]['sets'],sets)):
   for key,native in [('weight','weight'),('reps','reps'),('rpe','effort')]:field(f'exercises[{i}].sets[{j}].'+key,expected[key],row['data'][native])
   for key,want in [('sessionId',session['id']),('exerciseId',exercise['id']),('blockId',block['id'])]:field(f'exercises[{i}].sets[{j}].'+key,want,row['data'][key])
  field(f'exercises[{i}].notes',author['training']['exercises'][i]['notes'],sets[2]['data']['note'])
 checks['mealMapping']=[]
 for i,m in enumerate(author['meals']+[direct]):
  record=next(r for r in src if r['kind']=='nutrition_records' and r['data']['name']==m['name'])
  expected=expected_lunch_note if i==0 else expected_direct_note if i==3 else m['notes']
  field(f'meals[{i}].note',expected,record['data']['note'])
  for key in ['name','date']:field(f'meals[{i}].'+key,m[key],record['data'][key])
  field(f'meals[{i}].time',m['time'],datetime.datetime.fromisoformat(record['data']['occurredAt'].replace('Z','+00:00')).astimezone(ZoneInfo('Asia/Taipei')).strftime('%H:%M'))
  embedded=record['data']['calculation']['input']['items'][0]['food']
  if i<3:
   food=next(r for r in src if r['kind']=='foods' and r['data']['name']==m['name']);field(f'meals[{i}].foodNote',m['notes'],food['data']['note']);field(f'meals[{i}].foodRelation',food['id'],embedded['source']['sourceId'])
  else:
   food=None;field('directMeal.sourceRelation',record['id'],embedded['source']['sourceId']);field('directMeal.noPrivateFood',0,len([r for r in src if r['kind']=='foods' and r['data']['name']==m['name']]))
  for key,nutrient in [('calories','energy'),('protein','protein'),('carbs','carbohydrate'),('fat','fat')]:
   field(f'meals[{i}].'+key,str(m[key]),record['data']['calculation']['totals'][nutrient]['amount'])
   field(f'meals[{i}].embedded.'+key,str(m[key]),next(n['value'] for n in embedded['nutrients'] if n['nutrientId']==nutrient))
  checks['mealMapping'].append({'author':m,'food':food,'record':record})
 assert all(x['equal'] for x in checks['authorFields']),[x for x in checks['authorFields'] if not x['equal']]
 checks['stage']='matched-original'
 checks['matchedRuntime']=atlas_runtime('runtime-matched',21952)
 launch('profile-matched',21952)
 matched=native_export(21952,'matched-original-after')
 original=[r['value'] for r in json.loads((AUTHOR_ROOT/'atlas-native-source-export-complete.json').read_text()) if r['type']=='record']
 originalDiff=deep_diff({r['id']:r for r in original},{r['id']:r for r in matched['records']})
 save_json('matched-original-all-record-field-differences.json',originalDiff)
 checks['matchedOriginal']={'originalRecords':original,'candidate':matched,'differences':originalDiff,'dataExact':{r['id']:r['data'] for r in original}=={r['id']:r['data'] for r in matched['records']}}
 assert len(matched['records'])==22 and checks['matchedOriginal']['dataExact']
 assert all(d['path'].endswith('.userId') for d in originalDiff)
 checks['passed']=True
except Exception as e:
 checks['passed']=False;checks['error']=str(e);checks['traceback']=traceback.format_exc()
 if page:
  try:checks['failureView']=snap('phase3-transfer-failure')
  except Exception:pass
finally:
 save_json('phase3-transfer-results.json',checks)
 if ctx is not None:ctx.close()
 for proc,log in owned_runtime:
  proc.terminate();proc.wait(timeout=30);log.close()
 pw.stop()
 print(json.dumps({'passed':checks.get('passed'),'stage':checks['stage'],'error':checks.get('error'),'authorFields':len(checks.get('authorFields',[]))},ensure_ascii=False),flush=True)
