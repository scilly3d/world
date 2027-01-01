"""The Garrison walls, St Mary's: lines, heights and breadths off the 1 m laser survey.

usage: garrison_walls.py DTM.tif DSM.tif   (5 s; then `node tools/scenery/own.mjs`)   writes src/scenery/made/garrisonlines.js, which made/garrisonwalls.js draws,
and tools/scenery/own/zgarrisonwalls.json: the ground cut away to the foot of the walls, trees taken off them, the lawns in the redans. It keeps that file's `wallsGone`, the map's rows they stand for, which were picked by hand.
CORNERS: the corners of the outer face by eye on the survey, that face on the right as one goes along; each leg between two is then fitted to where the survey's surface drops away.
SPEC: style (STYLES in garrisonwalls.js); pieces: the (from, to) corners between which its courses run on, each cut into landmarks of about 31 m, so that only what is near is drawn stone by stone; ends: which ends of it all are seen; grown: legs where bushes stand against the face, so that it is taken from the bare ground;
cuts: {leg: metres along to each opening for a gun}, seen in photographs in the three redans and the two west of them, or dips as strong as those; spouts: {leg: [metres along, metres below the head]}, read off a photograph from the sea; bank: a wall that holds up the ground behind it; path: its head stands 1.2 m over the path inside, as photographs show.
"""
import json
import sys

import numpy as np
import rasterio
from rasterio.windows import Window

R = __file__.rsplit('tools/', 1)[0] if 'tools/' in __file__ else './'
OWN = R + 'tools/scenery/own/zgarrisonwalls.json'
LEAN = .17  # how far a face comes forward for each metre down, as `rampart` has it
X0, Z0 = -520, -840


def survey(f):
    with rasterio.open(f) as r:
        return (r.read(1, window=Window(X0 + 10000, Z0 + 10000, 690, 990)).astype(float) - 29) / 100


