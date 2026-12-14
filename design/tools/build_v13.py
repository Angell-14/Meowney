"""Home v13 'Yarn': today's money = Patchy's ball of yarn (shrinks + unrolls as you spend),
week = a knitted scarf (one stripe per day), budgets = yarn balls in a wicker basket. INR."""
import math, os
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(f'{D}/tools/build_v12.py').read().split("\ncss = '''")[0]
ns = {'__file__': f'{D}/tools/build_v12.py'}; exec(src, ns)
style, defs, INK, KRAFT, KRAFT_D = ns['style'], ns['defs'], ns['INK'], ns['KRAFT'], ns['KRAFT_D']
HEAD = 'Fredoka, Nunito'
_u = [0]

def yarn(cx, cy, r, col, dark, light):
    _u[0] += 1; u = _u[0]
    sw = max(1.3, r*0.045)
    arcs = ''
    # wool look: two families of soft wrapping strands (light), plus a few darker grooves
    for ang, n, bend in ((-28, 6, 0.42), (62, 5, 0.5)):
        for i in range(n):
            off = (i - (n-1)/2) * r * 0.30
            arcs += f'<path d="M{cx-r*1.1:.1f} {cy+off:.1f} Q{cx:.1f} {cy+off-r*bend:.1f} {cx+r*1.1:.1f} {cy+off:.1f}" transform="rotate({ang} {cx} {cy})" fill="none" stroke="{light}" stroke-width="{sw:.1f}" stroke-linecap="round" opacity=".85"/>'
    for i in range(3):
        off = (i-1) * r * 0.42
        arcs += f'<path d="M{cx-r*1.1:.1f} {cy+off+r*0.12:.1f} Q{cx:.1f} {cy+off-r*0.3:.1f} {cx+r*1.1:.1f} {cy+off+r*0.12:.1f}" transform="rotate(-28 {cx} {cy})" fill="none" stroke="{dark}" stroke-width="{sw*0.9:.1f}" opacity=".35"/>'
    return f'''<g><clipPath id="yc{u}"><circle cx="{cx}" cy="{cy}" r="{r}"/></clipPath>
      <circle cx="{cx}" cy="{cy}" r="{r+1.5}" fill="{dark}"/><circle cx="{cx}" cy="{cy}" r="{r}" fill="{col}"/>
      <g clip-path="url(#yc{u})">{arcs}<circle cx="{cx+r*0.35:.1f}" cy="{cy+r*0.45:.1f}" r="{r*0.9:.1f}" fill="{dark}" opacity=".12"/></g>
      <ellipse cx="{cx-r*.38:.1f}" cy="{cy-r*.42:.1f}" rx="{r*.2:.1f}" ry="{r*.11:.1f}" fill="#fff" opacity=".5" transform="rotate(-30 {cx-r*.38:.1f} {cy-r*.42:.1f})"/></g>'''

def tag(x, y, rot, big, small, w=104):
    return f'''<g transform="rotate({rot} {x} {y})">
      <path d="M{x} {y} h{w} v46 h-{w} l-10 -23z" fill="{KRAFT}" stroke="{KRAFT_D}" stroke-width="1.3" stroke-linejoin="round"/>
      <circle cx="{x+2}" cy="{y+23}" r="3" fill="#fff" stroke="{KRAFT_D}"/>
      <text x="{x+w/2+4}" y="{y+27}" text-anchor="middle" font-family="Caveat" font-weight="700" font-size="30" fill="{INK}">{big}</text>
      <text x="{x+w/2+4}" y="{y+41}" text-anchor="middle" font-family="Caveat" font-weight="600" font-size="13" fill="#6B5848">{small}</text></g>'''

def hero(mode):
    ev = mode == 'evening'
    r = 64 if ev else 78
    big, small = ('₹610', 'left today · of ₹920') if ev else ('₹925', 'for today · fresh ball!')
    # loose thread trailing from the ball across the floor (longer when more is spent)
    thread = ('M262 232 C 240 262, 200 270, 170 262 S 110 250, 80 266 S 30 286, 6 276' if ev
              else 'M262 248 C 250 262, 236 268, 222 266')
    rug = '<ellipse cx="190" cy="262" rx="176" ry="22" fill="#EEF4FF"/><ellipse cx="190" cy="262" rx="150" ry="15" fill="none" stroke="#DCE8FF" stroke-width="3" stroke-dasharray="10 8"/>'
    return f'''<svg class="hero13" viewBox="0 20 390 270">
      {rug}
      <path d="{thread}" fill="none" stroke="#3B7BFF" stroke-width="3.2" stroke-linecap="round"/>
      <use href="#cat-happy" x="18" y="92" width="160" height="178"/>
      <g>{yarn(272, 248-r, r, '#3B7BFF', '#2558D6', '#7FA9FF')}</g>
      <path d="M{272-r*0.2:.1f} {248-r*1.98:.1f} Q{262-r*0.2:.1f} {248-2*r-14:.1f} 262 {248-2*r-24:.1f}" fill="none" stroke="#B9956A" stroke-width="1.6"/>
      {tag(262, 248-2*r-50, -5, big, small, w=112)}
    </svg>'''

