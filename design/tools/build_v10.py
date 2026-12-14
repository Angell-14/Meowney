"""Home v10: 'Patchy's cozy corner' — window shows time of day, week as fairy-light coins,
today's money handwritten on a kraft label on the coin jar. Renders evening + morning."""
import math, re, os
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
v9 = open(f'{D}/mockups-v9.html').read()
style = v9[v9.index('<style>'):v9.index('</style>')]
defs = v9[v9.index('<defs>')+6:v9.index('</defs>')]
bub = re.search(r'<svg class="bub".*?</svg>', v9, re.S).group(0)

INK = '#3A2E2A'; KRAFT = '#EAD3AE'; KRAFT_D = '#D9BC8E'

def coins_in_jar(frac):
    out = []; top = 198 - 136*frac
    y = 188; row = 0
    while y > top + 4:
        for i in range(6):
            x = 34 + i*20 + (10 if row % 2 else 0)
            if x > 140: continue
            out.append(f'<ellipse cx="{x}" cy="{y+3}" rx="11" ry="6" fill="#E9A700"/><ellipse cx="{x}" cy="{y}" rx="11" ry="6" fill="#FFC93C"/><ellipse cx="{x}" cy="{y}" rx="6.5" ry="3.2" fill="none" stroke="#F0AE12" stroke-width="1.4"/>')
        y -= 12; row += 1
    return ''.join(out)

def jar(frac):
    return f'''<g>
  <defs><clipPath id="jcl{int(frac*100)}"><path d="M28 62 Q22 70 22 86 V178 Q22 198 42 198 H128 Q148 198 148 178 V86 Q148 70 142 62Z"/></clipPath></defs>
  <ellipse cx="85" cy="201" rx="66" ry="6" fill="#000" opacity=".06"/>
  <g clip-path="url(#jcl{int(frac*100)})"><rect width="170" height="214" fill="#F7FAFF"/>{coins_in_jar(frac)}</g>
  <path d="M28 62 Q22 70 22 86 V178 Q22 198 42 198 H128 Q148 198 148 178 V86 Q148 70 142 62Z" fill="rgba(255,255,255,.2)" stroke="#BCD3F2" stroke-width="3"/>
  <path d="M36 92 V170" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".85"/>
  <rect x="34" y="48" width="102" height="16" rx="6" fill="#EEF4FF" stroke="#BCD3F2" stroke-width="3"/>
  <rect x="28" y="30" width="114" height="22" rx="9" fill="#3B7BFF"/><rect x="34" y="34" width="60" height="5" rx="2.5" fill="#fff" opacity=".4"/>
</g>'''

def garland(today_kind, morning=False):
    xs = [36, 80, 124, 168, 212, 256, 300]
    sag = lambda x: 18 + 28*math.sin(math.pi*(x-8)/370)
    p = 'M8 18 ' + ' '.join(f'L{x} {sag(x):.1f}' for x in range(12, 380, 4))
    kinds = ['ok', 'ok', 'bad', 'ok', 'now', 'fut', 'fut'] if morning else ['ok', 'ok', 'bad', today_kind, 'fut', 'fut', 'fut']
    labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Today', 'Sat', 'Sun'] if morning else ['Mon', 'Tue', 'Wed', 'Today', 'Fri', 'Sat', 'Sun']
    g = f'<path d="{p}" fill="none" stroke="#C9D6EA" stroke-width="2" stroke-linecap="round"/>'
    for x, k, l in zip(xs, kinds, labels):
        y = sag(x); cy = y + 26; s = 40 if k == 'now' else 34
        # little bulb cap
        g += f'<line x1="{x}" y1="{y:.1f}" x2="{x}" y2="{cy-s/2+2:.1f}" stroke="#C9D6EA" stroke-width="1.5"/>'
        if k == 'now': g += f'<circle cx="{x}" cy="{cy:.1f}" r="27" fill="#3B7BFF" opacity=".12"/>'
        g += f'<use href="#coin-{k}" x="{x-s/2}" y="{cy-s/2:.1f}" width="{s}" height="{s}"/>'
        g += f'<text x="{x}" y="{cy+s/2+12:.1f}" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="10.5" fill="{"#3B7BFF" if k=="now" else "#9AA8BF"}">{l}</text>'
    # kraft tag at the end
    ty = sag(350)
    g += f'''<line x1="350" y1="{ty:.1f}" x2="350" y2="{ty+12:.1f}" stroke="#C9D6EA" stroke-width="1.5"/>
    <g transform="rotate(6 350 {ty+12:.1f})"><path d="M330 {ty+12:.1f} h40 v40 h-40z" fill="{KRAFT}" stroke="{KRAFT_D}" stroke-width="1.2"/>
    <circle cx="350" cy="{ty+18:.1f}" r="2.2" fill="#fff" stroke="{KRAFT_D}"/>
    <text x="350" y="{ty+36:.1f}" text-anchor="middle" font-family="Caveat" font-weight="700" font-size="15" fill="{INK}">€135</text>
    <text x="350" y="{ty+47:.1f}" text-anchor="middle" font-family="Caveat" font-weight="600" font-size="11" fill="{INK}">this week</text></g>'''
    return g

