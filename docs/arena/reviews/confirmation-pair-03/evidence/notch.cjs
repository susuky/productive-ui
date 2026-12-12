module.exports=async({p,side,touch,log,wait,click,txt,role,b,enter,key,shot,snap,geom,data,focus})=>{
 const a=side==='A',path=role('textbox','Path'),name=role('textbox','Version name'),save=b('Save version'),original='M 8.5 12 L 24 12 Q 48 25.125 72 12 L 87.5 12 L 87.5 68 L 8.5 68 Z',deep=original.replace('25.125','44.75')
 const summary=async()=> (await snap()).split('\n').filter(l=>/Outer|Deeper|version name|dialog|alert|tab |status|in editor|compare|hide.*version/i.test(l)).map(l=>l.trim()).join(' | ')
 const pathTab=async()=>{if(!await path.isVisible()){await click(b(/^Path$/i).first());await wait()}}
 const versions=async()=>{if(!await b(/^Restore Outer/).isVisible()&&!await name.isVisible()){await click(b(/^Versions/).first());await wait()}}
 const edit=async s=>{await pathTab();await click(path);await path.fill(s);await key('Tab');await wait(320);log('path',await path.inputValue())}
 const make=async s=>{if(!await name.isVisible()){if(a)await click(save);else await versions()}
 await name.fill(s);if(touch)await click(a?b('Save').first():save);else await key('Enter');await wait();log('save',s,await summary())}
 const toggle=async()=>{await versions();let button=b(/^(Compare|Hide).*Outer/i).or(role('checkbox',/Outer/)).or(role('switch',/Outer/)).first();if(!await button.isVisible())button=txt(/^(Compare|Hide)$/).last()
 if(touch)await click(button);else {await button.focus();await key('Space')}; await wait();log('toggle',await summary(),await focus())}
 const restore=async s=>{await versions();const btn=b('Restore '+s);if(touch)await click(btn);else await enter(btn);await wait();log('restore',s,await summary());await pathTab();log('editor now',await path.inputValue())}
 await key('Tab');log('Tab',await focus())
 await edit(original);await click(b('Zoom to Fit'));await make('Outer')
 await edit(deep);await make('Outer');await shot('duplicate');await make('Deeper');await shot('versions')
 await toggle();await shot('both');await click(b('Zoom In'));await shot('zoomed');await click(b('Zoom to Fit'));await toggle();await shot('hidden');await toggle()
 await p.reload();await wait(600);await versions();log('reloaded',await summary());await shot('reopened')
 await restore('Outer');await edit(original.replace('25.125','33.625'));await click(b('Undo'));await wait();log('undo',await path.inputValue());await click(b('Redo'));await wait();log('redo',await path.inputValue())
 await restore('Outer');await restore('Deeper');await versions();log('before export',await summary());if(await b(/^Compare.*Outer/i).or(role('checkbox',/Outer/)).or(role('switch',/Outer/)).first().isVisible())await toggle()
 await click(b('Zoom to Fit'));await shot('printing');await click(b('Download as SVG'));await wait();await shot('export');log('SVG',await data(b('Download'),'chosen.svg'))
}
