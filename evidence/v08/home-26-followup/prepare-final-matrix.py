from pathlib import Path
import shutil,subprocess
shutil.copy2(h25raw/'workspace-original-download.json',h26raw/'workspace-original-download.json')
matrix_helpers="""
def h26_import_whole(p,path):
    h26_menu(p)
    with p.expect_file_chooser() as picked:p.locator('#import-workspace').click()
    picked.value.set_files(str(path))
    p.locator('#confirm-notes-import').click()
    p.locator('#notes-import-dialog').wait_for(state='hidden')
    p.get_by_text('Workspace imported',exact=False).wait_for()
def h26_matrix_backup(p,selector,name):
    h26_menu(p)
    with p.expect_download() as event:p.locator(selector).click()
    dest=h26raw/name
    event.value.save_as(str(dest))
    return json.loads(dest.read_text()),dest
"""
matrix=(h25raw/'verify-five-viewports-final.py').read_text().replace('h25','h26').replace('H25','H26').replace('import_whole(','h26_import_whole(').replace('get_backup(','h26_matrix_backup(')
extra="""
      h26_scene(mp,'analytics')
      mp.locator('#date-range').select_option('30')
      mp.get_by_role('button',name='Table',exact=True).click()
      if doubled:fonts.append(h26_double_text(mp,label+'-analytics'))
      range_geometry=h26_range_geometry(mp)
      assert range_geometry['text']=='30 days'
      required=range_geometry['textWidth']+float(range_geometry['paddingLeft'].replace('px',''))+float(range_geometry['paddingRight'].replace('px',''))+24
      assert range_geometry['width']>=required,range_geometry
      assert range_geometry['x']>=0 and range_geometry['x']+range_geometry['width']<=width+1,range_geometry
      mp.screenshot(path=str(h26raw/(label+'-analytics.png')))
      with mp.expect_download() as event:mp.locator('#export-data').click()
      analytics_path=h26raw/(label+'-analytics.csv')
      event.value.save_as(str(analytics_path))
      assert analytics_path.read_bytes()==(h26raw/'before-30-days.csv').read_bytes()
      entry['analytics']={'rangeGeometry':range_geometry,'fullSelectedLabelFits':True,'originalCsvByteEqual':True,'actualDownload':str(analytics_path.relative_to(repo))}
      h26_matrix.append(entry)
"""
assert '      h26_matrix.append(entry)' in matrix
matrix=matrix.replace('      h26_matrix.append(entry)',extra,1)
(h26raw/'verify-five-viewports.py').write_text(matrix_helpers+matrix)
h26_gate_log=(h26raw/'existing-demo-gate.log').open('w')
h26_gate_proc=subprocess.Popen(['node','scripts/verify-demo.mjs'],cwd=repo,stdout=h26_gate_log,stderr=subprocess.STDOUT)
print('HOME26_EXISTING_GATE_STARTED',h26_gate_proc.pid,flush=True)
exec(compile(matrix_helpers+matrix,str(h26raw/'verify-five-viewports.py'),'exec'),globals())
