"""Home v14 — polished Yarn direction (owner's pick)."""
import math, os, sys
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, f'{D}/tools'); from yarn import yarn
src = open(f'{D}/tools/build_v12.py').read().split("\ncss = '''")[0]
ns = {'__file__': f'{D}/tools/build_v12.py'}; exec(src, ns)
style, defs, INK, KRAFT, KRAFT_D = ns['style'], ns['defs'], ns['INK'], ns['KRAFT'], ns['KRAFT_D']
HEAD = 'Fredoka, Nunito'
BLUE, BLUE_D, BLUE_L = '#3B7BFF', '#2558D6', '#8DB4FF'

def tag(x, y, rot, big, small, w=112):
    return f'''<g transform="rotate({rot} {x} {y})">
      <path d="M{x} {y} h{w} q4 0 4 4 v38 q0 4 -4 4 h-{w} l-12 -23z" fill="{KRAFT}" stroke="{KRAFT_D}" stroke-width="1.3" stroke-linejoin="round"/>
      <circle cx="{x+1}" cy="{y+23}" r="3.2" fill="#fff" stroke="{KRAFT_D}"/>
      <text x="{x+w/2+6}" y="{y+28}" text-anchor="middle" font-family="Caveat" font-weight="700" font-size="31" fill="{INK}">{big}</text>
      <text x="{x+w/2+6}" y="{y+41}" text-anchor="middle" font-family="Caveat" font-weight="600" font-size="13" fill="#6B5848">{small}</text></g>'''

def hero(mode):
    ev = mode == 'evening'
    r = 60 if ev else 74
    cx, floor = 282, 240
    cy = floor - r
    big, small = ('₹610', 'left today · of ₹920') if ev else ('₹925', 'for today · a fresh ball!')
    thread = (f'M{cx-r*0.7:.0f} {floor-6} C {cx-r-20:.0f} {floor+14}, 190 {floor+16}, 150 {floor+10} S 70 {floor-2}, 40 {floor+14} S 8 {floor+24}, -6 {floor+18}' if ev
              else f'M{cx-r*0.8:.0f} {floor-6} C {cx-r-14:.0f} {floor+8}, {cx-r-34:.0f} {floor+12}, {cx-r-48:.0f} {floor+8}')
    lx, ly = cx + r*0.62 + r*0.44, cy - r*0.78 - r*0.12   # loose-end tip
    return f'''<svg class="hero14" viewBox="0 0 390 270">
      <ellipse cx="196" cy="{floor+4}" rx="182" ry="22" fill="#F1F6FF"/>
      <ellipse cx="196" cy="{floor+4}" rx="160" ry="15" fill="none" stroke="#DCE8FF" stroke-width="3" stroke-dasharray="1 9" stroke-linecap="round"/>
      <path d="{thread}" fill="none" stroke="{BLUE}" stroke-width="3.4" stroke-linecap="round"/>
      <g transform="translate(206 78) scale(-1 1)"><use href="#cat-happy" width="164" height="182"/></g>
      {yarn(cx, cy, r, BLUE, BLUE_D, BLUE_L)}
      <path d="M{lx:.1f} {ly+r*0.2:.1f} Q{lx+8:.1f} {ly-18:.1f} {lx-24:.1f} {cy-r-30:.1f}" fill="none" stroke="#B9956A" stroke-width="1.5"/>
      {tag(cx-r-14 if ev else cx-r+2, cy-r-66 if ev else cy-r-60, -6, big, small, 112)}
    </svg>'''

def knit(x, y, w, h, dark, cols):
    g = ''
    for row in range(4):
        for c in range(cols):
            vx, vy = x + 5 + c*9, y + 6 + row*9
            g += f'<path d="M{vx} {vy} l3.5 5 l3.5 -5" fill="none" stroke="{dark}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" opacity=".6"/>'
    return g

