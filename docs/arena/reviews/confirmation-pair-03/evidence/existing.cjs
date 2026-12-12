module.exports=async({p,side,touch,log,wait,click,txt,role,b,enter,key,shot,snap,geom,data,focus})=>{
 const a=side==='A',path=role('textbox','Path'),name=role('textbox','Version name'),save=b('Save version'),original='M 8.5 12 L 24 12 Q 48 25.125 72 12 L 87.5 12 L 87.5 68 L 8.5 68 Z',deep=original.replace('25.125','44.75')
 const section=async()=> (await snap()).split('\n').filter(l=>/Outer|Deeper|dialog|alert|status|editor|compare|hide.*version|Q 3 y1|Commands/.test(l)).map(l=>l.trim()).join(' | ')
 const pathTab=async()=>{if(!await path.isVisible()){await click(b(/^Path$/i).first());await wait()}}
 const edit=async s=>{await pathTab();await click(path);await path.fill(s);await key('Tab');await wait(320)}
 await edit(original);await click(b('Zoom to Fit'))
 if(a)await click(save);else if(touch)await click(b(/^Versions/))
 await name.fill('Outer');await key('Enter');await wait()
 if(await b(/^Compare.*Outer/).isVisible())await click(b(/^Compare.*Outer/))
 await pathTab()
 if(!a&&touch)await click(b(/^Commands/).first())
 const control=role('textbox','Q 3 y1')
 log('command',await section());await click(control);await control.fill('44.75');await key('Tab');await wait(500);await shot('command');await pathTab();log('working edit',await path.inputValue())
 await click(b('Zoom to Fit'));await shot('fit');await click(b('Zoom In'));await shot('in');await click(b('Zoom Out'));await shot('out')
 if(!touch){await p.mouse.move(390,89);await p.mouse.down();await p.mouse.move(429,103,{steps:8});await p.mouse.up();await shot('moved')}
 await click(b('Save'));await wait(400);log('native save', (await snap()).slice(-720))
 const dlg=p.getByRole('dialog').first();if(await dlg.isVisible()){let input=dlg.getByRole('textbox').first();if(await input.isVisible())await input.fill('Print label')
 const accept=dlg.getByRole('button',{name:/save|ok/i}).last();if(await accept.isVisible())await click(accept);else await key('Enter');await wait(400);log('saved', (await snap()).slice(-330))}
 if(await b('Open').isEnabled()){await edit(original);await click(b('Open'));await wait();log('native open', (await snap()).slice(-800));await shot('open')
 if(await txt(/Print label/).first().isVisible()){await click(txt(/Print label/).first());await wait(370);log('chosen', (await snap()).slice(-480));if(await path.isVisible())log('back in Path',await path.inputValue())}}
}
