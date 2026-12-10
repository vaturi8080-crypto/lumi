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
fg=make(bg=False,scale=0.64,size=1024)          # adaptive foreground: mascot inside the safe zone
bgi=make(bg=True,scale=0.0001,size=1024)        # adaptive background: gradient + sparkles (mascot ~invisible at that scale)
bgi=Image.new('RGBA',(1024,1024));from make_icon import radial as rad
b=rad((1024,1024),(512,390),870,(30,190,170),(5,52,47)).convert('RGBA');b.alpha_composite(glow((1024,1024),(820,150),512,(255,140,90),0.16));b.alpha_composite(glow((1024,1024),(150,920),512,(120,240,220),0.14))
d=ImageDraw.Draw(b)
for (x,y,r) in [(0.22,0.24,0.03),(0.8,0.3,0.022),(0.76,0.76,0.026),(0.2,0.72,0.018)]:star(d,1024*x,1024*y,1024*r,(255,236,170,235))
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
open(f'{res}/values/ic_launcher_background.xml','w').write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#0E7A70</color>\n</resources>\n')
# splash screens
for f in glob.glob(f'{res}/drawable*/splash.png'):
    w,h=Image.open(f).size;W,H=w*2,h*2
    im=rad((W,H),(W/2,H*0.42),max(W,H)*0.75,(24,160,144),(4,40,36)).convert('RGBA');mascot(im,W/2,H/2-min(W,H)*0.04,min(W,H)*0.16)
    im.convert('RGB').resize((w,h),Image.LANCZOS).save(f)
# feature graphic 1024x500
W,H=2048,1000
fgx=rad((W,H),(W*0.25,H*0.45),W*0.75,(30,190,170),(5,40,36)).convert('RGBA');fgx.alpha_composite(glow((W,H),(W*0.9,H*0.1),900,(255,140,90),0.18))
d=ImageDraw.Draw(fgx)
for (x,y,r) in [(0.07,0.2,24),(0.42,0.18,16),(0.38,0.8,20),(0.08,0.82,12)]:star(d,W*x,H*y,r*2,(255,236,170,235))
mascot(fgx,W*0.22,H*0.44,250)
B='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf';R='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
d=ImageDraw.Draw(fgx)
d.text((W*0.45,H*0.24),'Lumi',font=ImageFont.truetype(B,220),fill=(255,255,255))
d.text((W*0.455,H*0.57),'A video lesson for every topic',font=ImageFont.truetype(R,62),fill=(220,245,240))
d.text((W*0.455,H*0.68),'Hebrew · US English · UK English',font=ImageFont.truetype(R,62),fill=(255,190,120))
fgx.convert('RGB').resize((1024,500),Image.LANCZOS).save(f'{A}/store/feature-graphic-1024x500.png')
print('assets ok')
