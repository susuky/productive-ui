import { formulaText } from "./formula-engine.mjs";

// Shared terminology expands retrieval; recommendations still show the actual excerpts.
// Broad subjects require another matching detail before becoming a concept suggestion.
const definitions = [
  ["臥推", 1, ["臥推", "bench press", "benchpress"]],
  ["深蹲", 1, ["深蹲", "squat"]],
  ["硬舉", 1, ["硬舉", "deadlift"]],
  ["肩胛後收", 3, ["肩胛後收", "肩胛內收", "scapular retraction", "scapula retraction", "retract the shoulder blades"]],
  ["肩胛穩定", 3, ["肩胛穩定", "肩胛控制", "scapular stability", "scapular control", "stable shoulder blades"]],
  ["槓鈴離架", 2, ["出槓", "離架", "unrack", "unracking", "lift-off", "liftoff"]],
  ["尺側承重", 3, ["尺側承重", "小指側承重", "尺側負重", "ulnar loading", "ulnar load"]],
  ["腿部驅動", 3, ["腿部驅動", "腿驅", "leg drive"]],
  ["腹內壓", 3, ["腹內壓", "腹壓", "intra-abdominal pressure", "intra abdominal pressure", "iap"]],
  ["髖鉸鏈", 3, ["髖鉸鏈", "髖關節鉸鏈", "hip hinge"]],
  ["漸進超負荷", 3, ["漸進超負荷", "漸進式超負荷", "漸進負荷", "progressive overload"]],
  ["主觀用力程度", 2, ["主觀用力程度", "自覺用力程度", "rpe", "rating of perceived exertion"]],
  ["保留次數", 2, ["保留次數", "剩餘次數", "reps in reserve", "rir"]],
  ["訓練減量", 3, ["訓練減量", "減量週", "deload", "deloading"]],
  ["動作控制", 2, ["動作控制", "motor control", "movement control"]],
  ["肌腱負荷", 3, ["肌腱負荷", "肌腱承重", "tendon loading", "tendon load"]],
  ["自注意力", 3, ["自注意力", "自注意力機制", "self-attention", "self attention"]],
  ["多頭注意力", 3, ["多頭注意力", "multi-head attention", "multihead attention"]],
  ["梯度下降", 3, ["梯度下降", "gradient descent"]],
  ["反向傳播", 3, ["反向傳播", "反向傳遞", "backpropagation", "back propagation"]],
  ["過度擬合", 3, ["過度擬合", "過擬合", "overfitting"]],
  ["正規化", 2, ["正規化", "regularization", "正則化"]],
  ["檢索增強生成", 3, ["檢索增強生成", "retrieval augmented generation", "retrieval-augmented generation", "rag"]],
  ["間隔練習", 3, ["間隔練習", "間隔學習", "spaced repetition", "spaced practice"]],
  ["提取練習", 3, ["提取練習", "檢索練習", "主動回想", "retrieval practice", "active recall"]],
  ["最終一致性", 3, ["最終一致性", "eventual consistency"]],
  ["二分搜尋", 3, ["二分搜尋", "二分查找", "binary search"]],
];
const escape = value => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const concepts = definitions.map(([label, weight, aliases]) => ({ label, weight,
  patterns: aliases.map(alias => ({ alias, pattern: new RegExp((/^[a-z]/i.test(alias) ? "(?<![a-z])" : "") + escape(alias) + (/[a-z]$/i.test(alias) ? "(?![a-z])" : ""), "i") })) }));