g, s = survey(sys.argv[1]), survey(sys.argv[2])
CORNERS = {
    'west': [[-482.4, -354.3], [-474.8, -285.4], [-489.8, -268.7], [-469.5, -257.6], [-441.3, -195.9]],
    'boscawen': [[-443.4, -192.6], [-448.4, -189.5], [-455.2, -174.2], [-446.9, -158.8], [-429.6, -156.9], [-421.7, -160.5]],
    'southwest': [[-422.5, -160.3], [-357.9, -103.3], [-364.9, -89.0], [-349.0, -80.4], [-340.5, -82.8], [-287.2, -15.6], [-288.1, 0.5], [-272.9, 5.5], [-228.6, 92.4], [-231.6, 101.2]],
    'south': [[-193.2, 118.6], [-187.4, 103.0], [-153.3, 71.9], [-144.2, 80.7], [-137.3, 70.0], [-118.7, 71.2], [-86.4, 71.1], [-78.9, 78.8], [-72.8, 69.5], [-20.4, 62.3], [-15.3, 73.1], [-6.4, 65.6], [45.7, 76.7]],
    'morning': [[46.1, 77.4], [56.3, 89.0], [63.4, 97.8], [80.5, 99.8], [92.1, 89.8]],
    'back': [[50.5, 76.8], [66, 74.6]],
    'east': [[50.6, 76.6], [48.6, 64.7], [58.1, 49.8], [50.1, 34.5], [78.0, -121.6], [84.8, -175.1], [95.2, -194], [97.6, -314.4], [97.2, -325.8], [105.3, -374.6], [107, -381.2]],
    'benham': [[107.0, -381.6], [116.6, -382.2], [122.6, -387.4], [120, -396.3], [115.4, -404.3], [103.1, -405.2], [100.8, -412.2], [89.3, -447.2]],
    'bastion': [[86.4, -610.9], [95.1, -612.1], [99.8, -626.8], [92.5, -633.9], [80.7, -633.5], [76.8, -645]],
    'gate': [[74.4, -654.7], [67.1, -683], [61.8, -696.4]],
    'well': [[63.2, -717.9], [62.4, -720.1], [47.3, -723.5], [43.5, -718.0], [-76.7, -802.4], [-83.5, -805.9]],
    'newman': [[-85, -807.5], [-84.4, -820.6], [-98.3, -831.3], [-109.5, -819.3], [-110.5, -803], [-109.6, -793.8], [-118.5, -789.6], [-130.3, -781], [-202.4, -737.4], [-220.3, -724.7], [-226.1, -727.3], [-232.7, -729.6], [-243.5, -722.9], [-269.9, -710.9]],
    'upper': [[-225.6, -151.3], [-222.1, -163.4]],
}
SPEC = {
 'west':dict(style='west',pieces=[(0,1),(1,3),(3,4)],cuts={0:[41.6,57.0],1:[6.1,13.8],2:[9.0,16.8],3:[13.7]},spouts={2:[[.4,1.67],[2.7,1.79],[4.2,1.74],[8.2,1.37],[11.4,1.36],[17.4,1.69]]},ends=(1,0)),
 'boscawen':dict(style='west',pieces=[(0,5)]),
 'southwest':dict(style='west',pieces=[(0,1),(1,4),(4,5),(5,7),(7,8),(8,9)],cuts={1:[9.2],2:[7.5,12.2],3:[4.9],5:[6.3],6:[10.8],8:[3.8]}),
 'south':dict(style='south',pieces=[(0,1),(1,2),(2,4),(4,6),(6,8),(8,9),(9,11),(11,12)],cuts={0:[5.7,10.7],2:[6.9],3:[7.6],6:[4.3],7:[6.5],9:[6.1],10:[5.9]},grown=[1,2,3,4,5,6,7,8,9,10,11]),
 'morning':dict(style='morning',pieces=[(0,4)],cuts={0:[9.2]},ends=(0,1)),
 'back':dict(style='south',pieces=[(0,1)],ends=(1,1)),
 'east':dict(style='east',pieces=[(0,3),(3,4),(4,6),(6,7),(7,10)],grown=range(10),path=True),
 'benham':dict(style='old',pieces=[(0,7)],grown=range(7),cuts={2:[4.6],3:[4.6],4:[6.2]}),
 'bastion':dict(style='gate',pieces=[(0,5)],grown=[0,1,2,3,4],cuts={1:[4.9],2:[3.3]},ends=(0,1)),
 'gate':dict(style='gate',pieces=[(0,2)],grown=[0,1],ends=(1,1)),
 'well':dict(style='old',pieces=[(0,3),(3,5)],grown=range(5),ends=(1,0)),
 'newman':dict(style='shore',pieces=[(0,7),(7,8),(8,13)],grown=range(13),bank=True,ends=(0,1)),
 'upper':dict(style='west',pieces=[(0,1)],ends=(1,1)),
}
GONE = json.load(open(OWN))['wallsGone']
rows = np.concatenate([np.array(r[1:]).reshape(-1, 5) / 10 for r in GONE])


def at(a,x,z):
    u=np.asarray(x)-X0-.5;v=np.asarray(z)-Z0-.5;i=np.floor(u).astype(int);j=np.floor(v).astype(int);p=u-i;q=v-j
    return (a[j,i]*(1-p)+a[j,i+1]*p)*(1-q)+(a[j+1,i]*(1-p)+a[j+1,i+1]*p)*q

O=np.arange(-5,5.01,.1)
def leg(A,B):
    A=np.array(A,float);B=np.array(B,float);L=np.hypot(*(B-A));t=(B-A)/L;n=np.array([-t[1],t[0]])
    S=np.arange(.5,L,.5);out=[]
    for u in S:
        P=A+t*u;x=P[0]+n[0]*O;z=P[1]+n[1]*O;d=at(s,x,z);e=at(g,x,z)
        k=(O>-3)&(O<1.5);top=d[k].max();ot=O[k][d[k].argmax()]
        foot=np.median(e[(O>2)&(O<3.2)]);ins=np.median(e[(O>-4.2)&(O<-3)])
        def cross(a,lo,hi,h,way):
            o=ot
            while lo<o<hi:
                v=np.interp(o,O,a)
                if v<h: return o
                o+=way*.05
            return np.nan
        face=cross(d,-4,3,(top+foot)/2,1);inner=cross(d,-5,3,(top+max(ins,foot))/2,-1)
        m=(e[(O>-3)&(O<0)].max()+foot)/2;gf=np.nan
        for o,v in zip(O,e):
            if o>-3 and v<m: gf=o;break
        out.append((u,top,foot,ins,face,inner,gf))
    return L,np.array(out)
