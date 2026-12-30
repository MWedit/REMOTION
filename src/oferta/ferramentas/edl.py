# -*- coding: utf-8 -*-
# Roteiro de cortes do bloco de oferta -> src/oferta/edl.json
import json,re,unicodedata,sys
W=json.load(open('words.json')); FPS=30; FIM=518.35
CL=json.load(open('b/limpo.json')); CL['curc2']=[.03,1.15,4.13]; CL['bikevelho']=[2.55,4.05,4.13]
M=json.load(open('pres_map.json')); R=sorted([[a,b,k,o] for k,v in M.items() for a,b,o in v])
nz=lambda s:re.sub(r'[^a-z0-9]','',unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode())
N=[nz(w[0]) for w in W]
def ix(ph,near,tol=5):
    q=[nz(x) for x in ph.split() if nz(x)]; best=None
    for i in range(len(N)-len(q)+1):
        if N[i:i+len(q)]==q:
            d=abs(W[i][1]-near)
            if d<=tol and (best is None or d<best[0]): best=(d,i,i+len(q)-1)
    if best is None: raise SystemExit(f'NAO ACHEI: "{ph}" perto de {near}')
    return best[1],best[2]
T=lambda ph,near:W[ix(ph,near)[0]][1]
S=[];H=[];F=[];OV=[];SF=[]
def s(at,kind,tr='cut',**k):
    t=at if isinstance(at,(int,float)) else T(*at)-.06
    S.append(dict(t=max(0,t),k=kind,tr=tr,**k))
def h(near,l1,l2,cor='r',a=None,b=None,m=None,**k):
    # l1/l2 = texto na tela; a/m/b = falas (inicio, inicio da 2a linha, fim) quando o texto usa numero
    i0=ix(a or l1,near)[0]; i1=ix(b or l2,near+3,8)[1]; mi=ix(m or b or l2,near+2,8)[0]
    H.append(dict(a=W[i0][1]-.05,m=W[mi][1]-.03,b=W[i1][2]+k.pop('sobra',.28),l1=l1,l2=l2,cor=cor,i0=i0,i1=i1,**k))
def f(near,ph): i=ix(ph,near); F.append((i[0],i[1]))
exec(open('roteiro.py').read())
# ---------- cenas
S.sort(key=lambda x:x['t']); C=[];err=[]
def pres(a,b):
    out=[];t=a
    while t<b-.02:
        r=next((r for r in R if r[0]-.4<=t<r[1]-.02),None)
        if r is None: err.append(f'apresentador sem fala gravada em {t:.2f}'); break
        e=min(b,r[1])
        if b-e<.5: e=b            # sobra curta fica na mesma camera
        out.append((t,e,r[2],r[3]+(t-r[0]))); t=e
    return out
for i,c in enumerate(S):
    b=S[i+1]['t'] if i+1<len(S) else FIM; c=dict(c); t=c.pop('t')
    if b-t<.35: err.append(f'cena curta {t:.2f} {c} {b-t:.2f}')
    if c['k']=='p':
        for j,(x,y,ch,o) in enumerate(pres(t,b)):
            C.append(dict(c,a=x,b=y,v=ch,o=max(0,o),tr=c['tr'] if j==0 else 'cut'))
    else: C.append(dict(c,a=t,b=b))
EXT={'tear':.3,'burn':.0}
for i,c in enumerate(C):
    if c['k']=='b':
        n=c['n']; c['o']=c.get('o',0); lo,hi,_=CL[n]; o=lo+c['o']; d=c['b']-c['a']; ext=.3 if i+1<len(C) and C[i+1]['tr']=='tear' else 0
        if o+d+ext>hi+.03:
            v=(hi-o)/(d+ext)
            if v>=.72: c['v']=round(v,3)      # camera lenta leve
            else: err.append(f'{n} curto: precisa {d:.2f}s tem {hi-o:.2f}s em {c["a"]:.1f}')
        c['o']=o
    if c['k']=='w' and c.get('o',0)+c['b']-c['a']>5.0: err.append(f'{c["n"]} passa de 5s em {c["a"]:.1f}')
