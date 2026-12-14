import json, datetime
from pathlib import Path
start = datetime.datetime.fromisoformat("2026-12-14T07:05:44+00:00")
end = datetime.datetime.now(datetime.timezone.utc).replace(microsecond=0)
replay = Path('output/replay.log').read_text()
audit = Path('output/replay-audit.log').read_text()
delivery = {
 'startedAt':'2026-12-14T07:05:44Z',
 'endedAt':end.strftime('%Y-%m-%dT%H:%M:%SZ'),
 'observedWorkingSeconds':int((end-start).total_seconds()),
 'observedQueueSeconds':0,
 'timingNote':'Some calls returned queued before the same job completed. Queue duration was not separated from execution. All elapsed time is counted as working time.',
 'actualTokens':None,'costUSD':None,'entry':'site/index.html','httpRoot':'site',
 'checks':[
 'Ran upstream miniPaint via localhost. Used native File > Open > Open File with the supplied PNG at all three sizes, native keyboard export preview on desktop, and native touch paint and export on the 320 px project. See output/pre.log and output/compose-fixed.log.',
 'Playwright Chromium, en-US, device scale 1. Measured CSS viewports and visual viewports 1440x900, 390x640, 320x480. Mobile contexts used isMobile and hasTouch, touch selection via a file chooser, taps and CDP touch drags. Requests outside the test origin were blocked.',
 'First walkthrough in output/flow-one.log and second in output/flow-final.log passed all three sizes. Loaded PNG or editable harbor-draft.json, pinned visible work, painted, dragged to 168 px and nudged to 167 px. Verified full before, full after, untouched document, selected layer, tool, zoom and history around review, undo/redo, hide/show, cancel and replace pin.',
 'Compared all 153600 RGBA channels of the 240x160 decoded split PNG and native full PNG against native visible renders. Verified project metadata, editable layers, and the restored position in fresh browser contexts. Added another brush stroke in the new context and verified both views. Opened File > Save As JSON in the supplied unmodified miniPaint and compared layers and pixels.',
 'Additional keyboard case in output/keyboard.log passed using a different 181x113 PNG, both endpoints, one- and ten-pixel adjustments, active pencil and non-top layer, shortcut isolation, Escape and focus restoration. Malformed embedded PNG left the previous work intact and selecting a valid project succeeded.',
 'Rendered audit and axe on the editor toolbar, split dialog and re-pin dialog in output/final-audit*.json showed no reported findings there at the three normal sizes. Tested 200% text with root scaled and fixed, then adjusted compact layout.',
 {'lastWalkthrough':'output/replay.log','observed':[s for s in replay.splitlines() if s.startswith(('PASS','FAIL','pageerror'))]},
 {'lastAudit':'output/replay-audit.log','observed':[s for s in audit.splitlines() if s.startswith(('320 ','390 ','1440 ','Error'))]}
 ],
 'firstFailures':[
 'The first experimental composition script used the browser frames global in place of its element. Kept output/compose.log and output/compose.cjs, then ran output/compose-fixed.cjs.',
 'The first comparison screenshot showed the host canvas overlapping the divider. output/one-dragged320.png, output/look.log and output/look1320.png preserve the initial defect. Raised the slider above the image and visually confirmed the handle and line in the next run.',
 'Widened layer buttons initially stranded names on the next line. See output/one-layers320.png and corrected output/final-layers320.png. The first rendered audit identified small brush size controls, now separated horizontally. See output/first-audit*.json.',
 'At 200% on a 320px screen the first layout wrapped Before and crowded the image legends. Kept output/first-audit-enlargedtrue320.png and output/final-audit-enlargedfalse320.png, then adjusted spacing and removed duplicate metadata at enlarged text sizes.'
 ],
 'interventions':[],
 'interruptions':[],
 'notes':['The comparison is an extra top-level field in native JSON. Both Save project and File > Save As include it after pinning. Standard miniPaint reads the editable layers and ignores that extra field.','If the document dimensions change, split view scales the pinned render to the current output dimensions. Full Before retains its original proportions.']
}
with Path('delivery.json').open('x') as f: json.dump(delivery,f,indent=2,ensure_ascii=False)
print(delivery['endedAt'],delivery['observedWorkingSeconds'],delivery['checks'][-2])
