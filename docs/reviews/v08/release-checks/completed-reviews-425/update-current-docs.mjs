import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../../../..');
const replaceSection=(text,heading,next,replacement)=>{const a=text.indexOf(heading),b=text.indexOf(next,a+heading.length);if(a<0||b<0)throw new Error('Section not found: '+heading);return text.slice(0,a)+replacement+'\n\n'+text.slice(b);};
const englishWork=`## Improve the product through use

**Training Atlas 414:** the current workout becomes one ordered training sheet, with actual weights and recent sessions close at hand. At 320px with 200% text, the Plan editor's usable height grows from **49px to 642px**. The complete 379-record input continues into 383 records, retaining all seven media entries and the twelve remaining drafts. [Matched before/after](docs/reviews/v08/actual-refinement-414/REPORT.md) · [Build and run](docs/reviews/v08/actual-refinement-414/PORTABLE.md).

**Kanso 419 — one ordinary request:** an independent builder received frozen Skill 416 and a running product, chose between two rendered compositions, and built the Index reading/editing experience. The final complete workspace has **37 notes, 142 versions and 25 attachments**, including the original unfinished draft, and was continued in a genuinely empty recipient. [Exact task, source and complete work](docs/reviews/v08/novice-builder-419/REVIEWER-START.md).

**Kanso 415:** native alias selection, compact phone writing and a clear page margin were operated with full original work. Its independent reviewer continued **41 notes, 156 versions and 25 attachments** and retained every original note/version payload. [Actual changes](docs/reviews/v08/actual-refinement-415/RESULTS.md) · [Independent 420 judgment](docs/reviews/v08/kanso-cold-420/PRODUCT-VERDICT.md).

**Cue Desk 411:** a continuous running order keeps the current cue and its neighbors visible; a short-phone editor retains its working space. The independent reviewer continued **10 shows, 32 cues, 133 history records and three drafts**. [Complete candidate](docs/reviews/v08/actual-refinement-411/REVIEWER-START.md) · [Actual work and verdict](docs/reviews/v08/cue-cold-418/PRODUCT-VERDICT.md).

[Earlier complete products and original outcomes](docs/reviews/v08/README.md).
`;
const englishReviews=`## Independent reviews

Reviewers seal their own criteria and first impressions, operate complete work, and retain their original failures and scores. Product judgments precede Skill/source assessment.

| Exact reviewed product | Original score | Daily use | World-class judgment |
| --- | ---: | --- | --- |
| [Atlas 408 · review 412](docs/reviews/v08/atlas-cold-412/03-product-verdict-sealed.md) | 88.5/100 | Yes | No |
| [Kanso 415 · review 420](docs/reviews/v08/kanso-cold-420/PRODUCT-VERDICT.md) | 8.715/10 | Yes | No |
| [Cue 411 · review 418](docs/reviews/v08/cue-cold-418/PRODUCT-VERDICT.md) | 8.73/10 | Yes | No |

The [fixed 60-file Skill 416](docs/reviews/v08/skill-refinement-416/PUBLIC-PACKAGE.md) brings visual composition earlier and reduces the three main workflow texts by **33.1%**. Its [independent source assessment](docs/reviews/v08/cue-cold-418/SKILL-ADOPTION-VERDICT.md) is **8.70/10: install Yes, primary Yes, sole replacement of all nine No**. The ordinary-brief 419 output has its own exact source and evaluation record.

[Complete review register](docs/reviews/v08/README.md) · [Comparison method](https://susuky.github.io/productive-ui/compare/) · [Earlier release notes and judgments](https://github.com/susuky/productive-ui/blob/6f944d746259e372a84dd3e524f0833070272821/README.md).
`;
let en=fs.readFileSync(path.join(root,'README.md'),'utf8');
en=en.replace('docs/reviews/v08/skill-refinement-405/PUBLIC-PACKAGE.md','docs/reviews/v08/skill-refinement-416/PUBLIC-PACKAGE.md');
en=replaceSection(en,'## Improve the product through use','## Independent reviews',englishWork);
en=replaceSection(en,'## Independent reviews','## Work with existing sources',englishReviews);
fs.writeFileSync(path.join(root,'README.md'),en);

