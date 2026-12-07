geometry={}
for fn in ['14-narrow-editor-font-metrics.json','14-short-editor-font-metrics.json','15-short-remounted-editor-font-metrics.json','27-short-menu-200-final-font-metrics.json']:
    data=json.loads((EV/fn).read_text())
    picked=[]
    for row in data['measured']:
        aria=row.get('aria') or '';txt=row.get('text') or '';rect=row.get('rect') or {}
        if aria in ['筆記標題','筆記內容','筆記操作'] or aria.startswith('已開啟的筆記') or ('現場原始記錄' in txt and rect.get('top',999)<100) or (fn.startswith('27-') and row.get('tag')=='BUTTON' and txt in ['新增子頁面','移至垃圾桶','版本歷史']):
            picked.append(row)
    geometry[fn]={'viewport':data['viewport'],'documentWidth':data['documentWidth'],'selected_measured_rows':picked}
geometry['D01-screenshot-pixel-observation']={'source':'04-populated-workspace.png','method':'Visual reading of screenshot pixel coordinates; approximate, not computed DOM geometry.','viewport':{'width':1440,'height':960},'sidebar_x':[0,264],'list_pane_x':[264,542],'four_note_rows_y_approx':[148,812],'list_content_visible_bottom_approx':918,'impact':'Expanded nested branch extends below sidebar visible area; other project notebooks are below view.'}
geometry['D03-menu-bottom-observed']={'source':'28-short-menu-200-bottom.png','viewport':{'width':390,'height':480},'scroll_container_clientHeight':356,'scroll_container_scrollHeight':830,'last_control':'移至垃圾桶','last_control_rect':{'x':172,'y':370.9375,'width':208,'height':53.09375},'bottom_navigation_top_from_screenshot_approx':410,'finding':'The final row is reachable by native menu scrolling; fixed bottom navigation overlaps its lower presentation.'}
(EV/'finding-geometry.json').write_text(json.dumps(geometry,ensure_ascii=False,indent=2))
emit({'finding_geometry':geometry})
normal_note='Normal-text visual observation: readable hierarchy and no document-wide horizontal overflow; long titles remain complete.'
def visual_note(name):
    if name.startswith(('12-','13-')) and '-200' in name:return 'Visually inspected; REJECTED as 200% acceptance evidence because the early scaling baseline did not settle. Preserved as H03.'
    if name.startswith(('11-','13-normal','14-normal')):return normal_note
    if name.startswith('14-') and '-editor-' in name:return 'Accepted true 200% editor state. Long title dominates narrow/short first viewport (D02); full body remains reachable.'
    if name.startswith('14-') and '-dialog-' in name:return 'Accepted true 200% newly opened native dialog; input/control font sizes measured after mounting.'
    if name.startswith('14-') and '-menu-' in name:return 'Accepted true 200% newly opened note menu; controls visibly enlarged and measured.'
    if name.startswith('15-short-new'):return 'Newly mounted short-screen search dialog at verified 200%; query/result rerender measured.'
    if name.startswith('15-short-remounted'):return 'Newly mounted editor at verified 200%; nested breadcrumb clips at header bottom (D03), native input/Undo preserved full text.'
    table={
        '01':'Empty surface: focused first-note entry with warm paper/green art direction.',
        '02':'First native editor: serif title and compact toolbar.',
        '03':'Original long multilingual prose in the normal desktop editor.',
        '04':'Populated three-pane workspace: four long rows and expanded nested tree (D01); parent collection contains four notes (D04 online baseline).',
        '05':'Actual native PNG attachment rendering in the image-index note.',
        '06':'Long note after saved/reloaded edit sequence; full text states retained separately.',
        '07':'Native history panel and saved snapshots.',
        '08':'History selection/preview transition, retained as observed.',
        '09':'Loaded native history content.',
        '10':'Native difference view before restoring an earlier snapshot.',
        '16':'Native settings containing import/export/offline controls.',
        '17':'Fresh native import result for A to B.',
        '18':'Actual PNGs rendered after A to B native import.',
        '19':'Native offline setup opened.',
        '20':'Native offline scope options.',
        '21':'Native offline completed state.',
        '22':'Observed full-workspace download completion, ten notes/47.4MB.',
        '23':'Fresh browser, offline before first navigation, all owned servers stopped; note and two-row parent collection rendered (D04).',
        '24':'Actual image decoded in true cold offline browser.',
        '25':'Complete offline edit after save/reload, with pending-local status.',
        '26':'Native offline export completed; user-visible complete-workspace export feedback.',
        '27':'Short-screen 200% note menu, measured after mounting; nested breadcrumb clips (D03).',
        '28':'Scrolled to last menu row; fixed bottom navigation overlaps lower presentation (D03), row remains reachable.',
        '29':'Fresh runtime/profile C before import: empty workspace.',
        '30':'Actual offline output imported into C: full note rendered and native success feedback.',
        '31':'Actual PNGs rendered after offline-output import.',
        '32':'Online C parent collection again contains all four notes including descendants (D04).'}
    return table.get(name[:2],'Original self-authored PNG fixture; viewed inside the native attachment workflow.')
shots=[p for p in sorted(EV.glob('*.png')) if p.name[0:2].isdigit()]
lines=['# Visually inspected evidence — cold review 135','','Every screenshot listed below was opened as an image and visually inspected. DOM/font measurements supplement those observations. Earlier invalid scaling images remain listed and excluded from acceptance.','','| Screenshot | Visual observation |','|---|---|']
for p in shots:
    lines.append('| ['+p.name+'](../../../../evidence/v08/kanso-cold-135/'+p.name+') | '+visual_note(p.name)+' |')
lines.extend(['','## Accepted font measurements','','Each file preserves the native baseline, actual computed size, ratio, selector, bounding rectangle, and detached-row accounting.','','| File | Viewport | Measured rows | Min/max actual ratio | Detached rows |','|---|---|---:|---|---:|'])
for p in sorted(EV.glob('*font-metrics.json')):
    if p.name.startswith(('14-','15-','27-')):
        d=json.loads(p.read_text());ratios=[r['ratio'] for r in d['measured']];vp=d['viewport'];det=d.get('detachedRows',[])
        lines.append('| ['+p.name+'](../../../../evidence/v08/kanso-cold-135/'+p.name+') | '+str(vp)+' | '+str(len(ratios))+' | '+str(min(ratios))+' / '+str(max(ratios))+' | '+str(len(det) if isinstance(det,list) else det)+' |')
(DOC/'visual-evidence.md').write_text('\n'.join(lines)+'\n')
emit({'visually_inspected_screenshot_count':len(shots),'visual_index_written':str(DOC/'visual-evidence.md')})
log({'harness_packaging_error':'H06: oversized write_stdin payload rejected by connector input validation before execution. Retained packaging code as package-evidence.py and execute through same driver. No product operation or score effect.'})
