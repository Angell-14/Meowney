"""v16: 'Yarn, alive' (Duolingo-style tactile buttons, a path for the week, celebrations)
plus three other theme ideas for Home (garden, fish bowl, night sky). INR."""
import math, os, sys
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, f'{D}/tools'); from yarn import yarn
ns = {'__file__': f'{D}/tools/build_v15.py'}
exec(open(f'{D}/tools/build_v15.py').read().split("\nhtml = f'''")[0], ns)
style, defs, CAT, BLUE, BLUE_D, BLUE_L, KRAFT, KRAFT_D, INK = (ns[k] for k in ['style', 'defs', 'CAT', 'BLUE', 'BLUE_D', 'BLUE_L', 'KRAFT', 'KRAFT_D', 'INK'])
v15css = ns['css']
inner = ns['ns']  # v14 namespace: hero(), basket(), tag()
SB = ns['SB']; SBW = ns['SBW']
CORAL, CORAL_D, CORAL_L = '#FF8A8A', '#E05656', '#FFC2C2'
GREY, GREY_D = '#E5EAF2', '#CBD3E0'


def dock(on):
    t = ''.join(f'<div class="tab16{" on" if k == on else ""}"><svg><use href="#ic-tab-{k}"/></svg>{k.title()}</div>' for k in ['home', 'activity', 'plan', 'settings'])
    return f'<div class="dock16"><div class="tabs16">{t}</div><div class="fab16"><svg><use href="#ic-ui-plus"/></svg></div></div><div class="homeind"></div>'


def stats(streak='5', days='19', week='₹3,420'):
    return f'''<div class="stats16">
      <div class="st"><svg><use href="#ic-flame"/></svg><b style="color:#FF8A00">{streak}</b></div>
      <div class="st"><svg><use href="#ic-ui-cal"/></svg><b style="color:{BLUE}">{days}</b><span>days to payday</span></div>
      <div class="st"><svg viewBox="0 0 30 30">{yarn(15, 15, 11, BLUE, BLUE_D, BLUE_L, loose=False)}</svg><b style="color:{BLUE}">{week}</b><span>this week</span></div>
    </div>'''


def hero16():
    # Patchy's bubble has the top-left corner, the price tag hangs top-right above the ball: they never meet.
    r, cx, floor = 60, 282, 240
    cy = floor - r
    lx, ly = cx + r * 1.06, cy - r * 0.9
    tx, ty = 262, cy - r - 62
    thread = f'M{cx-r*0.7:.0f} {floor-6} C {cx-r-20:.0f} {floor+14}, 190 {floor+16}, 150 {floor+10} S 70 {floor-2}, 40 {floor+14} S 8 {floor+24}, -6 {floor+18}'
    return f'''<svg class="hero14" viewBox="0 0 390 270">
      <ellipse cx="196" cy="{floor+4}" rx="182" ry="22" fill="#F1F6FF"/>
      <ellipse cx="196" cy="{floor+4}" rx="160" ry="15" fill="none" stroke="#DCE8FF" stroke-width="3" stroke-dasharray="1 9" stroke-linecap="round"/>
      <path d="{thread}" fill="none" stroke="{BLUE}" stroke-width="3.4" stroke-linecap="round"/>
      <g transform="translate(206 78) scale(-1 1)"><use href="#cat-happy" width="164" height="182"/></g>
      {yarn(cx, cy, r, BLUE, BLUE_D, BLUE_L)}
      <path d="M{lx:.1f} {ly+r*0.2:.1f} Q{lx+10:.1f} {ly-22:.1f} {tx+2} {ty+24}" fill="none" stroke="#B9956A" stroke-width="1.5"/>
      {inner['tag'](tx, ty, 4, '₹610', 'left today · of ₹920', 106)}
    </svg>'''


