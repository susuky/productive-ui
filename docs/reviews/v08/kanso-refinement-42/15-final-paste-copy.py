candidate_cases={}
for name,item in v2_cases.items():
    text=item['input']
    new_note(cp,'定稿文字往返｜'+name);watch_paste(cp)
    cp.evaluate('(text)=>navigator.clipboard.writeText(text)',text);cp.keyboard.press('Control+v');cp.wait_for_timeout(900)
    reading=read_editable(cp);event=cp.evaluate('window.__pasteEvidence');snap(cp,'candidate-'+name+'-paste')
    copied=copy_to_external(cp,'candidate-'+name+'-copy',text)
    url=cp.url;cp.reload();cp.wait_for_timeout(800);reopened=read_editable(cp)
    fresh=new('candidate-fresh-'+name,url);fresh.wait_for_timeout(500);fresh_reading=read_editable(fresh)
    result={'url':url,'input':text,'paste':event,'editor':reading,'copy':copied,'reopened':reopened,'freshContext':fresh_reading,'pasteEqual':reading['editableText']==text,'copyEqual':copied['equal'],'reopenEqual':reopened['editableText']==text,'freshEqual':fresh_reading['editableText']==text}
    candidate_cases[name]=result
    (EV/('candidate-'+name+'-full-comparison.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2))
    snap(fresh,'candidate-'+name+'-fresh')
    print('CANDIDATE',name,[result[k] for k in ['pasteEqual','copyEqual','reopenEqual','freshEqual']],event['trusted'],event['types'])
(EV/'candidate-cases.json').write_text(json.dumps(candidate_cases,ensure_ascii=False,indent=2))
export_workspace(cp,EV/'native/candidate-before-import.zip')
