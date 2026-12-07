from pathlib import Path
from datetime import datetime,timezone
import json,difflib
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/skill-evolution-148';E=R/'evidence/v08/skill-evolution-148'
D.mkdir(parents=True,exist_ok=True);E.mkdir(parents=True,exist_ok=True)
edits=[
('skills/productive-ui/references/frontend-engineering.md',
'A whole-workspace transfer includes the work in every participating view: records and relationships, replies, pending values, saved baselines and meaningful ordering. Export the actual current workspace, import that file into an empty context, then resume a draft, Undo to its saved baseline and reload. Retain a narrower existing export with its scope named; a notes-only import should preserve unrelated conversation work.',
'A whole-workspace transfer includes the work in every participating view: records and relationships, replies, pending values, saved baselines and meaningful ordering. Export the actual current workspace, import that file into an empty context, then resume a draft, Undo to its saved baseline and reload. Retain a narrower existing export with its scope named; a notes-only import should preserve unrelated conversation work.\n\nFor an offline workspace, close the whole browser and temporary services, then reopen with connectivity already disabled before the first navigation. Edit meaningful content, save, reload and use the actual native export. Import that file into a fresh workspace and compare complete records, history, relations, ordering and media. Preserve native archive sections that the current screen does not expose, including source-import records. Compare online and offline collection membership, including nested descendants. When retaining an online archive for offline use, reuse ordinary local edits at export time; measure whether routine saves cause unnecessary full downloads or extra remote backup jobs. Refresh from observed source changes through the existing protocol.'),
('skills/productive-ui/references/layout.md',
'Compose the empty account, first saved object and populated workspace deliberately. Use one primary creation entry. On a short phone, put the first real result ahead of repeated headings, zero-value summaries and secondary utilities. In a sparse form, keep Save beside the completed work instead of stretching the container to a distant footer. Compare the first usable frame and the next actual action with the same content and text size.',
'Compose the empty account, first saved object and populated workspace deliberately. Use one primary creation entry. On a short phone, put the first real result ahead of repeated headings, zero-value summaries and secondary utilities. In a sparse form, keep Save beside the completed work instead of stretching the container to a distant footer. Compare the first usable frame and the next actual action with the same content and text size.\n\nGive sustained writing the remaining unobstructed viewport height. Measure the editor’s bottom edge as well as its starting position while real prose already requires scrolling. In repeated collections, bound artwork by its visual role and keep the complete identity, deciding facts and action together. Compare a genuinely long title with neighboring ordinary records; check whether decorative cover text or repeated full titles expand the card, tree and list at the expense of the working content.')
]
changes=[]
for rel,old,new in edits:
 p=R/rel;before=p.read_text();assert before.count(old)==1,rel;after=before.replace(old,new,1)
 for folder,body in [('source-before',before),('source-after',after)]:
  dest=E/folder/rel;assert not dest.exists();dest.parent.mkdir(parents=True,exist_ok=True);dest.write_text(body)
 p.write_text(after);changes.append({'path':rel,'beforeBytes':len(before.encode()),'afterBytes':len(after.encode()),'patch':''.join(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='a/'+rel,tofile='b/'+rel))})
(D/'source.patch').write_text(''.join(x['patch'] for x in changes))
(E/'changes.json').write_text(json.dumps({'at':datetime.now(timezone.utc).isoformat(),'sourceFindings':['atlas-cold-134/A134-01','kanso-cold-135/D01','kanso-cold-135/D04','ordinary-cold-136/S1','ordinary-cold-136/B1'],'files':[{k:v for k,v in x.items() if k!='patch'} for x in changes]},indent=2)+'\n')
print(json.dumps({'files':[x['path'] for x in changes],'addedBytes':sum(x['afterBytes']-x['beforeBytes'] for x in changes)}))
