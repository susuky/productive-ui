from pathlib import Path
from datetime import datetime, timezone
import json, subprocess, urllib.request

base=Path('docs/studies/plain-brief-photo/refinement-1')
evidence=Path('evidence/v08/plain-brief-photo-refinement-1')
events=[json.loads(s) for s in (evidence/'operations.jsonl').read_text().splitlines()]
results={x['id']:x.get('result') for x in events if x.get('type')=='result'}
freeze=datetime.now(timezone.utc).isoformat()
url='http://127.0.0.1:5840/studies/plain-brief-photo/refinement-1/app/'
with urllib.request.urlopen(url) as response:
    service_status=response.status
commands=subprocess.run(['ps','-eo','args'],text=True,capture_output=True,check=True).stdout.splitlines()
workers=[s for s in commands if s.lstrip().startswith('node ') and 'plain-brief-photo-refinement-1/driver' in s]
cleanup={
    'worker_1':json.loads((evidence/'worker-1-exit.json').read_text()),
    'worker_2':json.loads((evidence/'worker-2-exit.json').read_text()),
    'worker_2_contexts_closed':2,
    'worker_2_pages_closed':2,
    'remaining_owned_node_workers':workers,
    'ready_url_http_status':service_status,
    'shared_services':'5840 and all existing services preserved'
}
(evidence/'cleanup.json').write_text(json.dumps(cleanup,ensure_ascii=False,indent=2))
verification={
    'status':'ready',
    'frozen_at_utc':freeze,
    'ready_url':url,
    'rescored':False,
    'rapid_reload':{
        'baseline':results['R01-baseline-and-rapid-reproduction']['rapid'],
        'refined_raw':results['R04-corrected-candidate-rapid-reload']['rapid'],
        'completion_boundary':results['R07-completion-and-write-failure']['completion'],
        'completed_stage':results['R07-completion-and-write-failure']['completedStage']
    },
    'draft_recovery':results['R06-draft-general-entry'],
    'actual_write_failure_and_retry':results['R07-completion-and-write-failure'],
    'search_recovery':results['R05-matched-layout-fonts-and-search']['recovery'],
    'viewport_and_font_results':results['R09-final-matched-layout'],
    'touch_keyboard_file':str(evidence/'touch-keyboard.json'),
    'standalone_exports_file':str(evidence/'standalone-exports.json'),
    'decoded_downloads':json.loads((evidence/'reopened-images.json').read_text()),
    'neighboring_workflows_file':str(evidence/'neighboring-workflows.json'),
    'json_roundtrip_file':str(evidence/'json-roundtrip.json'),
    'json_roundtrip_summary':{
        k:results['R15-actual-json-roundtrip'][k] for k in
        ['format','beforeProjects','afterProjects','allRecordMetadataPreserved','allOriginalRecordMetadataPreserved']
    },
    'required_gates':[
        {'name':x['name'],'command':x['command'],'exit_code':x['exit_code'],'output_file':str(evidence/(x['name']+'.txt'))}
        for x in json.loads((evidence/'gates.json').read_text())
    ],
    'attempt_count':sum(x.get('type')=='attempt' for x in events),
    'retained_failures':[{'id':x.get('id'),'type':x.get('type'),'error':x.get('error')} for x in events if x.get('type') in ['failure','transport-rejection']],
    'screenshots':len(list(evidence.glob('*.png'))),
    'remaining_product_blockers':[],
    'cleanup':cleanup
}
(base/'verification.json').write_text(json.dumps(verification,ensure_ascii=False,indent=2))
provenance={
    'frozen_at_utc':freeze,
    'task_id':'6571592926dd45b8862f3165475abb44',
    'owner':'/root/photo_plain_cold_18',
    'project':'/home/nvidia/ping/productive-ui',
    'source':'docs/studies/plain-brief-photo/initial/app/',
    'output':str(base/'app'),
    'owned_paths':[str(base),str(evidence)],
    'frozen_review':'docs/reviews/v08/photo-plain-cold-18/first-verdict.md',
    'original_review_unchanged':True,
    'new_score_assigned':False,
    'instructions_read':['root AGENTS.md','c4/webcodex-tasks','skills/productive-ui/SKILL.md','art-direction.md','typography.md','refinement.md','frontend-engineering.md','measure.md'],
    'input_backup':str(evidence/'input-backup.json'),
    'image_inputs':str(evidence/'inputs'),
    'matched_case_id':'mxa4v1k0-rifct3i',
    'test_runtime':'Remote WebCodex ll1, Node Playwright Chromium, actual file chooser/downloads, local file reopen, PIL image decode',
    'font_enlargement':'Snapshot computed font sizes for every DOM element before mutation; assign each original size times two as an absolute px inline value; reload for each viewport baseline',
    'storage_completion':'Application saveQueue awaits IDBTransaction complete; no timing sleep used as persistence success',
    'schema_compatibility':{'app':'lightbox','version':1},
    'isolation':{'database':'lightbox-photo-refinement-1','draft_prefix':'lightbox-photo-refinement-1-draft-','cache':'lightbox-photo-refinement-1-v1'},
    'source_patch':str(base/'source.patch'),
    'verification':str(base/'verification.json'),
    'report':str(base/'verification.md'),
    'failure_retention':'operations.jsonl, candidate-1 files, candidate import failure screenshot, workflow-r13.js and recovery, worker-1-exit.json',
    'transport_attempts':'Long source argv and long workflow stdin were rejected before execution; dedicated files retained the candidate/workflow and were then executed.',
    'references':[
        'https://www.w3.org/TR/IndexedDB/',
        'https://developer.mozilla.org/en-US/docs/Web/API/IDBTransaction/commit'
    ],
    'cleanup':cleanup
}
(base/'provenance.json').write_text(json.dumps(provenance,ensure_ascii=False,indent=2))
print(json.dumps({'freeze':freeze,'ready_url':url,'service_status':service_status,'attempts':verification['attempt_count'],'screenshots':verification['screenshots'],'remaining_owned_node_workers':workers,'artifacts':[str(base/x) for x in ['source.patch','verification.md','verification.json','provenance.json']]},ensure_ascii=False))