# ---------- the week as a path of knots (Duolingo-path style) ----------
def knot_path():
    days = [('M', 'ok'), ('T', 'ok'), ('W', 'bad'), ('T', 'now'), ('F', 'fut'), ('S', 'fut'), ('S', 'fut')]
    xs = [30 + i * 55 for i in range(7)]
    ys = [44 + 14 * math.sin(i * 1.1) for i in range(7)]
    d = f'M{xs[0]} {ys[0]:.1f} ' + ' '.join(f'S {(xs[i] + xs[i - 1]) / 2:.1f} {ys[i] + (8 if i % 2 else -8):.1f} {xs[i]} {ys[i]:.1f}' for i in range(1, 7))
    g = f'<path d="{d}" fill="none" stroke="{BLUE_L}" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 9"/>'
    g += f'<path d="M{xs[0]} {ys[0]:.1f} ' + ' '.join(f'S {(xs[i] + xs[i - 1]) / 2:.1f} {ys[i] + (8 if i % 2 else -8):.1f} {xs[i]} {ys[i]:.1f}' for i in range(1, 4)) + f'" fill="none" stroke="{BLUE}" stroke-width="4" stroke-linecap="round"/>'
    for (lab, st), x, y in zip(days, xs, ys):
        if st == 'fut':
            g += f'<ellipse cx="{x}" cy="{y + 4:.1f}" rx="19" ry="19" fill="{GREY_D}"/><circle cx="{x}" cy="{y:.1f}" r="19" fill="{GREY}"/>'
            g += f'<text x="{x}" y="{y + 6:.1f}" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="16" fill="#A9B5C8">{lab}</text>'
        elif st == 'now':
            g += f'<circle cx="{x}" cy="{y:.1f}" r="30" fill="none" stroke="{BLUE}" stroke-width="3" opacity=".25"/>'
            g += yarn(x, y, 24, BLUE, BLUE_D, BLUE_L, loose=False)
            g += f'<g transform="translate({x - 26} {y - 62:.1f})"><rect width="52" height="24" rx="8" fill="{BLUE}"/><path d="M20 23 l6 7 l6 -7z" fill="{BLUE}"/><text x="26" y="17" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="13" fill="#fff">Today</text></g>'
        else:
            c, dk, l = (BLUE, BLUE_D, BLUE_L) if st == 'ok' else (CORAL, CORAL_D, CORAL_L)
            g += yarn(x, y, 19, c, dk, l, loose=False)
            mark = '<path d="m-6 0 4 4 8-8" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>' if st == 'ok' else '<path d="M0 -6v6" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/><circle cy="6" r="2" fill="#fff"/>'
            g += f'<g transform="translate({x} {y:.1f})"><circle r="9.5" fill="{dk}"/>{mark}</g>'
        g += f'<text x="{x}" y="{y + 44:.1f}" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="11" fill="{"#152B52" if st == "now" else "#A9B5C8"}">{["Mon","Tue","Wed","Thu","Fri","Sat","Sun"][xs.index(x)]}</text>'
    return f'<svg class="path16" viewBox="0 -24 390 134">{g}</svg>'


home = f'''<div><div class="cap">Home<small>yarn, alive</small></div>
<div class="phone">{SB}
  <div class="pad">{stats()}
    <div class="t2" style="margin-top:12px">Good evening</div></div>
  <div class="herowrap14" style="margin-top:2px">{hero16()}<div class="say16 talk">Spent less yesterday, <b>+₹45</b> today!</div></div>
  <div class="pad"><div class="sec16"><h2>This week</h2><span class="pill16 ok">₹3,420 left</span></div></div>
  {knot_path()}
  <div class="pad"><div class="sec16" style="margin-top:2px"><h2>Budget basket</h2><span class="pill16">All budgets</span></div></div>
  <div style="margin-top:-6px">{inner['basket']()}</div>
  {dock('home')}
</div></div>'''

# ---------- add expense: chunky keys and tiles ----------
cats = [('groceries', 'Groceries'), ('eating', 'Eating out'), ('transport', 'Transport'), ('shopping', 'Shopping'), ('coffee', 'Chai'), ('fun', 'Fun'), ('health', 'Health'), ('more', 'More')]


def tile(ic, label, on=False):
    c, d, l, p = CAT.get(ic, ('#C9D3E2', '#9FAEC4', '#E6ECF5', '#F3F6FA'))
    ball = yarn(22, 22, 17, c, d, l, loose=False) if ic in CAT else '<circle cx="22" cy="22" r="17" fill="#F3F6FA"/>'
    return f'<div class="tile16{" on" if on else ""}"><svg viewBox="0 0 44 44" width="40" height="40">{ball}<circle cx="22" cy="22" r="10" fill="#fff"/><use href="#ic-{ic}" x="14.5" y="14.5" width="15" height="15"/></svg><span>{label}</span></div>'


add = f'''<div><div class="cap">Add expense<small>yarn, alive</small></div>
<div class="phone">{SBW}<div class="dim"></div>
  <svg class="apeek" style="position:absolute;left:226px;top:66px;width:150px;height:112px;z-index:41"><use href="#cat-peek"/></svg>
  <div class="say16 pop" style="left:22px;top:84px">Still <b>₹490</b> left today</div>
  <div class="sheet" style="top:150px">
    <div class="grab"></div>
    <div class="shead"><div class="circ"><svg><use href="#ic-ui-x"/></svg></div><div class="seg16"><span class="on">Expense</span><span>Income</span></div><div style="width:38px"></div></div>
    <div class="amtWrap" style="margin:6px 0 0;text-align:center"><div class="amt n" style="text-align:center"><span class="cur" style="font-size:34px;color:var(--ink-3);vertical-align:top">₹</span>120</div></div>
    <div class="tiles16">{''.join(tile(i, n, i == 'coffee') for i, n in cats)}</div>
    <div class="meta16"><div><svg><use href="#ic-ui-pencil"/></svg>Chai with Riya</div><div class="d"><svg><use href="#ic-ui-cal"/></svg>Today</div></div>
    <div class="keys16">{''.join(f'<div class="key16{" pressed" if k == "2" else ""}">{k}</div>' for k in "123456789.0")}<div class="key16"><svg width="26" height="26"><use href="#ic-ui-back"/></svg></div></div>
    <div class="btn16">Add expense</div>
  </div><div class="homeind"></div></div></div>'''

