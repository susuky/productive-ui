import { defaultStyleSpecs } from "@blocknote/core";

const code = defaultStyleSpecs.code;
// Technical notes frequently use a code-styled identifier as a link label.
export const editorStyleSpecs = {
  ...defaultStyleSpecs,
  code: {
    ...code,
    implementation: { ...code.implementation, mark: code.implementation.mark.extend({ excludes: "" }) },
  },
};
