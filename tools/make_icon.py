import numpy as np, math
from PIL import Image, ImageDraw, ImageFilter
S=2048
def radial(size,center,r,c0,c1):
    y,x=np.mgrid[0:size[1],0:size[0]].astype(np.float32)
    d=np.sqrt((x-center[0])**2+(y-center[1])**2)/r; d=np.clip(d,0,1)[...,None]
    a=np.array(c0,np.float32);b=np.array(c1,np.float32)
    return Image.fromarray((a*(1-d)+b*d).astype(np.uint8))
def glow(size,center,r,color,alpha):
    y,x=np.mgrid[0:size[1],0:size[0]].astype(np.float32)
    d=np.sqrt((x-center[0])**2+(y-center[1])**2)/r; a=np.clip(1-d,0,1)**2*alpha
    im=np.zeros((size[1],size[0],4),np.uint8); im[...,:3]=color; im[...,3]=(a*255).astype(np.uint8)
    return Image.fromarray(im,'RGBA')
def star(d,cx,cy,r,fill):
    pts=[]
    for i in range(8):
        ang=i*math.pi/4; rr=r if i%2==0 else r*0.28
        pts.append((cx+rr*math.sin(ang),cy-rr*math.cos(ang)))
    d.polygon(pts,fill=fill)
def mascot(img,cx,cy,R,shadow=True):
    """lamp face + open book, drawn onto RGBA img"""
    W,H=img.size
    if shadow:
        sh=Image.new('RGBA',img.size,(0,0,0,0));sd=ImageDraw.Draw(sh)
        sd.ellipse([cx-R*1.02,cy-R*0.9,cx+R*1.02,cy+R*1.2],fill=(0,30,26,120))
        img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(R*0.12)))
    img.alpha_composite(glow(img.size,(cx,cy),R*1.9,(255,176,90),0.55))
    # face sphere with shading
    face=radial(img.size,(cx-R*0.32,cy-R*0.38),R*1.55,(255,214,150),(232,82,44)).convert('RGBA')
    mask=Image.new('L',img.size,0);ImageDraw.Draw(mask).ellipse([cx-R,cy-R,cx+R,cy+R],fill=255)
    img.paste(face,(0,0),mask)
    d=ImageDraw.Draw(img)
    # specular highlight
    hl=Image.new('RGBA',img.size,(0,0,0,0));hd=ImageDraw.Draw(hl)
    hd.ellipse([cx-R*0.58,cy-R*0.74,cx-R*0.22,cy-R*0.52],fill=(255,250,235,120))
    img.alpha_composite(hl.filter(ImageFilter.GaussianBlur(R*0.06)))
    # eyes
    ink=(36,20,12,255)
    for ex in (-0.36,0.36):
        d.ellipse([cx+ex*R-R*0.12,cy-R*0.2-R*0.17,cx+ex*R+R*0.12,cy-R*0.2+R*0.17],fill=ink)
        d.ellipse([cx+ex*R-R*0.02,cy-R*0.31,cx+ex*R+R*0.07,cy-R*0.22],fill=(255,255,255,235))
    # cheeks
    ck=Image.new('RGBA',img.size,(0,0,0,0));cd=ImageDraw.Draw(ck)
    for ex in (-0.58,0.58): cd.ellipse([cx+ex*R-R*0.16,cy+R*0.02,cx+ex*R+R*0.16,cy+R*0.22],fill=(255,120,130,150))
    img.alpha_composite(ck.filter(ImageFilter.GaussianBlur(R*0.04)))
    # smile
    d.arc([cx-R*0.3,cy-R*0.08,cx+R*0.3,cy+R*0.36],start=20,end=160,fill=ink,width=max(2,int(R*0.075)))
    # open book under the face
    bw=R*1.25; by=cy+R*1.02
    for side in (-1,1):
        top=[(cx+side*(i/40)*bw, by-math.sin(i/40*math.pi)*R*0.22) for i in range(41)]
        th=R*0.2
        page=top+[(x,y+th) for x,y in reversed(top)]
        d.polygon([(x,y+R*0.07) for x,y in page],fill=(4,70,63,255))   # page edge (depth)
        d.polygon(page,fill=(255,255,255,255))
        for k in (0.35,0.6): # text lines
            pts=[(cx+side*(i/40)*bw*0.86+side*bw*0.08, by-math.sin(i/40*math.pi)*R*0.22+th*k) for i in range(4,37)]
            d.line(pts,fill=(160,215,205,255),width=max(1,int(R*0.025)))
    d.ellipse([cx-R*0.05,by-R*0.02,cx+R*0.05,by+R*0.24],fill=(4,70,63,255))
def make(full=True,bg=True,scale=1.0,size=S):
    img=Image.new('RGBA',(size,size),(0,0,0,0))
    if bg:
        base=radial((size,size),(size*0.5,size*0.38),size*0.85,(30,190,170),(5,52,47)).convert('RGBA');img.alpha_composite(base)
        img.alpha_composite(glow((size,size),(size*0.8,size*0.15),size*0.5,(255,140,90),0.16))
        img.alpha_composite(glow((size,size),(size*0.15,size*0.9),size*0.5,(120,240,220),0.14))
        d=ImageDraw.Draw(img)
        for (x,y,r) in [(0.2,0.22,0.045),(0.82,0.3,0.03),(0.78,0.78,0.038),(0.16,0.7,0.022)]:
            star(d,size*x,size*y,size*r*scale,(255,236,170,235))
    mascot(img,size*0.5,size*0.44,size*0.25*scale)
    return img
if __name__=='__main__':
    import os;make().save(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','store','icon-master-2048.png'))