fr=lambda x:int(round(x*FPS))
cen=[]
for i,c in enumerate(C):
    q={k:v for k,v in c.items() if k not in('a','b')}; q['f']=fr(c['a']); q['d']=fr(c['b'])-fr(c['a']); cen.append(q)
for x,y in zip(cen,cen[1:]):
    if x['f']+x['d']!=y['f']: err.append(f'buraco em {x}')
# ---------- legendas
NUM=[('noventa e um por cento','91%'),('oitocentos reais','R$ 800'),('quatro mil reais','R$ 4.000'),('duzentos e noventa e sete reais','R$ 297'),
('quatro vezes de cinquenta e sete reais e cinquenta e seis centavos','4x de R$ 57,56'),('quinze reais','R$ 15,00'),('duzentos e noventa e nove reais','R$ 299,00'),
('oito vezes de quarenta e dois reais e cinquenta e oito centavos','8x de R$ 42,58'),('trezentos e noventa e sete reais','R$ 397,00'),('trezentos reais','R$ 300'),
('doze vezes de trinta e nove reais e oitenta e seis centavos','12x de R$ 39,86'),('seiscentos reais','R$ 600'),('dois reais e setenta centavos','R$ 2,70'),('cem por cento','100%'),
('duzentos e cinquenta reais','R$ 250'),('cento e oitenta dias','180 dias'),('vinte e quatro horas','24 horas'),('mais de trinta milhões','mais de 30 milhões'),('seis meses','6 meses'),('duas cápsulas','2 cápsulas'),
('sessenta cápsulas','60 cápsulas'),('três semanas','3 semanas'),('noventa dias','90 dias'),('três potes','3 potes'),('cinco meses','5 meses'),('cinco potes','5 potes'),('trinta dias','30 dias'),('quatro compostos','4 compostos'),
('compre dois e leve três','compre 2 e leve 3'),('compre três e leve cinco','compre 3 e leve 5'),('três opções','3 opções'),('cinco presentes','5 presentes'),('dez alimentos','10 alimentos'),('sete segredos','7 segredos'),('cinco minutos','5 minutos'),
('noventa anos','90 anos'),('sete hábitos','7 hábitos'),('cinco a seis meses','5 a 6 meses'),('nove dias','9 dias'),('número um','número 1'),('número dois','número 2'),('dois caminhos','2 caminhos'),('com um pote','com 1 pote'),('um pote de cartilax','1 pote de Cartilax'),('doutor fábio','Dr. Fábio'),('de três e de','de 3 e de')]
tk=[];i=0;NQ=sorted([([nz(x) for x in a.split()],b) for a,b in NUM],key=lambda x:-len(x[0]))
usados=set()
while i<len(W):
    for q,b in NQ:
        if N[i:i+len(q)]==q:
            fim=re.search(r'[.,;:!?]*$',W[i+len(q)-1][0]).group(); w0=W[i][0]
            if w0[0].isupper() and b[0].islower(): b=b[0].upper()+b[1:]
            # mantem maiusculas de titulos
            orig=[W[i+j][0] for j in range(len(q))]
            if orig[-1][0].isupper() and b.split()[-1][0].islower(): b=' '.join(x if j==0 else x[0].upper()+x[1:] for j,x in enumerate(b.split()))
            tk.append([b+fim,W[i][1],W[i+len(q)-1][2],i,i+len(q)-1]); usados.add(b); i+=len(q); break
    else: tk.append([W[i][0],W[i][1],W[i][2],i,i]); i+=1
hid=[(x['i0'],x['i1']) for x in H]+[(x['i0'],x['i1']) for x in OV if 'i0' in x]
dentro=lambda a,b,L:next((k for k,(p,q) in enumerate(L) if a<=q and b>=p),None)
G=[];cur=[]
def fecha():
    global cur
    if cur: G.append(cur)
    cur=[]
