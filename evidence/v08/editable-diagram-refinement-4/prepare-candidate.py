from pathlib import Path
p=Path('docs/studies/editable-diagram/refinement-4/source/build-diagram.py')
s=p.read_text()
s=s.replace("(OUT/'document-reader.svg').write_text(svg+'\\n')", """layout_script=Path(__file__).with_name('responsive-diagram.js').read_text().replace('__MODEL__',json.dumps(model))
(OUT/'responsive-diagram.js').write_text(layout_script)
svg_export=svg.removesuffix('</svg>')+'<script type="application/ecmascript"><![CDATA['+layout_script+']]></script></svg>'
(OUT/'document-reader.svg').write_text(svg_export+'\\n')""")
s=s.replace('aria-label="Show diagram at actual size">100%</button>', 'aria-label="Use compact diagram width">Compact</button>')
s=s.replace("btn.textContent=actual?'Fit':'100%';btn.setAttribute('aria-label',actual?'Fit diagram to view':'Show diagram at actual size');canvas.scrollTo({top:0,left:0});", "btn.textContent=actual?'Fit width':'Compact';btn.setAttribute('aria-label',actual?'Use available diagram width':'Use compact diagram width');window.dispatchEvent(new Event('diagramlayoutchange'));canvas.scrollTo({top:0,left:0});")
extra_css='''@media(min-width:761px){header{flex-wrap:wrap}.canvas{height:calc(100dvh - var(--header-height,69px));display:block;padding:20px 24px;overflow:auto;overflow-anchor:none}.canvas svg,.canvas.actual svg{display:block;width:auto;height:auto;max-width:none;margin:0 auto}}'''
s=s.replace('</style></head><body>', extra_css+'</style></head><body>')
s=s.replace('</script></body></html>', '</script><script src="responsive-diagram.js"></script></body></html>')
p.write_text(s)
print('D4 builder now emits adaptive HTML and standalone SVG; native scene generation retained.')
