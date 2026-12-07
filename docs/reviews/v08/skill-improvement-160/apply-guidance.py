#!/usr/bin/env python3
"""Carry observed native-editing and first-click failures into existing guidance."""
from pathlib import Path
from datetime import datetime,timezone
import difflib,json
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/skill-improvement-160'
E=R/'evidence/v08/skill-improvement-160'
D.mkdir(parents=True,exist_ok=True);E.mkdir(parents=True,exist_ok=True)
replacements={
'skills/productive-ui/references/interaction.md':[
('Preserve both Undo and Redo when an editor manages its own history. Exercise a middle edit, Undo, Redo, and a new edit after Undo; the new branch must discard the abandoned redo state while retaining the full surrounding content.',
'Preserve both Undo and Redo when an editor manages its own history. Start from an explicitly saved field, insert a meaningful phrase in the middle, and compare complete values after one Undo, Redo, Save and Reload. Include a multiline insertion and selected-range replacement. A new edit after Undo must discard the abandoned redo state while retaining the full surrounding content.'),
('Route application shortcuts around focused editable fields.',
'Keep the native editing node and its transaction stable during typing. Initialize or restore its value at that explicit transition; repeated value/defaultValue writes and adjacent status rewrites can split an ordinary insertion into one-character Undo steps. When that occurs, compare the same input sequence in a blank native field, then remove the observed interference. Keep per-character persistence separate from unnecessary per-character presentation updates, and preserve caret, selection and composition boundaries.\nRoute application shortcuts around focused editable fields.')
],
'skills/productive-ui/references/frontend-engineering.md':[
('Trace the actual write used by the product: server response, IndexedDB transaction completion, or successful synchronous storage call. Move through editing, saving, saved, and failed states at that boundary. Disable duplicate submission while that mutation is pending. Keep input and place a retry action near a failed save.',
'Trace the actual write used by the product: server response, IndexedDB transaction completion, or successful synchronous storage call. Move through editing, saving, saved, and failed states at that boundary. Disable duplicate submission while that mutation is pending. Keep input and place a retry action near a failed save. Explicit Save must read the current field value, including the latest keystrokes. If navigation interrupts an asynchronous write, retain the existing recoverable edit intent until commitment; reopen the complete draft with its actual pending state through that same recovery path.'),
('Keep live announcements concise and avoid stealing focus after a routine save.',
'Keep the Save target stationary through pointer down, field blur, pointer up and click. Revealing feedback on blur can move the button before the first click completes; let the invoked completion action own that feedback or reserve its existing space. Keep live announcements concise and avoid stealing focus after a routine save.')
]}
records=[];patch=[]
for rel,pairs in replacements.items():
    p=R/rel;before=p.read_text();after=before
    for old,new in pairs:
        assert after.count(old)==1,(rel,old)
        after=after.replace(old,new)
    pre=E/'preimages'/rel;post=E/'postimages'/rel
    assert not pre.exists() and not post.exists()
    pre.parent.mkdir(parents=True,exist_ok=True);post.parent.mkdir(parents=True,exist_ok=True)
    pre.write_text(before);post.write_text(after);p.write_text(after)
    patch.extend(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='a/'+rel,tofile='b/'+rel))
    records.append({'path':rel,'beforeBytes':len(before.encode()),'afterBytes':len(after.encode()),'preimage':str(pre.relative_to(R)),'postimage':str(post.relative_to(R))})
(D/'shipping-guidance.patch').write_text(''.join(patch))
result={'at':datetime.now(timezone.utc).isoformat(),'files':records,'entrySkillChanged':False,'newRuntimeMechanism':False,'newTestFramework':False,'basis':['Training Atlas153 native defaultValue/Undo and immediate Save/reload observations','Ordinary156 native transaction and first Save pointer-target observations'],'verification':'Changes carry measured failures into the existing keyboard and persistence guidance. Existing shipping/repository checks run with the release.'}
(E/'source-changes.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(result,ensure_ascii=False),flush=True)
