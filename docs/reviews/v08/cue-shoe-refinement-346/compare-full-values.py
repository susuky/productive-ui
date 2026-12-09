from pathlib import Path
import base64,json,difflib
ROOT=Path(__file__).resolve().parents[4]
DOC=ROOT/'docs/reviews/v08/cue-shoe-refinement-346'
EV=ROOT/'evidence/v08/cue-shoe-refinement-346'
BASE=ROOT/'docs/reviews/v08/cue-shoe-refinement-310'
report={'method':'Direct equality of complete parsed JSON values and complete original file bytes. No fields omitted or normalized.','excluded_fields':[],'owner_or_transport_remappings':[],'file_pairs':[],'native_pairs':[],'original_record_preservation':[],'original_photo_bytes':[],'new_work':{}}
def relative(p):return str(p.relative_to(ROOT))
def file_equal(a,b,category):
 aa,bb=a.read_bytes(),b.read_bytes();assert aa==bb,(category,str(a),str(b))
 item={'category':category,'source':relative(a),'copy':relative(b),'bytes':len(aa),'complete_bytes_equal':True};report['file_pairs'].append(item);return item
def tree_equal(a,b,category):
 aa={str(p.relative_to(a)):p for p in a.rglob('*') if p.is_file()};bb={str(p.relative_to(b)):p for p in b.rglob('*') if p.is_file()};assert aa.keys()==bb.keys(),category
 for key in sorted(aa):file_equal(aa[key],bb[key],category)
 return len(aa)
def read(p):return json.loads(p.read_text())
def native_equal(a,b,category):
 av,bv=read(a),read(b);assert av==bv,(category,str(a),str(b));item=file_equal(a,b,category);report['native_pairs'].append({**item,'complete_values_equal':True})
report['frozen_skill_files']=tree_equal(ROOT/'docs/reviews/v08/skill-evolution-342/after',DOC/'skill','frozen342-design-skill');assert report['frozen_skill_files']==60
for kind in ['cue','shoe']:
 tree_equal(BASE/kind/'source',DOC/kind/'before-source',kind+'-unmodified310-source')
 tree_equal(BASE/kind/'reviewer-inputs',DOC/kind/'original-inputs',kind+'-complete310-inputs')
 file_equal(ROOT/('evidence/v08/cue-shoe-cold-316/'+kind+'-transfer-after-new-work.json'),DOC/kind/'inputs/native-work.json',kind+'-complete316-input')
 pairs=[('upgrade-fixed-before-native','upgrade-fixed-after-native'),('pre-cold-native','cold-first-native'),('cold-offline-complete','fresh1-restored-native'),('fresh1-new-work-native','fresh2-restored-native'),('nativezoom-before-native','nativezoom-after-native'),('text200-before-native','text200-after-native') if kind=='cue' else ('text200-r2-before-native','text200-r2-after-native')]
 for a,b in pairs:native_equal(EV/(kind+'-'+a+'.json'),EV/(kind+'-'+b+'.json'),kind+':'+a+'->'+b)
 for state in ['empty','populated']:
  native_equal(EV/('final-'+kind+'-A-'+state+'-content.json'),EV/('final-'+kind+'-B-'+state+'-content.json'),kind+':two-compositions-'+state)
 source=read(DOC/kind/'inputs/native-work.json');items='shows' if kind=='cue' else 'records'
 for suffix in ['main-work-complete','pre-cold-native','cold-first-native','cold-offline-complete','fresh1-restored-native','fresh1-new-work-native','fresh2-restored-native','final-native']:
  p=EV/(kind+'-'+suffix+'.json');data=read(p);indexed={r['id']:r for r in data[items]}
  for original in source[items]:assert indexed[original['id']]==original,(kind,suffix,original['id'])
  for key,value in source['drafts'].items():assert data['drafts'][key]==value,(kind,suffix,key)
  report['original_record_preservation'].append({'file':relative(p),'complete_original_records':len(source[items]),'complete_original_drafts':len(source['drafts']),'complete_original_tasks':sum(len(s['tasks']) for s in source['shows']) if kind=='cue' else None,'complete_values_equal':True})
 for stage in ['fresh1','fresh2']:
  data=read(EV/(kind+'-'+stage+'-empty-native.json'));assert len(data[items])==0 and data['drafts']=={}
 file_equal(EV/(kind+'-final-native.json'),DOC/kind/'outputs/native-work.json',kind+'-final-native-deliverable')
 # Every final source file is retained as a complete runnable file, with a reviewable text patch.
 patch=[]
 before=DOC/kind/'before-source';after=DOC/kind/'source'
 for p in sorted(after.iterdir()):
  if p.is_file():
   old=before/p.name;patch.extend(difflib.unified_diff(old.read_text().splitlines(True),p.read_text().splitlines(True),fromfile='before-source/'+p.name,tofile='source/'+p.name))
 (DOC/kind/'source.patch').write_text(''.join(patch))
