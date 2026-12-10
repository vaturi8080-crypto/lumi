import sys,os,math
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from make_icon import glow,star,mascot
from PIL import Image,ImageDraw,ImageFont,ImageFilter
HERE=os.path.dirname(os.path.abspath(__file__))
W,H=2048,1000
im=Image.new('RGBA',(W,H),(246,242,231,255))
ln=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(ln)
for gy in range(64,H,64): d.line([(0,gy),(W,gy)],fill=(31,79,191,42),width=3)
d.line([(150,0),(150,H)],fill=(217,74,61,130),width=5);im.alpha_composite(ln)
d=ImageDraw.Draw(im)
# floating subject tiles around the mascot
F=lambda w,s:ImageFont.truetype(os.path.join(HERE,'fonts',f'rubik-{w}.ttf'),s)
tiles=[('π',(47,107,255),(0.10,0.28),-10),('DNA',(22,163,74),(0.43,0.20),8),('H₂O',(8,145,178),(0.47,0.70),-6),('</>',(59,74,99),(0.07,0.72),7),('F=ma',(124,58,237),(0.27,0.86),-4)]
for txt,col,(x,y),rot in tiles:
    tw,th=210,140
    t=Image.new('RGBA',(tw+60,th+60),(0,0,0,0));td=ImageDraw.Draw(t)
    td.rounded_rectangle([30,40,30+tw,40+th],radius=30,fill=tuple(int(c*0.6) for c in col)+(255,))
    dark=tuple(int(c*0.55) for c in col)
    g=Image.new('RGBA',(tw,th));gd=ImageDraw.Draw(g)
    gd.rectangle([0,0,tw,th],fill=col+(255,))
    m=Image.new('L',(tw,th),0);ImageDraw.Draw(m).rounded_rectangle([0,0,tw-1,th-1],radius=30,fill=255)
    t.paste(g,(30,30),m);td=ImageDraw.Draw(t)
    fnt=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',62 if len(txt)<4 else 50) if any(ch in txt for ch in 'π₂') else F(800,64 if len(txt)<4 else 52);bb=td.textbbox((0,0),txt,font=fnt)
    td.text((30+tw/2-(bb[2]-bb[0])/2-bb[0],30+th/2-(bb[3]-bb[1])/2-bb[1]),txt,font=fnt,fill=(255,255,255))
    t=t.rotate(rot,resample=Image.BICUBIC,expand=True)
    im.alpha_composite(t,(int(W*x-t.width/2),int(H*y-t.height/2)))
d=ImageDraw.Draw(im)
mascot(im,W*0.27,H*0.45,175,shadow=False)
# wordmark + tagline
d=ImageDraw.Draw(im)
d.text((W*0.58,H*0.23),'Lumi',font=F(800,250),fill=(29,36,51))
d.rounded_rectangle([W*0.585,H*0.565,W*0.585+150,H*0.565+12],radius=6,fill=(217,74,61))
d.text((W*0.585,H*0.62),'A video lesson',font=F(500,78),fill=(29,36,51))
d.text((W*0.585,H*0.72),'for every topic',font=F(500,78),fill=(31,79,191))
out=sys.argv[1] if len(sys.argv)>1 else '/tmp/fg.png'
im.convert('RGB').resize((1024,500),Image.LANCZOS).save(out)
