from pathlib import Path
p=Path('site/index.html')
s=p.read_text().replace('<main class="wrap">','''<aside id="live" hidden>
<div class="wrap">
<button class="plain" data-do="top" aria-label="Return to gap range"><i data-i="arrowup"></i></button>
<div id="now" aria-live="polite"></div>
<button id="quickUndo" class="plain" data-do="quickUndo" aria-label="Undo last change"><i data-i="undo"></i></button>
</div>
</aside>
<main class="wrap">''')
p.write_text(s)
p=Path('site/app.js')
s=p.read_text()
start=s.index('  const marks=Array.from')
end=s.index("  let band=''", start)
s=s[:start]+'''  const desired=(r-l+4n)/5n || 1n
  const base=10n**BigInt(String(desired).length-1)
  const step=[base,2n*base,5n*base,10n*base].find(v=>v>=desired)
  const minor=step%10n===0n?step/10n:step%5n===0n?step/5n:1n
  let marks=''
  for(let i=(l/minor)*minor;i<=r;i+=minor){
    const pct=pos(i)
    const major=i%step===0n
    const label=fmt(i,u)
    const visible=major&&i!==0n&&pct>7&&pct<93&&label.length<=6
    marks+='<span style="left:'+pct+'%;height:'+(major?9:4)+'px">'+(visible?'<em>'+label+'</em>':'')+'</span>'
  }
''' +s[end:]
s=s.replace("  const len=Math.max(...metricKeys.map(k=>fmt(g[k],u,true).length))","""  const len=Math.max(...metricKeys.map(k=>fmt(g[k],u,true).length))
  html('#now',show?metricKeys.map(k=>'<div><small>'+({min:'Min',nom:'Nom',max:'Max'})[k]+' · '+u+'</small><b class="'+(g[k]<0n?'neg':'')+'">'+fmt(g[k],u,true)+'</b></div>').join(''):'<span>'+(invalid?'Correct the highlighted dimension':'Add a dimension')+'</span>')""")
s=s.replace("'<div><div class=\"caption\">'+labels[k]", """'<div><div class="caption '+k+'">'+labels[k]""")
s=s.replace("'<span>'+esc(text)+'</span><div><b", "'<span>'+esc(text)+'</span><div><b")
s=s.replace("""'+esc(text)+'</span><div><b style=""","""'+esc(d.name)+(duplicate.has(d.name)?'<code>'+esc(d.id)+'</code>':'')+'</span><div><b style=""")
s=s.replace("  disabled('#undo',!draft&&!undoStack.length);","  disabled('#quickUndo',!draft&&!undoStack.length);disabled('#undo',!draft&&!undoStack.length);")
s=s.replace("    case 'undo':historyStep(true);break","    case 'top':window.scrollTo(0,0);break\n    case 'quickUndo':case 'undo':historyStep(true);break")
s=s.replace("!['undo','redo','discard','sign'].includes(kind)","!['undo','quickUndo','redo','discard','sign'].includes(kind)")
s=s.replace("""    html('#editPreview','<span>Gap preview</span><b>'+fmt(min,u,true)+' to '+fmt(max,u,true)+' '+u+'</b>')""","""    const d=r.dimensions[modalEdit.i],v=inspect({...d,direction:1})
    html('#editPreview','<span>Part length</span><b>'+fmt(v.min,d.unit,true)+' to '+fmt(v.max,d.unit,true)+' '+d.unit+'</b><span>Gap preview</span><b>'+fmt(min,u,true)+' to '+fmt(max,u,true)+' '+u+'</b>')""")
s=s.replace("    case 'jump':focusRow(i);break","    case 'jump':focusRow(i);break")
s=s.replace("  if(render) draw()", "  if(render) draw()")
s=s.replace("  paintGap(a,g);paintImpact(a,g)", "  paintGap(a,g);paintImpact(a,g);showLive()")
s=s.replace("    html('#errors','')", "    html('#errors','')")
s=s.replace('persist();draw()\n','persist();draw()\n')
s+="""
function showLive(){
  $('#live').hidden=$('#gap').getBoundingClientRect().bottom>24
}
window.addEventListener('scroll',showLive,{passive:true})
window.addEventListener('resize',showLive)
if('serviceWorker' in navigator && /^https?:$/.test(location.protocol)){
  navigator.serviceWorker.register('./offline.js').catch(()=>notify('Offline reload unavailable. Keep the site files together.'))
}
"""
p.write_text(s)
p=Path('output/run.cjs')
p.write_text(p.read_text().replace("'style.css']","'style.css','offline.js']"))
