"""Patchy v2: extra-fluffy white & orange kitten (cloud-outline fur), SVG <symbol> defs."""
import math

W="#FFFFFF"; CREAM="#FFF4EA"; SHADE="#F6E9DF"; OR="#FFA048"; OR_D="#EE8124"; LINE="#E6BFA2"
PINK="#FFB3C3"; PINK_D="#FF8FA6"; INK="#2A1F3D"; INK2="#4B3D6E"

def cloud(cx, cy, rx, ry, n, br, start=0.0, skip=()):
    """Fluffy blob = core ellipse + n bump circles on its rim. Returns list of (x,y,r)."""
    pts=[]
    for i in range(n):
        if i in skip: continue
        t=start+2*math.pi*i/n
        pts.append((cx+(rx-br*0.55)*math.cos(t), cy+(ry-br*0.55)*math.sin(t), br))
    return pts

def blob_svg(core, bumps, fill, line, lw=1.8):
    cx,cy,rx,ry=core
    o=f'<ellipse cx="{cx}" cy="{cy}" rx="{rx-2+lw}" ry="{ry-2+lw}" fill="{line}"/>'+''.join(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r+lw:.1f}" fill="{line}"/>' for x,y,r in bumps)
    f=f'<ellipse cx="{cx}" cy="{cy}" rx="{rx-2}" ry="{ry-2}" fill="{fill}"/>'+''.join(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="{fill}"/>' for x,y,r in bumps)
    return o, f

def clip_shapes(core,bumps):
    cx,cy,rx,ry=core
    return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx-2}" ry="{ry-2}"/>'+''.join(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}"/>' for x,y,r in bumps)

# ---------- geometry (viewBox 0 0 160 170) ----------
HEAD=(80,72,54,45); head_b=cloud(*HEAD,26,9,0.12)
# cheek tufts
tufts = [(26,84,7),(22,76,5.5),(134,84,7),(138,76,5.5),(30,92,5),(130,92,5)]
head_b += tufts
BODY=(80,130,38,30); body_b=cloud(*BODY,18,8.5,0.2)
TAIL=[(114,146,9),(124,142,9.5),(132,134,10),(137,124,10),(138,113,10),(135,103,9.5)]
TIP=[(131,95,9),(127,89,7.5)]

def tail():
    o=''.join(f'<circle cx="{x}" cy="{y}" r="{r+1.8}" fill="{OR_D}"/>' for x,y,r in TAIL+TIP)
    f=''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{OR}"/>' for x,y,r in TAIL)+''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{W}"/>' for x,y,r in TIP)
    # fur strokes
    f+=f'<path d="M126 128q4-2 6 1M130 112q4-1 5 2" stroke="{OR_D}" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".6"/>'
    return o+f

def ears(uid, droop=0):
    L=f'''<g transform="rotate({-droop} 46 50)">
      <path d="M30 56 Q27 14 46 18 Q60 26 66 44Z" fill="{OR}" stroke="{OR_D}" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M37 50 Q36 28 46 29 Q54 34 58 44Z" fill="{PINK}"/>
      <path d="M40 46 l4 -6 M44 46 l3 -8 M48 46 l3 -5" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></g>'''
    R=f'''<g transform="rotate({droop} 114 50)">
      <path d="M130 56 Q133 14 114 18 Q100 26 94 44Z" fill="{W}" stroke="{LINE}" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M123 50 Q124 28 114 29 Q106 34 102 44Z" fill="{PINK}"/>
      <path d="M131 32 Q131 16 114 18 Q120 22 131 32Z" fill="{OR}"/>
      <path d="M120 46 l-4 -6 M116 46 l-3 -8 M112 46 l-3 -5" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></g>'''
    return L+R