# ---------- activity: chunky cards, thick progress bar ----------
def row(ic, t, sub, amt):
    return f'<div class="row16"><div class="lic16" style="background:{CAT[ic][3]};border-color:{CAT[ic][2]}"><svg><use href="#ic-{ic}"/></svg></div><div><div class="lt">{t}</div><div class="ls">{sub}</div></div><div class="la n">{amt}</div></div>'


def daycard(state, title, total, rows):
    c = {'now': (BLUE, BLUE_D, BLUE_L), 'bad': (CORAL, CORAL_D, CORAL_L), 'ok': (BLUE, BLUE_D, BLUE_L)}[state]
    knot = f'<svg width="26" height="26" viewBox="0 0 30 30">{yarn(15, 15, 12, *c, loose=False)}</svg>'
    over = '<span class="pill16 bad">over</span>' if state == 'bad' else ''
    return f'<div class="dh16">{knot}<b>{title}</b>{over}<span class="n">{total}</span></div><div class="card16">{"".join(row(*r) for r in rows)}</div>'


activity = f'''<div><div class="cap">Activity<small>yarn, alive</small></div>
<div class="phone">{SB}<div class="pad">
  <div class="title"><h1>Activity</h1><div class="pill16 big"><svg width="16" height="16"><use href="#ic-ui-cal"/></svg>This week</div></div>
  <div class="card16 sum16">
    <div class="sumtop"><div><span>Spent this week</span><b class="n">₹3,020</b></div><div class="r"><span>of</span><b class="n">₹6,440</b></div></div>
    <div class="bar16"><i style="width:47%"></i></div>
    <div class="sumbot"><span>Mon</span><span>Tue</span><span class="bad">Wed</span><span class="now">Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></div>
  </div>
  <div class="search16"><svg><use href="#ic-ui-search"/></svg>Search shops, notes…</div>
  <div class="filters16"><span class="on">All</span><span>Spent</span><span>Income</span><span>Bills</span></div>
  {daycard('now', 'Today', '−₹310', [('groceries', 'Zepto', 'Groceries · 18:42', '−₹310')])}
  {daycard('bad', 'Wed, 16 Dec', '−₹1,200', [('eating', 'Swiggy · biryani', 'Eating out · 20:10', '−₹640'), ('shopping', 'Myntra', 'Shopping · 14:05', '−₹420'), ('transport', 'Metro card', 'Transport · 09:02', '−₹100')])}
</div>{dock('activity')}</div></div>'''

# ---------- celebration ----------
conf = ''.join(f'<rect x="{x}" y="{y}" width="9" height="15" rx="3" fill="{c}" transform="rotate({r} {x + 4} {y + 7})"/>' for x, y, c, r in [(40, 90, '#FFC93C', 20), (330, 110, '#FF8FA3', -25), (70, 250, '#9B83FF', 35), (340, 260, '#22A861', -15), (290, 50, '#3B7BFF', 10), (24, 180, '#FF8A3D', -30), (180, 40, '#22A861', 25)])
def stile(head, col, val, ic):
    return f'<div class="stile16" style="border-color:{col};background:{col}"><div class="sh">{head}</div><div class="sv"><svg><use href="#ic-{ic}"/></svg><b class="n" style="color:{col}">{val}</b></div></div>'
celebrate = f'''<div><div class="cap">A good day<small>yarn, alive</small></div>
<div class="phone">{SB}<svg style="position:absolute;inset:0;width:390px;height:330px" viewBox="0 0 390 330">{conf}</svg>
  <div class="pad" style="display:flex;flex-direction:column;align-items:center;text-align:center">
    <svg width="250" height="270" viewBox="0 -8 160 178" style="margin-top:46px"><use href="#cat-party" width="160" height="178"/></svg>
    <div class="cel16">Purr-fect day!</div>
    <div class="cels16">You stayed under budget. Patchy is proud of you.</div>
    <div class="stiles16">{stile('SAVED', '#22A861', '₹210', 'savings')}{stile('STREAK', '#FF8A00', '6 days', 'flame')}{stile('TOMORROW', BLUE, '₹1,180', 'wallet')}</div>
    <div class="btn16" style="width:100%;margin-top:40px">Continue</div>
  </div><div class="homeind"></div></div></div>'''

