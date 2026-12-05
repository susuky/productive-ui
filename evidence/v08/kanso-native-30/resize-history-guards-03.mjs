import assert from 'node:assert/strict';
import fs from 'node:fs';
import {hasCompleteContainerResize} from '/home/nvidia/ping/productive-ui/.artifacts/kanso-native-30/source/scripts/excalidraw-history.mjs';
const base='/home/nvidia/ping/productive-ui/evidence/v08/kanso-native-30/';
const read=name=>JSON.parse(fs.readFileSync(base+name));
const before=read('baseline-resize-history-original-before.excalidraw').elements;
const after=read('baseline-resize-history-original-changed.excalidraw').elements;
const native=read('baseline-resize-native-history-before-first-undo.json').top.elementsChange;
function data(redo=false) {
 const previous=new Map((redo?before:after).map(e=>[e.id,structuredClone(e)]));
 const next=new Map((redo?after:before).map(e=>[e.id,structuredClone(e)]));
 const updated=new Map(native.updated.map.map(([id,d])=>[id,redo?{deleted:structuredClone(d.inserted),inserted:structuredClone(d.deleted)}:structuredClone(d)]));
 const changed=new Map([...updated.keys()].map(id=>[id,next.get(id)]));
 return [previous,next,changed,{added:new Map(),removed:new Map(),updated}];
}
const outcomes={};
function check(name,value,expected){outcomes[name]={actual:value,expected};assert.equal(value,expected,name);}
check('actualNativeResizeUndo',hasCompleteContainerResize(...data()),true);
check('actualNativeResizeRedo',hasCompleteContainerResize(...data(true)),true);
let d=data();d[2].delete('IBqfUATZHWEkHS9Hgp0py');check('missingArrowStaysNative',hasCompleteContainerResize(...d),false);
d=data();d[0].get('IBqfUATZHWEkHS9Hgp0py').x+=1;check('remoteArrowStaysNative',hasCompleteContainerResize(...d),false);
d=data();d[0].get('FUPv9z7t9Uv3HRMis9G2T').height+=10;check('remoteContainerResizeStaysNative',hasCompleteContainerResize(...d),false);
d=data();d[1].get('D-HBcWsyafJZrWhfVhH07').originalText+=' changed';check('textEditStaysNative',hasCompleteContainerResize(...d),false);
d=data();d[1].get('IBqfUATZHWEkHS9Hgp0py').endBinding.elementId='another-node';check('newBindingStaysNative',hasCompleteContainerResize(...d),false);
d=data();d[3].added.set('new',{id:'new'});check('addedElementStaysNative',hasCompleteContainerResize(...d),false);
fs.writeFileSync(base+'resize-history-guards-03.json',JSON.stringify({checkedAt:new Date().toISOString(),basis:'Unmodified native Undo stack captured before first Undo; complete actual chooser-imported 030 scene',inputFiles:['baseline-resize-history-original-before.excalidraw','baseline-resize-history-original-changed.excalidraw','baseline-resize-native-history-before-first-undo.json'],outcomes},null,2));
console.log(JSON.stringify(outcomes));
