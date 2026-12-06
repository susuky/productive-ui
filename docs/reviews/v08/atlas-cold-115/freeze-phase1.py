from pathlib import Path
import json
from datetime import datetime, timezone

base = Path('/home/nvidia/ping/productive-ui')
docs = base / 'docs/reviews/v08/atlas-cold-115'
evidence = base / 'evidence/v08/atlas-cold-115'
pre = json.loads((docs / 'preregistration.json').read_text())
comp = json.loads((evidence / 'native-full-record-comparison.json').read_text())
layouts = json.loads((evidence / 'layout-summary.json').read_text())
scores = {
    'primary_training_workflows': 24,
    'information_hierarchy_and_novice_comprehension': 14,
    'responsive_text_readability_and_workspace': 17,
    'keyboard_feedback_recovery': 15,
    'data_portability_and_offline_reliability': 25,
}
deductions = [
    {'dimension': 'primary_training_workflows', 'points': 1, 'severity': 'minor',
     'observation': 'Recent-only exercise picker showed only the already-used squat; adding row required search. Search succeeded.',
     'evidence': ['failure-row-sets.png']},
    {'dimension': 'information_hierarchy_and_novice_comprehension', 'points': 1, 'severity': 'minor',
     'observation': 'Session note action shares first-exercise visual band on mobile. Session-scope ambiguity is reviewer inference from observed placement.',
     'evidence': ['session-390x844-normal.png', 'note-stable-390x844-normal.png']},
    {'dimension': 'responsive_text_readability_and_workspace', 'points': 2, 'severity': 'minor',
     'observation': 'Short/narrow 2x training view leaves little initial workspace; RPE moves below weight/reps and requires scrolling. Reachability verified.',
     'evidence': ['session-320x568-2x.png', 'session-390x480-2x.png', 'small-2x-interaction.json']},
    {'dimension': 'responsive_text_readability_and_workspace', 'points': 1, 'severity': 'minor',
     'observation': 'Expanded full title at 320x568 and 2x uses five lines, moving exercise work below initial viewport; collapse/expand remains usable.',
     'evidence': ['expanded-title-320x568-2x.png']},
]
result = {
    'review': 'atlas-cold-115',
    'phase': 'Phase 1 frozen',
    'frozen_utc': datetime.now(timezone.utc).isoformat(),
    'task_id': '3db65a9ca89c4b069591958298f80335',
    'preregistered_utc': pre['created_utc'],
    'preregistered_threshold': pre['world_class_threshold'],
    'source_blind_until_freeze': True,
    'prohibited_material_read_before_freeze': [],
    'allowed_non_UI_material': [
        'Neutral parent task brief', 'Root AGENTS.md instructions',
        'Parent-provided thin runtime bootstrap', 'Own review scripts and native UI exports'],
    'actual_frontend': '/home/nvidia/ping/productive-ui/.artifacts/atlas-evolution-112/dist-integrated-actual',
    'scores': {key: {'earned': value, 'possible': pre['weights'][key]} for key, value in scores.items()},
    'total': sum(scores.values()),
    'deductions': deductions,
    'every_dimension_at_least_80_percent': all(value / pre['weights'][key] >= 0.8 for key, value in scores.items()),
    'world_class_threshold_met': True,
    'hard_gates': [{'gate': value, 'result': 'pass'} for value in pre['world_class_threshold']['hard_gates']],
    'authored_workload': {
        'sessions': 2, 'exercises_per_session': 2, 'sets': 10, 'template': 1,
        'note_characters': [1923, 1152], 'languages': ['Traditional Chinese', 'English', 'Japanese'],
        'middle_edit_index': 738, 'inserted_characters': 39,
        'undo_exact': True, 'redo_exact': True, 'save_reopen_exact': True, 'reload_exact': True},
    'portability': {key: value for key, value in comp.items() if key not in ['original_records', 'reexport_records']},
    'full_record_arrays_evidence': 'evidence/v08/atlas-cold-115/native-full-record-comparison.json',
    'offline_restart': json.loads((evidence / 'offline-restart-sequence.json').read_text()),
    'offline_full_content_evidence': 'evidence/v08/atlas-cold-115/offline-complete-authored-content.json',
    'responsive': {
        'required_viewports': pre['required_viewports'],
        'necessary_states': ['recorded session with expanded sets', 'long note editor'],
        'initial_capture_count': len(layouts),
        'normal_opening_animation_capture_preserved': 'note-390x844-normal.png',
        'animation_complete_supplement': 'note-stable-390x844-normal.png',
        'root_font_all_states': '16px', 'zoom_all_states': '1',
        'enlarged_font_mismatches': sum(x['scale']['fontMismatch'] for x in layouts if x['scale']),
        'enlarged_numeric_line_mismatches': sum(x['scale']['numericLineMismatch'] for x in layouts if x['scale']),
        'native_RPE_line_height': 'normal; numeric value and numeric doubling ratio unknown',
        'native_RPE_appearance': 'auto unchanged',
        'unknown_metrics_claimed_as_numeric_pass': False,
        'horizontal_overflow_controls': sum(len(x['horizontal_overflow_controls']) for x in layouts),
        'native_RPE_keyboard_focus_verified': True,
        'short_2x_note_end_and_save_reachable': True,
        'early_320_note_opened_after_scale_injection': 'Reachability evidence only; new dialog nodes not used to claim exact 2x scaling.'},
    'pending_states_not_claimed_complete': ['001', '004', '007', '012', '019', '027', '029', '034', 'note-390x844-normal opening animation'],
    'initial_failure_evidence_preserved': sorted(x.name for x in evidence.glob('failure-*')),
    'no_new_hash_or_checksum_computation': True,
    'cleanup': json.loads((evidence / 'cleanup.json').read_text()),
    'phase2_status': 'Not started. Awaiting parent permission.',
    'report': 'docs/reviews/v08/atlas-cold-115/phase1.md',
    'evidence_directory': 'evidence/v08/atlas-cold-115',
}
(docs / 'phase1-frozen.json').write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n')
(docs / 'durable-status.md').write_text(
    '# Phase 1 frozen\n\nFrozen ' + result['frozen_utc'] +
    '. Independent 95/100; preregistered threshold met and four hard gates passed. '
    'Full native 20-record comparison and complete content after fresh import and true offline restart preserved. '
    'See phase1.md and phase1-frozen.json. No product source, bundles, earlier reviews, builders or competitors accessed. '
    'Phase 2 awaits parent permission.\n\n'
    'All owned browsers closed, both owned runtime children exited 0, ports 24224/24225 closed, '
    'completed owned runtime/profile directories removed. Disk 76%. '
    'Managed driver closes after frozen-file verification.\n'
)
print('FROZEN', result['frozen_utc'], 'score', result['total'])
print('FILES', [(name, (docs / name).stat().st_size) for name in ['phase1.md', 'phase1-frozen.json']])
print('JSON_VALID', json.loads((docs / 'phase1-frozen.json').read_text())['total'])
print('EVIDENCE_COUNT', len(list(evidence.iterdir())))
