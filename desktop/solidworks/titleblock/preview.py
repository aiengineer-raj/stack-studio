import json,sys
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
from matplotlib.patches import Circle, Rectangle
from PIL import Image
spec=json.load(open('veda-titleblock.json'))
sample={'ProjectNo':'A26 1011','Client':'Asian Paints_Chimney Height Increase','Consultant':'---','Unit':'---','Title':'STACK 30 m x ID 650 - GA','Title2':'',
 'Weight':'11,452','Scale':'1:100','DrawnBy':'RP','DrawnDate':'20.11.2026','CheckedBy':'','CheckedDate':'','ApprovedBy':'','ApprovedDate':'','SheetSize':'A3','DrawingNo':'A26 1011/CHD/001','AltNo':'0','AltNo1':'0','AltText1':'FIRST ISSUE','AltDate1':'20.11.2026','AltBy1':'RP'}
W,Hs=420,297; ml,m=20,10
full=len(sys.argv)>2
fig=plt.figure(figsize=(16.54,11.69) if full else (12,3.8));ax=fig.add_axes([0,0,1,1])
ox=W-m-spec['width']; oy=m
if full:
    ax.add_patch(Rectangle((0,0),W,Hs,fill=False,lw=0.3)); ax.add_patch(Rectangle((ml,m),W-ml-m,Hs-2*m,fill=False,lw=1.0))
for x1,y1,x2,y2,w in spec['lines']+spec['symbol']['lines']: ax.plot([ox+x1,ox+x2],[oy+y1,oy+y2],'k-',lw=w*2.2)
for cx,cy,r in spec['symbol']['circles']: ax.add_patch(Circle((ox+cx,oy+cy),r,fill=False,lw=0.6))
for t in spec['texts']:
    s=t['t'] if not t['p'] else sample.get(t['p'],'')
    if not s: continue
    ax.text(ox+t['x'],oy+t['y'],s,fontsize=t['h']*(2.6 if full else 3.4),ha={'L':'left','C':'center','R':'right'}[t['a']],va='baseline',family='DejaVu Sans',fontstretch='condensed',color='#000' if not t['p'] else '#0a3c8c')
x1,y1,x2,y2=spec['logo'];im=Image.open('/mnt/user-data/uploads/Downloads/VEDA LOGO.jpg')
s=min(x2-x1,y2-y1);cx=(x1+x2)/2;cy=(y1+y2)/2
ax.imshow(im,extent=(ox+cx-s/2,ox+cx+s/2,oy+cy-s/2,oy+cy+s/2))
if full: ax.set_xlim(-2,W+2);ax.set_ylim(-2,Hs+2)
else: ax.set_xlim(ox-3,W-m+3);ax.set_ylim(oy-3,oy+spec['height']+3)
ax.set_aspect('equal');ax.axis('off')
fig.savefig(sys.argv[1],dpi=160,facecolor='white');print('ok')
