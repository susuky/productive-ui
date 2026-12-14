p='site/app.js'
s=open(p).read().replace('active[kind]=active[kind]===id?null:id;','active[kind]=id;')
s=s.replace("    row.onclick=()=>choose(kind,item.id);", """    row.onclick=e=>{
      choose(kind,item.id);
      if(e.detail!==0||mobile.matches)return;
      const other=kind==='receipts'?'invoices':'receipts';
      if(active[other]){amount.focus();return}
      const visible=all('#'+other+' .record:not([hidden])');
      const sameParty=visible.find(button=>{
        const peer=ledger[other].find(x=>x.id===button.dataset.id);
        return (peer.client||peer.payer)===(item.client||item.payer);
      });
      (sameParty||visible[0]||$('#'+other+' input')).focus();
    };""")
s=s.replace("  clear.setAttribute('aria-label'", """  input.addEventListener('keydown',event=>{
    if(event.isComposing||!['ArrowDown','Enter'].includes(event.key))return;
    const match=list.querySelector('.record:not([hidden])');
    if(match){event.preventDefault();match.focus()}
  });
  clear.setAttribute('aria-label'""")
s=s.replace("""'<span class="original">of '+money(item.amountCents)""","""'<span class="original">left of '+money(item.amountCents)""")
s=s.replace("    const status=state==='Full'?(isReceipt?'Fully allocated':'Paid in full'):state;", "    const status=state==='Full'?(isReceipt?'Fully allocated':'Paid in full'):state;")
s=s.replace("    item.title='Edit allocation '+describe(row);","    item.title='Edit allocation '+describe(row);\n    item.setAttribute('aria-description','Edit allocation');")
s=s.replace("  message((reverse?'Undid '", "  $('#matches').scrollTop=0;\n  message((reverse?'Undid '")
open(p,'w').write(s)
p='site/style.css'
s=open(p).read().replace(""".end:not(.filled){justify-content:center}
.end:not(.filled) .symbol{display:none}
.end:not(.filled) strong:after{content:' ↓';color:var(--lime)}
""","")
s=s.replace('.end:not(.filled) strong:after{content:\'\'}', '.end:not(.filled){justify-content:center}')
s=s.replace('.mark{width:.85em;height:.85em;margin-top:.2em}', '.mark{width:1em;height:1em;margin-top:.2em} .mark svg{width:.75em;height:.75em}')
open(p,'w').write(s)

