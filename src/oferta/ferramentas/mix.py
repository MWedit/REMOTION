import numpy as np,json,subprocess,os
SR=44100; O='/tmp/claude-0/s/647767663349/scratchpad/oferta/'; P='/home/user/REMOTION/public/sfx_heitor/'
def ler(f,*a):
    r=subprocess.run(['ffmpeg','-nostdin','-loglevel','error','-i',f,*a,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True); return np.frombuffer(r.stdout,np.float32).reshape(-1,2).copy()
db=lambda x:10**(x/20)
FIM=518.35; N=int(FIM*SR)+1
voz=ler('/root/.claude/uploads/2378f780-3a41-5332-876e-837684eb1692/d177a370-audio_bloco_de_oferta_novo.MP3','-af','bass=g=-1.2:f=95:t=q:w=0.7,equalizer=f=2700:t=q:w=0.9:g=1.0,treble=g=2.8:f=7500:t=q:w=0.7')[:N]; V=np.zeros((N,2),np.float32); V[:len(voz)]=voz*db(2.3)
# --- trilha da propria VSL, mesmos trechos e mesmo nivel
M=ler(O+'mus.mp3'); M0=1920.0
for t in [1969.6,1973.8,2011.5,2013.9,2210,2228.7,2233.7,2263.3,2266.6,2270.4,2297.9,2318.3,2320,2355.3,2387.4,2392.0,2486.6,2524,2527.9,2531.7,2580.9,2588.4,2603.5,2610.6,2682.1,2686.9,2759.9,2772.2,2776.1,2816.7]:
    a=int((t-M0-.05)*SR); b=a+int(.55*SR)
    if a<0 or b>len(M): continue
    e=np.ones(b-a); r=int(.06*SR); g=db(-15); e[:]=g; e[:r]=np.linspace(1,g,r); e[-r:]=np.linspace(g,1,r); M[a:b]*=e[:,None]
Q=[(0,7.7,1969.73),(8.6,28.6,1979.7),(29.0,43.7,2006.0),(44.1,77.8,2167.2),(78,102.6,2235.7),(102.9,121.9,2270.0),(122.3,140.4,2297.1),(140.7,163.5,2375.7),(163.7,227.8,2404.2),(228.1,280,2485),(280.3,341.5,2537.1),(341.5,373.4,2610.2),(373.6,397.3,2644.8),(397.7,443,2679.0),(443.4,486.1,2758.5),(486.4,495.4,2733.4),(495.6,FIM,2822.6)]
T=np.zeros((N,2),np.float32)
for i,(a,b,v) in enumerate(Q):
    n=int((b-a)*SR); x=M[int((v-M0)*SR):int((v-M0)*SR)+n].copy()
    fi=int((.02 if i==0 else .35)*SR); fo=int(.45*SR)
    x[:fi]*=np.linspace(0,1,fi)[:,None]
    if len(x)<n: print('trilha curta',a,b,len(x)/SR,n/SR)
    if i<len(Q)-1: x[-fo:]*=np.linspace(1,0,fo)[:,None]
    k=int(a*SR); T[k:k+len(x)]+=x[:N-k]
# --- efeitos do usuario
C={}
def fx(nome,t,pk,alvo,corte=None,fade=.12):
    """encosta o pico do efeito em t, com pico em alvo dBFS"""
    if nome not in C:
        C[nome]=ler(P+nome+'.mp3')
    x=C[nome]; ini=0; 
    if corte: ini=max(0,int((pk-corte[0])*SR)); x=x[ini:int((pk+corte[1])*SR)]
    x=x.copy(); f=min(int(fade*SR),len(x)//2); x[-f:]*=np.linspace(1,0,f)[:,None]
    if ini: g=min(int(.05*SR),len(x)//2); x[:g]*=np.linspace(0,1,g)[:,None]
    x*=db(alvo)/np.abs(x).max(); k=int(t*SR)-int(pk*SR)+ini
    if k<0: x=x[-k:]; k=0
    x=x[:N-k]; E[k:k+len(x)]+=x
E=np.zeros((N,2),np.float32)
e=json.load(open('/home/user/REMOTION/src/oferta/edl.json')); fim=[]
W=[('whoosh_two',.52,-21),('swoosh_extra_short',.36,-21),('long_whoosh',1.12,-22),('epic_swishes_simple',.68,-22)]; w=0; usados=[]
for q in e['cenas']:
    t=q['f']/30; tr=q['tr']
    if tr in('whip','whipin','tear','zoom'):
        n,p,d=W[w%4]; w+=1; fx(n,t+.02,p,d,(min(p,.45),.5)); usados.append(t)
    elif tr=='burn': fx('film_burn_02' if w%2 else 'film_burn_01',t,.18 if w%2 else .26,-22,(.18,.9)); usados.append(t)
    elif tr=='flash': fx('impact_bass',t,.08,-20,(.08,.9)); usados.append(t)
    elif tr=='red': fx('impact',t,.30,-20,(.3,.9)); usados.append(t)
    elif tr=='glitch': fx('scroll',t,.26,-22,(.2,.35)); usados.append(t)
    if q['k']=='livro': fx('magic_spells_-_chime_bells__delight_win_ding',t+.35,2.42,-24,(.5,1.6),.6)
    if q['k']=='jarros':
        for z in('t1','t2','t3','t4'): fx('click_whoosh',q[z],1.48,-23,(.08,.25))
        fx('riser_2',q['tm']+.55,1.60,-21,(1.3,.4)); fx('impact_bass',q['tm']+.58,.08,-18,(.08,1.1))
    if q['k']=='botao': fx('scroll',q['ts'],.26,-22,(.2,.35))
    if q['k']=='fone':
        for z in('t1','t2','t3'): fx('click_whoosh',q[z],1.48,-24,(.08,.25))
for i,d in enumerate(e['dest']):
    a=d['a']/30; m=min(d['m'],d['a']+42)/30
    preco='R$' in (d['l1']+d['l2']) and d['cor']=='g'
    if preco: fx('som_de_venda_realizada_hotmart',m,1.2,-24,(.6,1.0),.4)
    elif min([abs(m-u) for u in usados])>.35: fx('impact_bass' if i%2 else 'sub_zero',m,.08 if i%2 else .72,-20,(.08 if i%2 else .25,.7))
    if d.get('risco'): fx('swoosh_extra_short',d['risco']/30+.08,.36,-20)
for o in e['sob']:
    if o['k']=='conta':
        for n,f in o['it']: fx('maquina_de_contar_dinheiro',f/30+.1,3.8,-24,(.12,.32))
    if o['k']=='final': fx('riser_3',o['a']/30,.46,-22,(.4,.6))
# relogio na parte de escassez (sintetizado)
tt=np.arange(int(.05*SR))/SR
esc=[q for q in e['cenas'] if q['k'] in('estoque','botao')]; a,b=esc[0]['f']/30,(esc[-1]['f']+esc[-1]['d'])/30; k=0; t=a
while t<b:
    c=np.sin(2*np.pi*(1900 if k%2 else 2500)*tt)*np.exp(-tt*170)*db(-25); j=int(t*SR); E[j:j+len(c)]+=c[:,None]; t+=.5; k+=1
fx('impact_bass',.03,.08,-22,(.03,.6))
r=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
print('rms voz %.1f trilha %.1f efeitos %.1f'%(r(V),r(T),r(E)))
X=V+T+E; X.astype(np.float32).tofile(O+'mix.f32')
subprocess.run(['ffmpeg','-nostdin','-loglevel','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i',O+'mix.f32','-af','alimiter=limit=0.84:attack=3:release=60:level=false','-c:a','pcm_s16le','/home/user/REMOTION/public/oferta/mix.wav']); os.remove(O+'mix.f32')
for nome,z in(('voz',V),('trilha',T),('efeitos',E)): z[:SR*60].astype(np.float32).tofile(O+f'chk/{nome}.f32')
# --- emenda: o corte cai em 1969.603 (32:49,60); os primeiros 0,28 s sao o proprio audio da VSL (chicote + trilha, sem fala)
W_='/home/user/REMOTION/public/oferta/mix.wav'; ENT=4/30; X=ler(W_); L=int(ENT*SR)
A=ler('/mnt/user-data/uploads/b8ae98d7-e235-4a7e-a7b8-10831e50ba8b/play_480p.mp4','-ss','1969.6029','-t','0.40')
Y=np.concatenate([np.zeros((L,2),np.float32),X]); a,b=int(.23*SR),int(.28*SR); r=np.linspace(0,1,b-a)[:,None]
Y[:a]=A[:a]; Y[a:b]=A[a:b]*np.sqrt(1-r)+Y[a:b]*np.sqrt(r)
subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','pipe:0','-c:a','pcm_s16le',W_],input=Y.astype(np.float32).tobytes(),check=True); print('final',len(Y)/SR)
