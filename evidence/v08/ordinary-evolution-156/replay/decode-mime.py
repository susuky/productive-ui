from pathlib import Path
from email import policy
from email.parser import BytesParser
import json,sys
for item in sys.argv[1:]:
 p=Path(item);raw=p.read_bytes();message=BytesParser(policy=policy.default).parsebytes(raw)
 text=next(x for x in message.walk() if x.get_content_type()=='text/plain')
 attachment=next(x for x in message.iter_attachments() if x.get_content_type()=='application/json')
 txt=text.get_payload(decode=True);native=attachment.get_payload(decode=True)
 text_path=p.with_name(p.stem+'-decoded-text.txt');native_path=p.with_name(p.stem+'-native-attachment.json')
 text_path.write_bytes(txt);native_path.write_bytes(native)
 saved=p.with_suffix('.json').read_bytes();saved_txt=p.with_suffix('.txt').read_bytes()
 report={'message':str(p),'messageBytes':len(raw),'headers':{k:str(v) for k,v in message.items()},'filename':attachment.get_filename(),'decodedTextBytes':len(txt),'nativeAttachmentBytes':len(native),'nativeAttachmentPath':str(native_path),'allNativeFieldsEqual':json.loads(native)==json.loads(saved),'nativeAttachmentBytesEqual':native==saved,'textBytesEqual':txt==saved_txt}
 p.with_name(p.stem+'-mime.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
 print(json.dumps(report,ensure_ascii=False))