MAX=27;LIG={'e','de','do','da','dos','das','o','a','os','as','que','um','uma','em','no','na','para','com','por','mais','meu','minha','sua','suas','seu','seus','ou','mas','se','até','nos','nas','ao','não','sem','cada','muito','é','este','esta','nossa','nosso','doutor','Dr.'}
L=lambda g:len(' '.join(x[0] for x in g))
COLA={('kit','prime'),('kit','econômico'),('kit','básico'),('rogério','miyamoto'),('ministério','da'),('da','saúde'),('proteína','da'),('da','dor'),('página','de'),('de','pagamento'),('dr.','rogério'),('dr.','fábio'),('supere','a'),('a','dor'),('super','inflamatórios'),('longevidade','japonesa'),('da','longevidade'),('minutos','da'),('da','manhã'),('cardápio','de'),('de','okinawa'),('não','é'),('cada','vez'),('vez','mais'),('grande','maioria'),('minha','mãe'),('livro','digital'),('versão','digital'),('ainda','hoje'),('hoje','mesmo'),('cartão','de'),('de','crédito'),('muito','obrigado'),('todo','mundo'),('pote','por'),('por','pote'),('vai','ser'),('desses','')}
def custo(g,prox):
    n=L(g); c=(n-21)**2/14
    if n>33: c+=400
    if n<9: c+=22
    if prox is None: return c
    a=g[-1][0]; al=a.lower(); b=prox[0].lower().strip('.,;:?!')
    if re.search(r'[,;:]$',a): c-=26
    else:
        if al in LIG: c+=45
        if (al,b) in COLA: c+=70
        if a[0].isupper() and prox[0][0].isupper(): c+=30
        if re.match(r'^\d+$',a) or al=='r$': c+=80
        if b in LIG and b not in('muito','cada'): c-=8
    if prox[1]-g[-1][2]>.18: c-=16
    # pontuacao no meio da legenda incomoda
    c+=9*sum(1 for x in g[:-1] if re.search(r'[,;:]$',x[0]))
    return c
def corta(run):
    n=len(run); B=[0]+[1e9]*n; P=[0]*(n+1)
    for i in range(1,n+1):
        for j in range(max(0,i-9),i):
            v=B[j]+custo(run[j:i],run[i] if i<n else None)
            if v<B[i]: B[i],P[i]=v,j
    o=[];i=n
    while i: o.append(run[P[i]:i]); i=P[i]
    return o[::-1]
runs=[];cur=[];last=None
for t in tk:
    if dentro(t[3],t[4],hid) is not None:
        if cur: runs.append((cur,last)); cur=[]
        last=None; continue
    fk=dentro(t[3],t[4],F)
    if cur and (fk!=last or t[1]-cur[-1][2]>.6): runs.append((cur,last)); cur=[]
    last=fk; cur.append(t)
    if fk is None and re.search(r'[.:?!]$',t[0]) and t[0]!='Dr.': runs.append((cur,last)); cur=[]
if cur: runs.append((cur,last))
G=[]
for r_,fk in runs: G+= [r_] if fk is not None else corta(r_)
leg=[]
for k,g in enumerate(G):
    tx=' '.join(x[0] for x in g); fo=dentro(g[0][3],g[-1][4],F) is not None
    q=tx.endswith('?'); tx=re.sub(r'[.,;:]+$','',tx); tx=tx.upper() if fo else tx+('' if q else '...')
    a=g[0][1]-.04; b=g[-1][2]+.12; nx=G[k+1][0][1]-.04 if k+1<len(G) else FIM
    if nx-b<.45: b=nx
    leg.append(dict(a=a,b=b,t=tx,**({'x':1} if fo else {})))
