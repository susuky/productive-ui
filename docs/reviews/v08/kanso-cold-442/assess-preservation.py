import json, zipfile, pathlib, sys, difflib
bp, ap, op = map(pathlib.Path,sys.argv[1:4])
bz,az=zipfile.ZipFile(bp),zipfile.ZipFile(ap)
b,a=[json.loads(z.read('workspace.json')) for z in (bz,az)]
report={'baseline':str(bp),'actual':str(ap),'collections':{},'original_note_revisions':[],'attachments':[],'other_files':[],'generated_markdown':[]}
for key, value in b.items():
    current=a.get(key)
    if key in ['exported_at','sourceOrigins']: continue
    if isinstance(value,list) and value and isinstance(value[0],dict) and 'id' in value[0]:
        ids=[v['id'] for v in value]; am={v['id']:v for v in current}
        differences=[]
        for original in value:
            found=am.get(original['id']); left=dict(original); right=dict(found) if found else None
            if key=='attachments' and right:
                left.pop('path',None); right.pop('path',None)
            if left!=right: differences.append({'id':original['id'],'baseline_full_value':left,'actual_full_value':right})
        report['collections'][key]={'original_count':len(value),'actual_count':len(current),'all_original_full_values_equal':not differences,'original_order_equal':ids==[v['id'] for v in current if v['id'] in ids],'differences':differences,'added_values':[v for v in current if v['id'] not in ids]}
    elif key=='aliases':
        cursor=0; ordered=True; absent=[]
        for original in value:
            positions=[i for i,v in enumerate(current) if v==original and i>=cursor]
            if positions: cursor=positions[0]+1
            else: ordered=False; absent.append(original)
        report['collections'][key]={'original_count':len(value),'actual_count':len(current),'all_original_values_present':all(v in current for v in value),'original_order_equal':ordered,'missing_or_reordered_values':absent,'added_values':[v for v in current if v not in value]}
    else:
        report['collections'][key]={'complete_value_equal':value==current,'baseline_full_value':value,'actual_full_value':current}
actual_notes={n['id']:n for n in a['notes']}
for original in b['notes']:
    current=actual_notes.get(original['id'])
    if current and original!=current:
        old=original.get('content',{}).get('blocks',[]); new=current.get('content',{}).get('blocks',[])
        cursor=0; preserved=[]
        for block in old:
            positions=[i for i,v in enumerate(new) if v==block and i>=cursor]
            preserved.append(bool(positions))
            if positions: cursor=positions[0]+1
        exact_versions=[v for v in a['versions'] if v.get('note_id')==original['id'] and v.get('title')==original.get('title') and (json.loads(v.get('content')) if isinstance(v.get('content'),str) else v.get('content'))==original.get('content')]
        report['original_note_revisions'].append({'id':original['id'],'title':original['title'],'original_block_count':len(old),'actual_block_count':len(new),'all_original_blocks_exact_and_ordered':all(preserved),'original_blocks_preserved':preserved,'exact_original_content_versions':exact_versions})
am={v['id']:v for v in a.get('attachments',[])}
paths={}
for original in b.get('attachments',[]):
    current=am.get(original['id']); bn='attachments/'+original['path']; an='attachments/'+current['path'] if current else ''
    exists=an in az.namelist(); equal=exists and bz.read(bn)==az.read(an)
    paths[original['path']]=current['path'] if current else ''
    report['attachments'].append({'id':original['id'],'name':original['name'],'original_member':bn,'actual_member':an,'original_bytes':len(bz.read(bn)),'actual_bytes':len(az.read(an)) if exists else None,'direct_byte_equal':equal})
for name in bz.namelist():
    if name.endswith('/') or name=='workspace.json' or name.startswith('attachments/'): continue
    exists=name in az.namelist(); left=bz.read(name); right=az.read(name) if exists else None
    if name.startswith('notes/') and name.endswith('.md'):
        ltext=left.decode(); rtext=right.decode() if right is not None else None
        repacked=ltext
        for old,new in paths.items(): repacked=repacked.replace(old,new)
        item={'member':name,'direct_byte_equal':left==right,'equal_after_attachment_path_relocation':repacked==rtext}
        if left!=right:
            item.update({'original_full_text':ltext,'actual_full_text':rtext,'full_line_diff':list(difflib.unified_diff(ltext.splitlines(),(rtext or '').splitlines(),fromfile='original',tofile='actual',lineterm=''))})
        report['generated_markdown'].append(item)
    else:
        report['other_files'].append({'member':name,'original_bytes':len(left),'actual_bytes':len(right) if right is not None else None,'direct_byte_equal':left==right})
summary={'all_original_attachment_bytes_equal':all(v['direct_byte_equal'] for v in report['attachments']),'attachment_count':len(report['attachments']),'all_other_original_files_equal':all(v['direct_byte_equal'] for v in report['other_files']),'other_file_count':len(report['other_files']),'markdown_count':len(report['generated_markdown']),'markdown_directly_equal':sum(v['direct_byte_equal'] for v in report['generated_markdown']),'markdown_equal_after_relocation':sum(v['equal_after_attachment_path_relocation'] for v in report['generated_markdown']),'collections':{k:{x:v[x] for x in ['original_count','actual_count','all_original_full_values_equal','all_original_values_present','original_order_equal','complete_value_equal'] if x in v} for k,v in report['collections'].items()},'original_revisions':[{'id':v['id'],'all_original_blocks_exact_and_ordered':v['all_original_blocks_exact_and_ordered'],'exact_original_content_version_count':len(v['exact_original_content_versions'])} for v in report['original_note_revisions']]}
report['summary']=summary
op.write_text(json.dumps(report,ensure_ascii=False,indent=2))
print(json.dumps({'output':str(op),**summary},ensure_ascii=False))
