from pathlib import Path
from email import policy
from email.parser import BytesParser
import json
root=Path('evidence/v08/ordinary-evolution-109')
results=[]
for label in ['final','cold-offline']:
 msg=BytesParser(policy=policy.default).parsebytes((root/f'photography-{label}-inquiry.eml').read_bytes())
 text=next(p.get_payload(decode=True).decode('utf-8') for p in msg.walk() if p.get_content_type()=='text/plain')
 attachment=next(p.get_payload(decode=True).decode('utf-8') for p in msg.walk() if p.get_content_type()=='application/json')
 (root/f'photography-{label}-eml-body.txt').write_text(text)
 (root/f'photography-{label}-eml-attachment.json').write_text(attachment)
 plain=(root/f'photography-{label}-inquiry.txt').read_text()
 data=json.loads(attachment)
 results.append({'label':label,'to':str(msg['To']),'subject':str(msg['Subject']),'bodyEqualsTXT':text.replace('\r\n','\n')==plain.replace('\r\n','\n'),'bodyLength':len(text),'notesLength':len(data['notes']),'references':data['references'],'studio':data['studio']})
(root/'eml-decoded-checks.json').write_text(json.dumps(results,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(results,ensure_ascii=False))
