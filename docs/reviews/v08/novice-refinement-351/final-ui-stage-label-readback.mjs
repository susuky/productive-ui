const first=JSON.parse(fs.readFileSync(EV+'/final-restore2-complete-ui-readback.json','utf8'));
const p=pages.restore2;
const pending=first.records.find(r=>r.number==='SR-0042');
const row=p.locator('.order-row[data-act=select][data-id="'+pending.id+'"]');
await row.click();
const pendingStage=await row.locator('.pill').innerText();
const pendingAction=await p.locator('.roll').first().locator('.roll-actions').innerText();
for(const record of first.records){
 const e=record.expected,a=record.actual;
 record.completeTextEqual=a.customer===e.customer&&a.contact===e.contact&&a.collection===e.collection&&a.note===e.note&&a.rolls.every((r,i)=>r.stock===e.rolls[i].stock&&r.notes===e.rolls[i].notes);
 record.stageActionConsistent=a.rolls.every((r,i)=>e.rolls[i].stage==='待交付'?r.action.includes('標記交付'):r.action.includes(e.rolls[i].stage));
}
const last=first.records.at(-1);
await p.locator('.order-row[data-act=select][data-id="'+last.id+'"]').click();
const result={...first,firstAssessmentIssue:'The first harness expected the current stage 待交付 inside the action label. The actual next-action label is 標記交付. All authored text already matched.',pendingStage,pendingAction,pendingStageAndActionVerified:pendingStage==='待交付'&&pendingAction.includes('標記交付'),allCompleteTextEqual:first.records.every(r=>r.completeTextEqual),allStageActionsConsistent:first.records.every(r=>r.stageActionConsistent)};
write('final-restore2-complete-ui-readback-verified.json',result);
return {records:first.records.length,allCompleteTextEqual:result.allCompleteTextEqual,allStageActionsConsistent:result.allStageActionsConsistent,pendingStage,pendingAction,allVisibleOriginalImagesDecoded:result.allVisibleOriginalImagesDecoded,offlineFileBytesEqual:result.offlineFileBytesEqual};
