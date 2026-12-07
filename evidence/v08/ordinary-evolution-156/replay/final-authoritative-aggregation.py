from pathlib import Path
import json,datetime
r=Path('/home/nvidia/ping/productive-ui'); e=r/'evidence/v08/ordinary-evolution-156'
def read(n): return json.loads((e/n).read_text())
def dump(n,v): (e/n).write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
def changes(a,b,p='$'):
 if type(a)!=type(b): return [{'path':p,'expected':a,'actual':b}]
 if isinstance(a,dict):
  out=[]
  for k in dict.fromkeys([*a,*b]):
   if k not in a or k not in b:out.append({'path':p+'.'+k,'expected':a.get(k,'[missing]'),'actual':b.get(k,'[missing]')})
   else:out.extend(changes(a[k],b[k],p+'.'+k))
  return out
 if isinstance(a,list):
  out=[]
  for i in range(max(len(a),len(b))):
   if i>=len(a) or i>=len(b):out.append({'path':p+'.'+str(i),'expected':a[i] if i<len(a) else '[missing]','actual':b[i] if i<len(b) else '[missing]'})
   else:out.extend(changes(a[i],b[i],p+'.'+str(i)))
  return out
 return [] if a==b else [{'path':p,'expected':a,'actual':b}]
pairs=[
 ('stillwork','originals/stillwork-offline-edited.json','authoritative-fresh-still.json','workspace'),
 ('bookshop','originals/bookshop-offline-edited.json','authoritative-fresh-book.json','data'),
 ('manri','originals/manri-offline-eml-attachment.json','authoritative-fresh-photo.json',None)]
full={}
for label,before,after,member in pairs:
 a=read(before);b=read(after);a=a[member] if member else a;b=b[member] if member else b
 full[label]={'before':before,'after':after,'differences':changes(a,b)}
dump('final-native-allfield-changes.json',full)
old=read('keyboard-full-expected-comparisons.json')
valid_labels=['stillwork-body','stillwork-title','stillwork-reply','manri-notes','manri-purpose']
keyboard=[{'label':x['label'],'source':'keyboard-full-expected-comparisons.json','checks':x['checks']} for x in old if x['label'] in valid_labels]
for label in ['cart','record','catalogue']:
 name='book-authoritative-'+label+'-keyboard.json';d=read(name)
 keyboard.append({'label':'bookshop-'+label,'source':name,'checks':d['checks']})
saved=[{'label':x['label'],'source':'warm-first-insertion-full-expected.json','actualInsertion':x['actualInsertion'],'wholeUndo':x['wholeUndo'],'wholeRedo':x['wholeRedo']} for x in read('warm-first-insertion-full-expected.json') if x['label'] in ['warm-still','warm-photo']]
for name in ['cold-final-still','cold-final-photo','book-authoritative-warm-cart','book-authoritative-saved-record','book-authoritative-saved-catalogue','book-authoritative-cold-cart','book-authoritative-cold-record']:
 d=read(name+'-saved-insertion.json')
 saved.append({'label':name,'source':name+'-saved-insertion.json','focused':d.get('selection',{}).get('focused'),'actualInsertion':d['actualInsertion'],'wholeUndo':d['wholeUndo'],'wholeRedo':d['wholeRedo']})
native=[]
for name in ['warm-still-original','warm-book-online-original','warm-book-original','warm-photo-online-original','warm-photo-original','book-authoritative-original','authoritative-cold-still','book-authoritative-cold-original','authoritative-cold-photo','authoritative-fresh-still','authoritative-fresh-book','authoritative-fresh-photo']:
 d=read(name+'-differences.json');native.append({'source':name+'-differences.json','payloadDifferences':len(d['payloadDifferences']),'allDifferencePaths':[x['path'] for x in d['allDifferences']]})
binary=[]
for name in ['authoritative-cold-photo-txt','authoritative-cold-photo-eml','authoritative-fresh-book-receipt-YB-0001','authoritative-fresh-book-receipt-YB-0002','authoritative-fresh-photo-txt','authoritative-fresh-photo-eml']:
 d=read(name+'-bytes.json');binary.append({'source':name+'-bytes.json',**d})
reloads=[]
for name in ['cold-final-still-reload.json','cold-final-photo-reload.json','book-authoritative-cart-reload.json','book-authoritative-record-reload.json','book-authoritative-cold-cart-reload.json','book-authoritative-cold-record-reload.json']:
 d=read(name);reloads.append({'source':name,'expectedCharacters':len(d['expected']),'actualCharacters':len(d['actual']),'equal':d['expected']==d['actual']})
fonts=[]
for p in sorted(e.glob('after-*-fonts.json')):
 d=read(p.name);fonts.append({'source':p.name,'factor':d['factor'],'root':d['root'],'zoom':d['zoom'],'overflow':d['overflow'],'renderedElements':len(d['elements']),'failures':len(d['failures'])})
