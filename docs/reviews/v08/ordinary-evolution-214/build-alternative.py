
import shutil
shutil.copytree(ART/'after',ART/'alternative-b',symlinks=True)
alt_styles={
'stillwork':"""@media(min-width:1000px){body.mode-after.design-a .entry-form{max-width:38rem;display:flex;flex-direction:column;padding:2rem 0;border:0;box-shadow:none;background:transparent}body.mode-after.design-a .entry-contact{display:grid;grid-template-columns:1fr 1fr;gap:1rem;width:100%;border:0;padding:0}body.mode-after.design-a .entry-message,body.mode-after.design-a .entry-subject,body.mode-after.design-a .entry-heading{width:100%}body.mode-after.design-a .editor-workspace{grid-template-columns:minmax(0,1fr) 12rem;grid-template-rows:auto minmax(0,1fr)}body.mode-after.design-a .notes-panel{grid-column:1/-1;grid-row:1;display:flex;flex-direction:row;max-height:8rem;overflow:auto;border-bottom:1px solid #d3d7cc}body.mode-after.design-a .notes-list-head{flex:0 0 12rem}body.mode-after.design-a .note-row{flex:0 0 19rem;min-width:19rem;border-bottom:0;border-right:1px solid #d3d7cc}body.mode-after.design-a .editor-panel{grid-row:2;grid-column:1}body.mode-after.design-a .outline{grid-row:2;grid-column:2}}""",
'bookshop':"""@media(min-width:901px){.catalog-management .book-manager{grid-template-columns:repeat(3,minmax(0,1fr));gap:1.5rem}.catalog-management .manager-row{display:grid;grid-template-columns:1fr;justify-items:start;gap:.6rem;align-content:start;border:1px solid var(--line);padding:1rem}.catalog-management .manager-row .mini-cover{width:6rem;height:8rem}.catalog-management .manager-row h3{font-size:1.1rem}.catalog-management .manager-row button{justify-self:end}}""",
'photography':"""@media(min-width:901px){.studio-layout{display:block}.studio-queue{position:static}.studio-list-tools{max-width:32rem}#studio-list{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1rem}.studio-row{border:1px solid var(--rule);padding:.8rem}.studio-detail{display:grid;grid-template-columns:minmax(18rem,.8fr) minmax(0,1.3fr);gap:0 3rem;border:0;padding:1.5rem 0 0}.studio-detail-heading{grid-column:1/-1}.studio-detail #studio-followup{grid-column:1;grid-row:2}.studio-inquiry{grid-column:2;grid-row:2/4;margin:0;padding:0;border:0}.studio-history{grid-column:1;grid-row:3;align-self:start}}""",
'frame':"""@media(max-width:760px){.art-and-quote{grid-template-columns:5rem minmax(0,1fr);gap:.75rem}.photo-area{display:block}.photo-preview{height:96px}.photo-tools{display:flex;flex-direction:column;gap:0;align-items:start}.photo-tools span{font-size:.7rem}.pricing{padding:.5rem;border:0;background:transparent}.dimensions{grid-template-columns:1fr}.materials{grid-template-columns:1fr}.material-options{grid-template-columns:1fr}.material-choice{padding:.5rem}}""",
'morrow':"""@media(max-width:900px){.work-heading{display:grid;grid-template-columns:3.5rem minmax(0,1fr) auto;gap:.75rem;padding:.8rem 1rem;align-items:center}.work-heading #back{display:none}.work-heading>.specimen{grid-column:1;grid-row:1;order:0;background:transparent;padding:0;display:block}.work-heading>div{grid-column:2;grid-row:1;order:0;flex-basis:auto}.work-heading #edit-details{grid-column:3;grid-row:1;order:0;align-self:start;margin:0;padding:.5rem;min-width:44px}.work-heading .specimen figcaption{display:none}.work-heading .art-button{width:3.5rem;max-width:3.5rem}.work-heading .art-button img{max-height:5rem;object-fit:contain}.work-heading h1{font-size:1.45rem;line-height:1.25}.work-heading p{font-size:.75rem}.masthead .brand::before{content:"←";font:1rem Arial,sans-serif;display:inline-block;margin-right:.65rem;vertical-align:middle}.work-body{border-top:0}}"""
}
style_files={'stillwork':'refinement-214.css','bookshop':'evolution.css','photography':'studio.css','morrow':'styles.css','frame':'style.css'}
for k,css in alt_styles.items():
 p=ART/'alternative-b'/paths[k]/style_files[k];p.write_text(p.read_text()+'\n/* Structural alternative B retained before selection. */\n'+css+'\n')
 p=ART/'alternative-b'/paths[k]/'sw.js';p.write_text(p.read_text().replace('-214-v2','-214-alternative-b'))
p=ART/'alternative-b'/paths['morrow']/'app.js';s=p.read_text()
place_artwork="""function placeArtwork(){const image=$('.specimen'),host=matchMedia('(max-width:900px)').matches?$('.work-heading'):$('.work-body');if(image.parentElement!==host)host.prepend(image);}
"""
s=s.replace('function wire(){',place_artwork+"function wire(){\n placeArtwork();matchMedia('(max-width:900px)').addEventListener('change',placeArtwork);")
p.write_text(s)
start_server('alternative',24572,ART/'alternative-b')
ctx_alt=browser('alternative',extension=ART/'zoom-tool');pages_alt=open_products(ctx_alt,24572,'alternative')
pages=pages_alt
for k in pages:
 import_native(k,EV/'native'/(k+'-input.json'))
 export_native(k,'alternative-import');compare_files(k,'input','alternative-import','initial-alternative-import')
print('ALTERNATIVE_IMPORTED')
