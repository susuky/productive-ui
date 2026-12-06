from pathlib import Path
import json,shutil,re
root=Path('docs/studies/plain-brief-photography/refinement-6')
for p in [root/'app.js',Path('.artifacts/manri-evolution-76/implement.py')]:
 s=p.read_text().replace("encodeURIComponent(recipient.value.trim())+'?subject='","encodeURIComponent(recipient.value.trim()).replace('%40','@')+'?subject='")
 p.write_text(s)
for n in ['index.html','sw.js','credits.html']:
 p=root/n
 s=re.sub(r'v=refinement6b*','v=refinement6b',p.read_text()).replace('shell-v1','shell-v2')
 p.write_text(s)
p=Path('.artifacts/manri-evolution-76/browser_helpers.py');s=p.read_text()
if 'time,shutil' not in s:s=s.replace('import sys,json,traceback,time','import sys,json,traceback,time,shutil')
if '_seenProfiles=set()' not in s:s=s.replace('pw=sync_playwright().start();ctx=None;page=None;browser=None','pw=sync_playwright().start();ctx=None;page=None;browser=None\n_seenProfiles=set()')
if 'if name not in _seenProfiles and not offline:' not in s:
 s=s.replace(' close_browser()\n ctx=pw.chromium.launch_persistent_context',' close_browser()\n if name not in _seenProfiles and not offline:shutil.rmtree(ART/("profile-"+name),ignore_errors=True)\n _seenProfiles.add(name)\n ctx=pw.chromium.launch_persistent_context')
p.write_text(s)
e=Path('evidence/v08/manri-evolution-76');archive=e/'functional-pass1';archive.mkdir(exist_ok=True)
for n in ['actual-mailto-handoff.json','actual-email-file-comparison.json','actual-mail-draft.eml','source-final-native.json','restored-final-native.json','native-fresh-transfer-comparison.json','functional-complete.json','native-middle-undo-redo.json']:
 if (e/n).exists() and not (archive/n).exists():shutil.copy2(e/n,archive/n)
record=e/'mailto-address-correction.json'
if not record.exists():
 record.write_text(json.dumps({'reason':'RFC6068 addr-spec uses the literal @ separator. Keep UTF-8 percent encoding for subject/body.','source':'https://www.rfc-editor.org/rfc/rfc6068','before':'mailto:studio-recipient%40review.invalid?subject=...','after':'mailto:studio-recipient@review.invalid?subject=...','originalCompletePayload':'functional-pass1/actual-mailto-handoff.json'},ensure_ascii=False,indent=2))
print('Literal mail address separator and cache version ready; original payload evidence retained.')