def rob(u,v):
    k=~np.isnan(v);u,v=u[k],v[k]
    if len(u)<4: return None
    c=np.median(v);a=0.
    w=np.abs(v-c)<.7
    for _ in range(8):
        if w.sum()<4: break
        if u[w].max()-u[w].min()>6: a,c0=np.polyfit(u[w],v[w],1)
        else: a,c0=0,np.median(v[w])
        r=v-a*u-c0;w=np.abs(r)<max(.15,1.5*np.median(np.abs(r)))
        c=c0
    return a,c,float(np.std((v-a*u-c)[w])),w.mean()

def rowtop(x,z):
    d=np.hypot(rows[:,0]-x,rows[:,1]-z);k=np.argsort(d)[:3];return float(np.median(rows[k,2])) if d[k[0]]<5 else np.nan

med=lambda v,k:[float(np.median(v[max(0,i-k):i+k+1])) for i in range(len(v))]
def build(name):
    sp=SPEC[name];ch=[np.array(p,float) for p in CORNERS[name]];grown=set(sp.get('grown',[]));lines=[];info=[]
    for i,(A,B) in enumerate(zip(ch,ch[1:])):
        L,r=leg(A,B);t=(B-A)/L;n=np.array([-t[1],t[0]]);f=rob(r[:,0],r[:,4]);gg=rob(r[:,0],r[:,6]);inn=rob(r[:,0],r[:,5])
        H=np.median(r[:,1]-r[:,2])
        if i in grown or f is None:
            # where bushes hide the face it is taken from the bare ground, which on the open stretches lies .65 m inside it
            q=(gg[0],gg[1]+.65) if gg else (0,0)
            if f and i in(set(grown)) and name=='south' and f[2]<.13: q=(f[0],f[1]) if abs(f[1]-q[1])<.7 else q
        else: q=f[:2]
        if L<11: q=(0,q[1]+q[0]*L/2)
        lim=lambda v:max(-1.8,min(1.9,v));a,b=lim(q[1]),lim(q[1]+q[0]*L)
        h2=LEAN*min(H,4)/2
        P,Q=A+n*(a-h2),B+n*(b-h2);lines.append((P,Q))
        wd=np.nan
        if inn and f: wd=np.median((f[1]-h2*0+f[0]*r[:,0])-(inn[1]+inn[0]*r[:,0]))-h2
        info.append((L,r,wd,n,t))
    # corners: where neighbouring faces meet
    V=[lines[0][0]]
    for (P,Q),(S,T),c in zip(lines,lines[1:],ch[1:]):
        d,e=Q-P,T-S;k=d[0]*e[1]-d[1]*e[0]
        X=P+d*(((S-P)[0]*e[1]-(S-P)[1]*e[0])/k) if abs(k)/np.hypot(*d)/np.hypot(*e)>.12 else (Q+S)/2
        if np.hypot(*(X-c))>3.5: X=(Q+S)/2
        V.append(X)
    V.append(lines[-1][1]);out=[]
    for i,(A,B) in enumerate(zip(V,V[1:])):
        L=np.hypot(*(B-A));t=(B-A)/L;n=np.array([-t[1],t[0]]);N=max(1,round(L/(8 if L>25 else 5)));st=[]
        wide={'west':2.0,'south':1.75,'morning':2.9,'east':1.9,'old':1.9,'gate':1.9,'shore':1.3}[sp['style']]
        if i not in grown and not np.isnan(info[i][2]): wide=float(np.clip(info[i][2],1.3,3.2))
        for j in range(N+1):
            u=np.arange(max(.8,L*j/N-L/N/2),min(L-.8,L*j/N+L/N/2)+.01,.5)
            if len(u)==0: u=np.array([L/2])
            smp=lambda a,o:at(a,A[0]+t[0]*u[:,None]+n[0]*np.array(o),A[1]+t[1]*u[:,None]+n[1]*np.array(o))
            foot=float(np.median(smp(g,[1.6,2.1,2.6])));ins=float(np.median(smp(g,[-wide-.9,-wide-1.4])))
            if sp.get('bank'): ins=float(np.median(smp(g,[-wide-.3,-wide-.8])))
            P=A+t*L*j/N
            if sp.get('path'): top=ins+1.2
            elif i in grown and name!='south':
                top=np.nanmedian([rowtop(*(P+t*q)) for q in(-3,0,3)])
                if sp.get('bank'): top=max(top if not np.isnan(top) else 0,ins-.1); top=min(top,ins+.5)
            else: top=float(np.median(smp(s,np.arange(-wide+.3,-.2,.3)).max(1)))-.07
            st.append([P[0],P[1],top,foot,ins,wide])
        out.append(st)
    return V,out
