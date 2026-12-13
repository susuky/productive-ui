import csv,sys
with open('output/'+sys.argv[1]+'-csv.csv',encoding='utf-8-sig',newline='') as stream:
 rows=list(csv.reader(stream))
 assert len(rows)==7
 assert rows[0]==['id','name','x','y','note','done']
 assert rows[4]==['stand-b','A-"12",二','353.123456789','423.051','檢查 "電源",插座\n 燈號 📷 ','true']
 assert rows[3]==['stand-a','A-12','350.125','420.875','電源在桌下','false']
 assert all(len(row)==6 for row in rows)
 print("PASS CSV row count, headers, quoted fields, commas, multilingual text, decimals and multiline notes")
