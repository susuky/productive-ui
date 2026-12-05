import assert from 'node:assert/strict';
import fs from 'node:fs';
import {hasCompleteRigidTransform,hasCompleteCenteredTextEdit} from 'file:///home/nvidia/ping/productive-ui/.artifacts/kanso-native-30/source/scripts/excalidraw-history.mjs';
const base='/home/nvidia/ping/productive-ui/evidence/v08/daily-cold-24-followup/';
const read=name=>JSON.parse(fs.readFileSync(base+name)).elements;
const metadata=new Set(['version','versionNonce','updated']);
function state(a,b){const previous=new Map(a.map(e=>[e.id,e])),next=new Map(b.map(e=>[e.id,e]));const updated=new Map(),changed=new Map();for(const e of b){const old=previous.get(e.id),keys=[...new Set([...Object.keys(old),...Object.keys(e)])].filter(k=>!metadata.has(k)&&JSON.stringify(old[k])!==JSON.stringify(e[k]));if(keys.length){changed.set(e.id,e);updated.set(e.id,{deleted:Object.fromEntries(keys.map(k=>[k,old[k]])),inserted:Object.fromEntries(keys.map(k=>[k,e[k]]))});}}return [previous,next,changed,{added:new Map(),removed:new Map(),updated}];}
const moved=read('kanso-native-rigid-v2-moved.excalidraw'), before=read('kanso-native-rigid-v2-before.excalidraw'), rotated=read('kanso-native-rigid-v2-rotated.excalidraw');
const textBefore=read('kanso-native-interaction-before-text.excalidraw'), textEdited=read('kanso-native-interaction-edited-text.excalidraw');
const outcomes={};function check(name,actual,expected){outcomes[name]=actual;assert.equal(actual,expected,name);}
check('actualMoveUndo',hasCompleteRigidTransform(...state(moved,before)),true);
check('actualMoveRedo',hasCompleteRigidTransform(...state(before,moved)),true);
check('actualRotationUndo',hasCompleteRigidTransform(...state(rotated,moved)),true);
check('actualRotationRedo',hasCompleteRigidTransform(...state(moved,rotated)),true);
check('actualTextUndo',hasCompleteCenteredTextEdit(...state(textEdited,textBefore)),true);
check('actualTextRedo',hasCompleteCenteredTextEdit(...state(textBefore,textEdited)),true);
let data=state(moved,before);const arrow=[...data[0].values()].find(e=>e.type==='arrow');data[0].set(arrow.id,{...arrow,y:arrow.y+1});check('remoteArrowStaysNative',hasCompleteRigidTransform(...data),false);
data=state(rotated,moved);const bound=[...data[2].values()].find(e=>e.type==='text');data[2].delete(bound.id);check('missingBoundTextStaysNative',hasCompleteRigidTransform(...data),false);
data=state(moved,before);const rect=[...data[2].values()].find(e=>e.type==='rectangle'),resize={...rect,width:rect.width+20};data[2].set(rect.id,resize);data[1].set(rect.id,resize);check('resizeStaysNative',hasCompleteRigidTransform(...data),false);
data=state(textEdited,textBefore);const text=[...data[2].values()][0],container=data[0].get(text.containerId),remote={...container,width:container.width+20};data[0].set(container.id,remote);data[1].set(container.id,remote);check('remoteContainerResizeStaysNative',hasCompleteCenteredTextEdit(...data),false);
data=state(textEdited,textBefore);const current=data[0].get(text.id);data[0].set(text.id,{...current,originalText:current.originalText+' additional remote words'});check('remoteTextStaysNative',hasCompleteCenteredTextEdit(...data),false);
fs.writeFileSync('/home/nvidia/ping/productive-ui/evidence/v08/kanso-native-30/existing-history-guards-03.json',JSON.stringify({passed:true,inputFiles:['kanso-native-rigid-v2-before.excalidraw','kanso-native-rigid-v2-moved.excalidraw','kanso-native-rigid-v2-rotated.excalidraw','kanso-native-interaction-before-text.excalidraw','kanso-native-interaction-edited-text.excalidraw'],outcomes},null,2));console.log(JSON.stringify(outcomes));