def window(mode):
    if mode == 'evening':
        sky = '#2F3B7C'
        art = '''<circle cx="170" cy="150" r="20" fill="#FFE7A3"/><circle cx="179" cy="143" r="18" fill="#2F3B7C"/>
        <g fill="#FFF4C9"><path d="M80 140l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path d="M120 120l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z"/>
        <circle cx="100" cy="175" r="1.6"/><circle cx="150" cy="200" r="1.4"/><circle cx="70" cy="215" r="1.6"/><circle cx="190" cy="235" r="1.3"/><circle cx="135" cy="165" r="1.2"/></g>
        <ellipse cx="100" cy="255" rx="50" ry="12" fill="#3A478F"/><ellipse cx="175" cy="262" rx="40" ry="10" fill="#3A478F"/>'''
    else:
        sky = '#CFE6FF'
        art = '''<circle cx="160" cy="150" r="22" fill="#FFD25E"/><g stroke="#FFD25E" stroke-width="4" stroke-linecap="round">
        <path d="M160 116v-8M160 192v-8M126 150h-8M202 150h-8M136 126l-6-6M184 174l6 6M184 126l6-6M136 174l-6 6"/></g>
        <g fill="#fff"><ellipse cx="90" cy="200" rx="30" ry="11"/><ellipse cx="108" cy="192" rx="18" ry="12"/><ellipse cx="178" cy="236" rx="26" ry="9"/><ellipse cx="192" cy="229" rx="14" ry="9"/></g>'''
    return f'''<defs><clipPath id="win{mode}"><path d="M48 290 V170 A77 77 0 0 1 202 170 V290Z"/></clipPath></defs>
    <path d="M40 298 V170 A85 85 0 0 1 210 170 V298Z" fill="#fff" stroke="#E3EAF5" stroke-width="2"/>
    <g clip-path="url(#win{mode})"><rect x="40" y="80" width="180" height="220" fill="{sky}"/>{art}</g>
    <path d="M125 93 V290 M48 200 H202" stroke="#fff" stroke-width="6"/>
    <path d="M48 290 V170 A77 77 0 0 1 202 170 V290Z" fill="none" stroke="#E3EAF5" stroke-width="2"/>'''

def shelf():
    return '''<rect x="10" y="318" width="370" height="13" rx="4" fill="#EBCB9F"/><rect x="10" y="327" width="370" height="6" rx="3" fill="#D9AF7E"/>
    <path d="M58 333 h16 l-16 18z M316 333 h16 v18z" fill="#D9AF7E"/>
    <g transform="translate(14 276)"><path d="M4 18 h26 l-3 24 h-20z" fill="#FF9A6B" stroke="#E07A45" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M17 18 C 10 6 4 4 2 0 M17 18 C 18 4 22 0 26 -4 M17 18 C 24 10 30 8 34 8" stroke="#3FAF74" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <ellipse cx="3" cy="2" rx="5" ry="3" fill="#7ED6A0" transform="rotate(30 3 2)"/><ellipse cx="25" cy="-3" rx="5" ry="3" fill="#7ED6A0" transform="rotate(-40 25 -3)"/><ellipse cx="33" cy="8" rx="5" ry="3" fill="#7ED6A0"/></g>'''

