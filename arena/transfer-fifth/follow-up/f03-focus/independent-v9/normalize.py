from pathlib import Path
p=Path('compare.py')
s=p.read_text()
s=s.replace("    out=[]", """    def pathPoints(v):
        # Only the fixture's M/L/Z triangular path. Compare its absolute vertices.
        x=y=0
        out=[]
        for i in range(0,len(v)-1,3):
            command,dx,dy=v[i:i+3]
            if command not in ['M','m','L','l']:return v
            x,y=(x+dx,y+dy) if command.islower() else (dx,dy)
            out.append([x,y])
        if v[-1] in ('Z','z'):
            if out[0]!=out[-1]:out.append(out[0])
            return out
        return v
    out=[]""")
s=s.replace("                row.append([k,numeric(value)])","                if k=='d':value=pathPoints(value)\n                row.append([k,numeric(value)])")
s=s.replace("'stroke','font-size'","'stroke','stroke-width','font-family','font-size'")
p.write_text(s)