# =============== OTHER THEME IDEAS (Home) ===============
def flower(x, y, h, state, col='#FF8FA3', dk='#E86A82'):
    g = f'<path d="M{x} {y} C {x - 4} {y - h * 0.5}, {x + 4} {y - h * 0.7}, {x} {y - h}" fill="none" stroke="#3FAE6A" stroke-width="4" stroke-linecap="round"/>'
    g += f'<path d="M{x} {y - h * 0.35} q -16 -4 -18 -16 q 14 0 18 16z" fill="#5CCB86"/><path d="M{x} {y - h * 0.55} q 16 -4 18 -16 q -14 0 -18 16z" fill="#5CCB86"/>'
    if state == 'bloom':
        for a in range(0, 360, 60):
            g += f'<circle cx="{x + 10 * math.cos(math.radians(a)):.1f}" cy="{y - h + 10 * math.sin(math.radians(a)):.1f}" r="8.5" fill="{col}" stroke="{dk}" stroke-width="1.5"/>'
        g += f'<circle cx="{x}" cy="{y - h}" r="7" fill="#FFC93C" stroke="#E0A800" stroke-width="1.5"/>'
    elif state == 'wilt':
        g = f'<path d="M{x} {y} C {x - 2} {y - h * 0.5}, {x + 16} {y - h * 0.8}, {x + 14} {y - h * 0.55}" fill="none" stroke="#9BBF8A" stroke-width="4" stroke-linecap="round"/><circle cx="{x + 14}" cy="{y - h * 0.5}" r="7" fill="#D9A3AE"/>'
    elif state == 'bud':
        g += f'<ellipse cx="{x}" cy="{y - h - 2}" rx="7" ry="10" fill="{col}" stroke="{dk}" stroke-width="1.5"/>'
    return g


def garden_home():
    sky = '<rect width="390" height="300" fill="#F2FAF4"/>'
    sun = '<circle cx="330" cy="54" r="24" fill="#FFE08A"/>'
    bed = '<path d="M0 230 Q195 200 390 230 V300 H0z" fill="#C9935F"/><path d="M0 236 Q195 206 390 236" fill="none" stroke="#A9764A" stroke-width="3"/>'
    petals = ''.join(f'<circle cx="{250 + 22 * math.cos(math.radians(a)):.1f}" cy="{80 + 22 * math.sin(math.radians(a)):.1f}" r="18" fill="#FF8FA3" stroke="#E86A82" stroke-width="2"/>' for a in range(0, 360, 60))
    stem = '<path d="M250 228 C 244 180, 258 140, 250 96" fill="none" stroke="#3FAE6A" stroke-width="7" stroke-linecap="round"/><path d="M250 180 q -34 -8 -38 -32 q 30 0 38 32z" fill="#5CCB86"/><path d="M251 150 q 34 -8 38 -32 q -30 0 -38 32z" fill="#5CCB86"/>'
    today = stem + petals + '<circle cx="250" cy="80" r="15" fill="#FFC93C" stroke="#E0A800" stroke-width="2"/>'
    sign = f'<g transform="rotate(-4 92 120)"><rect x="88" y="138" width="8" height="90" fill="#A9764A"/><rect x="34" y="96" width="118" height="58" rx="8" fill="{KRAFT}" stroke="{KRAFT_D}" stroke-width="1.5"/><text x="93" y="128" text-anchor="middle" font-family="Caveat" font-weight="700" font-size="30" fill="{INK}">₹1,174</text><text x="93" y="145" text-anchor="middle" font-family="Caveat" font-weight="600" font-size="14" fill="#6B5848">left today</text></g>'
    cat = '<use href="#cat-happy" x="104" y="140" width="86" height="96"/>'
    scene = f'<svg viewBox="0 0 390 300" class="scene16">{sky}{sun}{bed}{today}{sign}{cat}</svg>'
    pots = ''
    for i, st in enumerate(['bloom', 'bloom', 'wilt', 'bud', 'seed', 'seed', 'seed']):
        x = 30 + i * 55
        pots += f'<path d="M{x - 18} 70 h36 l-4 26 h-28z" fill="#E08A5A" stroke="#C46F42" stroke-width="1.5" stroke-linejoin="round"/><rect x="{x - 21}" y="64" width="42" height="9" rx="3" fill="#E89B6D" stroke="#C46F42" stroke-width="1.5"/>'
        if st != 'seed':
            pots += flower(x, 66, 48, st)
        else:
            pots += f'<circle cx="{x}" cy="62" r="3" fill="#8A5A36"/>'
        pots += f'<text x="{x}" y="114" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="11" fill="{"#152B52" if i == 3 else "#A9B5C8"}">{["Mon","Tue","Wed","Thu","Fri","Sat","Sun"][i]}</text>'
    return f'''<div><div class="cap">Idea: Patchy's garden<small>Home</small></div>
<div class="phone">{SB}<div class="pad">{stats()}</div>
  {scene}
  <div class="pad"><div class="sec16"><h2>This week's flowerpots</h2><span class="pill16 ok">₹3,420 left</span></div></div>
  <svg viewBox="0 0 390 120" class="pots16">{pots}</svg>
  <div class="pad"><div class="card16 tree16"><svg width="46" height="46" viewBox="0 0 46 46"><rect x="20" y="24" width="6" height="18" rx="2" fill="#A9764A"/><circle cx="23" cy="18" r="14" fill="#5CCB86"/><circle cx="15" cy="22" r="8" fill="#3FAE6A"/><circle cx="31" cy="22" r="8" fill="#3FAE6A"/></svg><div><b>Savings tree</b><span>₹30,000 saved · 3 new leaves this month</span></div></div></div>
  {dock('home')}</div></div>'''


