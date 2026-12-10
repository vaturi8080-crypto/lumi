import sys,os,math
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from make_icon import glow,star,mascot
from PIL import Image,ImageDraw,ImageFont,ImageFilter
HERE=os.path.dirname(os.path.abspath(__file__))
W,H=2048,1000
im=Image.new('RGBA',(W,H),(12,12,13,255))
# aurora
for (x,y,r,c,a) in [(0.30,0.55,780,(15,138,126),0.75),(0.45,0.20,620,(255,122,89),0.40),(0.15,0.15,520,(80,220,200),0.30),(0.85,0.9,700,(15,138,126),0.35)]:
    im.alpha_composite(glow((W,H),(W*x,H*y),r,c,a))
d=ImageDraw.Draw(im)
# faint dotted grid
for gx in range(0,W,48):
    for gy in range(0,H,48): d.point((gx,gy),fill=(255,255,255,26))
# floating subject tiles around the mascot
F=lambda w,s:ImageFont.truetype(os.path.join(HERE,'fonts',f'rubik-{w}.ttf'),s)
tiles=[('π',(47,107,255),(0.10,0.28),-10),('DNA',(22,163,74),(0.43,0.20),8),('H₂O',(8,145,178),(0.47,0.70),-6),('</>',(59,74,99),(0.07,0.72),7),('F=ma',(124,58,237),(0.27,0.86),-4)]
for txt,col,(x,y),rot in tiles:
    tw,th=210,140
    t=Image.new('RGBA',(tw+60,th+60),(0,0,0,0));td=ImageDraw.Draw(t)
    td.rounded_rectangle([30,38,30+tw,38+th],radius=30,fill=(0,0,0,110))
    t=t.filter(ImageFilter.GaussianBlur(10));td=ImageDraw.Draw(t)
    dark=tuple(int(c*0.55) for c in col)
    g=Image.new('RGBA',(tw,th));gd=ImageDraw.Draw(g)
    for i in range(th): gd.line([(0,i),(tw,i)],fill=tuple(int(col[k]+(dark[k]-col[k])*i/th) for k in range(3))+(255,))
    m=Image.new('L',(tw,th),0);ImageDraw.Draw(m).rounded_rectangle([0,0,tw-1,th-1],radius=30,fill=255)
    t.paste(g,(30,30),m);td=ImageDraw.Draw(t)
    hl=Image.new('RGBA',(tw,th),(0,0,0,0));hd=ImageDraw.Draw(hl)
    for i in range(th//2): hd.line([(0,i),(tw,i)],fill=(255,255,255,int(46*(1-i/(th/2)))))
    hm=Image.new('RGBA',(tw+60,th+60),(0,0,0,0));hm.paste(hl,(30,30),m);t.alpha_composite(hm)
    fnt=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',62 if len(txt)<4 else 50) if any(ch in txt for ch in 'π₂') else F(800,64 if len(txt)<4 else 52);bb=td.textbbox((0,0),txt,font=fnt)
    td.text((30+tw/2-(bb[2]-bb[0])/2-bb[0],30+th/2-(bb[3]-bb[1])/2-bb[1]),txt,font=fnt,fill=(255,255,255))
    t=t.rotate(rot,resample=Image.BICUBIC,expand=True)
    im.alpha_composite(t,(int(W*x-t.width/2),int(H*y-t.height/2)))
d=ImageDraw.Draw(im)
for (x,y,r) in [(0.20,0.12,22),(0.36,0.40,14),(0.04,0.50,12),(0.40,0.92,16),(0.95,0.12,14)]:star(d,W*x,H*y,r*2,(255,236,170,235))
mascot(im,W*0.27,H*0.47,215)
# wordmark + tagline
d=ImageDraw.Draw(im)
d.text((W*0.58,H*0.23),'Lumi',font=F(800,250),fill=(255,255,255))
d.rounded_rectangle([W*0.585,H*0.565,W*0.585+150,H*0.565+12],radius=6,fill=(255,122,89))
d.text((W*0.585,H*0.62),'A video lesson',font=F(500,78),fill=(232,240,238))
d.text((W*0.585,H*0.72),'for every topic',font=F(500,78),fill=(150,214,204))
out=sys.argv[1] if len(sys.argv)>1 else '/tmp/fg.png'
im.convert('RGB').resize((1024,500),Image.LANCZOS).save(out)
