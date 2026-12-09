from pathlib import Path
import json
R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/release-checks/completed-reviews-386';E=R/'evidence/v08/release-checks/completed-reviews-386'
def insert(path,anchor,text):
    p=R/path;s=p.read_text();assert anchor in s,path;p.write_text(s.replace(anchor,text+anchor,1))
insert('README.md','| [Atlas 369 · review 381]','| [Cue 380 · review 388](docs/reviews/v08/cue-cold-388/phase1-review.md) | 85.4/100 | Yes | No |\n')
insert('README.zh-TW.md','| [Atlas 369 · review 381]','| [Cue 380 · review 388](docs/reviews/v08/cue-cold-388/phase1-review.md) | 85.4/100 | Yes | No |\n')
insert('docs/llms.txt','| [Atlas 369 / 381]','| [Cue 380 / 388](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/cue-cold-388/phase1-review.md) | 85.4/100 | Yes | No |\n')
insert('docs/reviews/v08/README.md','| [Atlas 369 / review 381]','| [Cue 380 / review 388](cue-cold-388/phase1-review.md) | 85.4/100 | Daily Yes; world-class No |\n')
p=R/'docs/reviews/v08/README.md';s=p.read_text().replace('Atlas384, Silver Room383 and Cue380 retain their own complete work for fresh exact-source review.','Cue380 has the independent388 judgment above; Atlas384 and Silver Room383 retain their own complete work for fresh exact-source review.');p.write_text(s)
p=R/'docs/evidence/index.html';s=p.read_text();start=s.index('<h2>Latest independent product reviews.</h2>');idx=s.index('<tbody>',start)+len('<tbody>');s=s[:idx]+'<tr><td><a href="../reviews/v08/cue-cold-388/phase1-review.md">Cue 380 · review 388</a></td><td>85.4/100</td><td>Yes</td><td>No</td></tr>'+s[idx:];s=s.replace('Kanso 382 reviews source 379.','Cue388 reviews source380. Kanso 382 reviews source 379.',1);p.write_text(s)
insert('docs/reviews/v08/release-checks/completed-reviews-386/README.md','| Atlas 369 | [Review 381]','| Cue 380 | [Review 388](../../cue-cold-388/phase1-review.md) | 85.4/100; daily Yes, world-class No |\n')
p=D/'README.md';s=p.read_text();s=s.replace('## Release checks and retained storage','Cue388 completed its own original-work branch through full offline restart and two empty recipients, then separately continued the supplied complete final workspace. All original work, four supplied drafts and history remain. Its concrete findings concern show-day order, search-result placement, new-work draft visibility, empty/completed semantics, and a low-contrast completed-state action.\n\n## Release checks and retained storage');p.write_text(s)
print('CUE388_ADDED_TO_CURRENT_ENTRIES')
