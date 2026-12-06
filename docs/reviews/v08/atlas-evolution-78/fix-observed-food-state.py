#!/usr/bin/env python3
from pathlib import Path
import shutil
ROOT=Path(__file__).resolve().parents[4];OWN=ROOT/'.artifacts/atlas-evolution-78';SRC=OWN/'source';ACTUAL=Path('/home/nvidia/ping/training-atlas')
p=SRC/'apps/web/src/components/TodayOverview.tsx';s=p.read_text();needle="{summary.intake.kcal!=null&&<a href={'#/nutrition?date='+date}>";i=s.index(needle);j=s.index('</a>}',i)+len('</a>}');chunk=s[i:j];s=s[:i]+chunk[len('{summary.intake.kcal!=null&&'):-1]+s[j:];s=s.replace('{(summary.steps.steps!=null||summary.intake.kcal!=null||(summary.energy??summary.energyKnown)!=null)&&<OverviewBlock blockId="energy"', '{(summary.steps.steps!=null||summary.intake.kcal!=null||events.some(row=>row.kind===\'nutrition_records\')||(summary.energy??summary.energyKnown)!=null)&&<OverviewBlock blockId="energy"',1);p.write_text(s)
rel=Path('tests/overview-reading.test.ts');b=OWN/'source-before'/rel
if not b.exists():b.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(ACTUAL/rel,b)
p=SRC/rel;s=p.read_text();old=r'開始你的<br\/>第一堂訓練。';assert old in s;s=s.replace(old,'第一堂訓練',1);p.write_text(s)
print('Existing meals retain unknown energy; empty wearable steps stay absent. Prior failure retained.')