# leitura: a segunda linha do destaque fica pelo menos ~1 s na tela
_s=sorted(H,key=lambda z:z['a'])
for i,y in enumerate(_s):
    y['m']=min(y['m'],y['a']+1.4); falta=1.05-(y['b']-y['m'])
    if falta<=0: continue
    puxa=max(0,min(falta,.32,y['m']-y['a']-.27)); y['m']-=puxa; falta-=puxa
    if falta<=0 or y.get('card'): continue
    nb=min(y['b']+min(falta,.45),_s[i+1]['a'] if i+1<len(_s) else FIM)
    for x in leg:
        if x['b']>y['b'] and x['a']<nb and x['b']-nb<.6: nb=max(y['b'],x['b']-.6)
    y['b']=nb
for y in _s:
    for x in leg:
        if x['a']<y['b']<x['b'] and x['a']>y['a']+.5 and x['b']-y['b']<.5: y['b']=max(x['a'],min(y['b'],max(x['b']-.5,y['m']+1.0)))
for y in _s:
    q=next((c for c in C if c['k']=='cards' and c['a']-.05<=y['a']<c['b']),None) if y.get('card') else None
    if q: y['b']=min(y['b'],q['b']); y['m']=max(y['a']+.3,min(y['m'],y['b']-.95))
for y in _s:
    if y.get('risco'): y['risco']=max(y['m']+.35,min(y['risco'],y['b']-.95))
# nunca por cima de destaque
for x in leg:
    for y in H:
        if x['a']<y['a']<x['b']: x['b']=y['a']
        elif y['a']<=x['a']<y['b']: x['a']=y['b']
leg=[x for x in leg if x['b']-x['a']>=.25]
LG=[dict(f=fr(x['a']),d=fr(x['b'])-fr(x['a']),t=x['t'],**({'x':1} if 'x' in x else {})) for x in leg]
def lim(v): return {k:(fr(z) if k in('a','m','b','r','s','risco') else z) for k,z in v.items() if k not in('i0','i1')}
for x,y in zip(sorted(H,key=lambda z:z['a']),sorted(H,key=lambda z:z['a'])[1:]):
    if x['b']>y['a']: x['b']=y['a']
from fontTools.ttLib import TTFont
_f=TTFont('/home/user/REMOTION/public/fonts/anton.ttf'); _c=_f.getBestCmap(); _h=_f['hmtx']; _u=_f['head'].unitsPerEm
larg=lambda t:(sum(_h[_c[ord(x)]][0] for x in t)/_u-.035*len(t))*1.2
for x in H:
    x['s1']=round(min(112,985/larg(x['l1']))); x['s2']=round(min(205,1000/larg(x['l2'])))
    if x['s2']<x['s1']: x['s1']=round(x['s2']*.96)
HL=[lim(x) for x in sorted(H,key=lambda z:z['a'])]
# cenas de 1 a 5 quadros piscam na tela: a seguinte comeca mais cedo no lugar delas
k=0
while k<len(cen)-1:
    a,b=cen[k],cen[k+1]
    if a['d']<6:
        assert a['k']==b['k']=='p' and b['o']-a['d']/FPS>=0,(a,b)
        b['f']-=a['d']; b['d']+=a['d']; b['o']-=a['d']/FPS; b['tr']=a['tr']; cen.pop(k)
    else: k+=1
assert all(x['f']+x['d']==y['f'] for x,y in zip(cen,cen[1:])),'buraco entre cenas'
print('cenas finais',len(cen),'menor',min(x['d'] for x in cen))
json.dump(dict(fim=fr(FIM),cenas=cen,leg=LG,dest=HL,sob=[lim(x) for x in OV]),open('/home/user/REMOTION/src/oferta/edl.json','w'),ensure_ascii=False,separators=(',',':'))
json.dump(dict(C=C,H=H,OV=OV,SF=SF),open('edl_full.json','w'),ensure_ascii=False)
if '-v' in sys.argv:
    for x in leg: print(f"{x['a']:.1f} {x['t']}",end=' | ')
print('\ncenas',len(cen),'destaques',len(HL),'legendas',len(LG),'maior legenda',max((len(x['t']),x['t']) for x in LG))
print('\n'.join(err) or 'SEM ERROS')
