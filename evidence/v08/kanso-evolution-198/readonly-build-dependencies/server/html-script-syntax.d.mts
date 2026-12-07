import type { SyntaxNode, Tree } from "@lezer/common";

interface DeclarationPart {
  from: number;
  to: number;
  declaration: SyntaxNode;
  definitions: SyntaxNode[];
  removed: boolean;
  expression?: SyntaxNode | null;
}
interface ScriptBinding {
  node: SyntaxNode;
  name: string;
  scope: string | null;
  constant: boolean;
  expression: SyntaxNode | null;
  part: DeclarationPart | null;
}
export function scriptStructure(code: string, typescript?: boolean): {
  tree: Tree;
  nodes: SyntaxNode[];
  bindings: ScriptBinding[];
  declarations: { node: SyntaxNode; parts: DeclarationPart[] }[];
  bindingAt(node: SyntaxNode): ScriptBinding | null;
  definitionAt: Map<number, ScriptBinding>;
  valueOf(node?: SyntaxNode | null, seen?: Set<number>): string | null;
};
export function syntaxNodes(node: SyntaxNode): SyntaxNode[];
export function childrenOf(node?: SyntaxNode | null): SyntaxNode[];
export function contains(outer: Pick<SyntaxNode, "from" | "to">, inner: Pick<SyntaxNode, "from" | "to">): boolean;
export function textOf(code: string, node: Pick<SyntaxNode, "from" | "to">): string;
export function argsOf(list?: SyntaxNode | null): SyntaxNode[];
export function memberName(code: string, node?: SyntaxNode | null): string | null;
