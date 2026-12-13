from pathlib import Path
p=Path('site/app.js')
s=p.read_text()
s=s.replace('aria-label="Edit \'+esc(d.name)+\' (\'+esc(d.id)+\'), contribution \'+shown(span,u)+\' \'+u+\'"','title="Edit \'+esc(d.name)+\' (\'+esc(d.id)+\')"')
s=s.replace('''  toast(msg);
}''','''  const a=drawing();
  const r=measure(a),u=state.display;
  const label=msg[0].toUpperCase()+msg.slice(1);
  toast(label+(a.dimensions.length&&!msg.startsWith('Saved version')?' · Gap '+shown(r.min,u)+' to '+shown(r.max,u)+' '+u:''));
}''')
s=s.replace("const label=adding?'add ':diff.length===0?'move ':diff.length===1?'edit '+diff[0]+' of ':'edit ';","const label=adding?'add ':diff.length===0?'move ':diff.length===1?'edit '+diff[0]+' of ':'edit ';")
s=s.replace('''  finish(label);''','''  finish(label.replace(/^add /,'Added ').replace(/^move /,'Moved ').replace(/^remove /,'Removed ').replace(/^restore /,'Restored ').replace(/^edit /,'Edited ').replace(/^rename /,'Renamed '));''')
s=s.replace("name:'Current assembly'","name:'Current'")
s=s.replace('''<span>Spreadsheet CSV<small>All dimensions, spans and gap results in mm''','''<span>Spreadsheet CSV<small>Original dimensions with spans and gap results in mm''')
p.write_text(s)
