import numpy as np, wave, sys
SR=44100; DUR=float(sys.argv[2]) if len(sys.argv)>2 else 58.0
out=sys.argv[1]
rng=np.random.default_rng(7)
t=np.arange(int(SR*DUR))/SR
def hz(n): return 440*2**((n-69)/12)
# Am9 -> Fmaj9 -> Cmaj7 -> G6 (ogni 14.5 s)
chords=[[57,60,64,67,71],[53,57,60,64,67],[48,55,59,64],[55,59,62,64]]
seg=DUR/4
pad=np.zeros_like(t)
for i,ch in enumerate(chords):
    s0=i*seg; env=np.clip(np.minimum((t-s0+1.5)/3.0,(s0+seg+1.5-t)/3.0),0,1)**1.5
    for n in ch:
        for det in (-0.12,0,0.14):
            f=hz(n)*2**(det/12)
            pad+=env*np.sin(2*np.pi*f*t+rng.uniform(0,6.28))*0.05*(1+0.15*np.sin(2*np.pi*0.1*t+n))
# sub bass
sub=np.zeros_like(t)
for i,r in enumerate([33,29,36,31]):
    s0=i*seg; env=np.clip(np.minimum((t-s0+1.5)/3.0,(s0+seg+1.5-t)/3.0),0,1)
    sub+=env*np.sin(2*np.pi*hz(r)*t)*0.16
# campane
bells=np.zeros_like(t); scale=[81,84,88,91,93,76]
for k,ts in enumerate(np.arange(2.0,DUR-4,3.6)):
    n=scale[int(rng.integers(len(scale)))]; i0=int(ts*SR); L=int(5*SR); tt=np.arange(L)/SR
    b=sum(a*np.sin(2*np.pi*hz(n)*m*tt)*np.exp(-tt*d) for m,a,d in [(1,1,0.9),(2.76,0.35,1.6),(5.4,0.12,2.6)])
    bells[i0:i0+L]+=b[:len(bells)-i0]*0.05
dry=pad+sub+bells
# riverbero a delay multipli
wet=np.zeros_like(dry)
for d,g in [(0.083,0.5),(0.131,0.42),(0.197,0.35),(0.287,0.3),(0.413,0.25),(0.571,0.2),(0.797,0.15)]:
    k=int(d*SR); wet[k:]+=dry[:-k]*g
mix=dry+0.9*wet
fade=np.clip(np.minimum(t/2.0,(DUR-t)/3.0),0,1)
mix=mix*fade; mix/=np.max(np.abs(mix))/0.85
st=np.stack([mix, np.roll(mix,int(0.011*SR))],1)
w=wave.open(out,'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((st*32767).astype('<i2').tobytes()); w.close()
