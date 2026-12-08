from pathlib import Path
import json,re
root=Path('/home/nvidia/ping/productive-ui');work=root/'.artifacts/integration-318-exact-source';out=root/'evidence/v08/release-checks/integration-318'
path=work/'docs/evidence/index.html';text=path.read_text();start=text.index('<section id="reviews-313-315">');end=text.index('</section>',start)+len('</section>');section=text[start:end]
for product,score in [('Stillwork','85'),('Borrowed','90'),('Morrow','94'),('MANRI','90')]:
 old='<td>'+product+'309 · review315</td><td>'+score+'/100</td><td>Yes</td>'
 section=section.replace(old,'<td>'+product+'309 · review315</td><td>'+score+'/100</td><td>Yes, qualified</td>')
section=section.replace('</tbody>','<tr><td>Cue Desk310 · review316</td><td>88/100</td><td>Yes</td><td>No</td></tr><tr><td>Shoe Bench310 · review316</td><td>89/100</td><td>Yes</td><td>No</td></tr></tbody>',1)
section=section.replace('</section>','<p>The original daily-use qualifications concern Stillwork paragraph spacing and enlarged narrow layouts in Borrowed, Morrow and MANRI. <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/cue-shoe-cold-316/REPORT.md">Cue/Shoe316</a> completes full cold operation, two empty restores and complete new work. Its first-view visual scores are20/25 and21/25, below its declared22.5/25 world-class visual floor.</p><p><a href="../reviews/v08/actual-refinement-314/EVIDENCE-INDEX.md">Atlas314</a> adds a paper active session, corrected enlarged menus and visible live-save controls. <a href="../reviews/v08/actual-refinement-323/before-after-gallery.html">Kanso323</a> retains complete long-note identity and visible caret/toolbar operation. Both complete whole-browser cold use, original-file downloads and two genuinely empty restorations with full new work. Each exact candidate awaits its own separate independent verdict.</p></section>')
text=text[:start]+section+text[end:];path.write_text(text)
path=work/'docs/llms.txt';text=path.read_text()
for product,score in [('Stillwork','85'),('Borrowed','90'),('Morrow','94'),('MANRI','90')]:
 text=text.replace('| '+product+'309 · review315 | '+score+'/100 | Yes |','| '+product+'309 · review315 | '+score+'/100 | Yes, qualified |')
needle='| Bookshop309 · review315 | 97/100 | Yes | Yes |'
assert needle in text
text=text.replace(needle,needle+'\n| Cue Desk310 · review316 | 88/100 | Yes | No |\n| Shoe Bench310 · review316 | 89/100 | Yes | No |')
text=text.replace('## Skill adoption and alternatives','- [Cue/Shoe316](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/cue-shoe-cold-316/REPORT.md): original first impressions and complete new work across two empty restores. Visual20/25 and21/25 remain below that reviewer’s22.5/25 floor.\n- [Atlas314](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/actual-refinement-314/HANDOFF.md): complete108 original records survive; new six-set training produces119 final records and4 media with the original pending plan retained.\n- [Kanso323](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/actual-refinement-323/IMPLEMENTATION-SEALED.md): complete14 original notes and10 originals survive; actual41-block new writing yields15 notes and29 versions across two empty restorations.\n\n## Skill adoption and alternatives')
path.write_text(text)
for filename,chinese in [('README.md',False),('README.zh-TW.md',True)]:
 p=work/filename;text=p.read_text()
 marker='\n\n[Independent315]' if not chinese else '\n\n[獨立審查315]'
 addition=('\n\n[Atlas314](docs/reviews/v08/actual-refinement-314/HANDOFF.md) adds a clear active training surface and keeps live-save controls visible. [Kanso323](docs/reviews/v08/actual-refinement-323/before-after-gallery.html) keeps complete note identity, native caret movement and the existing toolbar usable at actual Chrome200%. Both preserve the full original work, finish new complete work, and verify it after two genuinely empty restores.\n\n[Independent Cue/Shoe316](docs/reviews/v08/cue-shoe-cold-316/REPORT.md) seals the exact310 candidates at88/89. It adopts both for daily use and records world-class No/No, with first-view visual20/25 and21/25 against its22.5/25 floor.' if not chinese else '\n\n[Atlas314](docs/reviews/v08/actual-refinement-314/HANDOFF.md) 將進行中的訓練拉成明確主區，並保持即時儲存時的控制項可見。[Kanso323](docs/reviews/v08/actual-refinement-323/before-after-gallery.html) 保留完整筆記身份，游標與既有工具列在真Chrome200%下也能操作。兩者皆完整保留原工作，完成全新完整工作後，再經兩次真正空白還原核對。\n\n[獨立Cue／Shoe316](docs/reviews/v08/cue-shoe-cold-316/REPORT.md) 對精確310候選封存88／89分，兩者日常採用皆Yes、世界級皆No；首見美感為20／25、21／25，門檻為22.5／25。')
 assert marker in text;text=text.replace(marker,addition+marker,1)
 oldstart='[Six working products276/277]' if not chinese else '[六個工作產品276／277]'
 nexthead='## ' 
 a=text.index(oldstart);b=text.index('\n## ',a)
 title='Earlier native improvements and original evidence' if not chinese else '較早的原生改進與完整原始證據'
 text=text[:a]+'<details>\n<summary>'+title+'</summary>\n\n'+text[a:b]+'\n</details>\n'+text[b:]
 p.write_text(text)
# Readable spacing in the new leading English publication prose.
for relative in ['README.md','docs/llms.txt','docs/evidence/index.html','docs/compare/index.html']:
 p=work/relative;text=p.read_text()
 replacements={'retains104':'retains 104',',47 ':', 47 ','repairs320':'repairs 320',',200%':', 200%','at7.91':'at 7.91','all59':'all 59','and24':'and 24','same200':'same 200','Same200':'Same 200','Node.js22.20':'Node.js 22.20','complete59':'complete 59','source309':'source 309','source312':'source 312','sources312':'sources 312','candidate319':'candidate 319','package321':'package 321','frozen285':'frozen 285','reviewer’s22.5':'reviewer’s 22.5','Visual20':'Visual 20','visual20':'visual 20','and21/25':'and 21/25','at88/89':'at 88/89','exact310':'exact 310','complete108':'complete 108','produces119':'produces 119','and4 ':'and 4 ','complete14':'complete 14','and10 ':'and 10 ','actual41':'actual 41','yields15':'yields 15','and29 ':'and 29 ','at least90':'at least 90','of22/25':'of 22/25',',22/25':', 22/25',',17/20':', 17/20','and27/30':'and 27/30','Visual20/25':'Visual 20/25'}
 for a,b in replacements.items():text=text.replace(a,b)
 p.write_text(text)
(out/'readable-final.json').write_text(json.dumps({'sealedProducts':10,'newAtlasMatchedViews':9,'newKansoMatchedViews':12,'maintainedGalleryProjects':15,'originalScoreFilesUnchanged':True},indent=2)+'\n')
print('Current metadata and original review qualifications updated.')
