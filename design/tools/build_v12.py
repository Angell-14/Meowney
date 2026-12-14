"""Home v12: v11's jar-shelf idea, decluttered, in Indian rupees."""
import math, os
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(f'{D}/tools/build_v11.py').read().split("\ncss = '''")[0]
ns = {'__file__': f'{D}/tools/build_v11.py'}; exec(src, ns)
defs_fix = lambda d: d.replace('font-family="Fredoka" font-weight="700" font-size="16" fill="#C98A00">€','font-family="Nunito" font-weight="900" font-size="15" fill="#C98A00">₹')
style = ns['style'].replace('--head: Fredoka, system-ui', '--head: Fredoka, Nunito, system-ui')
defs0, jar, INK, KRAFT, KRAFT_D, window, shelf = ns['defs'], ns['jar'], ns['INK'], ns['KRAFT'], ns['KRAFT_D'], ns['window'], ns['shelf']
HEAD = 'Fredoka, Nunito'
defs = defs_fix(defs0)

def garland(morning=False):
    xs = [40, 92, 144, 196, 248, 300, 352]
    sag = lambda x: 16 + 26*math.sin(math.pi*(x-10)/370)
    p = 'M10 16 ' + ' '.join(f'L{x} {sag(x):.1f}' for x in range(14, 384, 4))
    kinds = ['ok','ok','bad','ok','now','fut','fut'] if morning else ['ok','ok','bad','now','fut','fut','fut']
    labels = ['Mon','Tue','Wed','Thu','Today','Sat','Sun'] if morning else ['Mon','Tue','Wed','Today','Fri','Sat','Sun']
    g = f'<path d="{p}" fill="none" stroke="#D5DEEA" stroke-width="2" stroke-linecap="round"/>'
    for x,k,l in zip(xs,kinds,labels):
        y = sag(x); cy = y+24; s = 36 if k=='now' else 30
        g += f'<line x1="{x}" y1="{y:.1f}" x2="{x}" y2="{cy-s/2+2:.1f}" stroke="#D5DEEA" stroke-width="1.5"/>'
        if k=='now': g += f'<circle cx="{x}" cy="{cy:.1f}" r="24" fill="#3B7BFF" opacity=".10"/>'
        g += f'<use href="#coin-{k}" x="{x-s/2}" y="{cy-s/2:.1f}" width="{s}" height="{s}"/>'
        g += f'<text x="{x}" y="{cy+s/2+12:.1f}" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="10.5" fill="{"#3B7BFF" if k=="now" else "#A9B5C8"}">{l}</text>'
    return g

def plant():
    return '''<g transform="translate(16 280)"><path d="M4 18 h24 l-3 20 h-18z" fill="#FFF3E6" stroke="#E6CDB0" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M16 18 C 10 8 5 6 3 2 M16 18 C 17 6 20 2 24 -2 M16 18 C 22 11 27 10 30 10" stroke="#3FAF74" stroke-width="3" fill="none" stroke-linecap="round"/>
      <ellipse cx="4" cy="3" rx="4.5" ry="2.8" fill="#7ED6A0" transform="rotate(30 4 3)"/><ellipse cx="23" cy="-1" rx="4.5" ry="2.8" fill="#7ED6A0" transform="rotate(-40 23 -1)"/><ellipse cx="30" cy="10" rx="4.5" ry="2.8" fill="#7ED6A0"/></g>'''

def label(amount, sub):
    return f'''<g transform="translate(-7 0) rotate(-4 297 238)">
      <path d="M262 186 Q297 176 332 186" stroke="#B9956A" stroke-width="1.6" fill="none"/>
      <path d="M244 214 h106 v50 h-106z" fill="{KRAFT}" stroke="{KRAFT_D}" stroke-width="1.3"/>
      <path d="M244 214 l-6 25 l6 25 M350 214 l6 25 l-6 25" fill="{KRAFT}" stroke="{KRAFT_D}" stroke-width="1.3"/>
      <line x1="262" y1="186" x2="258" y2="214" stroke="#B9956A" stroke-width="1.6"/><line x1="332" y1="186" x2="336" y2="214" stroke="#B9956A" stroke-width="1.6"/>
      <text x="297" y="246" text-anchor="middle" font-family="Caveat" font-weight="700" font-size="36" fill="{INK}">{amount}</text>
      <text x="297" y="259" text-anchor="middle" font-family="Caveat" font-weight="600" font-size="14" fill="#6B5848">{sub}</text>
    </g>'''

def mini_jar(x, frac, col, light, icon, amt, uid):
    s = ns['mini_jar'](x, frac, col, light, icon, amt, uid)
    if len(amt) > 5: s = s.replace('font-size="15" fill="#3A2E2A">', 'font-size="13.5" fill="#3A2E2A">')
    return s

