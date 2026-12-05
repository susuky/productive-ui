def text2css(page,name):
 snap(page,name+'-normal')
 before=page.evaluate("""() => {
 const elements=[...document.querySelectorAll('*')].filter(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return (e===document.documentElement||r.width>0&&r.height>0)&&s.visibility!=='hidden'&&s.display!=='none'});
 function path(e){if(e===document.documentElement)return 'html';const tag=e.localName,pe=e.parentElement;const peers=[...pe.children].filter(x=>x.localName===tag);return path(pe)+' > '+tag+':nth-of-type('+(peers.indexOf(e)+1)+')'}
 return elements.map((e,i)=>{
 const s=getComputedStyle(e);let h=parseFloat(s.lineHeight),method='computed-px';
 if(!Number.isFinite(h)){const t=document.createElement('span');Object.assign(t.style,{position:'absolute',visibility:'hidden',display:'block',whiteSpace:'pre',fontFamily:s.fontFamily,fontSize:s.fontSize,fontWeight:s.fontWeight,fontStyle:s.fontStyle,lineHeight:'normal',padding:'0',margin:'0',border:'0'});t.textContent='M\\nM';document.body.append(t);h=t.getBoundingClientRect().height/2;t.remove();method='measured-normal-two-lines'}
 return {id:i,selector:path(e),tag:e.tagName,fontSize:parseFloat(s.fontSize),computedLineHeight:s.lineHeight,numericLineHeight:h,lineHeightMethod:method,text:(e.textContent||'').slice(0,90)};
 });
 }""")
 (OUT/(name+'-text-before.json')).write_text(json.dumps(before,ensure_ascii=False,indent=2))
 css='\n'.join(x['selector']+'{font-size:'+str(x['fontSize']*2)+'px!important;line-height:'+str(x['numericLineHeight']*2)+'px!important;transition:none!important}' for x in before)
 page.add_style_tag(content=css)
 page.wait_for_timeout(300)
 after=page.evaluate("""xs=>xs.map(x=>{const e=document.querySelector(x.selector);return {id:x.id,exists:!!e,fontSize:e?parseFloat(getComputedStyle(e).fontSize):null,lineHeight:e?parseFloat(getComputedStyle(e).lineHeight):null}})""",before)
 (OUT/(name+'-text-after.json')).write_text(json.dumps(after,ensure_ascii=False,indent=2))
 bad=[{'before':x,'after':y} for x,y in zip(before,after) if not(y['exists'] and abs(x['fontSize']*2-y['fontSize'])<.02 and abs(x['numericLineHeight']*2-y['lineHeight'])<.02)]
 record({'event':'text2_css','name':name,'method':'all elements sampled before a stylesheet is inserted; absolute pixel doubling using structural selectors; editor DOM attributes untouched','elements':len(before),'root_before':before[0],'root_after':after[0],'every_sample_doubled':not bad,'mismatches':bad})
 emit({'text2':name,'elements':len(before),'root_before':before[0]['fontSize'],'root_after':after[0]['fontSize'],'every_sample_doubled':not bad,'mismatch_count':len(bad)})
 snap(page,name)
