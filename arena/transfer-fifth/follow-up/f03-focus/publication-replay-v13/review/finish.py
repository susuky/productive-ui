from collect import *
d=Path('all-reopen-T2Cn6T')
data['allReopen']=dict(path=str(d),**json.loads((d/'results.json').read_text()))
data['sameSessionPersistence']=dict(path='run-5yRE6H',**summary([result(d) for d in Path('run-5yRE6H').glob('*-persist')]))
data['byWidth']={w:summary([e for e in chosen if '/'+w+'-' in e['directory']]) for w in ['1440','390','320']}
data['files']=[str(p) for e in chosen for p in Path(e['directory']).glob('*') if p.name.endswith('.svg') or p.name=='export.json']
data['findings']=[
'整份色盤刪除後 Undo 撤銷前一個文件操作，未還原色盤。三尺寸重現。',
'Shift 搭配觸控只留下最後點選項目。滑鼠 Shift 和 Multi-select 觸控均正確。上游同樣重現。',
'旋轉 27 度復原後再重做，rx 和 ry 的暫時空字串觸發瀏覽器 console 錯誤，另存檔有效。上游同樣重現。',
'7.7mm 上鍵後為 30.1，再按下鍵到 29。直接輸入 30.1px 按下鍵為 29.1，無單位 30.1 下鍵為 29。無單位行為與上游相同。']
with open('results.json','x') as f:json.dump(data,f,ensure_ascii=False,indent=2)
