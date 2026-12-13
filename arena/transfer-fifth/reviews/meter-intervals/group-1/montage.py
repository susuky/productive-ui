from pathlib import Path
from PIL import Image
here=Path(__file__).resolve().parent
for alias in ['Z16','Z24','Z12','Z08']:
  for size in ['1440x900','390x640','320x480']:
    frames=sorted((here.parents[1]/'visual'/alias/size).glob('*.png'))
    w,h=map(int,size.split('x'))
    n=3 if w<1000 else 1
    for start in range(0,6,n*2):
      canvas=Image.new('RGB',((w+3)*n,2*h+3),'#24292D')
      for i,frame in enumerate(frames[start:start+2*n]):
        canvas.paste(Image.open(frame),((i%n)*(w+3),(i//n)*(h+3)))
      (here/'sheets').mkdir(exist_ok=True)
      canvas.save(here/'sheets'/f'{alias}-{size}-{start}.png')
