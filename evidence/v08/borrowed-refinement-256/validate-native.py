from pathlib import Path
import json
from datetime import datetime, timezone
base=Path(__file__).resolve().parent
checks=[]
def one(variant, pattern):
    files=list((base/variant/'downloads').glob(pattern))
    assert len(files)==1, (variant,pattern,files)
    return json.loads(files[0].read_text()), str(files[0].relative_to(base))
def test(label, actual, expected, source):
    checks.append({'check':label,'passed':actual==expected,'source':source})
def tool(data, ident):return next(t for t in data['tools'] if t['id']==ident)
original,origfile=one('candidate','003-*-01-original-reservations.json')
corrected,corrfile=one('candidate','003-*-02-corrected-reservation.json')
orig=tool(original,'T03')['queue'][0];corr=tool(corrected,'T03')['queue'][0];second=tool(original,'T03')['queue'][1]
test('Reservation correction keeps id',corr['id'],orig['id'],corrfile)
test('Reservation correction keeps created',corr['created'],orig['created'],corrfile)
test('Correction keeps full queue order',[x['id'] for x in tool(corrected,'T03')['queue']],[x['id'] for x in tool(original,'T03')['queue']],corrfile)
test('Second complete reservation unchanged',tool(corrected,'T03')['queue'][1],second,corrfile)
for pattern in ['004-*-05-next-edit-retained.json','004-*-06-cold-offline.json','004-*-07-restored-next-edit.json','005-*-14-after-undo-draft-discard.json','007-*-19-combined-restored-next-edit.json','008-*-24-legacy-restored-next-edit.json']:
    data,source=one('candidate',pattern);t=tool(data,'T03')
    created=next(h for h in t['history'] if h.get('action')=='預約' and h.get('reservation',{}).get('id')==orig['id'])
    edited=next(h for h in t['history'] if h.get('action')=='更正預約' and h.get('reservation',{}).get('id')==orig['id'])
    cancelled=next(h for h in t['history'] if h.get('action')=='取消預約' and h.get('reservation',{}).get('id')==orig['id'])
    test(source+': original full snapshot',created['reservation'],orig,source)
    test(source+': previous full snapshot',edited['previousReservation'],orig,source)
    test(source+': corrected full snapshot',edited['reservation'],corr,source)
    test(source+': cancelled full snapshot',cancelled['reservation'],corr,source)
    test(source+': remaining complete ordered queue',t['queue'],[second],source)
    test(source+': native format',data['format'],'borrow-room/1',source)
baseline,basesource=one('candidate','005-*-08-before-undo-checks.json')
undone,undosource=one('candidate','005-*-10-correction-undone.json')
test('Correction Undo restores every complete tool',undone['tools'],baseline['tools'],undosource)
handoffbase,hbsource=one('candidate','005-*-11-before-handoff.json')
handoff,hsource=one('candidate','005-*-12-handed-to-loan.json')
handoffundo,husource=one('candidate','005-*-13-handoff-undone.json')
test('Handoff preserves full reservation',tool(handoff,'T03')['loan']['reservation'],second,hsource)
test('Handoff advances queue',tool(handoff,'T03')['queue'],[],hsource)
test('Handoff Undo restores every complete tool',handoffundo['tools'],handoffbase['tools'],husource)
loanstart,lssource=one('candidate','006-*-15-loan-original.json')
loancorrect,lcsource=one('candidate','006-*-16-loan-corrected.json')
final,finalsource=one('candidate','008-*-24-legacy-restored-next-edit.json')
final7=tool(final,'T07');loan0=tool(loanstart,'T07')['loan'];loan1=tool(loancorrect,'T07')['loan']
edit7=next(h for h in final7['history'] if h['action']=='更正借用')
return7=next(h for h in final7['history'] if h['action']=='歸還' and h.get('loan',{}).get('id')==loan0['id'])
test('253 original loan snapshot retained',edit7['previousLoan'],loan0,finalsource)
test('253 corrected loan snapshot retained',edit7['loan'],loan1,finalsource)
test('253 returned loan snapshot retained',return7['loan'],loan1,finalsource)
test('253 loan ID stable',loan1['id'],loan0['id'],lcsource)
test('253 started stable',loan1['started'],loan0['started'],lcsource)
test('253 active loan cleared by return',final7['loan'],None,finalsource)
ordinary=json.loads((base/'ordinary-inputs.json').read_text())
test('253 separate return inspection retained',return7['note'],ordinary['return']['note'],finalsource)
test('253 separate return location retained',return7['location'],ordinary['return']['location'],finalsource)
legacybase,legsource=one('candidate','008-*-20-before-legacy.json')
legacycorrect,legcorrsource=one('candidate','008-*-21-legacy-corrected.json')
leg0=tool(legacybase,'T01')['queue'][0];leg1=tool(legacycorrect,'T01')['queue'][0];final1=tool(final,'T01')
test('Legacy previous snapshot exact',next(h for h in final1['history'] if h['action']=='更正預約')['previousReservation'],leg0,finalsource)
test('Legacy cancelled snapshot exact',next(h for h in final1['history'] if h['action']=='取消預約')['reservation'],leg1,finalsource)
test('Legacy ID unchanged',leg1['id'],'Q01',legcorrsource)
test('Legacy created unchanged',leg1['created'],'2026-12-07',legcorrsource)
test('Existing active loan remains complete',final1['loan'],tool(legacybase,'T01')['loan'],finalsource)
test('All other complete tools survive legacy lifecycle',[t for t in final['tools'] if t['id']!='T01'],[t for t in legacybase['tools'] if t['id']!='T01'],finalsource)
fixture=json.loads((base/'preimages/fixture.json').read_text())
for ident in ['T02','T04','T05','T06','T08']:
    test('Untouched complete fixture record '+ident,tool(final,ident),tool(fixture,ident),finalsource)
for ident in ['T01','T03','T07']:
    old=tool(fixture,ident)['history']
    test('Legacy history suffix retained '+ident,tool(final,ident)['history'][-len(old):],old,finalsource)
beforeoriginal,bosource=one('before','001-*-01-original-reservations.json')
beforetarget=tool(beforeoriginal,'T03')['queue'][0]
missing=[]
for pattern in ['002-*-05-next-edit-first-loss.json','002-*-06-cold-offline.json','002-*-07-restored-next-edit.json']:
    data,source=one('before',pattern);text=json.dumps(data,ensure_ascii=False)
    observation={'source':source,'originalContactPresent':ordinary['reservation']['contact'] in text,'correctedContactPresent':ordinary['correction']['contact'] in text,'reservationIdPresent':beforetarget['id'] in text}
    missing.append(observation)
    test('Original failure retained '+source,[observation[k] for k in ['originalContactPresent','correctedContactPresent','reservationIdPresent']],[False,False,False],source)
summary={'at':datetime.now(timezone.utc).isoformat(),'passed':all(c['passed'] for c in checks),'checkCount':len(checks),'passedCount':sum(c['passed'] for c in checks),'checks':checks,'baselineLoss':missing,'candidateOriginal':orig,'candidateCorrected':corr,'legacyOriginal':leg0,'legacyCorrected':leg1,'originalLoan':loan0,'correctedLoan':loan1,'returnEvent':return7,'finalNativeExport':finalsource}
(base/'native-validation.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'passed':summary['passed'],'checkCount':len(checks),'passedCount':summary['passedCount'],'baselineLoss':missing,'finalNativeExport':finalsource},ensure_ascii=False))
raise SystemExit(0 if summary['passed'] else 2)