def jar_shelf():
    J = [('Groceries','',.44,'#FF8A3D','#FFD3B5','groceries','₹1,240'),
         ('Eating out','nearly gone!',.11,'#E5A800','#FFE89A','eating','₹150'),
         ('Transport','',.6,'#7B5CF0','#DCD2FF','transport','₹420'),
         ('Fun','',1.0,'#1C9BD8','#BFE6FA','fun','₹1,050'),
         ('Coffee','',.6,'#A0703C','#EAD3B8','coffee','₹300')]
    g = ''
    for i,(n,sub,fr,c,l,ic,a) in enumerate(J):
        x = 14 + i*96
        g += mini_jar(x, fr, c, l, ic, a, i)
        g += f'<text x="{x+37}" y="124" text-anchor="middle" font-family="{HEAD}" font-weight="600" font-size="13.5" fill="#152B52">{n}</text>'
        if sub: g += f'<text x="{x+37}" y="139" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="10.5" fill="#B77900">{sub}</text>'
    return f'<svg class="jars12" viewBox="0 0 500 146">{g}{shelf(90, 0, 500, False)}</svg>'

def sticky(x, rot, col, big, small):
    return f'''<g transform="rotate({rot} {x+60} 34)"><rect x="{x}" y="0" width="120" height="64" rx="3" fill="{col}"/>
      <path d="M{x+106} 64 L{x+120} 50 V64Z" fill="#000" opacity=".05"/>
      <rect x="{x+40}" y="-6" width="40" height="12" rx="2" fill="#fff" opacity=".75" transform="rotate({-rot*2} {x+60} 0)"/>
      <text x="{x+60}" y="33" text-anchor="middle" font-family="Caveat" font-weight="700" font-size="27" fill="{INK}">{big}</text>
      <text x="{x+60}" y="51" text-anchor="middle" font-family="Caveat" font-weight="600" font-size="15" fill="#6B5848">{small}</text></g>'''

def home(mode):
    ev = mode == 'evening'
    greet, date = ('Good evening','Thursday, 17 Dec') if ev else ('Good morning','Friday, 18 Dec')
    frac, amt, sub = (.66,'₹610','left today · of ₹920') if ev else (1.0,'₹925','for today · fresh jar!')
    say = 'You saved ₹45 yesterday!' if ev else 'New day, full jar!'
    notes = [('#FFF1A8','19 days','till payday'),('#D7F4E4','₹3,420','left this week')] if ev else \
            [('#FFF1A8','18 days','till payday'),('#D7F4E4','₹2,810','left this week')]
    scene = f'''<svg class="room" viewBox="0 0 390 352">
      {garland(not ev)}
      <g transform="translate(0 14)">{window(mode)}</g>
      {shelf(312)}{plant().replace('translate(16 280)','translate(16 274)')}
      <g transform="translate(214 152) scale(-1 1)"><use href="#cat-happy" width="150" height="166"/></g>
      <g transform="translate(214 129) scale(0.88)">{jar(frac)}</g>
      <g transform="translate(0 -6)">{label(amt, sub)}</g>
    </svg>'''
    st = sticky(52, -3, notes[0][0], notes[0][1], notes[0][2]) + sticky(218, 2.5, notes[1][0], notes[1][1], notes[1][2])
    t = ''.join(f'<div class="tab{" on" if k=="home" else ""}"><svg><use href="#ic-tab-{k}"/></svg>{k.title()}</div>' for k in ['home','activity','plan','settings'])
    return f'''<div><div class="cap">Home v12<small>{mode} · ₹ · decluttered</small></div>
<div class="phone" id="p{mode}"><div class="island"></div><div class="sb"><span>9:41</span><svg width="70" height="14"><use href="#sbar"/></svg></div>
  <div class="pad"><div class="h8"><div><div class="t1">{date}</div><div class="t2">{greet}</div></div><div class="streak"><svg><use href="#ic-flame"/></svg>5</div></div></div>
  <div class="roomwrap">{scene}<div class="say12">{say}</div></div>
  <svg class="notes12" viewBox="0 -8 390 80">{st}</svg>
  <div class="pad"><div class="sec8" style="margin-top:22px"><h2>Budget jars</h2><a>See all</a></div></div>
  <div class="jarscroll">{jar_shelf()}</div>
  <div class="fade"></div><div class="dock"><div class="tabs">{t}</div><div class="fab"><svg><use href="#ic-ui-plus"/></svg></div></div><div class="homeind"></div>
</div></div>'''

css = '''
.roomwrap{position:relative;margin-top:10px}
.room{width:390px;height:352px;display:block}
.say12{position:absolute;left:58px;top:136px;background:#fff;border-radius:16px 16px 4px 16px;padding:7px 12px;font:600 13px var(--head);color:var(--ink);box-shadow:0 6px 16px rgba(21,43,82,.12),0 0 0 1px rgba(21,43,82,.05)}
.notes12{width:390px;height:80px;display:block;margin-top:8px}
.jarscroll{overflow:hidden;padding-left:4px}
.jars12{width:500px;height:146px;display:block}
.phone.long{height:1040px}
'''
html = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Tally — Home v12</title>
<link rel="stylesheet" href="fonts/fonts.css">{style}{css}</style></head><body>
<svg width="0" height="0" style="position:absolute"><defs>{defs}</defs></svg>
{home('evening')}{home('morning')}
</body></html>'''
open(f'{D}/mockups-v12-home.html','w').write(html); print('ok')
