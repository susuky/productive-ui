from pathlib import Path
import shutil, json, subprocess, datetime
f=Path('reviewed-v20')
assert not f.exists()
f.mkdir()
src=f/'source'
shutil.copytree('app',src,ignore=shutil.ignore_patterns('node_modules','dist'))
shutil.copytree('app/dist/editor',f/'site')
arena=Path('../../../../../arena/transfer-fifth')
def sources(path):
 return {str(p.relative_to(path)):p for p in path.rglob('*') if p.is_file() and {'dist','node_modules'}.isdisjoint(p.relative_to(path).parts)}
new=sources(src)
def write_patch(origin,name):
 old=sources(origin)
 changed=[]
 with (f/name).open('wb') as d:
  for k in sorted(new.keys()|old.keys()):
   args=['diff','-u','--label','a/'+k if k in old else '/dev/null','--label','b/'+k if k in new else '/dev/null',old.get(k,'/dev/null'),new.get(k,'/dev/null')]
   result=subprocess.run(args,stdout=subprocess.PIPE)
   if result.returncode==0:continue
   if result.returncode!=1:raise RuntimeError(k)
   changed.append(k)
   d.write(result.stdout)
 print(name,len(changed))
 dry=subprocess.run(['patch','--dry-run','--batch','-p1'],cwd=origin,input=(f/name).read_bytes(),stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
 with Path('output/v20/patch-dry-run.log').open('ab') as out:
  out.write((name+'\n').encode());out.write(dry.stdout)
 dry.check_returncode()
 return changed
v19=write_patch(Path('reviewed-v19/source'),'v19-to-v20.patch')
first=write_patch(arena/'firsts/f03/source','first-to-v20.patch')
up=write_patch(arena/'inputs/svg-palettes/app','upstream-to-v20.patch')
now=datetime.datetime.now(datetime.timezone.utc).isoformat()
version={'revision':'document-history-v20','frozenAt':now,'changedFromV19':v19,'changedFromFirst':first,'changedFromUpstream':up,'patches':{'v19':'v19-to-v20.patch','first':'first-to-v20.patch','upstream':'upstream-to-v20.patch'},'sourceFiles':len(new),'build':'output/v20/validation.json','authorEvidence':'output/v20/accepted-readback.json','independentReview':'pending independent-v20'}
(f/'version.json').write_text(json.dumps(version,indent=2)+'\n')
review=Path('REVIEW-v19.md').read_text().replace('v19','v20')
request=Path('TASK.md').read_text().strip()
review=review.replace('# SVG-Edit 完整操作獨立驗收\n','# SVG-Edit 完整操作獨立驗收\n\n'+request+'\n\n')
review+="""

## 文字中段、選區與持續編輯

- 以自己的文字素材檢查重複字元、游標移動後再次輸入、中段輸入與刪除、剪下或貼上、正反向選取後取代。復原回到該次輸入前的文字、選取範圍與方向，重做回到提交後的位置。直接接著打字或改選後輸入，內容、畫布游標、反白、歷史順序與原生下載均須一致。復原後輸入新內容會捨棄原重做分支。
- 原生組字在已有選區上取消時，保留原選區內容、方向、排版與歷史，直接續編的位置正確。記錄取消前選取、原生事件、取消後畫布與文件、真正的下一次輸入；另驗證成功提交、連續提交、取消後再提交及其復原重做。
- 一般文字及多行 tspan 都應按字形所在位置顯示畫布游標與選取，包含第二行、中段及跨行選取。以 Ctrl／Meta 快捷鍵、滑鼠或觸控、工具列交錯操作。復原其他物件或色票操作時保留正在編輯的文字位置。三種尺寸採實際觸控或桌面滑鼠開啟、下載，再以全新瀏覽器重開原生檔並繼續編輯。
"""
Path('REVIEW-v20.md').write_text(review)
print(now,len(new),'source files')

