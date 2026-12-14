"""Home v11: the 'jar shelf' — real-world jar budgeting. Cozy window (curtains, rooftops),
Patchy leaning on today's jar, sticky-note stats, and a second shelf of category jars."""
import math, re, os, importlib.util
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
spec = importlib.util.spec_from_file_location('v10', f'{D}/tools/build_v10.py')
# reuse helpers from v10 without running its file write: load source and exec the defs only
src = open(f'{D}/tools/build_v10.py').read().split("css = '''")[0]
ns = {'__file__': f'{D}/tools/build_v10.py'}; exec(src, ns)
style, defs, garland, jar, label, INK, KRAFT, KRAFT_D = ns['style'], ns['defs'], ns['garland'], ns['jar'], ns['label'], ns['INK'], ns['KRAFT'], ns['KRAFT_D']

def window(mode):
    if mode == 'evening':
        sky, roof, lit = '#2F3B7C', '#222C63', '#FFD98A'
        art = '''<circle cx="168" cy="146" r="18" fill="#FFE7A3"/><circle cx="176" cy="140" r="16" fill="#2F3B7C"/>
        <g fill="#FFF4C9"><path d="M84 136l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path d="M120 116l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z"/>
        <circle cx="102" cy="168" r="1.6"/><circle cx="148" cy="186" r="1.4"/><circle cx="70" cy="196" r="1.6"/><circle cx="188" cy="200" r="1.3"/></g>'''
    else:
        sky, roof, lit = '#CFE6FF', '#A7C3EC', '#FFFFFF'
        art = '''<circle cx="160" cy="146" r="20" fill="#FFD25E"/><g stroke="#FFD25E" stroke-width="4" stroke-linecap="round">
        <path d="M160 114v-7M126 146h-7M137 123l-5-5M183 123l5-5M137 169l-5 5"/></g>
        <g fill="#fff"><ellipse cx="88" cy="176" rx="26" ry="9"/><ellipse cx="104" cy="169" rx="15" ry="10"/></g>'''
    roofs = f'''<g fill="{roof}"><path d="M40 300 V250 l18-16 18 16 V300z"/><rect x="76" y="238" width="30" height="62"/><path d="M106 300 V258 l22-20 22 20 V300z"/>
      <rect x="150" y="230" width="24" height="70"/><path d="M174 300 V262 l16-14 16 14 V300z"/></g>
      <g fill="{lit}"><rect x="52" y="262" width="6" height="7" rx="1"/><rect x="84" y="250" width="5" height="6" rx="1"/><rect x="95" y="268" width="5" height="6" rx="1"/>
      <rect x="122" y="270" width="6" height="7" rx="1"/><rect x="157" y="244" width="5" height="6" rx="1"/><rect x="157" y="262" width="5" height="6" rx="1"/><rect x="186" y="276" width="6" height="7" rx="1"/></g>'''
    return f'''<defs><clipPath id="win{mode}"><path d="M48 290 V170 A77 77 0 0 1 202 170 V290Z"/></clipPath></defs>
    <path d="M40 298 V170 A85 85 0 0 1 210 170 V298Z" fill="#fff" stroke="#E3EAF5" stroke-width="2"/>
    <g clip-path="url(#win{mode})"><rect x="40" y="80" width="180" height="220" fill="{sky}"/>{art}{roofs}</g>
    <path d="M125 93 V290 M48 205 H202" stroke="#fff" stroke-width="6"/>
    <rect x="36" y="290" width="178" height="8" rx="3" fill="#F1F4FA"/>'''

def curtains():
    c = '#E3EDFF'; f = '#C6D8F8'
    L = (f'<path d="M26 100 H60 Q58 150 54 192 Q52 206 58 214 Q46 250 52 304 H24 Q20 250 30 214 Q26 206 28 192 Q26 150 26 100Z" fill="{c}" stroke="{f}" stroke-width="1.5"/>'
         f'<path d="M36 106 Q35 160 37 196 M46 106 Q46 160 45 196 M36 224 Q34 266 36 300 M44 224 Q44 266 43 300" stroke="{f}" stroke-width="1.4" fill="none"/>'
         f'<path d="M26 206 Q42 214 60 206 Q58 216 42 220 Q28 216 26 206Z" fill="#FFB3C3"/>')
    return f'''<line x1="18" y1="98" x2="232" y2="98" stroke="#C7B08E" stroke-width="4" stroke-linecap="round"/>
    <circle cx="18" cy="98" r="5" fill="#C7B08E"/><circle cx="232" cy="98" r="5" fill="#C7B08E"/>
    {L}<g transform="translate(250 0) scale(-1 1)">{L}</g>'''

