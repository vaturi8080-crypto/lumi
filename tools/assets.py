import sys,glob,math
import os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from make_icon import make,radial,glow,star,mascot
from PIL import Image,ImageDraw,ImageFont
A=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
master=Image.open(os.path.join(A,'store','icon-master-2048.png'))
def rs(im,n):return im.resize((n,n),Image.LANCZOS)
rs(master,512).convert('RGB').save(f'{A}/store/play-icon-512.png')
rs(master,1024).convert('RGB').save(f'{A}/store/icon-1024.png')
rs(master,512).save(f'{A}/www/icon-512.png');rs(master,192).save(f'{A}/www/icon-192.png')
fg=make(bg=False,scale=0.8,size=1024)          # adaptive foreground: mascot inside the safe zone
bgi=make(bg=True,scale=0.0001,size=1024)        # adaptive background: gradient + sparkles (mascot ~invisible at that scale)
b=Image.new('RGBA',(1024,1024),(246,242,231,255));ln=Image.new('RGBA',(1024,1024),(0,0,0,0));ld=ImageDraw.Draw(ln)
for i in range(1,12): ld.line([(0,i*1024/12),(1024,i*1024/12)],fill=(31,79,191,40),width=3)
ld.line([(154,0),(154,1024)],fill=(217,74,61,120),width=5);b.alpha_composite(ln)
dens={'mdpi':1,'hdpi':1.5,'xhdpi':2,'xxhdpi':3,'xxxhdpi':4}
res=f'{A}/android/app/src/main/res'
for k,m in dens.items():
    n=int(48*m);sq=rs(master,n);mask=Image.new('L',(n,n),0);ImageDraw.Draw(mask).rounded_rectangle([0,0,n-1,n-1],radius=int(n*.2),fill=255);o=Image.new('RGBA',(n,n));o.paste(sq,(0,0),mask);o.save(f'{res}/mipmap-{k}/ic_launcher.png')
    c=Image.new('L',(n,n),0);ImageDraw.Draw(c).ellipse([0,0,n-1,n-1],fill=255);o=Image.new('RGBA',(n,n));o.paste(sq,(0,0),c);o.save(f'{res}/mipmap-{k}/ic_launcher_round.png')
    f=int(108*m);rs(fg,f).save(f'{res}/mipmap-{k}/ic_launcher_foreground.png');rs(b,f).save(f'{res}/mipmap-{k}/ic_launcher_background.png')
open(f'{res}/mipmap-anydpi-v26/ic_launcher.xml','w').write('<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n    <background android:drawable="@mipmap/ic_launcher_background"/>\n    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>\n</adaptive-icon>\n')
import os
rr=f'{res}/mipmap-anydpi-v26/ic_launcher_round.xml'
if os.path.exists(rr):open(rr,'w').write(open(f'{res}/mipmap-anydpi-v26/ic_launcher.xml').read())
open(f'{res}/values/ic_launcher_background.xml','w').write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#F6F2E7</color>\n</resources>\n')
# splash screens: notebook page with the lamp
for f in glob.glob(f'{res}/drawable*/splash.png'):
    w,h=Image.open(f).size;W,H=w*2,h*2
    im=Image.new('RGBA',(W,H),(246,242,231,255));ln=Image.new('RGBA',(W,H),(0,0,0,0));ld=ImageDraw.Draw(ln)
    step=max(28,int(min(W,H)/14))
    for y in range(step,H,step): ld.line([(0,y),(W,y)],fill=(31,79,191,40),width=2)
    ld.line([(int(W*0.12),0),(int(W*0.12),H)],fill=(217,74,61,120),width=3);im.alpha_composite(ln)
    mascot(im,W/2,H/2-min(W,H)*0.05,min(W,H)*0.13,shadow=False)
    im.convert('RGB').resize((w,h),Image.LANCZOS).save(f)
# feature graphic: see tools/feature.py
import subprocess;subprocess.run([sys.executable,os.path.join(os.path.dirname(os.path.abspath(__file__)),'feature.py'),os.path.join(A,'store','feature-graphic-1024x500.png')],check=True)
print('assets ok')
