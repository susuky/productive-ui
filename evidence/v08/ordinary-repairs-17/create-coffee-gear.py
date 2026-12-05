from pathlib import Path
import shutil,difflib,json,datetime
root=Path('/home/nvidia/ping/productive-ui')
changes=[
('docs/studies/current-input/new-product/refinement-6','docs/studies/current-input/new-product/refinement-7',"""
/* Keep the source readable in the list and give long phone titles the full width. */
.note-bottom{font-size:.875rem;line-height:1.65;align-items:flex-start}
.note-roaster{min-width:0;overflow:visible;white-space:normal;overflow-wrap:anywhere}
.note-score{flex-shrink:0}
.detail-meta>span{display:inline-flex;gap:6px;align-items:baseline;max-width:100%;min-width:0}
.detail-meta>span+span::before{margin-right:0;flex-shrink:0}
@media(max-width:520px){
 .detail-cover.long-title{grid-template-columns:minmax(0,1fr)}
 .detail-cover.long-title>.coffee-art{display:none}
}
"""),
('docs/studies/plain-brief-gear/continuation','docs/studies/plain-brief-gear/refinement-1',"""
/* Dates and every item name carry the lending decision, including secondary lines. */
.gear-name+.gear-name{font-size:1rem;line-height:1.55;color:var(--ink)}
.borrower-meta,.date-status,.date-year,.history-date,.item-status,.return-progress>span,.received-history time{font-size:.875rem}
.borrower-meta{white-space:normal}
.due-date{font-size:1rem;font-weight:550;white-space:normal}
.gear-choice small,.detail-gear small{font-size:.875rem;line-height:1.6}
.received-history p{font-size:.9375rem}
""")]
for b,t,css in changes:
 base=root/b;target=root/t
 assert not target.exists(), str(target)
 shutil.copytree(base/'app',target/'app')
 p=target/'app/styles.css';before=p.read_text();p.write_text(before+css)
 patch=''.join(difflib.unified_diff(before.splitlines(True),(before+css).splitlines(True),fromfile=b+'/app/styles.css',tofile=t+'/app/styles.css'))
 (target/'source.patch').write_text(patch)
 print(json.dumps({'created_at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'target':t,'only_changed':'app/styles.css','patch_bytes':len(patch.encode())}))