def shelf(y, x0=10, x1=380, brackets=True):
    b = f'<path d="M{x0+48} {y+15} h16 l-16 18z M{x1-64} {y+15} h16 v18z" fill="#D9AF7E"/>' if brackets else ''
    return f'''<rect x="{x0}" y="{y}" width="{x1-x0}" height="13" rx="4" fill="#EBCB9F"/><rect x="{x0}" y="{y+9}" width="{x1-x0}" height="6" rx="3" fill="#D9AF7E"/>{b}'''

def books_plant():
    return '''<g transform="translate(10 270)"><rect x="0" y="34" width="44" height="9" rx="2" fill="#9B83FF"/><rect x="4" y="25" width="38" height="9" rx="2" fill="#FF9A6B"/>
      <rect x="0" y="34" width="44" height="2.5" fill="#fff" opacity=".4"/><rect x="4" y="25" width="38" height="2.5" fill="#fff" opacity=".4"/>
      <g transform="translate(8 -10)"><path d="M4 18 h22 l-3 17 h-16z" fill="#FFF3E6" stroke="#E6CDB0" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M15 18 C 9 8 4 6 2 2 M15 18 C 16 6 19 2 23 -2 M15 18 C 21 11 26 10 29 10" stroke="#3FAF74" stroke-width="3" fill="none" stroke-linecap="round"/>
      <ellipse cx="3" cy="3" rx="4.5" ry="2.8" fill="#7ED6A0" transform="rotate(30 3 3)"/><ellipse cx="22" cy="-1" rx="4.5" ry="2.8" fill="#7ED6A0" transform="rotate(-40 22 -1)"/><ellipse cx="29" cy="10" rx="4.5" ry="2.8" fill="#7ED6A0"/></g></g>'''

def mini_jar(x, frac, col, light, icon, amt, uid):
    top = 30 + 56*(1-frac)
    wv = ''.join(f' Q{10+(i+.5)*9:.1f} {top+(2.5 if i%2==0 else -2.5):.1f} {10+(i+1)*9:.1f} {top:.1f}' for i in range(6))
    return f'''<g transform="translate({x} 0)">
      <defs><clipPath id="mj{uid}"><path d="M12 26 Q8 30 8 38 V78 Q8 88 18 88 H56 Q66 88 66 78 V38 Q66 30 62 26Z"/></clipPath></defs>
      <g clip-path="url(#mj{uid})"><rect width="74" height="100" fill="#F7FAFF"/><path d="M8 {top:.1f}{wv} V100 H8Z" fill="{light}"/><path d="M8 {top+4:.1f}{wv.replace(f"{top:.1f}", f"{top+4:.1f}")} V100 H8Z" fill="{col}" opacity=".85"/>
        <circle cx="24" cy="{min(80, top+14):.0f}" r="2.5" fill="#fff" opacity=".6"/><circle cx="48" cy="{min(82, top+26):.0f}" r="2" fill="#fff" opacity=".6"/></g>
      <path d="M12 26 Q8 30 8 38 V78 Q8 88 18 88 H56 Q66 88 66 78 V38 Q66 30 62 26Z" fill="none" stroke="#BCD3F2" stroke-width="2.4"/>
      <path d="M15 40 V74" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".85"/>
      <rect x="14" y="18" width="46" height="9" rx="3" fill="#EEF4FF" stroke="#BCD3F2" stroke-width="2"/>
      <rect x="10" y="8" width="54" height="12" rx="5" fill="{col}"/>
      <g transform="rotate(-3 37 56)"><rect x="9" y="44" width="56" height="27" rx="3" fill="{KRAFT}" stroke="{KRAFT_D}" stroke-width="1"/>
        <use href="#ic-{icon}" x="11" y="49" width="15" height="15"/>
        <text x="45" y="62" text-anchor="middle" font-family="Caveat" font-weight="700" font-size="15" fill="{INK}">{amt}</text></g>
    </g>'''

def jar_shelf():
    J = [('Groceries','left of €56',.32,'#FF8A3D','#FFD3B5','groceries','€17.80'),
         ('Eating out','nearly gone!',.12,'#E5A800','#FFE89A','eating','€3.50'),
         ('Transport','left of €14',.30,'#7B5CF0','#DCD2FF','transport','€4.20'),
         ('Fun','all left',1.0,'#1C9BD8','#BFE6FA','fun','€21'),
         ('Coffee','left of €20',.55,'#A0703C','#EAD3B8','coffee','€11')]
    g = ''
    for i,(n,sub,fr,c,l,ic,a) in enumerate(J):
        x = 8 + i*86
        g += mini_jar(x, fr, c, l, ic, a, i)
        g += f'<text x="{x+37}" y="124" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="13.5" fill="#152B52">{n}</text>'
        g += f'<text x="{x+37}" y="139" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="10.5" fill="{"#B77900" if "nearly" in sub else "#9AA8BF"}">{sub}</text>'
    return f'<svg class="jars11" viewBox="0 0 480 146">{g}<g transform="translate(0 -1)">{shelf(90, 0, 480, False)}</g></svg>'