def main():
    res,made=[],[]
    for name,sp in SPEC.items():
        V,legs=build(name);cuts=sp.get('cuts',{});ends=sp.get('ends',(0,0));np_=len(sp['pieces'])
        for k,pc in enumerate(sp['pieces']):
            a,b=pc[0],pc[1];line=[];cs=[];sq=[];S=0
            for i in range(a,b):
                st=legs[i]
                L=np.hypot(st[-1][0]-st[0][0],st[-1][1]-st[0][1]);L0=np.hypot(*(np.array(CORNERS[name][i+1],float)-np.array(CORNERS[name][i],float)))
                A0=np.array(CORNERS[name][i],float);t=(np.array(CORNERS[name][i+1],float)-A0)/L0;off=float((np.array(st[0][:2])-A0)@t)
                cs+=[round(S+c-off,2) for c in cuts.get(i,[])];sq+=[[round(S+c-off,2),d] for c,d in sp.get('spouts',{}).get(i,[])];S+=L
                if line: # a corner: the mean of both sides
                    line[-1]=[*st[0][:2],*[(p+q)/2 for p,q in zip(line[-1][2:],st[0][2:])]];line+=st[1:]
                else: line+=[list(q) for q in st]
            tp=med([q[2] for q in line],1)
            for q,v in zip(line,tp):q[2]=v
            made.append((name,sp,V,k,pc,a,b,line,cs,sq,ends,np_))
    # two pieces that meet have one height there; the higher one comes down to it in its last stride, as a photograph shows it does north of the first redan
    for (n0,*_,l0,_,_,_,_),(n1,*_,l1,_,_,_,_) in zip(made,made[1:]):
        if n0!=n1: continue
        h=min(l0[-1][2],l1[0][2])
        for l,e,i in((l0,-1,-2),(l1,0,1)):
            if l[e][2]>h+.15:
                A,B=np.array(l[e]),np.array(l[i]);d=np.hypot(*(B-A)[:2])
                if d>4: q=A+(B-A)*2.4/d;l.insert(-1 if e else 1,[float(v) for v in q])
            l[e][2]=h
        for c,f in((3,min),(4,lambda *v:sum(v)/2),(5,lambda *v:sum(v)/2)): l0[-1][c]=l1[0][c]=f(l0[-1][c],l1[0][c])
    for name,sp,V,k,pc,a,b,line,cs,sq,ends,np_ in made:
        X=np.concatenate([[0],np.cumsum([np.hypot(*np.subtract(v[:2],u[:2])) for u,v in zip(line,line[1:])])]);parts=max(1,round(X[-1]/31));m=len(line)-1;B=[0]
        for q in range(1,parts): # cut where no opening or spout is
            free=[j for j in range(B[-1]+1,m) if all(abs(X[j]-c)>1.6 for c in cs+[c for c,_ in sq])];B.append(min(free,key=lambda j:abs(X[j]-X[-1]*q/parts)))
        B.append(m);seed=11+sum(map(ord,name))%50+k*7
        for q,(i0,i1) in enumerate(zip(B,B[1:])):
            pre=line[i0-1][:2] if q else ([float(v) for v in V[a-1]] if a else None);post=line[i1+1][:2] if q<parts-1 else ([float(v) for v in V[b+1]] if b+1<len(V) else None)
            seg=line[i0:i1+1];mid=np.array([p[:2] for p in seg]);c=(mid.min(0)+mid.max(0))/2;here=lambda v:[w for w in v if X[i0]<=(w[0] if isinstance(w,list) else w)<=X[i1]]
            res.append(dict(name=f'{name}{k}'+('abcdef'[q] if parts>1 else ''),style=sp['style'],at=[round(float(v),1) for v in c],far=round(float(np.hypot(*(mid-c).T).max()),1),pre=pre and [round(v,2) for v in pre],post=post and [round(v,2) for v in post],**{'from':round(float(X[i0]),2)},seed=seed,ends=[bool(ends[0] and k==0 and q==0),bool(ends[1] and k==np_-1 and q==parts-1)],cuts=[float(c) for c in here(cs)],spouts=[[float(c),d] for c,d in here(sq)],line=[[round(float(v),2) for v in p] for p in seg]))
    return res

