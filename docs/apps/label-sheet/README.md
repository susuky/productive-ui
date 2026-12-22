# Label Sheet

Print inventory bin labels from a spreadsheet. Each row has an item name, an optional code and its own copy count. Choose the first unused slot to keep using a partial sheet.

[Open the editor](https://susuky.github.io/productive-ui/apps/label-sheet/) · [Field-kit CSV](field-kit.csv) · [Actual two-sheet PDF](field-kit.pdf) · [Checks and screenshots](evidence.md) · [繁體中文](README.zh-TW.md)

## Print the field kit

The built-in list has six items and 26 labels. A4 holds 24 labels: the first page ends with one spare-fuse label (PS-01); the second contains the other two. Edit the sample, or use **Import CSV** to replace it with a file. **Undo import** restores the previous list until your next text edit.

Paste from a spreadsheet, import UTF-8 CSV/TSV, or type one name per line. Without headers the columns are **Name, Code, Qty**. A blank quantity means one copy. Wrap names containing commas in double quotes. With headers you can omit or reorder columns, for example:

```csv
Name,Qty
"Clips, narrow",2
Spare bulbs,1
```

The editor accepts up to 1,000 labels per batch, names up to 72 characters and codes up to 32. If a row is invalid, use **Go to row** to fix it before printing. Your list, sheet settings and current page stay in this browser. **Export list** downloads an editable CSV.

## Paper and handoff

| Plain-paper cut grid | Label size | Slots |
| --- | --- | --- |
| A4, 210 × 297 mm | 64 × 33 mm | 3 across × 8 down |
| US Letter, 215.9 × 279.4 mm | 94 × 46 mm | 2 across × 5 down |

Count slots across, then down. Set **First available slot** to 23 on A4 to use only its last two positions before continuing on fresh sheets. The printout leaves skipped positions blank. Dashed outlines on filled positions are cutting guides.

**Print sheets** prints the entire batch. **Download print file** saves one self-contained HTML file with all pages and no external fonts or assets. Open that file on another computer and print at actual size (100%), with the selected paper size, zero margins and no browser headers or footers. These are custom cut grids, not commercial sticker-stock templates.

On a phone, **Edit list** and **Preview sheets** switch between the inputs and the print layout. After the first online visit, the editor can reopen offline in the same browser. To run a local copy, serve the repository's `docs` directory and open `/apps/label-sheet/`. [MIT license](../../../LICENSE).
