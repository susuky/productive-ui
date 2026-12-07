original_visual=(D/'visual-proof.py').read_text()
needle="page.goto(base+('#inquiry' if scene=='inquiry' else '#home'),wait_until='networkidle')"
assert original_visual.count(needle)==1
fixed_visual=original_visual.replace(needle,needle+"\n    page.reload(wait_until='networkidle')")
(D/'visual-proof.py').write_text(fixed_visual)
exec(compile(fixed_visual,str(D/'visual-proof.py'),'exec'),globals())
beforevis_c=new_context('before18-180-qualified')
beforevis=beforevis_c.pages[0]
beforevis.goto(URL+'refinement-18/#inquiry',wait_until='networkidle')
beforevis_record=export_json(beforevis,'before18-180-pre-visual.json')
assert beforevis_record==json.loads((E/'native/before18-180-saved-plus-pending.json').read_text())
before_matrix=visual_matrix(beforevis,'before18-180')
after180.goto(URL+'refinement-19/#inquiry',wait_until='networkidle')
aftervis_record=export_json(after180,'after19-180-pre-visual.json')
assert aftervis_record==after180_pending
after_matrix=visual_matrix(after180,'after19-180')
save_json('measurements/matched-visual-matrix.json',{'sameOriginalFullWorkload':True,'beforeFixture':'native/before18-180-saved-plus-pending.json','afterFixture':'native/after19-180-saved-plus-pending.json','before':before_matrix,'after':after_matrix})
result={'matchedViewportSceneCases':len(before_matrix),'totalScreens':len(before_matrix)+len(after_matrix),'rootFont':'16px','zoom':1,'allRenderedFontsAndFiniteLineHeightsAccounted':True}
