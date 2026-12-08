from pathlib import Path
import re
R=Path('/home/nvidia/ping/productive-ui')
S=R/'docs/reviews/v08/ordinary-refinement-277/source/docs/studies'
# MANRI: the existing save follows the fields, and notes grow with their content.
p=S/'plain-brief-photography/app.js';text=p.read_text()
button=re.search(r'<button id="save-followup".*?</button>',text).group(0)
assert text.count(button)==1
text=text.replace(button,'',1)
marker='</textarea></label></form>'
assert text.count(marker)==1
text=text.replace(marker,'</textarea></label><footer class="studio-save-row">'+button+'</footer></form>',1)
marker=" const item=studioEntry(),el=$('studio-detail');"
assert text.count(marker)==1
text=text.replace(marker,marker+"\n const feedback=$('studio-feedback'); $('studio-view').append(feedback);",1)
marker=" $('followup-notes').value=v.notes;"
assert text.count(marker)==1
text=text.replace(marker,marker+"\n $('studio-followup').querySelector('.studio-save-row').prepend(feedback);",1)
marker="if(save)save.disabled=!studio.drafts[studio.selectedId]&&!studioError;"
assert text.count(marker)==1
text=text.replace(marker,"if(save){save.disabled=!studio.drafts[studio.selectedId]&&!studioError;save.textContent=save.disabled?'已儲存':'儲存追蹤';save.setAttribute('aria-label','儲存追蹤');}",1)
p.write_text(text)
p=S/'plain-brief-photography/studio.css';text=p.read_text()
text+="""
/* Follow-up is one reading and editing surface, ending in its existing save. */
.studio-owner-notes textarea{field-sizing:content;height:auto;min-height:6lh;max-height:none;overflow-y:hidden;resize:vertical}
.studio-save-row{display:flex;align-items:center;justify-content:flex-end;gap:1rem;margin-top:.75rem;padding:.6rem 0;background:var(--paper);position:sticky;bottom:0;z-index:3}
.studio-save-row #studio-feedback{position:static;flex:1;margin:0;padding:0;color:var(--ink);font-size:.875rem}
.studio-save-row #save-followup{flex:none;min-height:44px}
.studio-save-row #save-followup:disabled{opacity:1;color:var(--muted);background:transparent;border-color:var(--rule)}
.is-studio .site-header{min-height:0;padding-block:.4rem}
.is-studio .wordmark{font-size:1.75rem;padding-block:0}
.is-studio .wordmark>span{display:none}
@media(max-width:600px){.studio-detail-heading{padding-top:.4rem}.studio-save-row{gap:.75rem;flex-wrap:wrap}.studio-save-row #studio-feedback{min-width:min(100%,8em)}}
"""
p.write_text(text)
p=S/'plain-brief-photography/sw.js';text=p.read_text();assert 'refresh275' in text;p.write_text(text.replace('refresh275','refresh275-work277',1))
# Frame: full filename beside one existing image action; completion belongs to its button.
p=S/'frame-studio/app.js';text=p.read_text()
helper="""function photoFilename(name){const dot=name.lastIndexOf('.');return dot>0?'<span class="filename-base">'+escapeHTML(name.slice(0,dot))+'</span><span class="filename-ext">'+escapeHTML(name.slice(dot))+'</span>':escapeHTML(name);}
"""
assert 'function photoFilename' not in text
text=text.replace('function renderDetail(){',helper+'function renderDetail(){',1)
old="r.photo?escapeHTML(r.photo.name):''"
assert text.count(old)==1
text=text.replace(old,"r.photo?photoFilename(r.photo.name):''",1)
old="+(r.photo?'更換照片':'選擇照片')+'</button>"
icon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h5l2-3h4l2 3h5v14H3z"/><circle cx="12" cy="12" r="4"/><path d="m16 6 3 3 3-3"/></svg>'
assert text.count(old)==1
text=text.replace(old,"+(r.photo?'"+icon+"':'選擇照片')+'</button>",1)
old="if(saved)saved.hidden=false;"
assert text.count(old)==1
text=text.replace(old,"if(saved)saved.hidden=!drafts.has(active?.id)&&!saved.classList.contains('error');",1)
old="el.classList.toggle('error',error);}}"
assert text.count(old)==1
text=text.replace(old,"el.classList.toggle('error',error);el.hidden=!error&&(!text||text==='已儲存在本機');}}",1)
old="feedback('報價已下載 · 可開啟後存成 PDF');"
assert text.count(old)==1
text=text.replace(old,"feedback('');$('#quote-download').textContent='報價已下載';$('#quote-download').setAttribute('aria-label','下載報價');$('#quote-download').title='再次下載完整報價';",1)
p.write_text(text)
p=S/'frame-studio/style.css';text=p.read_text()
text+="""
/* Give the original filename the row; its extension stays together. */
.photo-tools #upload-photo:has(svg){display:grid;place-items:center;width:44px;min-width:44px;height:44px;padding:.55rem}
.photo-tools #upload-photo svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
.photo-tools #photo-label .filename-ext{white-space:nowrap}
.save-feedback-group:has(#save-feedback[hidden]):has(#detail-notice[hidden]){display:none}
"""
p.write_text(text)
p=S/'frame-studio/sw.js';text=p.read_text();text=re.sub(r"(const CACHE=')([^']+)(')",lambda m:m[1]+m[2]+'-work277'+m[3],text,count=1);p.write_text(text)
# Bookshop: the duplicate View action becomes direct Edit; whole-workspace tools live in the existing header.
p=S/'plain-brief-bookshop/refinement-18/app.js';text=p.read_text()
old='data-action="record" data-id="'+ "'+esc(r.id)+'" +'" aria-label="查看 '+ "'+esc(r.code)+' '+esc(r.name)+'" +' 的預留">查看</button>'
new='data-action="edit-record" data-id="'+ "'+esc(r.id)+'" +'" aria-label="修改 '+ "'+esc(r.code)+' '+esc(r.name)+'" +' 的預留">修改</button>'
assert text.count(old)==1
text=text.replace(old,new,1)
old='<button class="text-button" data-action="data" aria-label="資料與移轉">資料</button>'
assert text.count(old)==1
text=text.replace(old,'',1)
p.write_text(text)
p=S/'plain-brief-bookshop/refinement-18/index.html';text=p.read_text()
marker='<div class="header-actions">'
assert text.count(marker)==1
text=text.replace(marker,marker+'<button class="icon-button workspace-data" data-action="data" aria-label="資料與移轉" title="資料與移轉"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/><circle cx="8" cy="7" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="9" cy="17" r="2"/></svg></button>',1)
p.write_text(text)
p=S/'plain-brief-bookshop/refinement-18/evolution.css';text=p.read_text()
text+="""
/* The entire workspace is reachable from the existing command row. */
.header-actions{display:flex;align-items:center;gap:.4rem}
.workspace-data{flex:none;width:44px;min-width:44px;min-height:44px;padding:.65rem}
.workspace-data svg{width:20px;height:20px;fill:var(--paper,#f6f4ec);stroke:currentColor;stroke-width:1.4}
.reservation-table .record-code,.reservation-table .record-meta,.reservation-table .pickup-week{font-size:.875rem;line-height:1.55;color:#555c50}
.reservation-table .record-meta{margin-top:.3rem}
.reservation-table .row-actions{align-items:center;gap:.75rem}
.reservation-table .row-actions .text-button{font-size:.875rem;min-height:44px}
"""
p.write_text(text)
p=S/'plain-brief-bookshop/refinement-18/sw.js';text=p.read_text();assert 'refresh275' in text;p.write_text(text.replace('refresh275','refresh275-work277',1))
print('MANRI, Frame and Bookshop277: existing actions, complete editable content and compact completion.')
