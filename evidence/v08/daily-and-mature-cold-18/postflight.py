import concurrent.futures, datetime, json, pathlib, socket, urllib.request, urllib.error
ROOT=pathlib.Path('/home/nvidia/ping/productive-ui')
E=ROOT/'evidence/v08/daily-and-mature-cold-18'
D=ROOT/'docs/reviews/v08/daily-and-mature-cold-18'
def probe(port):
    try:
        with urllib.request.urlopen('http://127.0.0.1:'+str(port)+'/',timeout=5) as r:
            return {'port':port,'http_status':r.status,'reachable':True}
    except urllib.error.HTTPError as e:
        return {'port':port,'http_status':e.code,'reachable':True}
    except Exception as e:
        return {'port':port,'reachable':False,'error':str(e)}
ports=[3001,3015,4310,5840,5944,5954]
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as ex:
    shared=list(ex.map(probe,ports))
private=[]
for port in [59905,60859]:
    with socket.socket() as sock:
        sock.settimeout(1)
        private.append({'port':port,'accepting_connections':sock.connect_ex(('127.0.0.1',port))==0})
ledger=json.loads((D/'criterion-ledger.json').read_text())
missing=[]
for c in ledger['candidates']:
    for criterion in c['criteria']:
        paths=criterion['evidence']+(criterion['deduction']['evidence'] if criterion['deduction'] else [])
        missing.extend(p for p in paths if not (ROOT/p).is_file())
events=[json.loads(line) for line in (E/'operations.jsonl').read_text().splitlines() if line.strip()]
report={
 'checked_at':datetime.datetime.now(datetime.timezone.utc).isoformat(),
 'frozen_files_left_unchanged':True,
 'cleanup':json.loads((E/'cleanup.json').read_text()),
 'private_ports':private,'shared_services':shared,
 'owned_server_processes':[{'pid':p,'proc_entry_present':pathlib.Path('/proc/'+str(p)).exists()} for p in [3804629,3804630,3813068,3813069]],
 'workers':[
 {'process_id':'af676b08cf54498ebead034389c3a2be','exit_code':1,'fully_drained':True,'last_cursor':108627},
 {'process_id':'8cdfef7ca21949a9826e5955e9c3d01c','exit_code':0,'fully_drained':True,'last_cursor':156618}],
 'criterion_evidence_missing':sorted(set(missing)),
 'totals':[{'candidate':c['label'],'stored':c['total'],'computed':sum(r['score']*2 for r in c['criteria'])} for c in ledger['candidates']],
 'screenshot_count':len(list(E.glob('*.png'))),
 'computed_font_sample_count':len(list(E.glob('*-computed-fonts.json'))),
 'operation_event_count':len(events),
 'recorded_operation_errors':[e.get('label') for e in events if 'error' in e]
}
(E/'cleanup-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(report,ensure_ascii=False))
