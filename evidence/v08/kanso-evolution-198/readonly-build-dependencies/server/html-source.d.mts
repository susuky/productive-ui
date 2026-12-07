export interface SourceNode {
  id: string;
  tag: string;
  start: number;
  end: number;
  openEnd: number;
  closeStart: number;
  parent: string | null;
  depth: number;
  attrs: Record<string, string>;
  text: string;
  textContent: string;
  editable: boolean;
  textParts?: string[];
  label: string;
  hidden: boolean;
}
export interface SourceEdit {
  from: number;
  to: number;
  insert: string;
}
export function sourceTree(source: string): {
  nodes: SourceNode[];
  raw: Map<string, any>;
};
interface InteractionFieldBase { key: string; original: string; label: string }
export type InteractionField =
  | (InteractionFieldBase & { kind: "rule"; operation: string; amount: number })
  | (InteractionFieldBase & { kind: "series"; itemType: "number" | "string"; values: (string | number)[] })
  | (InteractionFieldBase & { kind: "table"; columns: string[]; rows: (string | number | null)[][] })
  | (InteractionFieldBase & { kind: "parameter"; group: string; value: string | number });
export function inspectInteraction(source: string, id: string, operation?: { filename: string; scripts: Record<string, string>; resourceMarkup?: string }): InteractionField[];
export function editElement(
  source: string,
  operation: Record<string, any>,
): { source: string; edits: SourceEdit[]; selectedId?: string | null; nodeMap: Record<string, string | null>; previewIds?: Record<string,string>; createdFiles?: Record<string, string>; scriptEdits?: Record<string, SourceEdit[]>; styleEdits?: Record<string, SourceEdit[]>; structure?: { ids: Record<string, string>; exerciseIds: Record<string, string> } };
export function applyEdits(source: string, edits: SourceEdit[]): string;
export function instrumentHtml(source: string, bridge: string): string;
export function withTableDefaults(source: string): string;
export function escapeText(text: string): string;
export function scopePageEdits(files: Record<string, string>, filename: string, changes: (SourceEdit & {path: string})[], shared?: boolean): {changes: (SourceEdit & {path: string})[]; createdFiles: Record<string, string>; redirectedPaths: Record<string, string>};

export function rebaseNodeId(oldSource: string, newSource: string, id: string | null, edits?: SourceEdit[]): string | null;

export function mapSourceNodes(before: string, after: string, edits: SourceEdit[]): Record<string, string | null>;

export function duplicateHtmlFragment(html: string, options?: {
  reservedIds?: Iterable<string>;
  preserveExternalScripts?: boolean;
  idMap?: Record<string, string>;
  exerciseIds?: Record<string, string>;
  filename?: string;
  scripts?: Record<string, string>;
}): { html: string; ids: Record<string, string>; exerciseIds: Record<string, string> };

export function clonedInitializers(code: string, ids: Map<string, string>, exerciseIds?: Map<string, string>, typescript?: boolean, includeMappedIdentities?: boolean): string;
export function removedInitializers(code: string, ids: Map<string, string>, exerciseIds?: Map<string, string>, typescript?: boolean): SourceEdit[];
export function duplicateStyleEdits(css: string, ids: Map<string, string>, exerciseIds?: Map<string, string>): SourceEdit[];

export function prepareSourceAsset(source: string, filename: string): void;

export function newBlock(operation: Record<string, any>): string;