def head(uid):
    o,f=blob_svg(HEAD,head_b,W,LINE)
    clip=f'<clipPath id="hc{uid}">{clip_shapes(HEAD,head_b)}</clipPath>'
    patches=f'''<g clip-path="url(#hc{uid})">
      <ellipse cx="118" cy="44" rx="30" ry="22" fill="{OR}"/>
      <path d="M74 32 q2 -6 4 0 M80 30 q2 -7 4 0 M86 32 q2 -6 4 0" stroke="{OR}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
    </g>'''
    toptuft=f'<path d="M72 29 q3 -10 8 -2 q4 -9 8 2" fill="{W}" stroke="{LINE}" stroke-width="1.6" stroke-linejoin="round"/>'
    return clip+o+toptuft+f+patches

def body(uid):
    o,f=blob_svg(BODY,body_b,W,LINE)
    clip=f'<clipPath id="bc{uid}">{clip_shapes(BODY,body_b)}</clipPath>'
    inner=f'''<g clip-path="url(#bc{uid})">
      <ellipse cx="112" cy="122" rx="16" ry="20" fill="{OR}"/>
      <ellipse cx="80" cy="140" rx="22" ry="17" fill="{CREAM}"/>
    </g>'''
    chest=f'<path d="M64 104 l5 8 l5 -7 l6 8 l6 -8 l5 7 l5 -8" fill="{W}" stroke="{LINE}" stroke-width="1.4" stroke-linejoin="round"/>'
    return clip+o+f+inner+chest

def eyes(dy=0, look=0, big=1.0):
    rx,ry=10.5*big,12*big
    e=''
    for cx in (60,100):
        e+=f'<ellipse cx="{cx}" cy="{76+dy}" rx="{rx}" ry="{ry}" fill="{INK}"/>'
        e+=f'<ellipse cx="{cx}" cy="{80+dy}" rx="{rx*0.72:.1f}" ry="{ry*0.5:.1f}" fill="{INK2}"/>'
        e+=f'<circle cx="{cx+3.5+look}" cy="{71+dy}" r="{4.2*big:.1f}" fill="#fff"/>'
        e+=f'<circle cx="{cx-4+look}" cy="{82+dy}" r="{1.9*big:.1f}" fill="#fff"/>'
        e+=f'<circle cx="{cx+5+look}" cy="{80+dy}" r="1" fill="#fff" opacity=".8"/>'
    return e

blush=f'<ellipse cx="44" cy="91" rx="9" ry="5.2" fill="{PINK}" opacity=".85"/><ellipse cx="116" cy="91" rx="9" ry="5.2" fill="{PINK}" opacity=".85"/>'+\
      f'<path d="M40 90l2-2M44 90l2-2M112 90l2-2M116 90l2-2" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".9"/>'
nose=f'<path d="M76.5 86 Q80 84.3 83.5 86 Q81.2 90 80 90 Q78.8 90 76.5 86Z" fill="{PINK_D}"/>'
mouth=f'<path d="M73 92 Q76.5 97 80 92.5 Q83.5 97 87 92" fill="none" stroke="{INK}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'
whisk=f'<path d="M24 86 L40 88 M25 94 L40 92 M136 86 L120 88 M135 94 L120 92" stroke="#D6BFAE" stroke-width="1.5" stroke-linecap="round"/>'

def paw(cx,cy,rot=0,beans=False,col=W,line=LINE):
    s=f'<g transform="rotate({rot} {cx} {cy})"><ellipse cx="{cx}" cy="{cy}" rx="11.5" ry="9.5" fill="{col}" stroke="{line}" stroke-width="1.6"/>'
    if beans:
        s+=f'<ellipse cx="{cx}" cy="{cy+2}" rx="4.2" ry="3.4" fill="{PINK}"/><circle cx="{cx-5.5}" cy="{cy-3}" r="2" fill="{PINK}"/><circle cx="{cx}" cy="{cy-5}" r="2" fill="{PINK}"/><circle cx="{cx+5.5}" cy="{cy-3}" r="2" fill="{PINK}"/>'
    else:
        s+=f'<path d="M{cx-3.5} {cy-4}v4M{cx+3.5} {cy-4}v4" stroke="{line}" stroke-width="1.3" stroke-linecap="round"/>'
    return s+'</g>'