def scarf(morning=False):
    days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
    state = ['ok','ok','bad','ok','now','fut','fut'] if morning else ['ok','ok','bad','now','fut','fut','fut']
    W, H, x0, y0 = 46, 40, 34, 10
    g = ''
    # fringe left / right
    for i in range(6):
        y = y0 + 4 + i*6.5
        g += f'<line x1="{x0-12}" y1="{y:.1f}" x2="{x0}" y2="{y:.1f}" stroke="#7FA9FF" stroke-width="2.4" stroke-linecap="round"/>'
        g += f'<line x1="{x0+7*W}" y1="{y:.1f}" x2="{x0+7*W+12}" y2="{y:.1f}" stroke="#D5DEEA" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="3 3"/>'
    for i,(d,s) in enumerate(zip(days, state)):
        x = x0 + i*W
        col, dark = {'ok':('#3B7BFF','#2558D6'), 'bad':('#FF8A8A','#E05656'), 'now':('#3B7BFF','#2558D6')}.get(s, (None,None))
        if s in ('ok','bad'):
            g += f'<rect x="{x}" y="{y0}" width="{W}" height="{H}" fill="{col}"/>'
            for row in range(4):
                for c in range(5):
                    vx, vy = x + 5 + c*9, y0 + 6 + row*9
                    g += f'<path d="M{vx} {vy} l3.5 5 l3.5 -5" fill="none" stroke="{dark}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/>'
        elif s == 'now':
            kw = W*0.45
            g += f'<rect x="{x}" y="{y0}" width="{W}" height="{H}" fill="#fff" stroke="#BFD3F7" stroke-width="1.5" stroke-dasharray="4 3"/>'
            g += f'<rect x="{x}" y="{y0}" width="{kw:.1f}" height="{H}" fill="{col}"/>'
            for row in range(4):
                for c in range(2):
                    vx, vy = x + 4 + c*9, y0 + 6 + row*9
                    g += f'<path d="M{vx} {vy} l3.5 5 l3.5 -5" fill="none" stroke="{dark}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/>'
            # knitting needles
            g += f'<line x1="{x+kw-6:.1f}" y1="{y0-14}" x2="{x+kw+10:.1f}" y2="{y0+H+12}" stroke="#C7B08E" stroke-width="3" stroke-linecap="round"/><circle cx="{x+kw-6:.1f}" cy="{y0-14}" r="4" fill="#FF9A6B"/>'
            g += f'<line x1="{x+kw+14:.1f}" y1="{y0-14}" x2="{x+kw-4:.1f}" y2="{y0+H+12}" stroke="#C7B08E" stroke-width="3" stroke-linecap="round"/><circle cx="{x+kw+14:.1f}" cy="{y0-14}" r="4" fill="#FF9A6B"/>'
        else:
            g += f'<rect x="{x+1}" y="{y0+1}" width="{W-2}" height="{H-2}" rx="2" fill="none" stroke="#D5DEEA" stroke-width="1.5" stroke-dasharray="4 3"/>'
        lab_col = '#3B7BFF' if s=='now' else '#A9B5C8'
        g += f'<text x="{x+W/2}" y="{y0+H+20}" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="11" fill="{lab_col}">{"Today" if s=="now" else d}</text>'
    return f'<svg class="scarf" viewBox="0 -8 390 82">{g}</svg>'

