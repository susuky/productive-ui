import json,zipfile,time,subprocess,copy
source_doc=json.loads(zipfile.ZipFile(EV/'input-native-complete.zip').read('workspace.json'))
from playwright.async_api import expect
import json, zipfile, time
sunday='21a579d0-154f-4f78-938b-3694f0daef57'
reading='5ae1b972-38fa-4f81-83fb-e8bb716aa2c7'
by_id={n['id']:n for n in source_doc['notes']}
def inline_text(value):
 if isinstance(value,str):return value
 if isinstance(value,list):return ''.join(inline_text(x) for x in value)
 if isinstance(value,dict):return str(value.get('text','')) if 'text' in value else inline_text(value.get('content',[]))
 return ''
def native_text(note):
 return '\n\n'.join(inline_text(block.get('content',[])) for block in note['content']['blocks'])

authored=json.loads((EV/'authored-changes-original-and-expected.json').read_text())
original_ui=native_text(by_id[sunday])
original_paragraph=next(inline_text(b.get('content',[])) for b in by_id[sunday]['content']['blocks'] if inline_text(b.get('content',[])).startswith('第二版決策：'))
replacement=original_paragraph.replace('邀請十位鄰居','邀請十二位鄰居').replace('保留兩個臨時參加名額','保留三個臨時參加名額')
revised_ui=original_ui.replace(original_paragraph,replacement,1)
offline_append=authored['offline_append']
offline_expected=(EV/'offline-expected-complete.txt').read_text()
assert offline_expected==revised_ui+'\n\n'+offline_append
tentative_paragraph=replacement.replace('保留三個臨時參加名額','保留四個臨時參加名額')
profile_path=str(ART/'profile-candidate')
note1_url='http://127.0.0.1:22977/?note='+sunday
enlarge_js=(BASE/'docs/reviews/v08/kanso-evolution-77/enlarge-text.js').read_text()
def owned_browser_pids(profile):
 result=[]
 for d in Path('/proc').glob('[0-9]*'):
  try:
   cmd=(d/'cmdline').read_bytes().replace(b'\0',b' ').decode(errors='replace')
   if '--user-data-dir='+profile in cmd and 'chrome' in cmd:result.append(int(d.name))
  except (FileNotFoundError,PermissionError,ProcessLookupError):pass
 return result
await page.goto(note1_url,wait_until='domcontentloaded')
await expect(page.get_by_role('textbox',name='筆記內容',exact=True)).to_have_text(offline_expected,use_inner_text=True)
print('final7 browser restored from native saved profile; complete expected content exact')
