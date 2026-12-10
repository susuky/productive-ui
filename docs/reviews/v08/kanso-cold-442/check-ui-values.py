import json, pathlib, zipfile
root=pathlib.Path('/home/nvidia/ping/productive-ui')
ev=root/'evidence/v08/kanso-cold-442'; frozen=root/'evidence/v08/actual-refinement-438/frozen'
report={'drafts':[],'downloaded_original_files':[],'new_notes':[]}
for name,zpath,textpath,filepath in [
 ('main',frozen/'main-workspace.zip',ev/'original-draft-ui-full.txt',ev/'exports/original-draft-ui.txt'),
 ('recipient',ev/'exports/recipient-after-useful-work.zip',ev/'recipient-original-draft-ui-full.txt',ev/'exports/recipient-original-draft-ui.txt'),
 ('branch',frozen/'independent-workspace.zip',ev/'branch-original-draft-ui-full.txt',ev/'exports/branch-original-draft-ui.txt')]:
 z=zipfile.ZipFile(zpath); w=json.loads(z.read('workspace.json')); d=w['captureDrafts'][0]; f=d['files'][0]
 report['drafts'].append({'workspace':name,'expected_full_text':d['data']['text'],'actual_full_text':textpath.read_text(),'full_text_equal':d['data']['text']==textpath.read_text(),'original_file_metadata':f,'original_bytes':len(z.read(f['path'])),'actual_bytes':len(filepath.read_bytes()),'direct_byte_equal':z.read(f['path'])==filepath.read_bytes()})
z=zipfile.ZipFile(frozen/'main-workspace.zip');w=json.loads(z.read('workspace.json'))
for at in w['attachments']:
 if at['name']=='original-workshop-notes.txt':
  data=z.read('attachments/'+at['path']); actual=(ev/'exports/original-workshop-notes-ui.txt').read_bytes()
  report['downloaded_original_files'].append({'id':at['id'],'name':at['name'],'original_bytes':len(data),'actual_bytes':len(actual),'direct_byte_equal':data==actual})
daily=json.loads((ev/'daily-full-values.json').read_text())['final-before-reload']
recipient=json.loads((ev/'recipient-new-work-full.json').read_text())
for name,zpath,title,expected in [
 ('main',ev/'exports/main-after-daily.zip',daily['title'],daily['paragraphs']),
 ('recipient-imported',ev/'exports/recipient-imported.zip',daily['title'],daily['paragraphs']),
 ('recipient-final-main-note',ev/'exports/recipient-after-useful-work.zip',daily['title'],daily['paragraphs']),
 ('recipient-new-work',ev/'exports/recipient-after-useful-work.zip',recipient['before']['title'],recipient['expectedParagraphs'])]:
 z=zipfile.ZipFile(zpath);w=json.loads(z.read('workspace.json'));n=next(n for n in w['notes'] if n['title']==title)
 paragraphs=[''.join(c.get('text','') for c in b.get('content',[])) for b in n['content']['blocks'] if b['type']=='paragraph']
 report['new_notes'].append({'workspace':name,'id':n['id'],'title':title,'expected_full_paragraphs':expected,'actual_full_paragraphs':paragraphs,'full_values_and_order_equal':paragraphs==expected,'native_full_note':n})
(ev/'ui-full-value-comparison.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print(json.dumps({'drafts':[{'workspace':x['workspace'],'full_text_equal':x['full_text_equal'],'direct_byte_equal':x['direct_byte_equal']} for x in report['drafts']],'downloaded_original_files':report['downloaded_original_files'],'new_notes':[{'workspace':x['workspace'],'full_values_and_order_equal':x['full_values_and_order_equal']} for x in report['new_notes']]},ensure_ascii=False))
