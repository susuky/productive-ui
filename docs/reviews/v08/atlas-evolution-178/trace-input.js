() => {
 const input = document.querySelector('input[name=reps]');
 window.trace = []; const push = (kind, data={}) => window.trace.push({kind, time:performance.now(), value:input.value, status:input.closest('tr').dataset.recordStatus, active:document.activeElement===input,...data});
 for (const type of ['focus','blur','focusin','focusout','keydown','beforeinput','input','change','selectionchange']) input.addEventListener(type, e=>push(type,{inputType:e.inputType,key:e.key}),true);
 for (const property of ['value','defaultValue','type','name','min','max','step']) {const descriptor = Object.getOwnPropertyDescriptor(input,property) || Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,property);Object.defineProperty(input,property,{configurable:true,get(){return descriptor.get.call(this)},set(value){push('set:'+property,{next:value,stack:new Error().stack});descriptor.set.call(this,value)}})}
 for (const method of ['focus','select','setSelectionRange']) {const original = input[method];input[method]=function(...args){push(method,{args,stack:new Error().stack});return original.apply(this,args)}}
 const observer=new MutationObserver(changes=>push('mutations',{changes:changes.map(c=>({type:c.type,name:c.attributeName,target:c.target.tagName,attribute:c.attributeName&&c.target.getAttribute(c.attributeName),added:[...c.addedNodes].map(n=>n.nodeName),removed:[...c.removedNodes].map(n=>n.nodeName)}))}));observer.observe(input.closest('tbody'),{subtree:true,attributes:true,childList:true,characterData:true});
 push('start');
}