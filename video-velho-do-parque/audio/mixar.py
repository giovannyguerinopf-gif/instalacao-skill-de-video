"""Monta a trilha: falas, vento, pássaros, passos e piano. Tudo além das falas é gerado por código.

Precisa de: pip install numpy scipy soundfile  (e do ffmpeg)
Grava ../proj/assets/som.wav e ../proj/falas.js (tempos das falas e movimento da boca).
Uso: python mixar.py
"""
import json, os, subprocess
import numpy as np, soundfile as sf
from scipy.signal import butter,sosfilt,fftconvolve
SR=48000; D=45.0; N=int(D*SR); rg=np.random.default_rng(7); AQUI=os.path.dirname(os.path.abspath(__file__)); P=os.path.join(AQUI,'..','proj','')
bp=lambda x,lo,hi,o=2: sosfilt(butter(o,[lo,hi],'band',fs=SR,output='sos'),x)
lp=lambda x,f,o=2: sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
hp=lambda x,f,o=2: sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
t=np.arange(N)/SR
def gap(a,at,g):  # abre uma pausa no ponto de menor energia perto de `at`
    h=240; i0=int((at-.12)*SR); e=[(a[i:i+h]**2).sum() for i in range(i0,i0+int(.24*SR),h)]; i=i0+int(np.argmin(e))*h
    f=np.linspace(1,0,h); x,y=a[:i].copy(),a[i:].copy(); x[-h:]*=f; y[:h]*=f[::-1]; return np.concatenate([x,np.zeros(int(g*SR)),y])
rd=lambda n: sf.read(os.path.join(AQUI,'vozes',n+'.wav'))[0]
F=[('1a','j',3.7,rd('1a')),('1b','j',5.3,rd('1b')),('2','s',8.75,rd('2')),('3','j',11.3,rd('3')),('4','s',16.3,gap(rd('4'),1.8,.2)),
('5','j',21.6,rd('5')),('6a','s',25.8,rd('6a')),('6b','s',27.4,rd('6b')),('7','s',32.8,gap(rd('7'),3.53,.35))]
voz=np.zeros((N,2)); env={'j':np.zeros(int(D*30)+2),'s':np.zeros(int(D*30)+2)}; info=[]
ir=np.zeros(int(.35*SR)); m=np.arange(len(ir))/SR; ir=rg.standard_normal(len(ir))*np.exp(-m*16)*.02; ir[0]=0
for n,w,at,a in F:
    a=hp(a,85); wet=lp(fftconvolve(a,ir)[:len(a)+8000],3500); i=int(at*SR); pl,pr=(1.0,.84) if w=='s' else (.84,1.0)
    for c,g in ((0,pl),(1,pr)): voz[i:i+len(a),c]+=a*g; voz[i:i+len(wet),c]+=wet*.5
    for q in range(int(len(a)/SR*30)):
        s=a[int(q*SR/30):int((q+1)*SR/30)]; env[w][int(at*30)+q]=np.sqrt((s**2).mean())
    info.append(dict(id=n,quem=w,ini=at,fim=round(at+len(a)/SR,2)))
# vento e folhas
lfo=lambda f,p: .5+.5*np.sin(2*np.pi*f*t+p)
raj=(.35+.65*lfo(.09,1)*lfo(.041,.5)); amb=np.zeros((N,2))
for c in (0,1):
    amb[:,c]+=lp(rg.standard_normal(N),260)*.16*raj+bp(rg.standard_normal(N),400,1400)*.022*raj+hp(rg.standard_normal(N),3500)*.0085*raj*(.4+.6*lfo(.33,c))
# passaros: cada especie tem um canto; somem com o por do sol
def canto(esp,g):
    if esp==0: seq=[(3200,3900,.09),(4100,3500,.08),(3300,4300,.12)]
    elif esp==1: seq=[(2500,2350,.16),(2050,1950,.24)]
    else: seq=[(5200,4300,.045)]*int(rg.integers(4,8))
    o=[]
    for a,b,d in seq:
        n=int(d*SR); u=np.arange(n)/n; f=a+(b-a)*u+90*np.sin(2*np.pi*28*u*d); o+=[np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*u)**1.4*g,np.zeros(int((.035+.03*rg.random())*SR))]
    return np.concatenate(o)
