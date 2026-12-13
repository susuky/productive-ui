from PIL import Image
import csv
from pathlib import Path
def records(path):
 with open(path,encoding='utf-8-sig',newline='') as f:return list(csv.DictReader(f))
sheet=Image.new('RGB',(1300,480),'#dbe3ed')
for i,a in enumerate(['Q20','Q23','Q17','Q24']):
 sheet.paste(Image.open(f'mobile/{a}-longTeam.png'),(325*i,0))
 if a in ['Q17','Q24']:
  download=records('extra/'+a+'-original.csv')
  actual=(len(download),download==records(Path(__file__).resolve().parents[2]/'original/entries.csv'))
  Path('extra/'+a+'-original.log').write_text('解析報名數與原始 CSV 內容一致性 '+str(actual)+'\n')
  print(a,actual)
sheet.save('mobile/long-team.png')
