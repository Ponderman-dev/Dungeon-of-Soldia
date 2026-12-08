import json, torch, soundfile as sf, numpy as np, os
from fractions import Fraction
from safetensors.torch import load_file
from demucs.htdemucs import HTDemucs
from demucs.apply import apply_model
for tag in ('ft','6s'):
    cfg = json.load(open(f'dl/htdemucs_{tag}_config.json'))['kwargs']
    m = HTDemucs(**cfg); m.segment = Fraction(39,5)
    sd = {k[6:] if k.startswith('state.') else k: v for k, v in load_file(f'dl/htdemucs_{tag}.safetensors').items()}; print(tag, m.load_state_dict(sd, strict=True)); m.eval()
    for n in ('rb8','rb10'):
        y, sr = sf.read(f'an/{n}.wav'); x = torch.tensor(y.T, dtype=torch.float32)
        ref = x.mean(0); xn = (x - ref.mean())/ref.std()
        with torch.no_grad(): out = apply_model(m, xn[None], shifts=2, split=True, overlap=0.25, segment=7.8, progress=False)[0]
        out = out*ref.std()+ref.mean()
        os.makedirs(f'stems/{tag}', exist_ok=True)
        for s, o in zip(m.sources, out):
            sf.write(f'stems/{tag}/{n}_{s}.wav', o.numpy().T, sr)
            print(tag, n, s, round(float(20*np.log10(o.pow(2).mean().sqrt()+1e-9)),1))