def fish(x, y, s, col, dk, flip=False):
    t = f'translate({x} {y}) scale({-s if flip else s} {s})'
    return f'<g transform="{t}"><path d="M-14 0 C -8 -10, 10 -10, 14 0 C 10 10, -8 10, -14 0z" fill="{col}" stroke="{dk}" stroke-width="1.5"/><path d="M-12 0 l-10 -8 v16z" fill="{col}" stroke="{dk}" stroke-width="1.5" stroke-linejoin="round"/><circle cx="7" cy="-2" r="2" fill="#152B52"/></g>'


def bowl_home():
    bowl = '<clipPath id="bw"><circle cx="195" cy="160" r="108"/></clipPath>'
    bowl += '<circle cx="195" cy="160" r="108" fill="#F4F9FF" stroke="#BFD6FF" stroke-width="4"/>'
    bowl += '<g clip-path="url(#bw)"><rect x="80" y="104" width="230" height="170" fill="#CFE2FF"/><path d="M80 104 Q120 96 160 104 T240 104 T320 104" fill="none" stroke="#9CC0FF" stroke-width="3"/>'
    for x, y, s, c, d, f in [(150, 150, 1.4, '#FF8A3D', '#E0691C', False), (230, 140, 1.2, '#FFC93C', '#E0A800', True), (190, 196, 1.5, '#FF8A3D', '#E0691C', True), (130, 220, 1.1, '#FF8FA3', '#E86A82', False), (250, 214, 1.3, '#FFC93C', '#E0A800', False), (205, 250, 1.0, '#FF8FA3', '#E86A82', True)]:
        bowl += fish(x, y, s, c, d, f)
    bowl += '<path d="M100 250 q8 -20 0 -40 M290 250 q-8 -22 0 -44" stroke="#5CCB86" stroke-width="5" fill="none" stroke-linecap="round"/></g>'
    bowl += '<rect x="96" y="44" width="198" height="18" rx="9" fill="#E8F1FF" stroke="#BFD6FF" stroke-width="4"/>'
    peek = '<use href="#cat-peek" x="230" y="-6" width="130" height="98"/>'
    tag = f'<g transform="rotate(-5 70 90)"><rect x="12" y="66" width="110" height="56" rx="8" fill="{KRAFT}" stroke="{KRAFT_D}" stroke-width="1.5"/><text x="67" y="98" text-anchor="middle" font-family="Caveat" font-weight="700" font-size="28" fill="{INK}">₹1,174</text><text x="67" y="114" text-anchor="middle" font-family="Caveat" font-weight="600" font-size="14" fill="#6B5848">6 fish left today</text></g>'
    scene = f'<svg viewBox="0 0 390 290" class="scene16">{bowl}{peek}{tag}</svg>'
    week = ''
    for i, n in enumerate([6, 5, 0, 4, None, None, None]):
        x = 30 + i * 55
        col = '#F4F9FF' if n is None else ('#FFE6E6' if n == 0 else '#E3EEFF')
        week += f'<circle cx="{x}" cy="40" r="22" fill="{col}" stroke="{"#FFC2C2" if n == 0 else "#BFD6FF"}" stroke-width="3"/>'
        if n:
            week += fish(x, 40, 0.8, '#FF8A3D', '#E0691C') + f'<text x="{x + 14}" y="62" font-family="Fredoka" font-weight="600" font-size="12" fill="#5B6E8E">×{n}</text>'
        elif n == 0:
            week += f'<path d="M{x - 8} 44 q8 -10 16 0" stroke="#E05656" stroke-width="3" fill="none" stroke-linecap="round"/>'
        week += f'<text x="{x}" y="82" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="11" fill="{"#152B52" if i == 3 else "#A9B5C8"}">{["Mon","Tue","Wed","Thu","Fri","Sat","Sun"][i]}</text>'
    return f'''<div><div class="cap">Idea: Patchy's fish bowl<small>Home</small></div>
<div class="phone">{SB}<div class="pad">{stats()}<div class="t2" style="margin-top:12px">Good evening</div></div>
  {scene}
  <div class="pad"><div class="sec16"><h2>Fish left each day</h2><span class="pill16 ok">1 fish = ₹200</span></div></div>
  <svg viewBox="0 0 390 92" class="pots16" style="height:92px">{week}</svg>
  <div class="pad"><div class="card16 tree16"><svg width="46" height="46" viewBox="0 0 46 46"><circle cx="23" cy="23" r="20" fill="#E3EEFF" stroke="#BFD6FF" stroke-width="3"/>{fish(23, 23, 0.9, "#FFC93C", "#E0A800")}</svg><div><b>Leftover fish go to savings</b><span>Patchy saved 41 fish (₹8,200) this month</span></div></div></div>
  {dock('home')}</div></div>'''