def scarf(morning=False):
    days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
    state = ['ok','ok','bad','ok','now','fut','fut'] if morning else ['ok','ok','bad','now','fut','fut','fut']
    W, H, x0, y0 = 46, 40, 34, 8
    g = f'<ellipse cx="195" cy="{y0+H+6}" rx="170" ry="5" fill="#1B3A7A" opacity=".06"/>'
    for i in range(6):   # fringes
        y = y0 + 5 + i*6
        g += f'<path d="M{x0} {y} q-7 1 -13 -1" fill="none" stroke="{BLUE}" stroke-width="2.6" stroke-linecap="round"/>'
        g += f'<path d="M{x0+7*W} {y} q7 1 13 -1" fill="none" stroke="#D5DEEA" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="2 4"/>'
    for i,(d,s) in enumerate(zip(days, state)):
        x = x0 + i*W
        rl = 'rx="6"' if False else ''
        if s in ('ok','bad'):
            col, dark = (BLUE, BLUE_D) if s=='ok' else ('#FF8A8A', '#E05656')
            g += f'<rect x="{x}" y="{y0}" width="{W+0.5}" height="{H}" fill="{col}"/>' + knit(x, y0, W, H, dark, 5)
        elif s == 'now':
            kw = W*0.45
            g += f'<rect x="{x+.75}" y="{y0+.75}" width="{W-1.5}" height="{H-1.5}" rx="3" fill="#fff" stroke="#BFD3F7" stroke-width="1.5" stroke-dasharray="4 3"/>'
            g += f'<rect x="{x}" y="{y0}" width="{kw:.1f}" height="{H}" fill="{BLUE}"/>' + knit(x, y0, kw, H, BLUE_D, 2)
            g += f'<line x1="{x+kw-8:.1f}" y1="{y0-14}" x2="{x+kw+10:.1f}" y2="{y0+H+10}" stroke="#C7B08E" stroke-width="3" stroke-linecap="round"/><circle cx="{x+kw-8:.1f}" cy="{y0-14}" r="4.2" fill="#FF9A6B"/>'
            g += f'<line x1="{x+kw+14:.1f}" y1="{y0-14}" x2="{x+kw-6:.1f}" y2="{y0+H+10}" stroke="#C7B08E" stroke-width="3" stroke-linecap="round"/><circle cx="{x+kw+14:.1f}" cy="{y0-14}" r="4.2" fill="#FF9A6B"/>'
        else:
            g += f'<rect x="{x+1.5}" y="{y0+1.5}" width="{W-3}" height="{H-3}" rx="3" fill="none" stroke="#D5DEEA" stroke-width="1.5" stroke-dasharray="4 3"/>'
        lab = '#3B7BFF' if s=='now' else '#A9B5C8'
        g += f'<text x="{x+W/2}" y="{y0+H+21}" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="11" fill="{lab}">{"Today" if s=="now" else d}</text>'
    # rounded ends mask: soften the first segment corners
    g = f'<defs><clipPath id="sc{int(morning)}"><rect x="{x0}" y="{y0}" width="{7*W}" height="{H}" rx="7"/><rect x="0" y="{y0+H}" width="390" height="40"/><rect x="0" y="-20" width="390" height="{y0+20}"/><rect x="0" y="0" width="{x0}" height="80"/><rect x="{x0+7*W}" y="0" width="60" height="80"/></clipPath></defs><g clip-path="url(#sc{int(morning)})">{g}</g>'
    return f'<svg class="scarf14" viewBox="0 -10 390 84">{g}</svg>'

def basket():
    balls = [('groceries','#FF8A3D','#E0691C','#FFC296','₹1,240','Groceries',.44,''),
             ('eating','#F2B705','#C99500','#FFE27A','₹150','Eating out',.11,'nearly gone!'),
             ('transport','#7B5CF0','#5B3FD0','#B5A5FF','₹420','Transport',.6,''),
             ('fun','#1C9BD8','#0E7DB3','#86D0F2','₹1,050','Fun',1.0,'')]
    xs = [64, 150, 238, 324]
    g = ''
    for (ic,c,d,l,amt,n,fr,warn),x in zip(balls,xs):
        r = 16 + 26*math.sqrt(fr)
        g += yarn(x, 96 - r*0.62, r, c, d, l, loose=False)
    # basket body with a woven (brick) pattern
    g += '<defs><clipPath id="bk"><path d="M16 88 H374 L358 152 Q356 160 348 160 H42 Q34 160 32 152Z"/></clipPath></defs>'
    g += '<path d="M16 88 H374 L358 152 Q356 160 348 160 H42 Q34 160 32 152Z" fill="#E9C79B"/>'
    weave = ''
    for row, y in enumerate(range(92, 160, 12)):
        off = 0 if row % 2 else 14
        for x in range(-14 + off, 390, 28):
            weave += f'<rect x="{x}" y="{y}" width="24" height="9" rx="4.5" fill="#F3D9B5" stroke="#D4A974" stroke-width="1"/>'
    g += f'<g clip-path="url(#bk)">{weave}</g>'
    g += '<path d="M16 88 H374 L358 152 Q356 160 348 160 H42 Q34 160 32 152Z" fill="none" stroke="#C99D6B" stroke-width="2" stroke-linejoin="round"/>'
    g += '<rect x="8" y="80" width="374" height="13" rx="6.5" fill="#D9AF7E" stroke="#C99D6B" stroke-width="1.5"/>'
    g += ''.join(f'<path d="M{x} 81 q6 5 12 0" fill="none" stroke="#C99D6B" stroke-width="1.4"/>' for x in range(14, 378, 12))
    for (ic,c,d,l,amt,n,fr,warn),x in zip(balls,xs):
        g += f'''<g transform="rotate({-3 if xs.index(x)%2 else 3} {x} 104)"><path d="M{x} 92 v8" stroke="#B9956A" stroke-width="1.4"/>
          <rect x="{x-32}" y="100" width="64" height="30" rx="5" fill="{KRAFT}" stroke="{KRAFT_D}" stroke-width="1.2"/>
          <use href="#ic-{ic}" x="{x-28}" y="106" width="17" height="17"/>
          <text x="{x+10}" y="121" text-anchor="middle" font-family="Caveat" font-weight="700" font-size="{15 if len(amt)<6 else 14}" fill="{INK}">{amt}</text></g>'''
        g += f'<text x="{x}" y="182" text-anchor="middle" font-family="{HEAD}" font-weight="600" font-size="13.5" fill="#152B52">{n}</text>'
        if warn: g += f'<text x="{x}" y="197" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="10.5" fill="#B77900">{warn}</text>'
    return f'<svg class="basket14" viewBox="0 0 390 202">{g}</svg>'