def inner(p,k=2):
    l=p['line'];pts=[p['pre'] or None]+[q[:2] for q in l]+[p['post'] or None];out=[]
    for i,q in enumerate(l):
        u=lambda a,b:(np.array(b)-a)/np.hypot(*(np.array(b)-a));a=u(pts[i],q[:2]) if pts[i] else u(q[:2],pts[i+2]);b=u(q[:2],pts[i+2]) if pts[i+2] else a
        m=np.array([-(a[1]+b[1]),a[0]+b[0]])/(1+a@b);x=np.array(q[:2])-m*q[5];out.append((x[0],q[2] if k==2 else q[4],x[1]))
    return np.array(out)

if __name__ == '__main__':
    L = r = main()
    js='// Made by tools/scenery/garrison_walls.py from the laser survey. Do not edit. Every piece of the Garrison walls along the head of its outer face, that face on the right: line: [x, z, head, ground outside, ground inside, breadth of its head]; from: how many metres of the same courses come before it; cuts: metres along, from there too, to the middle of each opening for a gun; pre, post: where the wall goes on beyond its ends.\nexport const PIECES = [\n'+''.join('  '+json.dumps({k:v for k,v in p.items() if k!='far'})+',\n' for p in r)+'];\n'
    js+='// The ground they stand on with a stride outside, where no bracken or flower grows: middle, which way it runs, half its length and half its breadth, as `stands` in close.js.\nexport const GROUND = [\n'
    for p in r:
        row=[]
        for a,b in zip(p['line'],p['line'][1:]):
            A,B=np.array(a[:2]),np.array(b[:2]);l=np.hypot(*(B-A));t=(B-A)/l;n=np.array([-t[1],t[0]]);o=.17*max(a[2]-a[3],b[2]-b[3])+1.0;i=-max(a[5],b[5])-.1;c=(A+B)/2+n*(o+i)/2
            row.append('{ x: %.2f, z: %.2f, u: [%.3f, %.3f], a: %.2f, b: %.2f }'%(*c,*t,l/2+.3,(o-i)/2))
        js+='  '+', '.join(row)+',\n'
    js+='];\n'
    open(R+'src/scenery/made/garrisonlines.js','w').write(js)
    feet=[]
    for p in L:
        P=np.array(p['line'])
        for a,b in zip(P,P[1:]):
            l=np.hypot(*(b-a)[:2]);t=(b-a)[:2]/l;n=np.array([-t[1],t[0]]);k=max(1,round(l/3))
            for i in range(k):
                q=a+(b-a)*i/k;r=a+(b-a)*(i+1)/k;m=(q+r)/2;e=.05 if 0<i<k-1 else .0
                o=lambda s,d:[round(float(v),2) for v in s[:2]+n*d]
                lean=.17*(m[2]-m[3]);feet.append(dict(floor=round(float(m[3]),2),ring=[o(q,-.9),o(r,-.9),o(r,lean+1.5),o(q,lean+1.5)]))
    feet[0]['for']='under the outer face of the walls and a stride out from it: the survey, in squares of a metre, draws a slope there and not a wall'
    d=dict(**{'from':'The Garrison walls, St Mary\'s (made/garrisonwalls.js), all but the stretch by Hugh House (garrisonwall.json): made by tools/scenery/garrison_walls.py'},wallsGone=GONE,feet=feet)
    gone=[];PI=json.load(open(R+'tools/scenery/base/paths.json'));PI=PI['paths'] if isinstance(PI,dict) else PI
    for p in L:
        P=np.array(p['line']);m=[]
        for i,q in enumerate(P):
            u=P[min(i+1,len(P)-1)][:2]-P[max(i-1,0)][:2];u/=np.hypot(*u);m.append([round(float(v),1) for v in q[:2]-np.array([-u[1],u[0]])*(q[5]/2-.3)])
        gone.append(dict(line=m,within=2.1))
        if p['style']=='east': # the path along its inner side, clear in every photograph
            gone.append(dict(line=[[round(float(v),1) for v in w[[0,2]]] for w in inner(p)+(inner(p)-np.array([[q[0],0,q[1]] for q in p['line']]))*1.1*np.array([1,0,1])],within=2.6))
    d['treesGone']=gone;d['hedgesGone']=[dict(line=g['line'],within=1.6) for g in gone]
    row=next(r for r in PI if r[:6]==[0,6,-4464,-1994,-4483,-1979]);d['pathsGone']=[row]
    Q=[[a/10,b/10] for a,b in zip(row[2::2],row[3::2])];k=Q.index([-420.9,-158.0]);e=Q.index([-361.0,-103.8]);d['paths']=[[1,.6,*Q[:k+1]],[1,.6,*Q[e:]]] # the trodden way outside, but where the strip is mown
    # what is mown
    d['ground']=[]
    for p in L:
        I=inner(p)
        if p['style'] not in('west','south','morning'): continue
        F=np.array([w[:2] for w in p['line']]);J=I[:,[0,2]];o=F-J;o/=np.hypot(*o.T)[:,None] # a mown stride or two along their inner side (P1119, and every photograph of a redan)
        ring=[[round(float(v),1) for v in w] for w in [*F,*(J-o*3.5)[::-1]]];d['ground'].append(dict(kind='grass',ring=ring))
    for n in('west1','southwest1','southwest3','south2','south4','south6'): # and all the ground inside a redan
        q=[w[:2] for p in L if p['name'].rstrip('abcdef')==n for w in p['line']];d['ground'].append(dict(kind='grass',ring=[[round(float(v),1) for v in w] for w in q],**{'for':'the lawn in the redan'}))
    A=np.array([q for p in L if p['name'][:10]=='southwest0' for q in p['line']]);u=A[-1][:2]-A[0][:2];u/=np.hypot(*u);n=np.array([-u[1],u[0]])
    d['ground'].append(dict(kind='grass',ring=[[round(float(c),1) for c in w] for w in(A[0][:2],A[-1][:2],A[-1][:2]+n*3.2,A[0][:2]+n*3.2)],**{'for':'the mown strip along the foot'}))
    rows=lambda v:json.dumps(v,ensure_ascii=False) if isinstance(v,str) else '[\n'+',\n'.join('  '+json.dumps(x,separators=(',',':')) for x in v)+'\n ]'
    open(OWN,'w').write('{\n'+',\n'.join(' '+json.dumps(k)+': '+rows(v) for k,v in d.items())+'\n}\n')
