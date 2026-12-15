# Independent review of Work and Fairshare

**Final decision — pass for the reviewed tasks.** The phone layouts now keep the full receipt value and the payment total readable. All 12 keyboard return points were visible. The three previously missed searches now find Fairshare. [See the final observations](#final-recheck).

**First decision — fix Fairshare's off-screen keyboard focus.** The bill, repayments, pasted text and portable receipt were correct. Three actions returned keyboard focus below the visible page in the short-phone test.

## First reproducible failure

Open Fairshare in Chromium at 320 × 480 or 390 × 640. Use the skill's `enlargeText(2)` including the root, with the dialog content enlarged before submitting. Use Tab and Enter to create a TWD receipt called 小酌 with 阿青 and 小雨, add 飲料 at 360, then apply a 40 discount. I inspected the active control after 550 ms, before applying any further text enlargement. It matched `:focus-visible` at each stop, yet its rectangle was entirely below the screen.

| Action | Active control | 320 × 480 top–bottom, px | 390 × 640 top–bottom, px |
| --- | --- | --- | --- |
| Start receipt | + Add item | 659–743 | 647–732 |
| Add item | + Add item | 645–730 | 732–816 |
| Apply discount | Discount | 730–937 | 784–905 |

At each stop the next Tab moved to a different control. Shift+Tab brought the original control into view. The same two-person keyboard sequence with the root held fixed kept the midpoint of each control on screen. The three-person touch sequence also put focus outside the viewport with root enlargement. Keep the current focus targets and reveal them after each dialog closes.

[After creating the receipt](focus-start.png) · [After applying the discount](focus-discount.png) · [After Tab then Shift+Tab](focus-recovered.png)

A separate readability issue appeared at 320 × 480 with root enlargement. The [payment dialog](payment-total.png) showed NT$1,440.0 at its bottom edge, with the [last zero on the next line](payment-scroll.png) when scrolled. The numeric amount was preserved. The narrow Discount label also broke across three lines.

## Checks that worked

I entered a separate 週五火鍋 receipt in TWD. 阿靖, 小白 and 明哲 shared a 1,200 base. Only the first two shared 400 of beef. With a 160 discount, their shares were 540, 540 and 360. The first two paid 800 and 640. I used desktop keyboard controls at 1360 × 800 and touch at both phone sizes with 200% text, once with the root enlarged and once with it fixed.

Copy retained visible focus and the two amounts before and after its label changed. I scrolled to read both transfers and pasted into a separate plain textarea. The output in all five runs was

```text
週五火鍋 · TWD NT$1,440.00
明哲 pays 阿靖 NT$260.00
明哲 pays 小白 NT$100.00
```

Adding 明哲 to the beef by mistake changed the transfers to 320 and 160. Undo restored 260 and 100. Reload and JSON transfer to a clean browser context followed by another reload preserved the corrected result. [Before Copy](copy-before.png) · [After Copy](copy-after.png) · [Second transfer](copy-second.png) · [Downloaded receipt](hotpot.json)

## Finding both apps

At 390 × 640, 手機分帳工具 and 背單字工具 returned Fairshare and Recall respectively. 分帳, 餐費, split the bill, bill splitter and split expenses also found Fairshare. 單字卡, 複習單字, 記單字, vocabulary, flashcards, spaced repetition and csv flashcards found Recall. The first search for 聚餐分錢 returned nothing. 均攤 and AA制 also missed. These are useful additions for Taiwanese visitors.

An unrelated search, 獨輪車, returned zero projects. Show all projects restored 24. Filters required opening the mobile disclosure. With it expanded, the format picker covered the center of the first result image. Closing Filters allowed entry. Under Use now plus Price & split or Learn & practice, opening each result and returning preserved the search, filters and matching project.

## Keyboard recheck after the focus change

I repeated the same 小酌 inputs and keyboard sequence, including the 550 ms observation before pressing another key. All 12 focus targets were now visible and matched `:focus-visible`. At 320 × 480 with root enlargement, the control rectangles were 198–282, 197–282 and 137–344 px. At 390 × 640 they were 278–363, 278–362 and 260–381 px. I could see where the next key would act immediately after [creating the receipt](visible-start.png) and [adding the item](visible-item.png).

## Checking the payment and discount changes

The first layout revision fit the [full payment amount](payment-fitted.png) in the dialog across all four phone settings. The same keyboard checks passed. However, at 320 × 480 [Discount overlapped −NT$160.00](discount-overlap.png). With the root enlarged the text spanned x=39–181, y=196–240 px and the amount spanned x=91–281, y=217–261 px. The smaller NT$40 example reproduced it. At 390 × 640 the [receipt total](receipt-wrap.png) also put its final zero on a line by itself. The five full receipt runs still returned the expected transfers, pasted text and imported data.

## Final recheck

I reopened the exported three-person receipt in four new browser contexts. In each phone configuration, Discount and −NT$160.00 occupied separate lines with 6–13 px between the rendered text rectangles. NT$1,440.00 occupied one line on both the receipt and the payment dialog. The two repayment amounts and names stayed in bounds through Copy and Copied. See the final receipt at [320 × 480](fitted-receipt.png) and [390 × 640](fitted-receipt-390.png).

I repeated the original two-person keyboard route after the final layout change. All three focus targets remained visible in every phone configuration. The [NT$40 discount](visible-discount.png) also cleared its label. Touch and keyboard have different scroll behavior. A tap can preserve the current scroll position when a dialog closes, leaving the next control farther down the page. I could continue by scrolling. Keyboard submission brought the active control into view automatically.

Back in Work at 390 × 640, 聚餐分錢, 均攤, AA制 and 手機分帳工具 each returned only Fairshare. 背單字工具 returned only Recall. 獨輪車 returned zero results and resetting restored all 24 projects.
