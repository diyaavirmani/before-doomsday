"""Piper 1.3 + en_US-ryan-high. Generate English tracks with sample-accurate visual cues."""
import argparse
import hashlib
import json
import os
import subprocess
import wave
from pathlib import Path

import numpy as np
from piper import PiperVoice, SynthesisConfig

p = argparse.ArgumentParser()
p.add_argument("model")
p.add_argument("work", type=Path)
p.add_argument("numbers", nargs="*", type=int)
args = p.parse_args()
args.work.mkdir(parents=True, exist_ok=True)
rate = 22050
voice = PiperVoice.load(args.model)
config = SynthesisConfig(length_scale=1.01, noise_scale=.49, noise_w_scale=.57)
# Keep the printed name in the script and captions. The double consonants give Ryan /θænɑs/.
spoken = {"Thanos": "Thannoss", "TVA": "T V A", "Shang-Chi": "Shahng Chee", "Mjolnir": "Myol near",
          "616": "six sixteen", "828": "eight twenty eight", "838":"eight thirty eight",
          "MCU": "M C U", "S.H.I.E.L.D.": "Shield", "X2": "X two", "T'Challa": "Tuh Challa",
          "Sokovia":"Soh koh vee ah", "Latveria":"Lat vee ree ah", "T’Challa":"Tuh Challa",
          "M’Baku":"Em Bah koo", "HYDRA":"Hydra", "X-Men":"Ex Men", "Namor":"Nah more"}

def read_cue(line):
    for word, sound in spoken.items():
        line=line.replace(word,sound)
    filename = args.work / (hashlib.sha256(('en-v2'+line).encode()).hexdigest()+'.wav')
    if not filename.exists():
        with wave.open(str(filename),'wb') as wav:
            voice.synthesize_wav(line,wav,syn_config=config)
    with wave.open(str(filename),'rb') as w:
        assert w.getframerate()==rate
        data=np.frombuffer(w.readframes(w.getnframes()),'<i2').astype(float)/32768
    ix=np.flatnonzero(np.abs(data)>.002)
    data=data[max(0,ix[0]-1050):ix[-1]+2200]
    data*=min(2.2,.112/np.sqrt(np.mean(data*data)))
    return data

def render(n):
    cuts=[]
    parts=[]
    frames=0
    for raw in Path(f'shorts/scripts/{n:02}.txt').read_text().splitlines():
        if not raw.strip():continue
        if raw.startswith('@'):
            film,title,reason = raw[1:].split('|')
            cuts.append(dict(film=film,title=title,reason=reason,at=round(frames/rate,3),beats=[]))
            continue
        shot,tag,sentence=raw.split('|')
        data=read_cue(sentence)
        section=cuts[-1]
        lead=int((.22 if not section["beats"] else .065)*rate)
        duration=lead+len(data)+int(.128*rate)
        section["beats"].append([round(frames/rate,3),shot,tag,sentence])
        take=np.zeros(duration)
        take[lead:lead+len(data)]=data
        parts.append(take)
        frames+=duration
    assert len(cuts)==4
    out=np.concatenate(parts+[np.zeros(rate//2)])
    rng=np.random.default_rng(251+n)
    def sound(at,secs,hz,volume,kind='hit'):
        start=int(at*rate)
        a=out[start:start+int(rate*secs)]
        t=np.arange(len(a))/rate
        u=t/secs
        f=hz*2*np.pi
        if kind=='hit': signal=(np.sin(f*(t+.056*(1-np.exp(-27*t))))+.14*rng.normal(size=len(t)))*np.exp(-u*6)
        elif kind=='chime':signal=(np.sin(f*t)+.24*np.sin(f*1.505*t))*np.exp(-5*u)
        else: signal=(np.sin(f*t)+.44*np.sin(f*1.004*t)+.22*np.sin(f*t*3.008))*np.sin(u*np.pi)**2
        a+=volume*signal*np.minimum(1,160*t)*np.minimum(1,(1-u)*16)
    def foley(at,seconds,kind):
        start=int(at*rate)
        a=out[start:start+int(rate*seconds)]
        if len(a)<8:return
        t=np.arange(len(a))/rate
        u=t/seconds
        v=noise=rng.standard_normal(len(a))
        if kind in ("page","wind"):
            v=np.convolve(noise,np.ones(17 if kind=="wind" else 4),"same")*.007
            if kind=="page":v*=.47+.47*np.cos(t*117)
            v*=np.sin(np.pi*u)**2
        elif kind=="pop":
            v=.055*np.sin(2*np.pi*(178*t+1160*t*t))*np.sin(np.pi*u)**2
        elif kind=="snap":
            v=(.061*noise+.066*np.sin(2*np.pi*270*t))*np.exp(-35*t)
        elif kind=="drop":
            v=.043*np.sin(2*np.pi*(760*t-296*t*t/seconds))*np.sin(np.pi*u)**2
        a+=v*np.minimum(1,300*t)*np.minimum(1,(1-u)*50)

    for idx,part in enumerate(cuts):
        for j,(at,shot,tag,_) in enumerate(part['beats']):
            dt=(part["beats"][j+1][0] if j+1<len(part["beats"]) else cuts[idx+1]["at"] if idx<3 else len(out)/rate)-at
            if shot in ["stamp","book"] or tag=="That too?":
                foley(at+.09,.42,"page")
                foley(at+dt*.4,.19,"snap")
            if shot in ["lift","catch","turn","switch","wake","twin","split"] or tag=="Even an alligator":
                foley(at+dt*.39,.14,"pop")
            if shot in ["hit","fight","smash","33","11","80"]:
                foley(at+dt*.43-.19,.24,"wind")
                sound(at+dt*.43,.39,58,.124)
                foley(at+dt*.43,.17,"snap")
            if shot in ["door","escape","41","43","54","rewind","63","13"]:
                foley(at+dt*.18,.77,"wind")
            if tag in ["Rough landing","It won't budge","Take the stairs","Free at last","No alarm"]:
                foley(at+dt*.67,.44,"drop")
            if tag in ["An unlikely doctor","A second heartbeat","A tiny hand"]:
                for beat in range(int(dt)):
                    for off,vol in [(.08,.107),(.32,.076)]:
                        sound(at+beat+off,.27,65,vol)
            f=[55,49,61.74,55,73.416,65.41,49,55][(j+n+idx)%8]
            sound(at,3.25,f,.018,'pad')
            if j==0 or shot in ['11','23','44','34','83','fall','split','smash']:
                sound(at,.62,48,.13)
            if shot in ['42','51','31','stamp','flip','lift','gift','ring','coin','escape','catch']:
                sound(at+.43,.55,f*10,.045,'chime')
                sound(at+.55,.56,f*15,.031,'chime')
    out=np.tanh(out*1.44)
    out[-6460:]*=np.linspace(1,0,6460)
    target=f'dist/media/episode-{n:02}.m4a'
    subprocess.run([os.environ.get('FFMPEG','ffmpeg'),'-y','-loglevel','error','-f','s16le',
                    '-ar',str(rate),'-ac','1','-i','-','-ar','44100','-c:a','aac','-b:a','80k',
                    '-metadata:s:a:0','language=eng','-movflags','+faststart',target],
                    input=(out*32000).astype('<i2').tobytes(),check=True)
    meta=dict(duration=round(len(out)/rate,3),scenes=cuts)
    Path(f'shorts/timing/{n:02}.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2)+'\n')
    print(n, meta['duration'],len(parts),flush=True)

Path('shorts/timing').mkdir(exist_ok=True)
for number in (args.numbers or range(1,11)):
    render(number)
