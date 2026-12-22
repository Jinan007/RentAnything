import sys, json, subprocess, soundfile as sf
from kokoro_onnx import Kokoro
S,out=sys.argv[1:3]; k=Kokoro(f'{S}/kokoro/model.onnx',f'{S}/kokoro/voices.bin')
M,B,D,G,H=('am_puck',1),('am_fenrir',1.07),('af_kore',1),('bf_emma',1),('af_bella',1.05)
L=[('her1','Heyyy!','Heeey!',H,.85),('milo1','Do I know her?',0,M,1.15),('brain1','No idea.',0,B,1.2),('brain2','Just say hi back.',0,B,1.2),('milo2','Heyyy... you!','Heeey, you!',M,.95),('her2','I missed you!',0,H,1.1),
('grandma1',"That wasn't for you, dear.",0,G,1.1),('milo3',"My arm's still up.",0,M,1.15),('brain3',"Don't lower it.",0,B,1.15),('brain4',"They'll know.",0,B,1.1),('brain5','Stretch.',0,B,1.1),('brain6','Bigger.',0,B,1.1),('brain7','Now point.',0,B,1.1),
('denise1','You getting on?',0,D,1.1),('milo4','Yes.','Yes?',M,1),('milo5','I live here.',0,M,1),('brain8','Not anymore.',0,B,1.05),('denise2','Last stop.',0,D,1.05),('brain9','New street.',0,B,1.15),('brain10','Fresh start.',0,B,1.1)]
W={}
for i,text,say,(v,p),sp in L:
    a,r=k.create(say or text,voice=v,speed=sp,lang='en-us'); sf.write(f'{S}/ep02draft/r.wav',a,r)
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'{S}/ep02draft/r.wav','-af',f'asetrate={int(r*p)},aresample=48000,silenceremove=start_periods=1:start_threshold=-42dB,areverse,silenceremove=start_periods=1:start_threshold=-42dB,areverse','-ac','1',f'{out}/{i}.flac'],check=True)
    d=sf.info(f'{out}/{i}.flac').duration; w=text.split(); n=sum(map(len,w)); c=0; W[i]=[]
    for q in w: W[i].append(round(c/n*d,3)); c+=len(q)
    print(i,round(d,2),end='  ')
json.dump(W,open(f'{out}/words.json','w'),indent=1)
