from pathlib import Path
p=Path('/home/nvidia/ping/training-atlas/apps/web/src/pages/Training.css')
s=p.read_text()+'''
@media (max-width: 600px) {
  .app-shell:has(.workout-editor) .topbar { min-block-size: 52px; }
  .app-shell:has(.workout-editor) .mobile-brand img { inline-size: 28px; block-size: 28px; }
  .app-shell:has(.workout-editor) .topbar .sync-indicator { min-block-size: 44px; gap: 8px; padding: 6px 10px; }
  .app-shell:has(.workout-editor) .topbar .btn.icon { min-inline-size: 44px; min-block-size: 44px; padding: 8px; }
  .main-content:has(.workout-editor) { padding-inline: max(16px, env(safe-area-inset-left)) max(16px, env(safe-area-inset-right)); padding-block-start: 16px; }
  .app-shell:has(.workout-editor) > .mobile-nav { padding-block: 7px max(7px, env(safe-area-inset-bottom)); }
  .app-shell:has(.workout-editor) > .mobile-nav :is(a, .mobile-more) { min-block-size: 48px; padding-block: 4px; gap: 3px; }
  .workout-command-bar { gap: 4px 8px; padding-block: 4px; margin-block-end: 12px; }
  .workout-command-bar .session-activity-control > .btn { min-block-size: 44px; padding: 4px; gap: 8px; }
  .workout-command-bar > .workout-recovery > summary { min-block-size: 44px; padding-block: 6px; }
  .workout-command-bar :is(.workout-icon-action, .workout-more-toggle) { inline-size: 44px; min-inline-size: 44px; min-block-size: 44px; padding: 0; }
  .workout-editor .routine-block { margin-block: 12px; }
  .workout-editor .routine-block > header { gap: 4px; padding-block: 14px 10px; }
  .workout-editor .routine-block .set-block-heading { gap: 10px; }
  .workout-editor .routine-block .set-block-heading .exercise-thumbnail { inline-size: 44px; block-size: 44px; }
  .workout-editor .routine-block > header > .training-reorder-handle,
  .workout-editor .routine-block > header > .workout-exercise-actions > summary { inline-size: 36px; min-inline-size: 36px; min-block-size: 44px; padding: 0; }
  .workout-exercises > .training-exercise-block { margin-block-end: 16px; }
}
'''
p.write_text(s)
print('Scoped compact mobile chrome and icon targets to the workout editor.')
