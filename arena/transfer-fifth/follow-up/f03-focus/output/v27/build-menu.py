import datetime, json, subprocess, sys
from pathlib import Path
out = Path(__file__).resolve().parent
app = out.parents[1] / 'app'
files = ['packages/svgcanvas/core/touch.js', 'packages/svgcanvas/core/text-actions.js', 'tests/unit/touch.test.js', 'src/editor/components/sePlainMenuButton.js']
def now():
    return datetime.datetime.now(datetime.timezone.utc).isoformat()
records = []
for name, command in [
    *[(Path(f).stem + '-syntax', ['node', '--check', f]) for f in files],
    ('style', ['node_modules/.bin/standard', *files]),
    ('unit', ['node_modules/.bin/vitest', 'run', 'tests/unit/touch.test.js', 'tests/unit/text-actions.test.js']),
    ('build', ['npm', 'run', 'build', '--offline'])
]:
    row = {'name': name, 'command': command, 'started': now()}
    with (out / (name + '.log')).open('w') as log:
        step = subprocess.run(command, cwd=app, stdout=log, stderr=subprocess.STDOUT)
    row.update(finished=now(), exitCode=step.returncode)
    records.append(row)
    (out / 'build-execution.json').write_text(json.dumps(records, indent=2) + '\n')
    print(name, step.returncode, flush=True)
    if step.returncode:
        sys.exit(step.returncode)
