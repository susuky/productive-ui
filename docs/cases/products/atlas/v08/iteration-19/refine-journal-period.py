from pathlib import Path
import difflib,shutil
r=Path('/home/nvidia/ping/productive-ui');repo=Path('/home/nvidia/ping/training-atlas')
e=r/'evidence/v08/atlas-iteration-19';d=r/'docs/cases/products/atlas/v08/iteration-19'
p=repo/'apps/web/src/pages/Journal.css'
(e/'candidate3-journal.patch').write_text(''.join(difflib.unified_diff((d/'source-before/apps/web/src/pages/Journal.css').read_text().splitlines(True),p.read_text().splitlines(True),fromfile='a/apps/web/src/pages/Journal.css',tofile='b/apps/web/src/pages/Journal.css')))
for f in e.glob('after-journal-*'):
 if f.is_file():shutil.copy2(f,e/('candidate3-'+f.name))
p.write_text(p.read_text()+'''
.journal-period-bar > .period-nav { min-inline-size:0; max-inline-size:100%; }
.journal-period-bar > .period-nav > div { min-inline-size:0; }
.journal-shell .period-nav p span { white-space:normal; overflow-wrap:anywhere; }
''')
print('Journal period details can wrap within narrow enlarged view.')
