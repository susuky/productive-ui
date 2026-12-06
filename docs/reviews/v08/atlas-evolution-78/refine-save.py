#!/usr/bin/env python3
from pathlib import Path
import shutil
ROOT=Path(__file__).resolve().parents[4];OWN=ROOT/'.artifacts/atlas-evolution-78';SRC=OWN/'source';ACTUAL=Path('/home/nvidia/ping/training-atlas')
p=SRC/'apps/web/src/pages/Training.tsx';s=p.read_text();s=s.replace("if (action === 'progress' || action === 'save') {","if (action === 'progress' || action === 'save' && !this.returnPath()) {",1)
s=s.replace('    historyList = React.createRef<HTMLDivElement>();','    historyList = React.createRef<HTMLDivElement>();\n    savedState = React.createRef<HTMLSpanElement>();',1)
s=s.replace("if (current()) document.querySelector<HTMLElement>('.session-save-state')?.focus({ preventScroll:true });","if (current()) this.savedState.current?.focus({ preventScroll:true });",1)
s=s.replace('<span className="session-save-state" role="status" tabIndex={-1}>','<span ref={this.savedState} className="session-save-state" role="status" tabIndex={-1}>',1)
s=s.replace('data-ux-action="save_workout_progress" onClick={()=>this.saveSession(session,session.data.status===\'active\'?\'progress\':\'save\')}', 'data-ux-action="save_workout" onClick={()=>this.saveSession(session)}',1)
p.write_text(s)
rel=Path('tests/training-save-planned.test.ts');p=SRC/rel;b=OWN/'source-before'/rel
if not b.exists():b.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(ACTUAL/rel,b)
s=p.read_text();s=s.replace("assert.equal(action().props.children, '儲存修改');","assert.equal(action().props['aria-label'], '儲存修改');\n        assert.equal(action().props.children, '儲存');",1)
needle="        assert.deepEqual(await f.savedRows(), original);\n        assert.equal((await f.savedRows()).find(row => row.id === f.session.id)!.data.status, 'active');"
assert needle in s;s=s.replace(needle,"        assert.deepEqual(await f.savedRows(), original);\n        assert.deepEqual(f.routes, [], 'ordinary Save keeps the current editor open for the next correction');\n        assert.equal((await f.savedRows()).find(row => row.id === f.session.id)!.data.status, 'active');",1);p.write_text(s)
print('Save keeps the editor, retains explicit analysis returns, and focuses its own acknowledgement.')