def home(mode):
    ev = mode == 'evening'
    greet, date = ('Good evening','Thursday, 17 Dec') if ev else ('Good morning','Friday, 18 Dec')
    say = 'You saved ₹45 yesterday!' if ev else 'Fresh ball today!'
    stats = ('19 days','till payday','₹3,420','left this week') if ev else ('18 days','till payday','₹2,810','left this week')
    t = ''.join(f'<div class="tab{" on" if k=="home" else ""}"><svg><use href="#ic-tab-{k}"/></svg>{k.title()}</div>' for k in ['home','activity','plan','settings'])
    return f'''<div><div class="cap">Home · Yarn<small>{mode}</small></div>
<div class="phone" id="z{mode}"><div class="island"></div><div class="sb"><span>9:41</span><svg width="70" height="14"><use href="#sbar"/></svg></div>
  <div class="pad"><div class="h8"><div><div class="t1">{date} · {stats[0]} to payday</div><div class="t2">{greet}</div></div><div class="streak"><svg><use href="#ic-flame"/></svg>5</div></div></div>
  <div class="herowrap14">{hero(mode)}<div class="say14">{say}</div></div>
  <div class="pad"><div class="sec8" style="margin-top:2px"><h2>This week's scarf</h2><span class="secs">{stats[2]} left</span></div></div>
  {scarf(not ev)}
  <div class="pad"><div class="sec8" style="margin-top:14px"><h2>Budget basket</h2><a>See all</a></div></div>
  {basket()}
  <div class="fade"></div><div class="dock"><div class="tabs">{t}</div><div class="fab"><svg><use href="#ic-ui-plus"/></svg></div></div><div class="homeind"></div>
</div></div>'''

css = '''
.herowrap14{position:relative;margin-top:0}
.hero14{width:390px;height:270px;display:block}
.say14{position:absolute;left:22px;top:22px;background:#fff;border-radius:16px 16px 16px 4px;padding:8px 12px;font:600 13px var(--head);color:var(--ink);box-shadow:0 6px 16px rgba(21,43,82,.12),0 0 0 1px rgba(21,43,82,.05)}
.secs{font:700 14px var(--body);color:var(--ink-3)}
.scarf14{width:390px;height:84px;display:block;margin-top:2px}
.basket14{width:390px;height:202px;display:block}
.mini14{display:flex;align-items:center;justify-content:center;gap:8px;margin-top:8px;font:700 13px var(--body);color:var(--ink-3)}
.mini14 svg{width:22px;height:22px}
.mini14 b{font:600 15px var(--head);color:var(--ink)}
.phone.long{height:1000px}
'''
html = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Tally — Home v14 (yarn, polished)</title>
<link rel="stylesheet" href="fonts/fonts.css">{style}{css}</style></head><body>
<svg width="0" height="0" style="position:absolute"><defs>{defs}</defs></svg>
{home('evening')}{home('morning')}
</body></html>'''
open(f'{D}/mockups-v14-home.html','w').write(html); print('ok')
