import base64
from PIL import Image

def differences(a,b,path="$"):
 if type(a)!=type(b):return [{"path":path,"before":a,"after":b}]
 if isinstance(a,dict):
  out=[]
  for key in list(a)+[key for key in b if key not in a]:
   if key not in a:out.append({"path":path+"."+key,"added":b[key]})
   elif key not in b:out.append({"path":path+"."+key,"removed":a[key]})
   else:out+=differences(a[key],b[key],path+"."+key)
  return out
 if isinstance(a,list):
  out=[]
  for i in range(max(len(a),len(b))):
   if i>=len(a):out.append({"path":path+"["+str(i)+"]","added":b[i]})
   elif i>=len(b):out.append({"path":path+"["+str(i)+"]","removed":a[i]})
   else:out+=differences(a[i],b[i],path+"["+str(i)+"]")
  return out
 return [] if a==b else [{"path":path,"before":a,"after":b}]
def compare(a,b,name,expected=("$.exportedAt",)):
 av=a.read_bytes();bv=b.read_bytes();diff=differences(json.loads(av),json.loads(bv))
 report={"before":str(a),"after":str(b),"beforeBytes":len(av),"afterBytes":len(bv),"rawBytesEqual":av==bv,"differences":diff,"expectedNaturalMetadata":list(expected),"pass":all(d["path"] in expected for d in diff)}
 dump("raw/"+name+"-full-comparison.json",report)
 log(name+"-comparison",{"pass":report["pass"],"differencePaths":[d["path"] for d in diff],"rawBytesEqual":av==bv})
 return report
def walk_media(v,path="$"):
 if isinstance(v,dict):
  if "dataURL" in v and "id" in v:yield path,v
  for key,child in v.items():yield from walk_media(child,path+"."+key)
 elif isinstance(v,list):
  for index,child in enumerate(v):yield from walk_media(child,path+"["+str(index)+"]")
def audit_media(path,name):
 source={file.name:file for file in media};results=[]
 for at,item in walk_media(json.loads(path.read_text())):
  original=source[item["name"]];data=base64.b64decode(item["dataURL"].split(",",1)[1]);width,height=Image.open(original).size
  record={"path":at,"id":item["id"],"name":item["name"],"type":item["type"],"size":item["size"],"lastModified":item["lastModified"],"sourceLastModified":int(original.stat().st_mtime*1000),"width":item["width"],"height":item["height"],"decodedBytes":len(data),"originalBytes":original.stat().st_size,"originalBytesEqual":data==original.read_bytes(),"lastModifiedEqual":item["lastModified"]==int(original.stat().st_mtime*1000),"nameEqual":item["name"]==original.name,"mimeEqual":item["type"]=="image/png","sizeEqual":item["size"]==original.stat().st_size,"dimensionsEqual":[item["width"],item["height"]]==[width,height]}
  results.append(record)
 report={"nativeExport":str(path),"media":results,"allOriginalBytesEqual":bool(results) and all(row["originalBytesEqual"] for row in results),"allMetadataEqual":all(row["lastModifiedEqual"] and row["nameEqual"] and row["mimeEqual"] and row["sizeEqual"] and row["dimensionsEqual"] for row in results)}
 dump("raw/"+name+"-media.json",report);log(name+"-media",{"occurrences":len(results),"bytesEqual":report["allOriginalBytesEqual"],"metadataEqual":report["allMetadataEqual"]});return report
