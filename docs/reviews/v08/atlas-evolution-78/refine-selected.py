#!/usr/bin/env python3
from pathlib import Path
ROOT=Path(__file__).resolve().parents[4];SRC=ROOT/'.artifacts/atlas-evolution-78/source'
p=SRC/'apps/web/src/components/TodayOverview.tsx';s=p.read_text()
start=s.index('<OverviewBlock blockId="energy"');end=s.index('</section></OverviewBlock>',start)+len('</section></OverviewBlock>');chunk=s[start:end]
for prefix,condition in [("<a href={'#/body/today?date='+date}>",'summary.steps.steps!=null'),("<a href={'#/nutrition?date='+date}>",'summary.intake.kcal!=null')]:
 i=chunk.index(prefix);j=chunk.index('</a>',i)+4;chunk=chunk[:i]+'{'+condition+'&&'+chunk[i:j]+'}'+chunk[j:]
chunk='{(summary.steps.steps!=null||summary.intake.kcal!=null||(summary.energy??summary.energyKnown)!=null)&&'+chunk+'}'
s=s[:start]+chunk+s[end:];p.write_text(s)
p=SRC/'apps/web/src/components/TodayOverview.css';s=p.read_text();s+='''\n@container workspace (max-width:52rem) {\n .today-workout.is-recorded { align-items:stretch; }\n .today-timeline>a { display:grid; grid-template-columns:20px minmax(0,1fr) 14px; gap:.25rem .75rem; align-items:start; }\n .today-timeline>a>svg:first-child { grid-column:1; grid-row:1/3; align-self:center; }\n .today-timeline>a>strong { grid-column:2; grid-row:1; }\n .today-timeline>a>time { grid-column:2; grid-row:2; margin:0; }\n .today-timeline>a>svg:last-child { grid-column:3; grid-row:1/3; align-self:center; }\n}\n''';p.write_text(s)
p=SRC/'apps/web/src/styles/shell.css';s=p.read_text();s+='''\n/* The settings entry and live sync status wrap at their own intrinsic widths. */\n.sidebar-settings-row { flex-wrap:wrap; }\n.sidebar .sidebar-settings-row>a { flex:0 1 auto; min-inline-size:0; white-space:normal; }\n.sidebar-sync-slot { flex:1 0 max-content; max-inline-size:100%; }\n.sidebar-sync-slot .sync-indicator { white-space:normal; }\n''';p.write_text(s)
print('Selected B refinement prepared; full values and original font sizes retained.')
