const fs=require('node:fs');
require('./operate.cjs')(async({id,p,side,touch,dir,act,snap,aria,log,btn,role,download,keyboard,pause,browser,url,opts})=>{
 const a=side==='A', tabs=touch&&!a;
 const inspect=async(label)=>{const s=await aria();fs.writeFileSync(dir+label+'.txt',s);if(label==='save' || label==='export')log.push(label,s.split('\n').filter(x=>/version|named?|save|dialog|alert|restore|compare|current|visible|original|notch|deeper|duplicate|press|download|select|toggle editor|already|error|cancel|filename/i.test(x)&&!x.includes('expanded')).join('\n').slice(-950));await snap(label)};
 const input=role('textbox',/^Path$/);
 const put=async y=>{if(tabs&&await btn(/^Path$/).count())await act(btn(/^Path$/));await input.fill('M 8.5 12 L 24 12 Q 48 '+y+' 72 12 L 87.5 12 L 87.5 68 L 8.5 68 Z');await input.press('Tab');await p.waitForTimeout(450);await act(btn(/Zoom to Fit/));log.push('path',await input.inputValue())};
 const selectVersions=async()=>{if(tabs&&!await btn(/^Save version$/).isVisible())await act(btn(/^Versions/))};
 await keyboard();await put('25.375');await selectVersions();if(a)await act(btn(/^Save version$/));await inspect('naming');
 const name=role('textbox',/version|name/i);await name.first().fill('Original');await name.first().press('Enter');await p.waitForTimeout(400);await inspect('first');
 await put('44.75');await selectVersions();if(a)await act(btn(/^Save version$/));await name.first().fill('Original');await name.first().press('Enter');await p.waitForTimeout(380);await inspect('duplicate');
 await name.first().fill('Deeper');await act(btn(/^Save version$/),touch?null:'Enter');await inspect('second');
 await act(btn(/^Compare Original/),touch?null:'Space');await inspect('compare');
 await act(btn(/^Zoom In/));await inspect('zoomed');await act(btn(/^Zoom to Fit/));

 const hit=async el=>await act(el,touch?null:'Enter');
 const pathPanel=async()=>{if(tabs&&!(await input.isVisible()))await hit(btn(/^Path$/))};
 const record=async tag=>{await pathPanel();await pause();log.push(tag,await input.inputValue());await inspect(tag)};
 const exporter=async label=>{await hit(btn(/^(Download as SVG|Export as SVG)/));await p.waitForTimeout(420);await inspect(label+'-export');const [dl]=await Promise.all([p.waitForEvent('download',{timeout:4500}),hit(btn(/^Download$/))]);await dl.saveAs(dir+label+'.svg');const svg=fs.readFileSync(dir+label+'.svg','utf8');log.push('SVG',svg.slice(0,390));if(await btn(/^Cancel$/).isVisible())await p.keyboard.press('Escape');await p.waitForTimeout(370)};
 const pan=async()=>{if(touch){const sess=await p.context().newCDPSession(p);const t=async(type,points)=>await sess.send('Input.dispatchTouchEvent',{type,touchPoints:points});await t('touchStart',[{x:22,y:132}]);for(let j=1;j<=5;j++)await t('touchMove',[{x:22+5*j,y:132+2*j}]);await t('touchEnd',[]);await sess.detach()}else{await p.mouse.move(397,334);await p.mouse.down();await p.mouse.move(431,357,{steps:8});await p.mouse.up()}await inspect('pan');await hit(btn(/^Zoom to Fit/))};
 await pan();
 await hit(btn(/^Compare Original/));await inspect('hidden');await hit(btn(/^Compare Original/));await inspect('shown');
 await exporter('deeper');
 await selectVersions();await hit(btn(/^Restore Original/i));await record('original-restored');
 const command=role('textbox',/^Q 3 y1$/);await command.scrollIntoViewIfNeeded();if(touch)await command.tap();else await command.click();await command.fill('31.625');await command.press('Enter');await command.press('Tab');await pause();await record('modified');
 await hit(btn(/^Undo/));await record('undo');await hit(btn(/^Redo/));await record('redo');
 await p.reload();await p.waitForTimeout(650);await selectVersions();await inspect('reload');
 await hit(btn(/^Restore Deeper/));await record('restored-deeper');await selectVersions();await hit(btn(/^Restore Original/));await record('restored-original');
 await selectVersions();const comp=btn(/^Compare Deeper/);if(await comp.getAttribute('aria-pressed')!=='true')await hit(comp);await inspect('compare-reverse');await exporter('original');
 await pathPanel();await hit(btn(/^Save$/));await p.waitForTimeout(360);await role('textbox',/^Name$/).fill('Print path');await hit(p.getByRole('dialog').getByRole('button',{name:/^Save$/}));await p.waitForTimeout(500);
 await put('41.25');await hit(btn(/^Open$/));await p.waitForTimeout(400);await inspect('open');await act(role('cell',/^Print path$/));await p.waitForTimeout(410);await record('opened-file');
})
