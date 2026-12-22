"""Checks a finished video: glitches, still or dark frames, the loop join, loudness. usage: check_video.py out/ep01.mp4"""
import subprocess, sys, numpy as np
p=sys.argv[1]; w,h=108,192
v=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-vf',f'scale={w}:{h}','-pix_fmt','gray','-f','rawvideo','-'],capture_output=True).stdout,'u1').reshape(-1,h,w).astype(int)
d=np.abs(np.diff(v,axis=0)).mean((1,2)); print('frames',len(v),'still',int((d<.02).sum()),'dark',int((v.mean((1,2))<15).sum()))
print('one-frame flashes',[i for i in range(1,len(v)-1) if d[i-1]>9 and d[i]>9 and np.abs(v[i+1]-v[i-1]).mean()<.4*min(d[i-1],d[i])])
print('loop join: last->first',round(np.abs(v[-1]-v[0]).mean(),2),'before join',np.round(d[-4:],2),'after',np.round(d[:3],2), 'mean brightness by second',[int(v[i:i+30].mean()) for i in range(0,len(v),30)])
a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar','48000','-f','f32le','-'],capture_output=True).stdout,'f4'); n=round(len(v)/30*48000); print('audio s',len(a)/48000,'join jump',round(float(abs(a[min(n,len(a))-1]-a[0])),4),'peak',round(float(abs(a).max()),3))
print(subprocess.run(['ffmpeg','-hide_banner','-i',p,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr[-420:])