audits=[]
for name in ['final-still-390480-text2','final-still-editor-390480-text2','final-still-empty-heading-1440','final-book-390480-text2','final-book-edit-390480-text2','final-photo-home-390480-text2','final-photo-handoff-390480-text2']:
 d=read(name+'-audit.json');audits.append({'source':name+'-audit.json','renderedFindings':len(d['rendered']['findings']),'axeViolations':len(d['axe']['violations'])})
s0=read(pairs[0][1])['workspace'];s1=read(pairs[0][2])['workspace'];b0=read(pairs[1][1])['data'];b1=read(pairs[1][2])['data'];p0=read(pairs[2][1]);p1=read(pairs[2][2])
counts={
 'stillwork':{'documents':len(s1['notes']),'conversations':len(s1['tickets']),'replies':sum(len(x['replies']) for x in s1['tickets']),'fullTitlesAndIdsEqual':[(x['id'],x['title']) for x in s0['notes']]==[(x['id'],x['title']) for x in s1['notes']],'allConversationFieldsEqual':s0['tickets']==s1['tickets'],'allOriginalDocumentDraftsEqual':s0['noteDrafts']==s1['noteDrafts'],'longTitleCharacters':max(len(x['title']) for x in s1['notes']),'longBodyBefore':max(len(x['body']) for x in s0['notes']),'longBodyAfter':max(len(x['body']) for x in s1['notes'])},
 'bookshop':{'books':len(b1['books']),'reservations':len(b1['reservations']),'unfinishedCartItems':len(b1['draft']['items']),'fullTitlesAndIdsEqual':[(x['id'],x['title']) for x in b0['books']]==[(x['id'],x['title']) for x in b1['books']],'reservationIdsEqual':[x['id'] for x in b0['reservations']]==[x['id'] for x in b1['reservations']],'longTitleCharacters':max(len(x['title']) for x in b1['books']),'descriptionBefore':len(b0['books'][8]['description']),'descriptionAfter':len(b1['books'][8]['description']),'reservationNotesBefore':len(b0['reservations'][0]['notes']),'reservationNotesAfter':len(b1['reservations'][0]['notes']),'cartNotesBefore':len(b0['draft']['notes']),'cartNotesAfter':len(b1['draft']['notes']),'otherCartFieldsEqual':{k:v for k,v in b0['draft'].items() if k!='notes'}=={k:v for k,v in b1['draft'].items() if k!='notes'}},
 'manri':{'selectedPhotos':len(p1['references']),'allReferencesEqual':p0['references']==p1['references'],'purposeCharacters':len(p1['purpose']),'purposeEqual':p0['purpose']==p1['purpose'],'notesBefore':len(p0['notes']),'notesAfter':len(p1['notes'])}
}
manifest=read('source-manifest.json')
summary={'recordedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'sourceManifest':'source-manifest.json','sourceFiles':len(manifest),'changedSourceFiles':sum(x['changed'] for x in manifest),'patchLines':len((e/'source-changes.patch').read_text().splitlines()),'nativeCounts':counts,'keyboardFullExpected':keyboard,'savedFirstInsertion':saved,'nativeRoundtrips':native,'binaryRoundtrips':binary,'saveReload':reloads,'matchedAfterFonts':fonts,'finalAudits':audits,'mime':[read('authoritative-cold-photo-mime.json'),read('authoritative-fresh-photo-mime.json')],'wholeBrowserClose':{'before':len(read('authoritative-whole-browser-close.json')['beforeClose']),'after':len(read('authoritative-whole-browser-close.json')['afterClose'])},'coldStart':read('authoritative-cold-before-navigation.json'),'freshStart':read('authoritative-fresh-before-navigation.json'),'cleanup':'cleanup.json','invalidEvidence':['keyboard-cases.json bookshop-cart and bookshop-reservation conclusions','warm-book-record-saved-insertion.json and warm-book-catalogue-saved-insertion.json conclusions','all Book edited transfer exports before the book-authoritative replay; use only book-authoritative-* and authoritative-fresh-book* for the corrected edited Book chain','cold-photo-saved-insertion.json focus-race attempt; use cold-final-photo-saved-insertion.json','paragraph-insertion.json and paragraph-insertion-fixed.json failed attempts; use paragraph-insertion-final.json','warm-final-still.json failed paragraph restoration; restored baseline warm-still-ready.json']}
dump('final-authoritative-results.json',summary)
print(json.dumps({'sourceFiles':summary['sourceFiles'],'changedSourceFiles':summary['changedSourceFiles'],'patchLines':summary['patchLines'],'counts':counts,'finalChangePaths':{k:[x['path'] for x in v['differences']] for k,v in full.items()},'keyboard':[{'label':x['label'],'checks':x['checks']} for x in keyboard],'saved':saved,'native':native,'reloads':reloads,'fontCaptures':len(fonts),'fontFailures':sum(x['failures'] for x in fonts),'audits':audits},ensure_ascii=False))
