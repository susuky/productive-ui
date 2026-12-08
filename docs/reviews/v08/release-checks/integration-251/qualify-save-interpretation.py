"""Qualify the current interpretation; retain the original sealed252 verdict."""
from pathlib import Path
import json
R=Path('/home/nvidia/ping/productive-ui')
E=R/'evidence/v08/release-checks/integration-251'
qual='docs/reviews/v08/actual-refinement-257/SAVE-REVIEW-QUALIFICATION.md'
G='https://github.com/susuky/productive-ui/blob/main/'
en='Cold252 originally attributed two interrupted-refresh observations to a completed Save. Follow-up257 records nine baseline attempts with retained notes, including two reloads after the dialog closed; the earlier body status could coexist with the notes dialog still Saving. The original score remains attached to its sealed review. [Save-state qualification]('+qual+').'
zh='Cold252 原先將兩次中途重整的觀察歸因於完成儲存。後續257的九次基準重播均保留備註，其中兩次在視窗關閉後立即重整；原觀察中的背景狀態可與仍顯示 Saving 的備註視窗同時存在。原始分數保留在封存報告。[儲存時序與判讀修正]('+qual+')。'
changes={
'README.md':[('Cold252 reproduced immediate-refresh note loss twice after Atlas248 displayed Saved locally.',en)],
'README.zh-TW.md':[('Cold252 在 Atlas248 重現兩次「已顯示 Saved locally，立即重整仍失去新備註」；',zh)],
'docs/llms.txt':[('Atlas248 scores81, daily/world-class No after twice losing a note immediately after Saved locally and refresh. Kanso248 scores93, daily/world-class Yes.','The original review scores Atlas24881, daily/world-class No, and Kanso24893, daily/world-class Yes. [Follow-up257 Save-state qualification]('+G+qual+'): nine baseline attempts retain notes, including two immediate reloads after actual dialog closure; the original background Saved locally did not establish completion of the still-busy notes dialog. The sealed252 score is retained.')],
'docs/evidence/index.html':[
 ('The original40-check replay is retained; cold252 identifies immediate-Save note loss in this frozen input.','The original40-check replay is retained. Follow-up257 retains notes in all nine baseline attempts and qualifies cold252’s Save-state interpretation. <a href="'+G+qual+'">Observed dialog and storage timing</a>.'),
 ('Cold252 seals Atlas81, daily No, after twice losing a just-saved note on immediate refresh.','Cold252 originally seals Atlas81, daily No. Follow-up257 retains notes in nine baseline attempts, including two immediate reloads after dialog closure; the earlier background status did not establish completion of the still-busy notes dialog. <a href="'+G+qual+'">Read the Save-state qualification</a>. The original verdict stays sealed.')],
'docs/reviews/v08/README.md':[('- [Cold252 independent actual-product judgment](actual-cold-252/VERDICT.md): Atlas24881 daily/world-class No; Kanso24893 daily/world-class Yes.','- [Cold252 independent actual-product judgment](actual-cold-252/VERDICT.md): original Atlas24881 daily/world-class No; Kanso24893 daily/world-class Yes. [Follow-up257 qualifies the Atlas Save-state interpretation](actual-refinement-257/SAVE-REVIEW-QUALIFICATION.md); nine baseline attempts retain notes.')]
}
prepared={}
for name,pairs in changes.items():
 p=R/name; old=p.read_text(); new=old
 for before,after in pairs:
  assert new.count(before)==1,(name,before,new.count(before))
  new=new.replace(before,after)
 prepared[name]=(old,new)
for name,(old,new) in prepared.items():
 saved=E/'before-save-qualification'/name
 saved.parent.mkdir(parents=True,exist_ok=True);saved.write_text(old)
 (R/name).write_text(new)
(E/'save-interpretation-qualification.json').write_text(json.dumps({'complete':True,'changedFiles':list(prepared),'sealed252Modified':False,'qualification':qual,'baselineRetainedAttempts':9,'actualAcknowledgedImmediateReloads':2},indent=2)+'\n')
print(json.dumps({'complete':True,'changedFiles':list(prepared),'sealed252Modified':False}))
