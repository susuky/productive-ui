from pathlib import Path
import gi, sys
gi.require_version("Rsvg","2.0")
from gi.repository import Rsvg
root=Path(__file__).resolve().parent
for name in sys.argv[1:] or ['work-01','output-01']:
 for f in (root/name).glob('*/*/*.svg'):
  handle=Rsvg.Handle.new_from_file(str(f))
  handle.set_dpi(96)
  pixels=handle.get_pixbuf()
  pixels.savev(str(f.with_suffix('.rsvg.png')),'png',[],[])