def label(amount, sub):
    return f'''<g transform="rotate(-4 297 238)">
      <path d="M262 186 Q297 176 332 186" stroke="#B9956A" stroke-width="1.6" fill="none"/>
      <path d="M244 214 h106 v50 h-106z" fill="{KRAFT}" stroke="{KRAFT_D}" stroke-width="1.3"/>
      <path d="M244 214 l-6 25 l6 25 M350 214 l6 25 l-6 25" fill="{KRAFT}" stroke="{KRAFT_D}" stroke-width="1.3"/>
      <line x1="262" y1="186" x2="258" y2="214" stroke="#B9956A" stroke-width="1.6"/><line x1="332" y1="186" x2="336" y2="214" stroke="#B9956A" stroke-width="1.6"/>
      <text x="297" y="245" text-anchor="middle" font-family="Caveat" font-weight="700" font-size="34" fill="{INK}">{amount}</text>
      <text x="297" y="259" text-anchor="middle" font-family="Caveat" font-weight="600" font-size="14" fill="#6B5848">{sub}</text>
    </g>'''

def home(mode):
    if mode == 'evening':
        greet, date, frac, amt, sub, kind = 'Good evening', 'Thursday, 17 Dec', .65, '€23.60', 'left today · of €36.40', 'now'
        say = 'Purr-fect day!'; stats = [('€12.80','spent today'),('19','days to payday'),('+€1.80','from yesterday')]
    else:
        greet, date, frac, amt, sub, kind = 'Good morning', 'Friday, 18 Dec', 1.0, '€36.20', 'for today · fresh jar!', 'now'
        say = 'New day, full jar!'; stats = [('€0.00','spent today'),('18','days to payday'),('+€0.40','from yesterday')]
    scene = f'''<svg class="room" viewBox="0 0 390 360">
      {garland(kind, mode=='morning')}<g transform="translate(0 20)">{window(mode)}</g>{shelf()}
      <use href="#cat-happy" x="58" y="158" width="150" height="166"/>
      <g transform="translate(222 135) scale(0.88)">{jar(frac)}</g>
      {label(amt, sub)}
    </svg>'''
    st = ''.join(f'<div><b class="n"{" style=\"color:#1E9E57\"" if v.startswith("+") else ""}>{v}</b><span>{k}</span></div>' + ('<i></i>' if i < 2 else '') for i,(v,k) in enumerate(stats))
    t = ''.join(f'<div class="tab{" on" if k=="home" else ""}"><svg><use href="#ic-tab-{k}"/></svg>{k.title()}</div>' for k in ['home','activity','plan','settings'])
    return f'''<div><div class="cap">Home<small>{mode}</small></div>
<div class="phone"><div class="island"></div><div class="sb"><span>9:41</span><svg width="70" height="14"><use href="#sbar"/></svg></div>
  <div class="pad"><div class="h8"><div><div class="t1">{date}</div><div class="t2">{greet}</div></div><div class="streak"><svg><use href="#ic-flame"/></svg>5</div></div></div>
  <div class="roomwrap">{scene}<div class="say10">{say}<svg><use href="#ic-paw"/></svg></div></div>
  <div class="pad"><div class="row8" style="padding-top:0">{st}</div>
    <div class="sec8"><h2>Budgets</h2><a>See all</a></div>{bub}</div>
  <div class="fade"></div><div class="dock"><div class="tabs">{t}</div><div class="fab"><svg><use href="#ic-ui-plus"/></svg></div></div><div class="homeind"></div>
</div></div>'''

css = '''
.roomwrap{position:relative;margin-top:6px}
.room{width:390px;height:360px;display:block}
.say10{position:absolute;left:52px;top:150px;background:#fff;border-radius:16px 16px 4px 16px;padding:7px 11px;font:600 13px var(--head);display:flex;align-items:center;gap:5px;box-shadow:0 6px 16px rgba(21,43,82,.12),0 0 0 1px rgba(21,43,82,.05)}
.say10 svg{width:16px;height:16px}
.phone.long{height:1180px}
'''
html = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Tally — Home v10 (cozy corner)</title>
<link rel="stylesheet" href="fonts/fonts.css">{style}{css}</style></head><body>
<svg width="0" height="0" style="position:absolute"><defs>{defs}</defs></svg>
{home('evening')}{home('morning')}
</body></html>'''
open(f'{D}/mockups-v10-home.html', 'w').write(html); print('ok')
