// Shared by browser and server so custom editor content survives sync and export.
export const codeBlockExtraProps = { wrap: { default: false }, caption: { default: "" } };
export const extraBlockDefinitions = {
  pageLink: { content: "none", props: { noteId: { default: "" }, label: { default: "" } } },
  tableOfContents: { content: "none", props: {} },
  breadcrumb: { content: "none", props: {} },
  templateButton: { content: "none", props: { label: { default: "新增" }, template: { default: "[]" }, actions: { default: "[]" } } },
  externalEmbed: { content: "none", props: { url: { default: "" }, caption: { default: "" } } },
};
export const extraInlineDefinitions = {
  inlineMath: { content: "none", props: { formula: { default: "" } } },
  noteMention: { content: "none", props: { noteId: { default: "" }, blockId: { default: "" }, label: { default: "" } } },
  dateMention: { content: "none", props: { value: { default: "" }, taskId: { default: "" }, reminder: { default: false } } },
  userMention: { content: "none", props: { userId: { default: "" }, name: { default: "" } } },
};