def sky_home():
    sky = '<rect width="390" height="300" rx="0" fill="#EEF0FF"/><path d="M0 230 Q 100 200 195 222 T 390 214 V300 H0z" fill="#DADFFB"/>'
    stars = ''.join(f'<path d="M{x} {y - s} l{s * .3:.1f} {s * .7:.1f} l{s * .7:.1f} {s * .3:.1f} l-{s * .7:.1f} {s * .3:.1f} l-{s * .3:.1f} {s * .7:.1f} l-{s * .3:.1f} -{s * .7:.1f} l-{s * .7:.1f} -{s * .3:.1f} l{s * .7:.1f} -{s * .3:.1f}z" fill="#FFC93C"/>' for x, y, s in [(40, 40, 8), (90, 80, 6), (140, 34, 7), (60, 140, 5), (180, 96, 5), (340, 170, 6), (360, 60, 5)])
    moon = '<clipPath id="mn"><circle cx="268" cy="118" r="70"/></clipPath><circle cx="268" cy="118" r="70" fill="#FFF3C4"/><g clip-path="url(#mn)"><circle cx="300" cy="96" r="70" fill="#F4E3A0" opacity=".0"/><circle cx="246" cy="100" r="10" fill="#F6E7AE"/><circle cx="290" cy="150" r="14" fill="#F6E7AE"/><circle cx="300" cy="96" r="6" fill="#F6E7AE"/></g><circle cx="268" cy="118" r="70" fill="none" stroke="#F0D77A" stroke-width="3"/>'
    cat = '<use href="#cat-happy" x="40" y="130" width="120" height="134"/>'
    tag = f'<g transform="rotate(4 300 200)"><rect x="236" y="196" width="118" height="56" rx="8" fill="{KRAFT}" stroke="{KRAFT_D}" stroke-width="1.5"/><text x="295" y="228" text-anchor="middle" font-family="Caveat" font-weight="700" font-size="28" fill="{INK}">₹1,174</text><text x="295" y="244" text-anchor="middle" font-family="Caveat" font-weight="600" font-size="14" fill="#6B5848">of moon left tonight</text></g>'
    scene = f'<svg viewBox="0 0 390 290" class="scene16">{sky}{stars}{moon}{cat}{tag}</svg>'
    week = ''
    for i, ph in enumerate([1, 1, 0, None, None, None, None]):
        x = 30 + i * 55
        if ph is None and i != 3:
            week += f'<circle cx="{x}" cy="38" r="18" fill="none" stroke="#CBD3E0" stroke-width="2.5" stroke-dasharray="3 5"/>'
        elif i == 3:
            week += f'<clipPath id="mq{i}"><circle cx="{x}" cy="38" r="20"/></clipPath><circle cx="{x}" cy="38" r="20" fill="#FFF3C4" stroke="#F0D77A" stroke-width="2.5"/><g clip-path="url(#mq{i})"><circle cx="{x + 18}" cy="30" r="20" fill="#EEF0FF"/></g>'
        elif ph == 1:
            s = 13
            week += f'<path d="M{x} {38 - s} l{s * .3:.1f} {s * .7:.1f} l{s * .7:.1f} {s * .3:.1f} l-{s * .7:.1f} {s * .3:.1f} l-{s * .3:.1f} {s * .7:.1f} l-{s * .3:.1f} -{s * .7:.1f} l-{s * .7:.1f} -{s * .3:.1f} l{s * .7:.1f} -{s * .3:.1f}z" fill="#FFC93C" stroke="#E0A800" stroke-width="1.5" stroke-linejoin="round"/>'
        else:
            week += f'<path d="M{x - 16} 44 q6 -14 16 -10 q8 -12 16 2 q8 2 4 10z" fill="#D7DCEA" stroke="#B8C0D6" stroke-width="1.5"/>'
        week += f'<text x="{x}" y="78" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="11" fill="{"#152B52" if i == 3 else "#A9B5C8"}">{["Mon","Tue","Wed","Thu","Fri","Sat","Sun"][i]}</text>'
    return f'''<div><div class="cap">Idea: Patchy's night sky<small>Home</small></div>
<div class="phone">{SB}<div class="pad">{stats()}<div class="t2" style="margin-top:12px">Good evening</div></div>
  {scene}
  <div class="pad"><div class="sec16"><h2>Stars this week</h2><span class="pill16 ok">2 stars</span></div></div>
  <svg viewBox="0 0 390 88" class="pots16" style="height:88px">{week}</svg>
  <div class="pad"><div class="card16 tree16"><svg width="46" height="46" viewBox="0 0 46 46"><path d="M23 6 l5 12 l13 1 l-10 8 l3 13 l-11 -7 l-11 7 l3 -13 l-10 -8 l13 -1z" fill="#FFC93C" stroke="#E0A800" stroke-width="2" stroke-linejoin="round"/></svg><div><b>Constellations</b><span>Every 7 stars join into a constellation</span></div></div></div>
  {dock('home')}</div></div>'''


