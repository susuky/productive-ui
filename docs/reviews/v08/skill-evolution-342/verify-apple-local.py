from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import contextlib, importlib.util, io, json, subprocess, sys, urllib.request

root = Path('/home/nvidia/ping/productive-ui')
script = root / 'skills/productive-ui/scripts/apple-guidance.py'
art = root / '.artifacts/skill-evolution-342/apple'
evidence = root / 'evidence/v08/skill-evolution-342'
art.mkdir(parents=True, exist_ok=True)
cache = art / 'sources'
topics = ['accessibility', 'layout', 'typography', 'color', 'designing-for-ios']
def live(topic):
    result = subprocess.run(['python3','-B',str(script),'--id',topic,'--article',
                             '--cache-dir',str(cache),'--format','json'],
                            capture_output=True,text=True,timeout=35)
    (art / (topic + '-live.json')).write_text(result.stdout)
    (art / (topic + '-stderr.txt')).write_text(result.stderr)
    data = json.loads(result.stdout)
    return topic, result.returncode, data
with ThreadPoolExecutor(max_workers=3) as pool:
    rows = list(pool.map(live, topics))
spec = importlib.util.spec_from_file_location('apple342', script)
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)
calls = []
original_open = urllib.request.urlopen
def no_network(*args, **kwargs):
    calls.append(str(args[0]))
    raise OSError('Offline proof: no network is available.')
urllib.request.urlopen = no_network
summary = []
try:
    for topic, online_exit, before in rows:
        stream = io.StringIO()
        sys.argv = [str(script),'--id',topic,'--offline','--article',
                    '--cache-dir',str(cache),'--format','json',
                    '--platform','iPhone','--framework','Flutter']
        with contextlib.redirect_stdout(stream):
            offline_exit = module.main()
        (art / (topic + '-offline.json')).write_text(stream.getvalue())
        after = json.loads(stream.getvalue())
        current = before['results'][0]['source_read'] if before['results'] else {}
        saved = after['results'][0]['source_read'] if after['results'] else {}
        row = {
            'id': topic, 'live_exit': online_exit, 'offline_exit': offline_exit,
            'article_characters': current.get('article_characters'),
            'original_read_at': current.get('read_at'),
            'source_url': before['results'][0].get('source_url') if before['results'] else None,
            'complete_article_equal': bool(current.get('article')) and current.get('article') == saved.get('article'),
            'original_time_equal': current.get('read_at') == saved.get('read_at'),
            'saved_access': saved.get('access'),
            'framework_route': after.get('implementation_route',{}).get('boundary')
        }
        summary.append(row)
    missing = art / 'empty-source-directory'
    missing.mkdir(exist_ok=True)
    stream = io.StringIO()
    sys.argv = [str(script),'--id','typography','--offline','--cache-dir',str(missing),'--format','json']
    with contextlib.redirect_stdout(stream):
        missing_exit = module.main()
    missing_result = json.loads(stream.getvalue())
finally:
    urllib.request.urlopen = original_open
report = {'topics':summary, 'offline_network_calls':len(calls), 'missing_source_exit':missing_exit,
          'missing_source_access':missing_result['results'][0]['source_read']['access'],
          'missing_source_error':missing_result['results'][0]['source_read'].get('error'),
          'original_articles_location':'Private project source cache; public evidence retains original URLs, times and exact comparison outcomes.'}
report['passed'] = all(r['live_exit']==0 and r['offline_exit']==0 and r['complete_article_equal'] and r['original_time_equal'] and r['saved_access']=='saved' for r in summary) and not calls and missing_exit==1
(evidence / 'apple-local-review-proof.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(report,ensure_ascii=False,indent=2))
raise SystemExit(0 if report['passed'] else 1)