ps=np.zeros((N,2)); T=.2
while T<31:
    c=canto(int(rg.integers(0,3)),.03+.05*rg.random()*(1 if T<26 else .5)); i=int(T*SR); p=rg.random()
    ps[i:i+len(c),0]+=c[:N-i]*np.sqrt(1-p); ps[i:i+len(c),1]+=c[:N-i]*np.sqrt(p); T+=.35+rg.exponential(.95 if T<20 else 1.7)
irb=rg.standard_normal((int(.9*SR),2))*np.exp(-np.arange(int(.9*SR))/SR*6)[:,None]*.03
for c in (0,1): ps[:,c]=ps[:,c]*.7+fftconvolve(ps[:,c],irb[:,c])[:N]
def passo(at,g,pan,f=900,d=.09):
    n=int(d*SR); x=bp(rg.standard_normal(n),f*.5,f*2.6)*np.exp(-np.arange(n)/SR*42); x+=np.sin(2*np.pi*95*np.arange(n)/SR)*np.exp(-np.arange(n)/SR*55)*.5; i=int(at*SR)
    if i+n<N: amb[i:i+n,0]+=x*g*np.sqrt(1-pan); amb[i:i+n,1]+=x*g*np.sqrt(pan)
for j,a in enumerate([.1,.62,1.14,1.66,2.18]): passo(a,.30,.15+.07*j); passo(a+.2,.13,.12+.07*j,2600,.04)   # senhor + bengala
passo(3.02,.34,.4,420,.2)                                                                                     # senta no banco
for ini,fim,p0,p1,g in [(4,16,1,0,.05),(12,24,0,1,.045),(20.5,30,.9,.2,.035)]:                                   # gente passando ao fundo
    a=ini
    while a<fim: u=(a-ini)/(fim-ini); passo(a,g*np.sin(np.pi*u),p0+(p1-p0)*u,1100); a+=.53+.03*rg.random()
# respiracao funda do senhor
n=int(1.9*SR); u=np.arange(n)/n; r=bp(rg.standard_normal(n),500,2600)*(np.where(u<.42,np.sin(np.pi*u/.42)**1.5*.7,np.sin(np.pi*np.clip((u-.5)/.5,0,1))**1.2)); i=int(14.0*SR); amb[i:i+n]+=(r*.05)[:,None]
# grilo discreto no fim
g=(np.sin(2*np.pi*4300*t)*(np.sin(2*np.pi*31*t)>0)*(np.mod(t,1.15)<.42)); amb[:,1]+=lp(g,6000)*.006*np.clip((t-37)/4,0,1)
# poucas notas de piano no silencio
def nota(at,f,v):
    d=5; n=min(int(d*SR),N-int(at*SR)); q=np.arange(n)/SR; x=sum(np.sin(2*np.pi*f*h*(1+.0004*h*h)*q)*np.exp(-q*(.7+.55*h))/h**1.7 for h in range(1,7)); x*=np.minimum(1,q/.012)*v; i=int(at*SR); return i,lp(x,2200)
mus=np.zeros(N)
for at,f,v in [(25.2,349.2,.03),(29.9,174.6,.05),(30.3,261.6,.04),(30.9,349.2,.042),(31.6,440,.034),(33.6,146.8,.036),(35.2,220,.026),(37.0,116.5,.036),(38.4,293.7,.024),(39.9,174.6,.05),(40.4,261.6,.04),(41.1,349.2,.038),(42.4,523.3,.03)]:
    i,x=nota(at,f,v); mus[i:i+len(x)]+=x
mus=mus+fftconvolve(mus,irb[:,0])[:N]*1.2
mx=voz*1.0+amb*.75+ps*.8+mus[:,None]
mx*=np.clip(t/.25,0,1)[:,None]*np.clip((D-t)/1.6,0,1)[:,None]
os.makedirs(P+'assets',exist_ok=True); bruto=os.path.join(P,'assets','bruto.wav'); sf.write(bruto,mx/max(1,abs(mx).max()/.95),SR)
subprocess.run(['ffmpeg','-v','error','-y','-i',bruto,'-af','loudnorm=I=-15:TP=-1.5:LRA=11,aresample=48000','-c:a','pcm_s16le',P+'assets/som.wav'],check=True); os.remove(bruto)
for w in env: e=np.clip(env[w]/.16,0,1)**.75; env[w]=[round(float(x),2) for x in np.convolve(e,[.25,.5,.25],'same')]
open(P+'falas.js','w').write('window.FALAS='+json.dumps(info)+';\nwindow.BOCA='+json.dumps(env)+';\n'); print(info)