export function graphConcepts(text) {
  const value = String(text || "");
  return concepts.flatMap(({ label, weight, patterns }) => {
    for (const { pattern } of patterns) {
      const match = pattern.exec(value);
      if (match) return [{ label, weight, term: match[0], index: match.index }];
    }
    if (label === "槓鈴離架") {
      // 起槓 also means starting a deadlift; use it as an unrack synonym only in bench context.
      const heading = value.includes(" · ") ? value.split(" · ")[0] : value.slice(0, 80);
      const benchHeading = /臥推|bench[ -]?press/i.test(heading) && !/硬舉|深蹲|deadlift|squat/i.test(heading);
      for (const match of value.matchAll(/起槓/g)) {
        const nearby = value.slice(Math.max(0, match.index - 35), match.index + 35);
        if ((benchHeading || /臥推|bench[ -]?press/i.test(nearby)) && !/硬舉|deadlift/i.test(nearby))
          return [{ label, weight, term: match[0], index: match.index }];
      }
    }
    return [];
  });
}
export function graphPlainText(value) {
  return String(value || "").replace(/```[^\n]*\n[\s\S]*?```|~~~[^\n]*\n[\s\S]*?~~~/g, " ")
    .replace(/`[^`\n]*`/g, " ")
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/!?\[([^\]]*)\]\([^\n)]*\)/g, "$1")
    .replace(/<[^>]*>/g, " ").replace(/https?:\/\/\S+/g, " ")
    .replace(/(?:^|\s)\/[^\s]+\.(?:png|jpe?g|webp|gif|svg|css|js)(?:[?#][^\s]*)?/gi, " ")
    .replace(/\s+/g, " ").trim();
}
function databasePassages(content) {
  if (!Array.isArray(content?.properties) || !Array.isArray(content?.rows)) return [];
  return content.rows.flatMap(row => {
    const lines = content.properties.flatMap(property => {
      if (property.type === "button") return [];
      // Canonical cells live on the row. Imported structured rows can retain
      // their cells in values; neither shape is rewritten while reading.
      const value = Object.hasOwn(row, property.id) ? row[property.id] : row.values?.[property.id];
      if (value == null || value === "") return [];
      const text = formulaText(value).replace(/\s+/g, " ").trim();
      return text ? [String(property.name || property.id) + "：" + text] : [];
    });
    return lines.length ? [{ text: lines.join("\n"), heading: formulaText(row.title), preserveLines: true }] : [];
  });
}
export function graphNoteText(kind, content, fallback = "") {
  if (kind === "database") return graphPlainText(databasePassages(content).map(passage => passage.text).join("\n"));
  if (kind === "html") {
    const file = content?.files?.[content.entry || "index.html"];
    return graphPlainText(typeof file === "string" ? file : fallback);
  }
  return graphPlainText(fallback);
}
function inlineText(value) {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.map(inlineText).join("");
  return value?.text || inlineText(value?.content || "");
}
/** Preserve paragraphs and their section instead of treating navigation labels as prose. */
export function graphNotePassages(kind, content) {
  if (kind === "database") return databasePassages(content);
  if (kind !== "document" || !Array.isArray(content?.blocks)) return undefined;
  const passages = [];
  const visit = (blocks, parents = []) => {
    let headings = [...parents];
    for (const block of blocks) {
      const text = graphPlainText(inlineText(block.content));
      if (block.type === "heading") {
        const level = Number(block.props?.level) || 1;
        headings = headings.filter(heading => heading.level < level);
        if (text) headings.push({ level, text });
      } else if (text && !["codeBlock", "code", "tableOfContents"].includes(block.type)) {
        const parts = Array.isArray(block.content) ? block.content : [];
        const navigation = parts.some(part => part.type === "link") && parts.every(part =>
          part.type === "link" ? /(?:^#|[?&]block=)/.test(part.href || "") : !inlineText(part).trim());
        if (!navigation) passages.push({ text, heading: headings.map(heading => heading.text).join(" / ") });
      }
      if (Array.isArray(block.children)) visit(block.children, headings);
    }
  };
  visit(content.blocks);
  return passages;
}
const sentenceSegmenter = new Intl.Segmenter("zh-Hant", { granularity: "sentence" });
export function graphExcerpt(value, terms, passages) {
  const needles = terms.map(term => String(term).toLocaleLowerCase()).filter(Boolean);
  const candidates = (passages ?? [{ text: graphPlainText(value), heading: "" }]).map((passage, index) => {
    const text = passage.preserveLines ? passage.text : graphPlainText(passage.text);
    const lower = text.toLocaleLowerCase(), heading = passage.heading.toLocaleLowerCase();
    const matches = needles.map(term => lower.includes(term)), headingMatch = needles.some(term => heading.includes(term));
    const score = (matches[0] ? 10 : 0) + matches.slice(1).filter(Boolean).length * 4 +
      needles.reduce((sum, term, at) => sum + (heading.includes(term) ? at === 0 ? 2 : 8 : 0), 0) +
      (/[。.!?！？]/.test(text) ? 1 : 0);
    return { text, lower, index, score, matches, headingMatch };
  }).filter(candidate => candidate.text && (!needles.length || candidate.matches.some(Boolean) || candidate.headingMatch))
    .sort((a, b) => b.score - a.score || a.index - b.index);
  const chosen = candidates[0];
  if (!chosen) return "";
  const { text, lower } = chosen;
  if (text.length <= 240) return text;
  const at = needles.map(term => lower.indexOf(term)).find(index => index >= 0) ?? 0;
  const sentences = [...sentenceSegmenter.segment(text)];
  let selected = sentences.findIndex(sentence => sentence.index + sentence.segment.length > at);
  if (selected < 0) selected = 0;
  let start = sentences[selected].index, end = start + sentences[selected].segment.length;
  if (end - start > 240) { start = Math.max(start, at - 50); end = Math.min(end, start + 240); }
  else if (sentences[selected + 1] && end + sentences[selected + 1].segment.length - start <= 240) end += sentences[selected + 1].segment.length;
  return (start ? "…" : "") + text.slice(start, end).trim() + (end < text.length ? "…" : "");
}
