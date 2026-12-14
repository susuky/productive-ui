const {suite,screen,A}=require('./lib.cjs')
suite((b,s)=>screen(b,s,async u=>{
 const {p,act,open,shot,snap,emit,settle,save,undo,redo,pick,key}=u;await open(A,'plate');await act('se-text#sidepanel_handle');await act('#layerlist td.layername:text-is("Altar")');await snap('selected layer');await shot('alt');await act('se-text#sidepanel_handle');await settle();const q=await u.box('#ridge');await u.tap(q.x+q.width*0.5,q.y);await snap('selected ridge');await key('ArrowUp');await snap('moved line');await undo();await snap('undo');await redo();await snap('redo');await save('layer.svg');
 await act('se-text#sidepanel_handle');await act('#layer_new');await settle();await shot('modal');emit('active',{val:await p.evaluate(()=>{let e=document.activeElement,a=[];while(e){a.push([e.tagName,e.id,e.value]);e=e.shadowRoot?.activeElement}return a})});await key('Control+a');await p.keyboard.type('Tundra');await key('Enter');await settle();await snap('create');await shot('created')
},'layer'))