# Read every embedded original photo byte sequence from every primary transfer checkpoint.
for suffix in ['main-work-complete','cold-first-native','cold-offline-complete','fresh1-restored-native','fresh1-new-work-native','fresh2-restored-native','final-native']:
 p=EV/('shoe-'+suffix+'.json');data=read(p)
 for record in data['records']:
  for photo in record['photos']:
   original=DOC/'shoe/original-inputs'/photo['name'];payload=base64.b64decode(photo['data'].split(',',1)[1]);assert payload==original.read_bytes(),(suffix,record['id'],photo['name']);assert len(payload)==photo['size']
   report['original_photo_bytes'].append({'file':relative(p),'record':record['id'],'name':photo['name'],'bytes':len(payload),'complete_original_bytes_equal':True})
 for key,draft in data['drafts'].items():
  for photo in draft['data'].get('photos',[]):
   payload=base64.b64decode(photo['data'].split(',',1)[1]);assert payload==(DOC/'shoe/original-inputs'/photo['name']).read_bytes()
   report['original_photo_bytes'].append({'file':relative(p),'draft':key,'name':photo['name'],'bytes':len(payload),'complete_original_bytes_equal':True})
for pattern in ['original-job-*original.png','offline-original-job-*original.png','fresh2-original-job-*original.png']:
 for p in EV.glob(pattern):
  name='lin-oxford-original.png' if p.name.endswith('lin-oxford-original.png') else 'chou-canvas-original.png';file_equal(DOC/'shoe/original-inputs'/name,p,'native-ui-original-photo-download')
I=read(DOC/'new-work-inputs.json');ids=read(EV/'final-work-identities.json');cue=read(DOC/'cue/outputs/native-work.json');shoe=read(DOC/'shoe/outputs/native-work.json')
shows={s['id']:s for s in cue['shows']};records={r['id']:r for r in shoe['records']}
for name,identity in [('show','cueShow'),('freshShow','cueFreshShow')]:
 actual=shows[ids[identity]]
 for k,v in I['cue'][name].items():assert actual[k]==v,(name,k)
alltasks={t['id']:t for s in cue['shows'] for t in s['tasks']}
for name,identity in [('offlineTask','cueOfflineTask'),('freshTask','cueFreshTask')]:
 for k,v in I['cue'][name].items():assert alltasks[ids[identity]][k]==v,(name,k)
expected_notes=I['cue']['tasks'][0]['notes']+'\n接班補充：備用訊號線改放左後台第二層，下一班從原紙本逐段核對。'
for k,v in I['cue']['tasks'][0].items():assert alltasks[ids['cueTask']][k]==(expected_notes if k=='notes' else v)
for k,v in I['cue']['tasks'][1].items():assert alltasks[ids['cueTask2']][k]==v
assert alltasks[ids['cueTask']]['done'] is True and alltasks[ids['cueFreshTask']]['done'] is True
for name,identity in [('main','shoe'),('fresh','shoeFresh')]:
 actual=records[ids[identity]]
 for k,v in I['shoe'][name].items():
  if k not in ['photo','amountReceived','notes']:assert actual[k]==v,(name,k)
expected_shoe_notes=I['shoe']['main']['notes']+'\n客人補充：右腳先試穿，再確認左腳後跟高度；藍色夾子放回原袋。'+'\n完工交接：兩片鞋墊與防塵袋已放在同一格，取件時逐項歸還。'+'\n離線交班：代取人已核對鞋墊、防塵袋與藍色夾子，原始照片隨單完整保留。'
assert records[ids['shoe']]['notes']==expected_shoe_notes and records[ids['shoe']]['amountReceived']=='1460' and records[ids['shoe']]['stage']=='collected'
assert records[ids['shoeFresh']]['notes']==I['shoe']['fresh']['notes'] and records[ids['shoeFresh']]['amountReceived']=='500' and records[ids['shoeFresh']]['stage']=='ready'
report['new_work']={'cue':{'shows':len(cue['shows']),'tasks':len(alltasks),'drafts':len(cue['drafts']),'bytes':(DOC/'cue/outputs/native-work.json').stat().st_size},'shoe':{'records':len(shoe['records']),'drafts':len(shoe['drafts']),'bytes':(DOC/'shoe/outputs/native-work.json').stat().st_size},'complete_authored_fields_match':True,'native_ui_edits_have_explicit_expected_values':True}
(EV/'full-value-and-byte-comparison.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'frozenSkillFiles':report['frozen_skill_files'],'fullFilePairs':len(report['file_pairs']),'nativeFullValuePairs':len(report['native_pairs']),'originalPreservationCheckpoints':len(report['original_record_preservation']),'originalEmbeddedPhotos':len(report['original_photo_bytes']),'final':report['new_work']},ensure_ascii=False))
