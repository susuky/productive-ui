from pathlib import Path
p=Path('site/index.html')
p.write_text(p.read_text().replace('id="overview-title">房間總覽','id="overview-title"><span>房間</span>總覽'))
p=Path('site/ledger.css')
s=p.read_text()
s=s.replace('touch-action:manipulation }','touch-action:manipulation; -webkit-tap-highlight-color:transparent }')
s=s.replace('button,select,.options span { transition:color .14s, background-color .14s, box-shadow .14s }','button,select { transition:background-color .12s, box-shadow .12s }')
s=s.replace('--bar:58px','--bar:56px').replace('gap:14px; padding:14px 0 max','gap:12px; padding:12px 0 max').replace('--pad:16px','--pad:14px').replace('min-height:88px','min-height:80px')
s=s.replace('margin:14px 0 6px','margin:12px 0 6px').replace('height:clamp(76px,11.5dvh,104px)','height:clamp(72px,10dvh,100px)').replace('gap:8px; margin-top:14px','gap:8px; margin-top:12px')
s=s.replace('width:106px; font-size:14px; padding-left:11px; padding-right:26px','width:106px; font-size:16px; padding-left:10px; padding-right:24px')
s=s.replace('padding:0 10px 10px','padding:0 10px 8px').replace('min-height:44px; padding:0 4px','min-height:40px; padding:0 4px').replace('gap:2px; min-height:60px','gap:2px; min-height:56px')
s=s.replace('@media (max-width:365px) {','@media (max-width:380px) {\n  .filters h2 span { display:none }')
s=s.replace('font-size:14px; width:94px; padding-inline:8px 22px','width:100px; padding-inline:8px 22px').replace('font-size:12px }','font-size:13px }')
s=s.replace('@media (max-height:740px) and (max-width:759px) {','''@media (max-height:836px) and (max-width:759px) {
  .plaque { min-height:70px }
  #details { --pad:12px }
  .actions { margin-top:10px }
  .options span { min-height:44px }
  .floor-heading { min-height:36px }
  .room { min-height:54px; padding-block:5px }
}
@media (max-height:782px) and (max-width:759px) {''')
s=s.replace('.floor-heading { min-height:38px }\n  .room { min-height:54px; padding-block:5px }','.floor-heading { min-height:32px }\n  .floor { padding-bottom:6px }\n  .room { min-height:52px; padding-block:5px }')
p.write_text(s)
