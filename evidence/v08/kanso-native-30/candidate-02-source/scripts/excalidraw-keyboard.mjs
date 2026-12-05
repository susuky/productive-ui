// Excalidraw 0.18.1 keyboard nudge integration. Movement, binding decisions and
// history stay native. Release commits one held-key gesture; a binding whose
// target moved with its arrow retains the original native endpoint relationship.
// The same keep decision applies to a pure pointer/touch translation; resize,
// rotation and cropping still use native endpoint recomputation.
export function excalidrawKeyboard() {
  const replace = (code, from, to) => {
    if (code.split(from).length !== 2) throw new Error("Excalidraw keyboard source changed; review the 0.18.1 patch.");
    return code.replace(from, to);
  };
  return {
    name: "kanso-excalidraw-keyboard",
    enforce: "pre",
    transform(code, id) {
      if (!id.includes("@excalidraw/excalidraw/dist/")) return null;
      let result = code;
      if (/\/dev\/index\.js(?:\?|$)/.test(id)) {
        result = replace(result,
          "          selectedElements.forEach((element) => {\n            mutateElement(",
          "          this.kansoKeyboardNudgeIds = selectedElements.length ? new Set(selectedElements.map(element => element.id)) : null;\n          selectedElements.forEach((element) => {\n            mutateElement(");
        result = replace(result,
          "          this.state.selectedLinearElement?.selectedPointsIndices ?? [],\n          this.state.zoom\n        );\n        this.setState({ suggestedBindings: [] });",
          "          this.state.selectedLinearElement?.selectedPointsIndices ?? [],\n          this.state.zoom,\n          this.kansoKeyboardNudgeIds\n        );\n        if (this.kansoKeyboardNudgeIds) {\n          this.store.shouldCaptureIncrement();\n          this.kansoKeyboardNudgeIds = null;\n        }\n        this.setState({ suggestedBindings: [] });");
        result = replace(result, "          this.state.selectedLinearElement?.selectedPointsIndices ?? [],\n          this.state.zoom\n        );\n      }\n      if (activeTool.type === \"laser\")", "          this.state.selectedLinearElement?.selectedPointsIndices ?? [],\n          this.state.zoom,\n          pointerDownState.drag.hasOccurred && !isResizing && !isRotating && !isCropping\n            ? new Set(this.scene.getSelectedElements({ ...this.state, includeBoundTextElement: true, includeElementsInFrames: true }).map(element => element.id)) : undefined\n        );\n      }\n      if (activeTool.type === \"laser\")");
      } else if (/\/prod\/index\.js(?:\?|$)/.test(id)) {
        result = replace(result,
          "a.forEach(p=>{P(p,{x:p.x+m,y:p.y+d},!1),Jt(p,this.scene.getNonDeletedElementsMap(),{simultaneouslyUpdated:a})})",
          "this.kansoKeyboardNudgeIds=a.length?new Set(a.map(p=>p.id)):null,a.forEach(p=>{P(p,{x:p.x+m,y:p.y+d},!1),Jt(p,this.scene.getNonDeletedElementsMap(),{simultaneouslyUpdated:a})})");
        result = replace(result,
          "this.state.selectedLinearElement?.selectedPointsIndices??[],this.state.zoom),this.setState({suggestedBindings:[]}))",
          "this.state.selectedLinearElement?.selectedPointsIndices??[],this.state.zoom,this.kansoKeyboardNudgeIds),this.kansoKeyboardNudgeIds&&(this.store.shouldCaptureIncrement(),this.kansoKeyboardNudgeIds=null),this.setState({suggestedBindings:[]}))");
        result = replace(result, "cn(b,this.scene.getNonDeletedElementsMap(),this.scene.getNonDeletedElements(),this.scene,sn(this.state),this.state.selectedLinearElement?.selectedPointsIndices??[],this.state.zoom)}if(s.type===\"laser\")", "cn(b,this.scene.getNonDeletedElementsMap(),this.scene.getNonDeletedElements(),this.scene,sn(this.state),this.state.selectedLinearElement?.selectedPointsIndices??[],this.state.zoom,t.drag.hasOccurred&&!c&&!m&&!d?new Set(this.scene.getSelectedElements({...this.state,includeBoundTextElement:!0,includeElementsInFrames:!0}).map(el=>el.id)):undefined)}if(s.type===\"laser\")");
      } else if (code.includes("var bindOrUnbindLinearElements =")) {
        result = replace(result,
          "var bindOrUnbindLinearElements = (selectedElements, elementsMap, elements, scene, isBindingEnabled2, draggingPoints, zoom) => {",
          "var bindOrUnbindLinearElements = (selectedElements, elementsMap, elements, scene, isBindingEnabled2, draggingPoints, zoom, simultaneouslyUpdated) => {");
        result = replace(result,
          "    bindOrUnbindLinearElement(selectedElement, start2, end, elementsMap, scene);",
          "    bindOrUnbindLinearElement(selectedElement,\n      isBindingEnabled2 && simultaneouslyUpdated?.has(selectedElement.startBinding?.elementId) ? \"keep\" : start2,\n      isBindingEnabled2 && simultaneouslyUpdated?.has(selectedElement.endBinding?.elementId) ? \"keep\" : end,\n      elementsMap, scene);");
      } else if (code.includes("BN=(e,t,n,r,o,i,a)=>{e.forEach")) {
        result = replace(result,
          'BN=(e,t,n,r,o,i,a)=>{e.forEach(s=>{let[d,c]=i?.length?rb(s,o,i??[],t,n,a):ob(s,t,n,o,a);Ba(s,d,c,t,r)})}',
          'BN=(e,t,n,r,o,i,a,simultaneouslyUpdated)=>{e.forEach(s=>{let[d,c]=i?.length?rb(s,o,i??[],t,n,a):ob(s,t,n,o,a);Ba(s,o&&simultaneouslyUpdated?.has(s.startBinding?.elementId)?"keep":d,o&&simultaneouslyUpdated?.has(s.endBinding?.elementId)?"keep":c,t,r)})}');
      } else return null;
      return { code: result, map: null };
    },
  };
}