const zhWork=`## 目前可重播的產品

**Training Atlas 414：**當前訓練、實際重量與近期紀錄形成同一個工作畫面。320px、200% 文字下，課表的可用編輯高度由 **49px 增至 642px**。同一份 379 筆原始紀錄接續成 383 筆，保留七筆附件資訊與其餘十二份草稿。[完整前後對比](docs/reviews/v08/actual-refinement-414/REPORT.md) · [完整來源與啟動方式](docs/reviews/v08/actual-refinement-414/PORTABLE.md)。

**Kanso 419，一句普通需求：**獨立 builder 只接收固定 Skill 416 與既有產品，實際製作兩個不同構圖，選出 Index 閱讀與編輯版式。最後的完整工作區包含 **37 篇筆記、142 個版本、25 份附件及原本未完成的草稿**，並已交給真正空白的接收端繼續使用。[實際任務、完整來源與工作](docs/reviews/v08/novice-builder-419/REVIEWER-START.md)。

**Kanso 415：**原生別名選取、手機寫作工具列與清楚的文件邊界都有完整操作。獨立 reviewer 接續到 **41 篇筆記、156 個版本、25 份附件**，所有原始筆記與版本內容保留。[改動與量測](docs/reviews/v08/actual-refinement-415/RESULTS.md) · [420 原始判決](docs/reviews/v08/kanso-cold-420/PRODUCT-VERDICT.md)。

**Cue Desk 411：**連續的流程表保留目前 cue 與前後脈絡；短手機編輯器保留主要工作空間。獨立 reviewer 完成接續後，包含 **10 場演出、32 項 cue、133 筆歷史與三份草稿**。[完整候選](docs/reviews/v08/actual-refinement-411/REVIEWER-START.md) · [418 實際操作與判決](docs/reviews/v08/cue-cold-418/PRODUCT-VERDICT.md)。

[較早完整產品與原始結果](docs/reviews/v08/README.md)。
`;
const zhReviews=`## 獨立審查

Reviewer 先封存自己的標準與第一眼印象，操作完整工作，再評估 Skill 與來源。原始分數與失敗紀錄都保留在實際受測版本上。

| 實際受測產品 | 原始分數 | 日常使用 | 世界級判斷 |
| --- | ---: | --- | --- |
| [Atlas 408 · review 412](docs/reviews/v08/atlas-cold-412/03-product-verdict-sealed.md) | 88.5/100 | Yes | No |
| [Kanso 415 · review 420](docs/reviews/v08/kanso-cold-420/PRODUCT-VERDICT.md) | 8.715/10 | Yes | No |
| [Cue 411 · review 418](docs/reviews/v08/cue-cold-418/PRODUCT-VERDICT.md) | 8.73/10 | Yes | No |

固定 [Skill 416 完整套件](docs/reviews/v08/skill-refinement-416/PUBLIC-PACKAGE.md) 提前進行視覺構圖取捨，三份主要流程文字減少 **33.1%**。[418 獨立來源審查](docs/reviews/v08/cue-cold-418/SKILL-ADOPTION-VERDICT.md) 為 **8.70/10：安裝 Yes、主力 Yes、全面取代九套 No**。416 的普通需求產出 419 保留自己的完整來源與評估記錄。

[完整審查索引](docs/reviews/v08/README.md) · [比較方式](https://susuky.github.io/productive-ui/compare/) · [較早發布與原始分數](https://github.com/susuky/productive-ui/blob/6f944d746259e372a84dd3e524f0833070272821/README.zh-TW.md)。
`;
let zh=fs.readFileSync(path.join(root,'README.zh-TW.md'),'utf8');
const oldPackageStart=zh.indexOf('目前固定的 [Skill 405');const oldPackageEnd=zh.indexOf('\n\n## ',oldPackageStart);
if(oldPackageStart<0||oldPackageEnd<0)throw new Error('Traditional Chinese package paragraph not found');
zh=zh.slice(0,oldPackageStart)+'固定 [Skill 416 公開完整套件](docs/reviews/v08/skill-refinement-416/PUBLIC-PACKAGE.md) 為 **60 檔、702,207 B**。Agent 承擔一般設計決策，在大幅改版時先比較實際構圖，再依真實任務與改動選用對應工具。視覺方向、品牌素材、互動、無障礙、圖表、可編輯圖解與 Apple 平台都有對應入口。'+zh.slice(oldPackageEnd);
zh=replaceSection(zh,'## 目前可重播的產品','## 獨立審查',zhWork);
zh=replaceSection(zh,'## 獨立審查','## 使用既有來源',zhReviews);
fs.writeFileSync(path.join(root,'README.zh-TW.md'),zh);
console.log(JSON.stringify({updated:['README.md','README.zh-TW.md'],packageFiles:60,packageBytes:702207}));
