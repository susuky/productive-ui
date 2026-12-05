from pathlib import Path
import importlib.util, json, subprocess, sys, unittest, copy
root=Path('.')
out=root/'evidence/v08/ordinary-cold-25-followup/font-export'
out.mkdir(parents=True,exist_ok=True)
spec=importlib.util.spec_from_file_location('exporter',root/'skills/productive-ui/scripts/export-design-system.py')
exporter=importlib.util.module_from_spec(spec);spec.loader.exec_module(exporter)
class FontSemantics(unittest.TestCase):
 def test_generic_string(self):
  self.assertEqual(exporter.value_to_css('fontFamily','sans-serif'),'sans-serif')
 def test_generic_case(self):
  self.assertEqual(exporter.value_to_css('fontFamily',['SYSTEM-UI','SERIF']),'system-ui, serif')
 def test_mixed_named_fallbacks(self):
  self.assertEqual(exporter.value_to_css('fontFamily',['Noto Sans TC','Arial','sans-serif']),'"Noto Sans TC", "Arial", sans-serif')
 def test_wide_keywords_remain_names(self):
  self.assertEqual(exporter.value_to_css('fontFamily',['inherit','initial','revert','default']),'"inherit", "initial", "revert", "default"')
 def test_quote_backslash(self):
  self.assertEqual(exporter.font_family_to_css('Reader "A" \\ B'),'"Reader \\"A\\" \\\\ B"')
 def test_css_control_escapes(self):
  self.assertEqual(exporter.font_family_to_css('A\nB\tC\rD\x7fE'),'"A\\a B\\9 C\\d D\\7f E"')
 def test_null_replacement(self):
  self.assertEqual(exporter.font_family_to_css('A\x00B'),'"A\ufffdB"')
 def test_alias_and_page_override_preserve_data(self):
  master={'font':{'family':{'$type':'fontFamily','$value':['Noto Sans TC','sans-serif']},'body':{'$type':'fontFamily','$value':'{font.family}'}}}
  page={'font':{'family':{'$value':['Reader "A"','monospace']}}}
  original=copy.deepcopy(master);merged,css=exporter.export(master,page)
  self.assertEqual(master,original);self.assertEqual(merged['font']['family']['$value'],page['font']['family']['$value'])
  self.assertIn('--font-body: var(--font-family);',css);self.assertIn('monospace;',css)
suite=unittest.defaultTestLoader.loadTestsFromTestCase(FontSemantics)
with (out/'semantic-tests.log').open('w') as stream:
 result=unittest.TextTestRunner(stream=stream,verbosity=2).run(suite)
(out/'semantic-test-results.json').write_text(json.dumps({'tests':result.testsRun,'failures':len(result.failures),'errors':len(result.errors),'successful':result.wasSuccessful()},indent=2))
fixture={'font':{'family':{'$type':'fontFamily','$value':['sans-serif']}}}
(out/'generic.tokens.json').write_text(json.dumps(fixture,indent=2))
executions=[]
for name,source in [('before','evidence/v08/ordinary-cold-25-followup/source-before/export-design-system.py'),('after','skills/productive-ui/scripts/export-design-system.py')]:
 command=[sys.executable,source,str(out/'generic.tokens.json'),'--out',str(out/name),'--selector','#'+name]
 run=subprocess.run(command,text=True,capture_output=True)
 executions.append({'candidate':name,'argv':command,'exitCode':run.returncode,'stdout':run.stdout,'stderr':run.stderr})
css='\n'.join((out/name/'design-system.css').read_text() for name in ['before','after'])
phrase='Reading day — Café Léa 0123'
html='<!doctype html><html lang="en"><meta charset="utf-8"><title>Actual generic-font consumer</title><style>'+css+'body{margin:30px;font-family:system-ui}p{font-size:30px;margin:10px 0 26px}.label{font:14px system-ui;color:#444}#before,#after{font-family:var(--font-family)}#intended{font-family:sans-serif}</style><h1>Font family export</h1>'+''.join('<div class="label">'+label+'</div><p id="'+name+'">'+phrase+'</p>' for name,label in [('before','Before: quoted generic'),('after','After: generic keyword'),('intended','Intended: CSS sans-serif')])+'</html>'
(out/'consumer.html').write_text(html)
(out/'cli-executions.json').write_text(json.dumps(executions,indent=2))
print(json.dumps({'semanticTests':result.testsRun,'successful':result.wasSuccessful(),'cli':executions}))
sys.exit(0 if result.wasSuccessful() and all(x['exitCode']==0 for x in executions) else 1)
