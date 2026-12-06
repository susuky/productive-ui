"""Publish the frozen package judgment alongside the exact CLI correction."""
from pathlib import Path
from datetime import datetime, timezone
import json
R=Path('/home/nvidia/ping/productive-ui');E=R/'evidence/v08/skill-evolution-114'
en="The latest [Kanso106 package review](docs/reviews/v08/kanso-cold-106/phase2.md) answers **Conditional / Yes / Conditional** to sole-skill adoption, autonomous product evolution, and novice world-class output. It adopts the sole workflow for bounded operational web products and retains selected specialists for their stated domains. Its ordinary Chinese repair-intake experiment preserves three complete records through the autonomous improvement cycle. [Skill114](docs/reviews/v08/skill-evolution-114/README.md) fixes its observed cross-framework version error and Chinese intake lookup; the original judgment stays frozen."
zh="最新 [Kanso106 套件審查](docs/reviews/v08/kanso-cold-106/phase2.md) 對「只保留這個 Skill／自主進化產品體驗／新手產出世界級介面」依序回答 **Conditional／Yes／Conditional**。它在日常營運型 Web 產品選擇單一工作流，並為明列的專項需求保留工具。普通中文維修站需求的自主改善保留三筆完整原生紀錄；[Skill114](docs/reviews/v08/skill-evolution-114/README.md) 已修正審查發現的跨框架版本錯套與中文收件需求查詢，原始判斷保持封存。"
reg="""## Latest package judgment and integrated catalog correction

[Kanso106 Phase2](kanso-cold-106/phase2.md) froze its package judgment at2026-12-06T20:48:56.332596Z: **Conditional / Yes / Conditional** for sole-skill adoption, autonomous product evolution, and novice world-class output. Its ordinary Chinese community-repair experiment preserves three complete records and independently selects a further product improvement. The report states each of the nine specialist replacement decisions and its actual execution scope.

[Skill evolution114](skill-evolution-114/README.md) fixes the observed React19 version leaking into React Native's URL and recognizes the observed Chinese community-repair intake vocabulary. Eleven matched CLI requests, eleven installed requests and the repository check pass. The original404, original zero-result request, failed source-table parser and bounded follow-up are retained.

"""
html='<p>The latest <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/kanso-cold-106/phase2.md">Kanso106 package review</a> answers <strong>Conditional / Yes / Conditional</strong> to sole-skill adoption, autonomous product evolution and novice world-class output. Its ordinary Chinese community-repair experiment preserves three complete native records. It states where it chooses the sole operational web workflow and where it retains specialists. <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/skill-evolution-114/README.md">Skill114</a> fixes its observed cross-framework version route and Chinese intake lookup; the original judgment remains frozen.</p>'
plans={}
for rel,heading,paragraph in [('README.md','The original benchmark registered',en),('README.zh-TW.md','原始 benchmark 登錄',zh)]:
    before=(R/rel).read_text();assert before.count(heading)==1
    plans[rel]=(before,before.replace(heading,paragraph+'\n\n'+heading,1))
rel='docs/reviews/v08/README.md';before=(R/rel).read_text();heading='## Latest sealed UI observations:'
assert before.count(heading)==1;plans[rel]=(before,before.replace(heading,reg+heading,1))
rel='docs/compare/index.html';before=(R/rel).read_text();anchor='<p>Kanso92 and Atlas87 accept'
assert before.count(anchor)==1
after=before.replace(anchor,html+anchor,1)
plans[rel]=(before,after)
for rel,(before,after) in plans.items():
    target=E/'maintained-preimages'/rel;target.parent.mkdir(parents=True,exist_ok=True);target.write_text(before)
for rel,(_,after) in plans.items():(R/rel).write_text(after)
(E/'maintained-publication.json').write_text(json.dumps({'at':datetime.now(timezone.utc).isoformat(),'paths':list(plans),'originalScoresAndJudgmentsUnchanged':True},indent=2)+'\n')
print('PUBLICATION114_COPY',list(plans),flush=True)
