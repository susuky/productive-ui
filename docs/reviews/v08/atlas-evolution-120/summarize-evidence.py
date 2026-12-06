def layout_metrics(path):
 data=json.loads(path.read_text())
 def first(label):return next(c for c in data['controls'] if c['text']==label)
 fields={k:first(label) for k,label in [('weight','第 1 組總重量 kg'),('reps','第 1 組次數'),('RPE','第 1 組 RPE')]}
 nav=[c['top'] for c in data['controls'] if c['text'] in ['今日','訓練','健康','飲食','更多'] and c['top']>data['viewport']['height']/2 and c['tag'] in ['A','BUTTON']]
 note=first('當日筆記');exercise=first('分析 槓鈴深蹲')
 bottom=max(c['bottom'] for c in fields.values())
 result={'evidence':str(path.relative_to(P)),'viewport':data['viewport'],'root_font':data['rootFont'],'zoom':data['rootZoom'],'document_width':data['documentWidth'],'first_set':fields,'field_bottom_spread_px':max(c['bottom'] for c in fields.values())-min(c['bottom'] for c in fields.values()),'lowest_field_bottom_px':bottom,'bottom_nav_controls_top_px':min(nav) if nav else None,'all_values_inside_initial_viewport':bottom<=data['viewport']['height'],'all_values_above_nav_controls':bottom<=min(nav) if nav else True,'note_top_px':note['top'],'note_bottom_px':note['bottom'],'first_exercise_title_top_px':exercise['top'],'note_finishes_before_exercise_title':note['bottom']<=exercise['top'],'scale_audit':data['scaleAudit']}
 return result
bench={'baseline':str(BASE_DIST),'candidate':str(W/'dist-frozen'),'method':'Same imported native session A at each initial viewport; native full title expansion on session B for the expanded-title case. Native controls and actual screenshots. Font and finite numeric line-height enlargement applies to non-root elements only.','matrix':[]}
for width,height in [(1440,960),(390,844),(320,568),(390,480)]:
 for mode in ['normal','2x']:
  before=layout_metrics(E/f'before-session-{width}x{height}-{mode}.json')
  after=layout_metrics(E/f'after-session-{width}x{height}-{mode}.json')
  bench['matrix'].append({'viewport':[width,height],'mode':mode,'before':before,'after':after})
bench['expanded_title']={'before':layout_metrics(E/'before-expanded-title-320x568-2x.json'),'after':layout_metrics(E/'after-expanded-title-320x568-2x.json'),'before_line_count':5,'before_line_count_source':'Frozen reviewer115 deduction and retained matched before screenshot','after_full_title_measurement':json.loads((E/'expanded-title-final-measurement.json').read_text()),'after_line_count':3}
bench['picker']=json.loads((E/'picker-operated-comparison.json').read_text())
bench['source_positioning_diagnosis']=json.loads((E/'inherited-offset-observation.json').read_text())
(D/'benchmarks.json').write_text(json.dumps(bench,ensure_ascii=False,indent=2))
rows=[]
for entry in bench['matrix']:
 b,a=entry['before'],entry['after']
 rows.append({'viewport':entry['viewport'],'mode':entry['mode'],'before_bottom':b['lowest_field_bottom_px'],'after_bottom':a['lowest_field_bottom_px'],'before_spread':b['field_bottom_spread_px'],'after_spread':a['field_bottom_spread_px'],'before_note_bottom':b['note_bottom_px'],'before_exercise_top':b['first_exercise_title_top_px'],'after_note_bottom':a['note_bottom_px'],'after_exercise_top':a['first_exercise_title_top_px']})
print(json.dumps(rows,ensure_ascii=False,indent=2))
print('EXPANDED',[(k,bench['expanded_title'][k]['lowest_field_bottom_px'],bench['expanded_title'][k]['field_bottom_spread_px']) for k in ['before','after']])
print('LAYOUT AUDIT',[{'viewport':r['viewport'],'mode':r['mode'],'font':r['after']['scale_audit']['fontMismatch'],'line':r['after']['scale_audit']['numericLineMismatch']} for r in bench['matrix'] if r['mode']=='2x'])
