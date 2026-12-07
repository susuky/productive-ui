import type { GeneratedText } from "./html-generated-source.mjs";
export type VisualLocator = {key:string;selector:string;anchor?:VisualLocator;after?:string;view?:string;context?:{selector:string;heading:string};text?:string;src?:string|null};
export function renderedEdits(source:string): Array<{id:string;target:VisualLocator;operation:Record<string,any>;destination?:VisualLocator}>;
export function editRenderedElement(source:string,target:GeneratedText,operation:Record<string,any>): {edit:{from:number;to:number;insert:string};records:ReturnType<typeof renderedEdits>;record:ReturnType<typeof renderedEdits>[number]};