shadow='<ellipse cx="80" cy="163" rx="46" ry="6" fill="#7FA6D8" opacity=".22"/>'
feet=paw(62,156)+paw(98,156)

def cat(uid, face, extra_back='', extra_front='', droop=0, arms=''):
    return shadow+tail()+body(uid)+feet+extra_back+ears(uid,droop)+head(uid)+face+arms+extra_front

face_happy=eyes()+blush+nose+mouth+whisk
happy=cat('h',face_happy,arms=paw(36,112,-25,beans=True))

worried_face=eyes(dy=2)+nose+whisk+\
  f'<path d="M50 63 L67 58 M110 63 L93 58" stroke="{INK}" stroke-width="2.8" stroke-linecap="round"/>'+\
  f'<path d="M73 97 q3.5-3 7 0 t7 0" fill="none" stroke="{INK}" stroke-width="2.4" stroke-linecap="round"/>'+\
  f'<path d="M134 54 q7 9 0 14 q-7-5 0-14z" fill="#8CCBFF"/>'+\
  f'<ellipse cx="44" cy="92" rx="8" ry="4.5" fill="{PINK}" opacity=".6"/><ellipse cx="116" cy="92" rx="8" ry="4.5" fill="{PINK}" opacity=".6"/>'
worried=cat('w',worried_face,droop=10)

sad_face=f'<path d="M50 79 Q60 86 70 79 M90 79 Q100 86 110 79" fill="none" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>'+\
  f'<path d="M50 66 L67 62 M110 66 L93 62" stroke="{INK}" stroke-width="2.6" stroke-linecap="round"/>'+nose+whisk+\
  f'<path d="M73 99 Q80 93 87 99" fill="none" stroke="{INK}" stroke-width="2.4" stroke-linecap="round"/>'+\
  f'<path d="M56 86 q5 9 0 13 q-5-4 0-13z" fill="#8CCBFF"/>'+\
  f'<ellipse cx="44" cy="92" rx="8" ry="4.5" fill="{PINK}" opacity=".6"/><ellipse cx="116" cy="92" rx="8" ry="4.5" fill="{PINK}" opacity=".6"/>'
sad=cat('s',sad_face,droop=24)

party_face=f'<path d="M50 79 Q60 69 70 79 M90 79 Q100 69 110 79" fill="none" stroke="{INK}" stroke-width="3.2" stroke-linecap="round"/>'+blush+nose+whisk+\
  f'<path d="M71 92 Q80 94 89 92 Q88 106 80 106 Q72 106 71 92Z" fill="{INK}"/><path d="M75 101 Q80 98 85 101 Q83 105 80 105 Q77 105 75 101Z" fill="#FF7E95"/>'
hat=f'<path d="M64 34 L80 -2 L96 34 Q80 40 64 34Z" fill="#3B7BFF" stroke="#2D68F0" stroke-width="1.5" stroke-linejoin="round"/><path d="M69 22 L91 22 M73 12 L87 12" stroke="#FFD34D" stroke-width="3.5" stroke-linecap="round"/><circle cx="80" cy="-2" r="5.5" fill="#FFD34D"/>'
party=cat('p',party_face,arms=paw(36,108,-40,beans=True)+paw(124,108,40,beans=True),extra_front=hat)

def head_only(uid):
    return ears(uid)+head(uid)+face_happy

face=head_only('f')
peek=head_only('k')
peek_paws=paw(58,11,0,False)+paw(102,11,0,False,OR,OR_D)

def sym(id_,inner,vb="0 -8 160 178"):
    return f'<symbol id="{id_}" viewBox="{vb}" overflow="visible">{inner}</symbol>'

defs="\n".join([sym("cat-happy",happy),sym("cat-worried",worried),sym("cat-sad",sad),sym("cat-party",party),
    sym("cat-face",face,"20 12 120 100"),sym("cat-peek",peek,"0 0 160 120"),sym("cat-paws",peek_paws,"0 0 160 22")])
if __name__=="__main__":
    import sys; open(sys.argv[1],"w").write(defs)
