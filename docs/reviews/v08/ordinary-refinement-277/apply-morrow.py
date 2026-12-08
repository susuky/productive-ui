from pathlib import Path
R=Path('/home/nvidia/ping/productive-ui')
S=R/'docs/reviews/v08/ordinary-refinement-277/source/docs/studies/morrow-press'
p=S/'styles.css';text=p.read_text()
start=text.index('/* At large text sizes, editing keeps the original and Details in a compact bar. */')
end=text.index('/* Refinement 246:',start)
replacement="""/* The complete job identity stays in reading order when text grows. */
@media(max-width:900px){
 @container work (max-width:18em){
  .work-heading{position:static;grid-template-columns:44px minmax(0,1fr) 44px;gap:.5rem .75rem;align-items:center}
  .work-heading>.specimen{grid-column:1;grid-row:1}
  .work-heading #edit-details{grid-column:3;grid-row:1;justify-self:end}
  .work-heading>div{display:contents}
  .work-heading #job-id{grid-column:2;grid-row:1;margin:0}
  .work-heading #job-title{grid-column:1/-1;grid-row:2;display:block;-webkit-line-clamp:unset;overflow:visible}
  .work-heading #job-client{grid-column:1/-1;grid-row:3;margin:0}
  .work-heading .art-button img{max-height:3.5rem}
 }
}

"""
text=text[:start]+replacement+text[end:]
text+="""
/* A completed save is visible in its existing action. */
.save-state:has(#save-message:disabled):not(.error){display:none}
#save:disabled{opacity:1;background:var(--paper);color:var(--muted);border:1px solid var(--rule);cursor:default}
@media(max-width:900px){.work-heading h1{display:block;-webkit-line-clamp:unset;overflow:visible}}
"""
p.write_text(text)
p=S/'app.js';text=p.read_text()
marker=" $('#save-message').disabled=!state.drafts[selected]&&!missing;"
assert text.count(marker)==1
text=text.replace(marker,marker+"\n const saved=!state.drafts[selected]&&!missing&&!writeError; text('#save',saved?'Saved':'Save job'); $('#save').disabled=saved; $('#save').setAttribute('aria-label','Save job');",1)
p.write_text(text)
p=S/'sw.js';text=p.read_text();assert 'refresh275' in text;p.write_text(text.replace('refresh275','refresh275-work277',1))
print('Morrow277: complete identity, contextual saved action, matching cache refresh.')
