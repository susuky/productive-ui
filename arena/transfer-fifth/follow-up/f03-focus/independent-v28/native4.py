from pathlib import Path
s=Path('native2.cjs').read_text().replace("'secure2-'+w","'secure4-'+w")
a=s.index("await act('#svgcontent #fern')")
b=s.index("}catch(e){errors.push",a)
s=s[:a]+"""await act('#main_button');await act('#tool_save_as');await picker('save',outfile)
for(let i=0;i<75&&!(fs.existsSync(outfile)&&fs.statSync(outfile).size);i++)await delay(30)
await p.keyboard.press('Control+z');await log('undo as');await p.keyboard.press('Control+Shift+z');await log('redo as')
await act('#svgcontent #fern');await p.keyboard.press('ArrowRight');await log('move')
await act('#main_button');await act('#tool_save')
for(let i=0;i<60&&!(fs.existsSync(outfile)&&fs.readFileSync(outfile,'utf8').includes('x="84"'));i++)await delay(35)
notes.push(['saved native',fs.existsSync(outfile)&&fs.readFileSync(outfile,'utf8').includes('x="84"'),windows()]);await p.keyboard.press('Control+z');await log('undo saved');await p.keyboard.press('Control+y');await log('redo saved')
await act('#main_button');await act('#tool_open');await picker('open',null);await log('cancel');await p.screenshot({path:prefix+'/cancel.png'})
"""+s[b:]
Path('native4.cjs').write_text(s)
