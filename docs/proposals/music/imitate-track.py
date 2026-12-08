import soundfile as sf, numpy as np, librosa, json
sr=44100; bar=240/140; s16=bar/16
mel=sum(sf.read(f'stems/6s/rb10_{k}.wav')[0] for k in ['other','guitar','piano','vocals']).mean(1)
hz=lambda m: 440*2**((m-69-0.15)/12)
hop=int(s16/8*sr); W=1600; win=np.hanning(W); tt=np.arange(-W//2,W//2)/sr
M=list(range(59,78))
frames=np.arange(W//2, len(mel)-W//2, hop)
def amp(f,c): return abs((mel[c-W//2:c+W//2]*win*np.exp(-2j*np.pi*f*tt)).sum())/(W/4)
S=np.zeros((len(frames),len(M))); 
for i,c in enumerate(frames):
    for j,m in enumerate(M):
        f=hz(m); a1,a2,a3=amp(f,c),amp(2*f,c),amp(3*f,c)
        S[i,j]=min(a1,a2*1.5) + 0.3*a3      # needs BOTH fundamental and octave (pulse lead); kills soft tenor harmonics
N=lambda m: librosa.midi_to_note(m,unicode=False)
best=S.argmax(1); val=S.max(1)
notes=[]; cur=None
for i,(b,v) in enumerate(zip(best,val)):
    t=frames[i]/sr/s16
    on = v>0.012
    if on and cur and cur[2]==M[b]: cur[1]=t; continue
    if cur and cur[1]-cur[0]>=0.5: notes.append(cur)
    cur=[t,t,M[b],v] if on else None
json.dump(notes,open('an/rb10_lead_track.json','w'))
for b in range(4,36):
    row=[(n[0]-b*16,n[1]-n[0]+0.125,N(n[2])) for n in notes if b*16<=n[0]<(b+1)*16]
    print(b,' '.join(f'{s:.1f}:{nm}/{d:.1f}' for s,d,nm in row))
