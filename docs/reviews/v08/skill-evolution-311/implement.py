from pathlib import Path
import json,shutil,difflib
root=Path('/home/nvidia/ping/productive-ui')
skill=root/'skills/productive-ui'
D=root/'docs/reviews/v08/skill-evolution-311'
changes=[]

def change(rel,old,new):
    p=skill/rel
    text=p.read_text()
    assert text.count(old)==1,(rel,text.count(old),old[:80])
    p.write_text(text.replace(old,new))
    if rel not in changes:changes.append(rel)

change('SKILL.md',
'Make the first view worth looking at. Put the actual value on screen: a compelling object, revealing comparison, beautifully legible workspace or distinctive image. Give it a memorable composition and an obvious useful action. Carry that care into the screen where the person spends their time.',
'Make the first view worth looking at. Give the actual object a recognizable form: a running order shaped by time, a generous reading page, the real tools or photographs, or a revealing comparison. Choose a strong relationship in type, imagery or space and carry it into selection, editing and output. Keep the next useful action obvious.')

change('SKILL.md',
'Preserve plans and unfinished values until explicit completion. Report saved or sent only when the relevant storage or service confirms it.',
'Preserve plans and unfinished values until explicit completion. Report saved, sent or restored when all required stages have completed, including original attachments and pending drafts. Show the actual stage and its counts while a long operation runs.')

change('references/interaction.md',
'Keep copy, paste, text selection, and multiline entry predictable.',
'Keep copy, paste, text selection, and multiline entry predictable. Drive paste through the actual clipboard and its keyboard shortcut so the editor’s paste handler participates.')

change('references/interaction.md',
'A persisted phrase such as “just now” ages with the data it describes.',
'A persisted phrase such as “just now” ages with the data it describes.\n\nDistinguish a new payment from the total already received. When a person receives the remaining balance, show that balance as the amount being added and derive the cumulative total from saved payments. Exercise an initial partial payment, a later remainder, a correction and Undo against the complete record. Where the product exposes edit history, identify the actual changed fields and make their before/after values readable.')

change('references/interaction.md',
'Use an explicit "Saved locally" or equivalent when that is the actual persistence model.',
'For a long import or restore, show actual phases and units: records, original files and unfinished drafts. Show an unknown total as the current phase. Keep the incomplete state beside the existing import action when the person leaves and returns. Resume through the existing job or request identity; when a local file is required again, offer that selection there. Preserve newer work already created in the workspace while the earlier restore was interrupted.\nUse an explicit "Saved locally" or equivalent when that is the actual persistence model.')

change('references/interaction.md',
'Keep user-authored text complete. Use a length limit only when a real storage or product constraint requires it, and expose that constraint before input is lost.',
'An attachment in an unfinished capture needs its ordinary read and original-download actions alongside its name. Keep those actions available after leaving, returning and native transfer, before final submission.\n\nKeep user-authored text complete. Use a length limit only when a real storage or product constraint requires it, and expose that constraint before input is lost.')

change('references/frontend-engineering.md',
'Retain a narrower existing export with its scope named; a notes-only import should preserve unrelated conversation work.',
'Retain a narrower existing export with its scope named; a notes-only import should preserve unrelated conversation work. When claiming complete transfer or recovery, finish meaningful new work in the restored environment, export it, and restore that actual file into a second genuinely empty environment. Compare the complete final records, unfinished work and original media, then operate the new work there.')

change('references/frontend-engineering.md',
'Replay the same existing data so a shared document serializer cannot silently print a canvas scene as JSON.',
'Replay the same existing data so a shared document serializer cannot silently print a canvas scene as JSON.\n\nFor a customer-facing HTML or similar handoff, make the complete text and associated original files usable from the downloaded document. Include accessible image and original-download links with portable sources. Open the downloaded document outside the app, read the full content and follow its file links. Preserve those originals through native workspace transfer.')

change('references/measure.md',
'Compare clipped geometry, sampled pointer reachability, record counts, text size, and horizontal page overflow at the same viewport, zoom, data and scroll position.',
'Compare clipped geometry, sampled pointer reachability, record counts, text size, and horizontal page overflow at the same viewport, zoom, data and scroll position.\n\nFor native browser zoom, record physical and CSS viewport sizes, device pixel ratio and the actual zoom setting. If a capture shows only a background while the working DOM is present, retain that capture, inspect the visible browser state and try the browser’s native screenshot API under the same conditions. Keep the zoom and computed text sizes unchanged. Identify a collection failure separately and judge the painted interface from a qualified capture.')

inventory=[]
patch=[]
for rel in changes:
    before=(D/'before'/rel).read_text()
    after=(skill/rel).read_text()
    patch.extend(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='a/skills/productive-ui/'+rel,tofile='b/skills/productive-ui/'+rel))
    inventory.append({'path':rel,'beforeBytes':len(before.encode()),'afterBytes':len(after.encode())})
(D/'skill-changes.patch').write_text(''.join(patch))
(D/'changed-files.json').write_text(json.dumps(inventory,indent=2))
print(json.dumps({'changed':inventory,'coreBytes':(skill/'SKILL.md').stat().st_size}))
