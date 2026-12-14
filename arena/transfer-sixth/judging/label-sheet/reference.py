"""Independent calculations for the sixth study; no application code imports."""
from pathlib import Path
from decimal import Decimal
from math import cos,sin,radians
import csv,json
BASE=Path(__file__).resolve().parent
def ticks(value):
    if value in ("",None):return None
    minutes,seconds=str(value).split(":")
    t=Decimal(minutes)*6000+Decimal(seconds)*100
    if t!=int(t):raise ValueError("Clock precision exceeds hundredths")
    return int(t)
def heat_assignment(entries):
    result={}
    for event in sorted({x["event_id"] for x in entries}):
        group=[x for x in entries if x["event_id"]==event and x.get("status","entered")!="scratched"]
        group.sort(key=lambda x:(ticks(x["seed_time"]) is None,ticks(x["seed_time"]) or 0,x["entry_id"]))
        count=(len(group)+5)//6
        for i,entry in enumerate(group):
            result[entry["entry_id"]]={"event":event,"heat":count-i//6,"lane":[3,4,2,5,1,6][i%6],"ticks":ticks(entry["seed_time"])}
    return result
def corners(item):
    cx,cy=item["x"]+item["width"]/2,item["y"]+item["height"]/2
    a=radians(item["rotation"]);c,s=cos(a),sin(a)
    return [(cx+c*x-s*y,cy+s*x+c*y) for x,y in [
      (-item["width"]/2,-item["height"]/2),(item["width"]/2,-item["height"]/2),
      (item["width"]/2,item["height"]/2),(-item["width"]/2,item["height"]/2)]]
def cross(a,b,p):return (b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])
def intersection(subject,clip):
    points=subject[:]
    for a,b in zip(clip,clip[1:]+clip[:1]):
        old=points;points=[]
        if not old:break
        prev=old[-1];fp=cross(a,b,prev)
        for current in old:
            fc=cross(a,b,current)
            if (fc>=0)!=(fp>=0):
                k=fp/(fp-fc)
                points.append((prev[0]+k*(current[0]-prev[0]),prev[1]+k*(current[1]-prev[1])))
            if fc>=0:points.append(current)
            prev,fp=current,fc
    if len(points)<3:return 0.0
    return abs(sum(a[0]*b[1]-a[1]*b[0] for a,b in zip(points,points[1:]+points[:1])))/2
def label_geometry(project):
    result={}
    for page in project["pages"]:
        shapes=page["stickers"];polys=[corners(x) for x in shapes];rows={}
        for i,item in enumerate(shapes):
            rows[item["id"]]={"corners":polys[i],
                "outside":any(x<5-1e-7 or x>205+1e-7 or y<5-1e-7 or y>292+1e-7 for x,y in polys[i]),
                "overlap":[other["id"] for j,other in enumerate(shapes) if i!=j and intersection(polys[i],polys[j])>1e-7]}
        result[page["id"]]=rows
    return result
def expected():
    with (BASE.parent/"inputs/heat-sheet/entries.csv").open(newline="") as f:entries=list(csv.DictReader(f))
    changed=json.loads(json.dumps(entries))
    for row in changed:
        if row["entry_id"]=="E50-S007":row["seed_time"]="00:31.86"
    label=json.loads((BASE/"label-project.json").read_text())
    moved=json.loads(json.dumps(label));moved["pages"][0]["stickers"][1]["x"]=90
    changed_label=json.loads(json.dumps(moved));target=changed_label["pages"][0]["stickers"][3]
    target.update(rotation=35,width=44.5,height=23.25)
    main_entries=json.loads(json.dumps(changed))
    main_assignment=heat_assignment(entries)
    for row in main_entries:
        if row["entry_id"]=="E50-S001":row["status"]="scratched"
        if row["entry_id"]=="E100-S001":row["seed_time"]="01:12.31"
        main_assignment[row["entry_id"]]["ticks"]=ticks(row["seed_time"])
    first,second=main_assignment["E50-S003"],main_assignment["E50-S011"]
    first["heat"],second["heat"]=second["heat"],first["heat"]
    first["lane"],second["lane"]=second["lane"],first["lane"]
    main_assignment["E50-S001"]["status"]="scratched"
    y85=json.loads(json.dumps(changed_label));y85["pages"][0]["stickers"][3]["y"]=85
    x72=json.loads(json.dumps(changed_label));x72["pages"][0]["stickers"][3]["x"]=72
    return {"heat":{"original":heat_assignment(entries),"explicitReseedAfterCorrection":heat_assignment(changed),
      "continuedMeet":{"entries":main_entries,"assignments":main_assignment}},
      "label":{"original":label_geometry(label),"afterMove":label_geometry(moved),"afterShape":label_geometry(changed_label),"afterY85":label_geometry(y85),"afterX72":label_geometry(x72),"finalProject":changed_label},
      "graph":{"nodes":["start","east","west","archive","north","publish","standby"],
       "edges":[["start","east"],["start","west"],["east","archive"],["east","north"],["archive","east"],["archive","publish"],["west","archive"],["north","publish"],["standby","west"]],
       "eastIncoming":["start","archive"],"eastOutgoing":["archive","north"],
       "eastNote":'Draft, "北場"\n先核對兩條回路',"westNote":"West review; separate record."}}
if __name__=="__main__":print(json.dumps(expected(),ensure_ascii=False,indent=2))
