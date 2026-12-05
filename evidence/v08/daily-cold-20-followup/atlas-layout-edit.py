from pathlib import Path
import shutil
root=Path('/home/nvidia/ping/training-atlas')
ev=Path('/home/nvidia/ping/productive-ui/evidence/v08/daily-cold-20-followup')
for rel in ['apps/web/src/pages/Training.tsx','apps/web/src/pages/Training.css','apps/web/src/styles/foundation.css']:
 p=root/rel;q=ev/'atlas-before-source'/rel;q.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(p,q)
p=root/'apps/web/src/pages/Training.tsx'
s=p.read_text()
old="<h2>{sessionDisplayName(session.data) || t('訓練紀錄')}</h2>"
new="<h2 title={sessionDisplayName(session.data) || t('訓練紀錄')}>{sessionDisplayName(session.data) || t('訓練紀錄')}</h2>"
assert s.count(old)==1
s=s.replace(old,new)
old='<CompetitionComparison rows={ctx.rows} session={session} scope={scoped ? ctx : undefined}/>{session.data.note && <p className="note-panel">{session.data.note}</p>}'
new='<CompetitionComparison rows={ctx.rows} session={session} scope={scoped ? ctx : undefined}/>'
assert s.count(old)==1
s=s.replace(old,new)
p.write_text(s)
p=root/'apps/web/src/pages/Training.css'
s=p.read_text()
s+='\n/* Keep the current set in reach; full title and notes use the existing settings action. */\n.workout-editor .compact-session-top h2 { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; }\n@media (max-width: 600px) {\n  .workout-editor .compact-session-top { align-items: flex-start; gap: 8px; }\n  .workout-editor .compact-session-top .session-back { inline-size: 32px; min-inline-size: 32px; min-block-size: 44px; }\n  .workout-editor .compact-session-top p { gap: 4px 8px; }\n}\n'
p.write_text(s)
p=root/'apps/web/src/styles/foundation.css'
s=p.read_text()
s+='\n/* A larger text preference must not enlarge the empty margins around a mobile dialog. */\n@media (max-width: 600px) {\n  :where(dialog.modal-backdrop) { padding: max(12px, env(safe-area-inset-top)) max(12px, env(safe-area-inset-right)) max(12px, env(safe-area-inset-bottom)) max(12px, env(safe-area-inset-left)); }\n  .modal { max-block-size: calc(var(--modal-viewport-height, 100dvh) - 24px); }\n  .modal > header { gap: 12px; padding: 12px 16px; }\n  .modal > header h2 { min-inline-size: 0; overflow-wrap: anywhere; }\n  .modal > header > .btn.icon { inline-size: 44px; min-inline-size: 44px; block-size: 44px; min-block-size: 44px; padding: 0; flex-shrink: 0; }\n  .modal-content { min-block-size: 0; padding: 16px; padding-block-end: max(16px, env(safe-area-inset-bottom)); }\n}\n'
p.write_text(s)
print('Edited Training.tsx, Training.css, foundation.css; before copies retained.')
