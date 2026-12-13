from pathlib import Path
import json
load=lambda f:json.loads(Path(f).read_text())
summary=load('preliminary.json')
summary.pop('stage')
summary['afterSource']={'id':'tspan-list','steps':'A-list.svg，選 First，父 x 從 13 改 20 後 Undo、Redo','actual':'原生檔第一行 x="NaN"。所有尺寸均有 Chromium console 錯誤。','expected':'保留每字 x 清單與間距，Undo 回原稿','proof':'list1'}
summary['contentEdit']={'id':'tspan-text','steps':'文字工具點 First，End、z，Undo、Redo','actual':'三尺寸原生下載只剩單行 FirstAgain，Redo 為單行 FirstAgainz','expected':'編輯保留兩個 tspan 與座標，Undo 恢復原兩行','proof':'poemedit1','source':'packages/svgcanvas/core/undo.js 204–206, history.js 376,397,434,661,687'}
summary['source']={'ime':'src/editor/EditorStartup.js 277–279, packages/svgcanvas/core/elem-get-set.js 987–988','creation':'packages/svgcanvas/core/event.js 873–876, 978–1015','tspan':'packages/svgcanvas/core/undo.js 113–125, 201–225','save':'src/editor/extensions/ext-opensave/ext-opensave.js 190, 253–267','focus':'src/editor/panels/TopPanel.js 997–1000, 1073–1081','prompt':'src/editor/Editor.js 1213, src/editor/locale/lang.en.js 297'}
m=load('canvas-xml.json')
history=load('hist2/comparisons.json')
summary['comparison']={'svgDownloads':len(m),'xmlAndLibrsvgRendered':sum(Path(r['right']).with_suffix('.render.png').exists() and Path(r['right']).with_suffix('.xml.json').exists() for r in m),'canvasToXmlDifferences':[r for r in m if r['changes']],'historyChecked':len(history),'historyStructurallyDifferent':[r for r in history if r['changes']],'historyRenderPairs':sum('differentPixels' in r for r in history),'historyRenderUnequal':[r for r in history if r.get('differentPixels')],'renderPairs':len(load('render-comparisons.json'))}
summary['perWidth']={}
for w,h in summary['sizes']:
    def log(d): return load(f'{d}/{w}-log.json')
    def node(d,f,obj):
        root=load(f'{d}/{w}-{f}.json')['tree']
        def search(a):
            if a['attrs'].get('id')==obj:return a
            for k in a['children']:
                j=search(k)
                if j:return j
        return search(root)
    summary['perWidth'][w]={
        'directSaveAndSaveAs':log('save2'),
        'history':[r for r in log('hist2') if r[0]=='canvas'],
        'unsavedHistory':log('dirty1'),
        'imeAfterUndo':[r[2] for r in log('ime1') if r[1]=='undo'],
        'newTextAfterUndo':[r[2] for r in log('quick1') if r[1]=='undo'],
        'middleEdit':log('middle1'),
        'yAfterUndo':[n['attrs'].get('y') for n in node('position1','absolute-undo','poem')['children']],
        'xAfterUndo':[n['attrs'].get('x') for n in node('xpos1','absolute-undo','poem')['children']],
        'xListAfterUndo':node('list1','absolute-undo','poem')['children'][0]['attrs'].get('x'),
        'focusAfterCanvasReturn':node('focus1','typed','sun')['attrs'],
        'idClassAfterReopen':log('fields1')[-1],
        'historyKeyboard':[r for r in log('keys1') if r[0] in ['focused','focused-arrow','enter','space','box-again']],
        'swipes':([r for r in log('gestures1') if r[1] in ['start','swipe','tap','moved']] if w<600 else None),
        'layers':[r for r in log('layer1') if r[0]!='save'],
        'shapes':[r[:3] for r in log('shapes2') if r[0]!='save'],
        'namedPalette':load(f'pal1/{w}-Lagoon.json'),
        'paletteFlow':[r for r in log('pal1') if r[0] in ['pair','applied','undo','redo','edited']],
        'pixels':{r['right']:r.get('differentPixels') for r in load('render-comparisons.json') if '/'+str(w)+'-' in r['right']}}
summary['gaps']=['實體手機與系統鍵盤、原生 File System Access API 寫回既有檔案和系統另存窗未測。editor.test 實際執行 filechooser 與 download。','早期試探保留。hist1、type1、layers1、shapes1 測具誤判各別已更正。']
Path('results.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2,allow_nan=False))
print(summary['comparison'])
