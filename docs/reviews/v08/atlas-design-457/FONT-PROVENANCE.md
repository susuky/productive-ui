# Existing font assets included for rebuild

Both source overlays contain these unchanged files under apps/web/public/fonts:

- SairaCondensed-SemiBold.ttf — existing Atlas Display face
- AlbertSans.ttf — existing Atlas Sans face
- sairacondensed-OFL.txt
- albertsans-OFL.txt

They were copied from .artifacts/actual-refinement-447/next/atlas-dist/fonts. The complete frozen447 source did not contain public/fonts; its existing font declarations already referred to these filenames. Adding those exact assets to the isolated source makes an ordinary Vite rebuild reproduce the fonts used by the rendered evidence. The accompanying original license texts are included in each overlay. No new font family was downloaded or substituted.