css16 = v15css + '''
.cap small{margin-left:10px;font:700 13px var(--body);color:var(--ink-3)}
.stats16{display:flex;gap:16px;align-items:center;margin-top:4px}
.stats16 .st{display:flex;align-items:center;gap:5px;font:700 12px var(--body);color:var(--ink-3)}
.stats16 svg{width:24px;height:24px}
.stats16 b{font:700 19px var(--head)}
.stats16 .st span{max-width:56px;line-height:1.05}
.say16{position:absolute;left:22px;top:26px;background:#fff;border:2px solid #E3E8F0;border-bottom-width:4px;border-radius:16px;padding:7px 12px;font:600 13.5px var(--head);color:var(--ink);z-index:42}
.say16 b{color:#22A861;display:inline!important}
.say16.talk{top:4px;max-width:196px;line-height:1.25;text-align:left!important;border-radius:16px 16px 16px 4px}
.say16.talk:after{content:'';position:absolute;left:40px;bottom:-12px;width:14px;height:14px;background:#fff;border-right:2px solid #E3E8F0;border-bottom:4px solid #E3E8F0;transform:rotate(45deg) skew(8deg,8deg);border-radius:0 0 4px 0}
.say16.pop b{color:var(--blue)}
.sec16{display:flex;justify-content:space-between;align-items:center;margin:4px 2px 0}
.sec16 h2{font:700 20px var(--head)}
.pill16{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 12px;border-radius:15px;border:2px solid #E3E8F0;border-bottom-width:4px;font:700 13px var(--head);color:var(--blue);background:#fff}
.pill16.ok{color:#22A861}
.pill16.bad{color:#E05656;height:24px;padding:0 8px;font-size:12px;margin-left:6px}
.pill16.big{height:38px;padding:0 14px;font-size:14px}
.path16{width:390px;height:134px;display:block;margin:2px 0 4px}
.dock16{position:absolute;left:0;right:0;bottom:0;height:96px;background:#fff;border-top:2px solid #EEF1F6;display:flex;align-items:flex-start;padding:8px 14px 0;gap:8px;z-index:20}
.tabs16{flex:1;display:flex;justify-content:space-around}
.tab16{display:flex;flex-direction:column;align-items:center;gap:2px;font:800 11px var(--body);color:var(--ink-3);width:64px;padding:6px 0 5px;border-radius:16px;border:2px solid transparent}
.tab16 svg{width:26px;height:26px}
.tab16.on{background:#EAF1FF;border-color:#B9D0FF;color:var(--blue)}
.fab16{width:58px;height:58px;border-radius:20px;background:var(--blue);display:grid;place-items:center;flex:none;box-shadow:0 5px 0 #2558D6;margin-top:-2px}
.fab16 svg{width:28px;height:28px;color:#fff;filter:brightness(10)}
.seg16{display:flex;border:2px solid #E3E8F0;border-bottom-width:4px;border-radius:16px;overflow:hidden}
.seg16 span{padding:7px 16px;font:700 14px var(--head);color:var(--ink-3)}
.seg16 span.on{background:#EAF1FF;color:var(--blue)}
.tiles16{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:10px 0}
.tile16{display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 0 5px;border:2px solid #E3E8F0;border-bottom-width:4px;border-radius:16px;font:700 11.5px var(--body);color:var(--ink-2)}
.tile16.on{background:#EAF1FF;border-color:#8DB4FF;color:var(--blue)}
.meta16{display:flex;gap:8px}.meta16 div{flex:1;display:flex;align-items:center;gap:8px;height:44px;border:2px solid #E3E8F0;border-radius:14px;padding:0 12px;font:700 15px var(--body)}
.meta16 .d{flex:none}.meta16 svg{width:18px;height:18px;color:var(--ink-3)}
.keys16{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px}
.key16{height:46px;display:grid;place-items:center;font:600 24px var(--head);border:2px solid #E3E8F0;border-bottom-width:4px;border-radius:14px;background:#fff}
.key16.pressed{border-bottom-width:2px;transform:translateY(2px);background:#F5F8FD}
.btn16{height:54px;border-radius:16px;background:var(--blue);color:#fff;font:700 17px var(--head);letter-spacing:.06em;text-transform:uppercase;display:flex;align-items:center;justify-content:center;box-shadow:0 5px 0 #2558D6;margin:10px 0 26px}
.card16{border:2px solid #E3E8F0;border-bottom-width:4px;border-radius:20px;background:#fff;padding:4px 14px}
.sum16{padding:14px 16px 12px;margin-bottom:12px}
.sumtop{display:flex;justify-content:space-between;align-items:flex-end}
.sumtop span{display:block;font:700 13px var(--body);color:var(--ink-3)}
.sumtop b{font:700 28px var(--head)}
.sumtop .r{text-align:right}.sumtop .r b{font-size:18px;color:var(--ink-2)}
.bar16{height:18px;border-radius:9px;background:#EEF1F6;margin:10px 0 8px;overflow:hidden}
.bar16 i{display:block;height:100%;border-radius:9px;background:var(--blue);box-shadow:inset 0 -4px 0 rgba(0,0,0,.12),inset 0 5px 0 -1px rgba(255,255,255,.35)}
.sumbot{display:flex;justify-content:space-between;font:800 11px var(--body);color:var(--ink-3)}
.sumbot .bad{color:#E05656}.sumbot .now{color:var(--blue)}
.search16{display:flex;align-items:center;gap:10px;height:46px;border:2px solid #E3E8F0;border-radius:16px;padding:0 14px;font:700 15px var(--body);color:var(--ink-3);margin-bottom:10px}
.search16 svg{width:20px;height:20px}
.filters16{display:flex;gap:8px;margin-bottom:14px}
.filters16 span{height:34px;padding:0 14px;display:flex;align-items:center;border:2px solid #E3E8F0;border-bottom-width:4px;border-radius:14px;font:700 14px var(--head);color:var(--ink-2)}
.filters16 span.on{background:#EAF1FF;border-color:#8DB4FF;color:var(--blue)}
.dh16{display:flex;align-items:center;gap:8px;margin:4px 2px 6px}
.dh16 b{font:700 16px var(--head)}.dh16 .n{margin-left:auto;font:600 15px var(--head);color:var(--ink-2)}
.row16{display:grid;grid-template-columns:44px 1fr auto;gap:12px;align-items:center;padding:9px 0;border-bottom:2px solid #F1F4F8}
.row16:last-child{border-bottom:0}
.lic16{width:44px;height:44px;border-radius:14px;display:grid;place-items:center;border:2px solid}
.lic16 svg{width:24px;height:24px}
.cel16{font:700 34px var(--head);color:#22A861;margin-top:4px}
.cels16{font:700 16px var(--body);color:var(--ink-2);margin-top:4px}
.stiles16{display:flex;gap:10px;margin-top:26px;width:100%}
.stile16{flex:1;border:2px solid;border-radius:16px;overflow:hidden}
.stile16 .sh{font:800 11px var(--body);letter-spacing:.08em;color:#fff;padding:5px 0}
.stile16 .sv{background:#fff;display:flex;align-items:center;justify-content:center;gap:5px;padding:12px 4px;border-radius:13px 13px 0 0}
.stile16 svg{width:20px;height:20px}.stile16 b{font:700 17px var(--head)}
.scene16{width:390px;height:290px;display:block;margin-top:8px}
.pots16{width:390px;height:120px;display:block}
.tree16{display:flex;align-items:center;gap:12px;padding:10px 14px;margin-top:6px}
.tree16 b{display:block;font:700 16px var(--head)}.tree16 span{font:700 13px var(--body);color:var(--ink-3)}
.row-title{width:100%;font:700 30px var(--head);color:#1B2440;margin-top:10px}
.row-sub{width:100%;font:700 16px var(--body);color:#5B6E8E;margin:-40px 0 0}
'''
html = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Meowney v16: yarn, alive + other ideas</title>
<link rel="stylesheet" href="fonts/fonts.css">{style}{css16}</style></head><body>
<svg width="0" height="0" style="position:absolute"><defs>{defs}</defs></svg>
<div class="row-title" id="alive">1 · Yarn, alive: tactile buttons, the week as a path, celebrations</div>
{home}{add}{activity}{celebrate}
<div class="row-title" id="ideas">2 · Other ideas, instead of yarn</div>
{garden_home()}{bowl_home()}{sky_home()}
</body></html>'''
open(f'{D}/mockups-v16.html', 'w').write(html); print('ok')
