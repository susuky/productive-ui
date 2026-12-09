import shutil
source=A/'soundings-after'
snapshot=A/'soundings-first-layout'
assert not snapshot.exists()
shutil.copytree(source,snapshot)
p=source/'app.mjs'
text=p.read_text()
start=text.index('function point(record)')
end=text.index('function positionMarker',start)
text=text[:start]+"""let plotNodes;
function point(record) {
  const {width, top, bottom, left, right} = plotSize;
  const first = state.data.records[0].minutes, last = state.data.records.at(-1).minutes;
  return {x: left + (record.minutes - first) / (last - first) * (width - left - right),
    y: bottom - record.water / 4 * (bottom - top)};
}
function drawPlot() {
  const plot = $('#plot');
  if (!plotNodes) {
    svgNode('title', {id:'plot-title'}, 'Measured water levels');
    svgNode('desc', {id:'plot-desc'}, state.data.records.map(r => r.time + ', ' + r.water + ' metres').join('. '));
    plotNodes = {
      grid: Array.from({length:5}, (_, n) => ({
        line:svgNode('line', {class:'grid'}),
        text:svgNode('text', {'text-anchor':'middle',class:'axis'}, n)
      })),
      records: state.data.records.map(record => ({
        line:svgNode('line', {class:'staff'}),
        circle:svgNode('circle', {r:5,class:'point'}),
        text:svgNode('text', {'text-anchor':'middle',class:'axis'}, record.time)
      }))
    };
    marker = svgNode('circle', {r:10,class:'selected','aria-hidden':'true'});
  }
  const font = parseFloat(getComputedStyle(plotNodes.grid[0].text).fontSize);
  plot.parentElement.style.minHeight = font * 10 + 'px';
  const rect = plot.getBoundingClientRect();
  const width = rect.width, height = rect.height;
  plot.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
  const times = plotNodes.records.map(node => node.text.getBBox().width);
  const yWidth = Math.max(...plotNodes.grid.map(node => node.text.getBBox().width));
  const left = Math.max(yWidth + 18, times[0] / 2 + 4);
  const right = times.at(-1) / 2 + 4;
  plotSize = {width,height,left,right,top:font,bottom:height-font*1.65-8};
  const positions = state.data.records.map(point);
  const stagger = positions.some((p, i) => i > 0 &&
    p.x - positions[i-1].x < (times[i] + times[i-1]) / 2 + 8);
  const rows = stagger ? 2 : 1;
  plotSize.bottom = height - font * 1.65 * rows - 8;
  const set = (node, attrs) => {
    for (const [key,value] of Object.entries(attrs)) node.setAttribute(key,value);
  };
  plotNodes.grid.forEach((node,n) => {
    const y=point({minutes:state.data.records[0].minutes,water:n}).y;
    set(node.line,{x1:yWidth+12,x2:width-4,y1:y,y2:y});
    set(node.text,{x:yWidth/2+2,y:y+font*.35});
  });
  plotNodes.records.forEach((node,i) => {
    const p=point(state.data.records[i]);
    set(node.line,{x1:p.x,x2:p.x,y1:plotSize.bottom,y2:p.y});
    set(node.circle,{cx:p.x,cy:p.y});
    const row=stagger ? i%2 : 0;
    set(node.text,{x:p.x,y:height-8-(rows-1-row)*font*1.65});
  });
  positionMarker(false);
}
function arrangeReadings() {
  const nav=$('#readings'), column=nav.getBoundingClientRect().width/3;
  const textWidth=node=>{
    const range=document.createRange(); range.selectNodeContents(node);
    return range.getBoundingClientRect().width;
  };
  const stacked=[...nav.children].some(button =>
    Math.max(textWidth(button.querySelector('strong')),textWidth(button.querySelector('time'))) + 20 > column);
  nav.classList.toggle('stacked-readings',stacked);
}
""" +text[end:]
text=text.replace("  button.setAttribute('aria-label', record.time + ', ' + record.name + ', ' + record.water + ' metres');\n","")
text=text.replace("new ResizeObserver(drawPlot).observe($('#plot'));",
"""const layoutObserver=new ResizeObserver(() => { arrangeReadings(); drawPlot(); });
layoutObserver.observe($('#plot'));
layoutObserver.observe($('#readings'));""")
p.write_text(text)
p=source/'index.html'
text=p.read_text()
old='<button id="export">Export day <span aria-hidden="true">↗</span></button>'
new='<button id="export" aria-label="Export day" title="Export day"><span class="export-label">Export day</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M5 16v4h14v-4"/></svg></button>'
assert old in text
p.write_text(text.replace(old,new))
p=source/'app.css'
text=p.read_text()
text=text.replace('gap: .6rem; color: inherit; text-decoration:', 'gap: 8px; color: inherit; text-decoration:')
text=text.replace('.brand svg { width: 1.75rem; height: 1.75rem;', '.brand svg { flex: none; width: 24px; height: 28px;')
text=text.replace('header button span { margin-left: .65rem; font-size: 1.2em; }',"""header #export { display: inline-flex; flex: none; align-items: center; justify-content: center; gap: .65rem; }
header #export svg { flex: none; width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }""")
text=text.replace('.icon-button { display: inline-flex; align-items: center; justify-content: center; width: 44px; padding: .55rem; }','.icon-button { display: inline-flex; flex: none; align-items: center; justify-content: center; width: 44px; padding: 8px; }')
text=text.replace('width: 1.25rem; height: 1.25rem; fill: none;', 'width: 20px; height: 20px; fill: none;')
text=text.replace('.route-b { --canvas:', '.route-b { background: var(--canvas); min-height: 100vh; --canvas:')
text=text.replace('header { padding: .9rem 1.25rem; }','header { padding: .9rem 20px; gap: 8px; }')
text=text.replace('main { padding: 1.6rem 1.25rem 2rem; }','main { padding: 1.6rem 20px 2rem; }')
text=text.replace('footer { padding: 0 1.25rem 1.25rem; }','footer { padding: 0 20px 1.25rem; }')
text=text.replace('header { padding-inline: 1rem; }','header { padding-inline: 16px; }')
text=text.replace('main { padding: 1.5rem 1rem; }','main { padding: 1.5rem 16px; }')
text=text.replace('.brand { font-size: 1.4rem; }','.brand { font-size: 1.25rem; }')
text=text.replace('.sheet-head { gap: .5rem; }','.sheet-head { gap: .4rem; }\n  #read-actions { gap: .25rem; }\n  #edit { padding-inline: .5rem; }')
text=text.replace('.note-meta { gap: .6rem; }','.note-meta { gap: .375rem; }')
text += """
@media (max-width: 500px) {
  header #export { width: 44px; padding: 8px; }
  header #export .export-label { display: none; }
}
.instrument #readings.stacked-readings { grid-template-columns: minmax(0,1fr); }
.instrument #readings.stacked-readings button { display: flex; align-items: center; justify-content: space-between; gap: .75rem; padding-inline: 1rem; border-inline-end: 0; border-bottom: 1px solid #58715a; }
.instrument #readings.stacked-readings button:last-child { border-bottom: 0; }
.instrument #readings.stacked-readings time { margin: 0; }
"""
p.write_text(text)
for name in ['app.mjs','index.html','app.css']:
    shutil.copyfile(source/name,A/'soundings-route-b'/name)
print(json.dumps({'changed':['app.mjs','index.html','app.css'],'firstLayoutSnapshot':str(snapshot)}))