def basket():
    balls = [('groceries','#FF8A3D','#E0691C','#FFB37A','₹1,240','Groceries',40,''),
             ('eating','#F2B705','#C99500','#FFD54F','₹150','Eating out',22,'nearly gone!'),
             ('transport','#7B5CF0','#5B3FD0','#A894FF','₹420','Transport',30,''),
             ('fun','#1C9BD8','#0E7DB3','#6CC3EE','₹1,050','Fun',38,'')]
    xs = [62, 150, 236, 322]
    g = ''
    # balls sit inside the basket (drawn first, basket front drawn over them)
    for (ic,c,d,l,amt,n,r,warn),x in zip(balls,xs):
        g += yarn(x, 92-r*0.6, r, c, d, l)
    # wicker basket front
    g += '<path d="M14 84 H376 L360 150 Q358 158 350 158 H40 Q32 158 30 150Z" fill="#E7C49A" stroke="#C99D6B" stroke-width="2" stroke-linejoin="round"/>'
    for y in (100, 116, 132, 146):
        g += f'<path d="M22 {y} Q195 {y+6} 368 {y}" fill="none" stroke="#C99D6B" stroke-width="1.6" opacity=".7"/>'
    for x in range(40, 360, 22):
        g += f'<line x1="{x}" y1="86" x2="{x+2}" y2="156" stroke="#D8B184" stroke-width="2"/>'
    g += '<rect x="8" y="78" width="374" height="12" rx="6" fill="#D9AF7E" stroke="#C99D6B" stroke-width="1.5"/>'
    # tags hanging on the basket rim
    for (ic,c,d,l,amt,n,r,warn),x in zip(balls,xs):
        g += f'''<g transform="rotate({-3 if x%2 else 3} {x} 96)"><rect x="{x-32}" y="96" width="64" height="30" rx="4" fill="{KRAFT}" stroke="{KRAFT_D}" stroke-width="1.2"/>
          <use href="#ic-{ic}" x="{x-28}" y="102" width="17" height="17"/>
          <text x="{x+10}" y="117" text-anchor="middle" font-family="Caveat" font-weight="700" font-size="{15 if len(amt)<6 else 14}" fill="{INK}">{amt}</text></g>'''
        g += f'<text x="{x}" y="180" text-anchor="middle" font-family="{HEAD}" font-weight="600" font-size="13.5" fill="#152B52">{n}</text>'
        if warn: g += f'<text x="{x}" y="195" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="10.5" fill="#B77900">{warn}</text>'
    return f'<svg class="basket" viewBox="0 0 390 200">{g}</svg>'

def home(mode):
    ev = mode == 'evening'
    greet, date = ('Good evening','Thursday, 17 Dec') if ev else ('Good morning','Friday, 18 Dec')
    say = 'You saved ₹45 yesterday!' if ev else 'New day, new ball!'
    stats = ('19 days', 'till payday', '₹3,420', 'left this week') if ev else ('18 days','till payday','₹2,810','left this week')
    t = ''.join(f'<div class="tab{" on" if k=="home" else ""}"><svg><use href="#ic-tab-{k}"/></svg>{k.title()}</div>' for k in ['home','activity','plan','settings'])
    return f'''<div><div class="cap">Home v13<small>{mode} · yarn</small></div>
<div class="phone" id="y{mode}"><div class="island"></div><div class="sb"><span>9:41</span><svg width="70" height="14"><use href="#sbar"/></svg></div>
  <div class="pad"><div class="h8"><div><div class="t1">{date}</div><div class="t2">{greet}</div></div><div class="streak"><svg><use href="#ic-flame"/></svg>5</div></div></div>
  <div class="herowrap13">{hero(mode)}<div class="say13">{say}</div></div>
  <div class="pad"><div class="sec8" style="margin-top:6px"><h2>Patchy's week scarf</h2></div></div>
  {scarf(not ev)}
  <div class="pad"><div class="mini13"><div><b>{stats[0]}</b> {stats[1]}</div><i></i><div><b>{stats[2]}</b> {stats[3]}</div></div>
  <div class="sec8" style="margin-top:22px"><h2>Budget basket</h2><a>See all</a></div></div>
  {basket()}
  <div class="fade"></div><div class="dock"><div class="tabs">{t}</div><div class="fab"><svg><use href="#ic-ui-plus"/></svg></div></div><div class="homeind"></div>
</div></div>'''

css = '''
.herowrap13{position:relative;margin-top:4px}
.hero13{width:390px;height:270px;display:block}
.say13{position:absolute;left:22px;top:44px;background:#fff;border-radius:16px 16px 16px 4px;padding:7px 12px;font:600 13px var(--head);color:var(--ink);box-shadow:0 6px 16px rgba(21,43,82,.12),0 0 0 1px rgba(21,43,82,.05)}
.scarf{width:390px;height:82px;display:block;margin-top:6px}
.mini13{display:flex;align-items:center;justify-content:center;gap:16px;margin-top:6px;font:700 13px var(--body);color:var(--ink-3)}
.mini13 b{font:600 16px var(--head);color:var(--ink);margin-right:3px}
.mini13 i{width:1px;height:18px;background:var(--line)}
.basket{width:390px;height:200px;display:block;margin-top:2px}
.phone.long{height:1060px}
'''
html = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Tally — Home v13 (yarn)</title>
<link rel="stylesheet" href="fonts/fonts.css">{style}{css}</style></head><body>
<svg width="0" height="0" style="position:absolute"><defs>{defs}</defs></svg>
{home('evening')}{home('morning')}
</body></html>'''
open(f'{D}/mockups-v13-home.html','w').write(html); print('ok')