def sticky(x, rot, col, big, small, tape=True):
    t = f'<rect x="{x+30}" y="-6" width="40" height="13" rx="2" fill="#fff" opacity=".7" transform="rotate({-rot*2} {x+50} 0)"/>' if tape else ''
    return f'''<g transform="rotate({rot} {x+50} 34)"><rect x="{x}" y="0" width="100" height="66" rx="3" fill="{col}"/>
      <path d="M{x+86} 66 L{x+100} 52 V66Z" fill="#000" opacity=".05"/>{t}
      <text x="{x+50}" y="34" text-anchor="middle" font-family="Caveat" font-weight="700" font-size="27" fill="{INK}">{big}</text>
      <text x="{x+50}" y="52" text-anchor="middle" font-family="Caveat" font-weight="600" font-size="15" fill="#6B5848">{small}</text></g>'''

def home(mode):
    ev = mode == 'evening'
    greet, date = ('Good evening','Thursday, 17 Dec') if ev else ('Good morning','Friday, 18 Dec')
    frac, amt, sub = (.65,'€23.60','left today · of €36.40') if ev else (1.0,'€36.20','for today · fresh jar!')
    say = 'Purr-fect day!' if ev else 'New day, full jar!'
    notes = [('#FFF1A8','€12.80','spent today'),('#FFDCE6','19 days','till payday'),('#D7F4E4','+€1.80','saved yesterday')] if ev else \
            [('#FFF1A8','€0.00','spent today'),('#FFDCE6','18 days','till payday'),('#D7F4E4','+€0.40','saved yesterday')]
    scene = f'''<svg class="room" viewBox="0 0 390 360">
      {ns['garland']('now', not ev)}
      <g transform="translate(0 20)">{window(mode)}{curtains()}</g>
      {shelf(318)}{books_plant()}
      <g transform="translate(212 158) scale(-1 1)"><use href="#cat-happy" width="150" height="166"/></g>
      <g transform="translate(214 135) scale(0.88)">{jar(frac)}</g>
      {label(amt, sub).replace('rotate(-4 297 238)','translate(-7 0) rotate(-4 297 238)')}
    </svg>'''
    st = ''.join(sticky(8+i*126, r, c, b, s) for i,((c,b,s),r) in enumerate(zip(notes,[-3,2,-2])))
    t = ''.join(f'<div class="tab{" on" if k=="home" else ""}"><svg><use href="#ic-tab-{k}"/></svg>{k.title()}</div>' for k in ['home','activity','plan','settings'])
    return f'''<div><div class="cap">Home v11<small>{mode}</small></div>
<div class="phone" id="p{mode}"><div class="island"></div><div class="sb"><span>9:41</span><svg width="70" height="14"><use href="#sbar"/></svg></div>
  <div class="pad"><div class="h8"><div><div class="t1">{date}</div><div class="t2">{greet}</div></div><div class="streak"><svg><use href="#ic-flame"/></svg>5</div></div></div>
  <div class="roomwrap">{scene}<div class="say10">{say}<svg><use href="#ic-paw"/></svg></div></div>
  <svg class="notes" viewBox="0 -8 390 84">{st}</svg>
  <div class="pad"><div class="sec8" style="margin-top:16px"><h2>Budget jars</h2><a>See all</a></div></div>
  <div class="jarscroll">{jar_shelf()}</div>
  <div class="fade"></div><div class="dock"><div class="tabs">{t}</div><div class="fab"><svg><use href="#ic-ui-plus"/></svg></div></div><div class="homeind"></div>
</div></div>'''

css = '''
.roomwrap{position:relative;margin-top:6px}
.room{width:390px;height:360px;display:block}
.say10{position:absolute;left:60px;top:150px;background:#fff;border-radius:16px 16px 4px 16px;padding:7px 11px;font:600 13px var(--head);display:flex;align-items:center;gap:5px;box-shadow:0 6px 16px rgba(21,43,82,.12),0 0 0 1px rgba(21,43,82,.05)}
.say10 svg{width:16px;height:16px}
.notes{width:390px;height:84px;display:block;margin-top:2px}
.jarscroll{overflow:hidden;padding-left:6px}
.jars11{width:480px;height:146px;display:block}
.phone.long{height:1060px}
'''
html = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Tally — Home v11 (jar shelf)</title>
<link rel="stylesheet" href="fonts/fonts.css">{style}{css}</style></head><body>
<svg width="0" height="0" style="position:absolute"><defs>{defs}</defs></svg>
{home('evening')}{home('morning')}
</body></html>'''
open(f'{D}/mockups-v11-home.html','w').write(html); print('ok')
