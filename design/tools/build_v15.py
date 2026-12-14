"""All screens in the Yarn language (v15): Home (v14), Add, Activity, Money plan, Payday, Patchy's moods. INR."""
import math, os, sys
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, f'{D}/tools'); from yarn import yarn
src = open(f'{D}/tools/build_v14.py').read().split("\ncss = '''")[0]
ns = {'__file__': f'{D}/tools/build_v14.py'}; exec(src, ns)
v14css = open(f'{D}/tools/build_v14.py').read().split("\ncss = '''")[1].split("'''")[0]
style, defs, INK, KRAFT, KRAFT_D, home14 = ns['style'], ns['defs'], ns['INK'], ns['KRAFT'], ns['KRAFT_D'], ns['home']
HEAD = 'Fredoka, Nunito'; BLUE, BLUE_D, BLUE_L = '#3B7BFF', '#2558D6', '#8DB4FF'
CAT = {  # name: (color, dark, light, pastel)
 'groceries':('#FF8A3D','#E0691C','#FFC296','#FFF1E7'), 'eating':('#F2B705','#C99500','#FFE27A','#FFF7DA'),
 'transport':('#7B5CF0','#5B3FD0','#B5A5FF','#F3EFFF'), 'shopping':('#F0507F','#C93462','#FF9DBA','#FFEFF4'),
 'fun':('#1C9BD8','#0E7DB3','#86D0F2','#EAF6FF'), 'health':('#FF6B81','#D94A60','#FFB0BC','#FFEFF2'),
 'coffee':('#A0703C','#7E5428','#D9B48A','#F6EEE5'), 'gifts':('#E5A800','#B98500','#FFD866','#FFF7DA'),
 'home':('#33B877','#22935C','#8FDDB4','#E9F8F0')}

def dock(on):
    t = ''.join(f'<div class="tab{" on" if k==on else ""}"><svg><use href="#ic-tab-{k}"/></svg>{k.title()}</div>' for k in ['home','activity','plan','settings'])
    return f'<div class="fade"></div><div class="dock"><div class="tabs">{t}</div><div class="fab"><svg><use href="#ic-ui-plus"/></svg></div></div><div class="homeind"></div>'
SB = '<div class="island"></div><div class="sb"><span>9:41</span><svg width="70" height="14"><use href="#sbar"/></svg></div>'
SBW = '<div class="island"></div><div class="sb" style="color:#fff"><span>9:41</span><svg width="70" height="14"><use href="#sbar"/></svg></div>'

def ballbtn(ic, label, on=False, r=24):
    c,d,l,p = CAT.get(ic, ('#C9D3E2','#9FAEC4','#E6ECF5','#F3F6FA'))
    inner = yarn(30, 30, r, c, d, l, loose=False) if ic in CAT else f'<circle cx="30" cy="30" r="{r}" fill="#F3F6FA"/>'
    badge = f'<circle cx="30" cy="30" r="13.5" fill="#fff"/><use href="#ic-{ic}" x="20" y="20" width="20" height="20"/>'
    ring = f'<circle cx="30" cy="30" r="{r+5}" fill="none" stroke="{BLUE}" stroke-width="2.5"/><circle cx="51" cy="10" r="8" fill="{BLUE}" stroke="#fff" stroke-width="2"/><path d="m47.5 10 2.4 2.4 4.4-4.8" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' if on else ''
    return f'<div class="bb{" on" if on else ""}"><svg viewBox="0 0 60 62" width="60" height="62">{inner}{badge}{ring}</svg>{label}</div>'

# ---------------- ADD ----------------
cats = [('groceries','Groceries'),('eating','Eating out'),('transport','Transport'),('shopping','Shopping'),('fun','Fun'),
        ('health','Health'),('coffee','Chai &amp; coffee'),('gifts','Gifts'),('home','Home'),('more','More')]
add = f'''<div><div class="cap">Add expense<small>yarn</small></div>
<div class="phone">{SBW}<div class="dim"></div>
  <svg class="apeek"><use href="#cat-peek"/></svg>
  <div class="asay">After this you still have <b>₹490</b> today</div>
  <div class="sheet add15" style="top:150px">
    <svg class="apaws"><use href="#cat-paws"/></svg><div class="grab"></div>
    <div class="shead"><div class="circ"><svg><use href="#ic-ui-x"/></svg></div><div class="toggle"><span class="on">Expense</span><span>Income</span></div><div style="width:38px"></div></div>
    <div class="amtWrap" style="margin:8px 0 0"><div class="amt n"><span class="cur">₹</span>120<span class="caret"></span></div></div>
    <div class="bbs">{''.join(ballbtn(i,n,i=='coffee') for i,n in cats)}</div>
    <div class="meta"><div><svg><use href="#ic-ui-pencil"/></svg>Chai with Riya</div><div class="d"><svg><use href="#ic-ui-cal"/></svg>Today</div></div>
    <div class="keys">{''.join(f'<div class="key{" pressed" if k=="2" else ""}">{k}</div>' for k in "123456789.0")}<div class="key"><svg><use href="#ic-ui-back"/></svg></div></div>
    <div class="btn">Add expense</div>
  </div><div class="homeind"></div></div></div>'''

# ---------------- ACTIVITY ----------------
def spool(x, spent, state, day, amt_label):
    g = ''
    top, bot = 14, 92
    core = f'<rect x="{x-6}" y="{top+6}" width="12" height="{bot-top-12}" fill="#F1E2C9"/>'
    if state in ('ok','bad','now'):
        col, dk = (BLUE, BLUE_D) if state != 'bad' else ('#FF8A8A', '#E05656')
        half = 6 + min(1.0, spent/1300)*11
        g += f'<rect x="{x-half:.1f}" y="{top+6}" width="{2*half:.1f}" height="{bot-top-12}" rx="6" fill="{col}"/>'
        for yy in range(top+10, bot-6, 5):
            g += f'<path d="M{x-half+2:.1f} {yy} Q{x:.1f} {yy+2.5} {x+half-2:.1f} {yy}" fill="none" stroke="{dk}" stroke-width="1" opacity=".45"/>'
        g += f'<path d="M{x-half+4:.1f} {top+10} V{bot-10}" stroke="#fff" stroke-width="2" opacity=".35" stroke-linecap="round"/>'
    else:
        g += core
    caps = f'<rect x="{x-19}" y="{top}" width="38" height="8" rx="4" fill="#E2C08F" stroke="#C99D6B" stroke-width="1.2"/><rect x="{x-19}" y="{bot-8}" width="38" height="8" rx="4" fill="#E2C08F" stroke="#C99D6B" stroke-width="1.2"/>'
    lab = BLUE if state == 'now' else '#A9B5C8'
    val = f'<text x="{x}" y="{top-5}" text-anchor="middle" font-family="{HEAD}" font-weight="600" font-size="11.5" fill="{"#E5352B" if state=="bad" else (BLUE if state=="now" else "#5B6E8E")}">{amt_label}</text>' if amt_label else ''
    return (core if state not in ('fut',) else '') + g + caps + val + f'<text x="{x}" y="{bot+16}" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="11" fill="{lab}">{day}</text>'

spools = ''.join(spool(28 + i*50, s, st, d, a) for i,(s,st,d,a) in enumerate([
    (820,'ok','Mon','₹820'),(690,'ok','Tue','₹690'),(1200,'bad','Wed','₹1,200'),(310,'now','Today','₹310'),(0,'fut','Fri',''),(0,'fut','Sat',''),(0,'fut','Sun','')]))

def tlday(state, title, total, rows):
    col = {'now':(BLUE,BLUE_D,BLUE_L),'bad':('#FF8A8A','#E05656','#FFC2C2'),'ok':(BLUE,BLUE_D,BLUE_L)}[state]
    knot = f'<svg class="knot" viewBox="0 0 30 30">{yarn(15,15,11,*col,loose=False)}</svg>'
    r = ''.join(f'<div class="tlrow"><div class="lic" style="background:{CAT[ic][3]}"><svg><use href="#ic-{ic}"/></svg></div><div><div class="lt">{t}</div><div class="ls">{sub}</div></div><div class="la n">{amt}</div></div>' for ic,t,sub,amt in rows)
    return f'<div class="tlday">{knot}<div class="tlh"><b>{title}</b><span class="n">{total}</span></div>{r}</div>'

activity = f'''<div><div class="cap">Activity<small>yarn</small></div>
<div class="phone">{SB}<div class="pad">
  <div class="title"><h1>Activity</h1><div class="chipb"><svg width="16" height="16"><use href="#ic-ui-cal"/></svg>This week</div></div>
  <div class="spoolsh"><span>Spent this week</span><b class="n">₹3,020</b><span>of ₹6,440</span></div>
  <svg class="spools" viewBox="0 0 350 112">{spools}</svg>
  <div class="search" style="margin-top:8px"><svg><use href="#ic-ui-search"/></svg>Search shops, notes…</div>
  <div class="filters"><span class="on">All</span><span>Spent</span><span>Income</span><span>Bills</span></div>
  <div class="thread">
    <svg class="threadline" viewBox="0 0 20 600" preserveAspectRatio="none"><path d="M10 0 C 2 40, 18 80, 10 120 S 2 200, 10 240 S 18 320, 10 360 S 2 440, 10 480 S 18 560, 10 600" fill="none" stroke="{BLUE_L}" stroke-width="2.4" stroke-linecap="round"/></svg>
    {tlday('now','Today','−₹310',[('groceries','Zepto','Groceries · 18:42','−₹310')])}
    {tlday('bad','Wednesday, 16 Dec','−₹1,200',[('eating','Swiggy · biryani','Eating out · 20:10','−₹640'),('shopping','Myntra','Shopping · 14:05','−₹420'),('transport','Metro card','Transport · 09:02','−₹100'),('coffee','Chai','Chai &amp; coffee · 08:15','−₹40')])}
  </div>
</div>{dock('activity')}</div></div>'''

# ---------------- MONEY PLAN ----------------
def plan_tree():
    big = yarn(195, 62, 46, '#FFC93C', '#E0A800', '#FFE59A')
    kids = [(70, 184, '#9B83FF','#7B5CF0','#C9BBFF', 22847, 'Fixed costs','₹22,847'), (195, 190, '#33B877','#22935C','#8FDDB4', 10000, 'Savings','₹10,000'), (320, 176, BLUE, BLUE_D, BLUE_L, 32153, 'To spend','₹32,153')]
    g = ''
    for x,y,c,d,l,v,n,a in kids:
        r = 14 + 30*math.sqrt(v/65000)
        g += f'<path d="M195 {62+40} C 195 {130}, {x} {120}, {x} {y-r}" fill="none" stroke="{c}" stroke-width="3" stroke-linecap="round"/>'
    for x,y,c,d,l,v,n,a in kids:
        r = 14 + 30*math.sqrt(v/65000)
        g += yarn(x, y, r, c, d, l, loose=False)
        g += f'<text x="{x}" y="{y+r+22:.0f}" text-anchor="middle" font-family="{HEAD}" font-weight="600" font-size="17" fill="#152B52">{a}</text>'
        g += f'<text x="{x}" y="{y+r+37:.0f}" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="11.5" fill="#9AA8BF">{n}</text>'
    tagx = 238
    g = big + g + f'''<path d="M228 44 q14 -10 20 -2" fill="none" stroke="#B9956A" stroke-width="1.5"/>
      <g transform="rotate(5 {tagx} 30)"><path d="M{tagx} 18 h96 q4 0 4 4 v32 q0 4 -4 4 h-96 l-10 -20z" fill="{KRAFT}" stroke="{KRAFT_D}" stroke-width="1.2" stroke-linejoin="round"/>
      <circle cx="{tagx+1}" cy="38" r="3" fill="#fff" stroke="{KRAFT_D}"/>
      <text x="{tagx+52}" y="42" text-anchor="middle" font-family="Caveat" font-weight="700" font-size="25" fill="{INK}">₹65,000</text>
      <text x="{tagx+52}" y="54" text-anchor="middle" font-family="Caveat" font-weight="600" font-size="12" fill="#6B5848">your salary</text></g>'''
    return f'<svg class="tree" viewBox="0 0 390 262">{g}</svg>'

def clothesline():
    sag = lambda x: 18 + 12*math.sin(math.pi*(x-10)/370)
    p = 'M10 18 ' + ' '.join(f'L{x} {sag(x):.1f}' for x in range(14, 384, 4))
    g = f'<path d="{p}" fill="none" stroke="#C9B49A" stroke-width="2" stroke-linecap="round"/><circle cx="10" cy="18" r="3.5" fill="#C9B49A"/><circle cx="380" cy="18" r="3.5" fill="#C9B49A"/>'
    bills = [('1st', ['home','insurance','gym'], '₹21,000'), ('3rd', ['internet'], '₹799'), ('15th', ['phone'], '₹399'), ('19th', ['tv'], '₹649')]
    for i,(day, ics, amt) in enumerate(bills):
        x = 58 + i*92; y = sag(x)
        w = max(62, 14 + 19*len(ics))
        rot = [-4, 3, -3, 4][i]
        g += f'''<g transform="rotate({rot} {x} {y})"><rect x="{x-w/2:.1f}" y="{y+8:.1f}" width="{w}" height="62" rx="5" fill="{KRAFT}" stroke="{KRAFT_D}" stroke-width="1.2"/>
          <text x="{x:.1f}" y="{y+25:.1f}" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="10.5" fill="#8C7357">{day}</text>
          {''.join(f'<use href="#ic-{ic}" x="{x-len(ics)*9.5+k*19:.1f}" y="{y+29:.1f}" width="18" height="18"/>' for k,ic in enumerate(ics))}
          <text x="{x:.1f}" y="{y+64:.1f}" text-anchor="middle" font-family="Caveat" font-weight="700" font-size="16" fill="{INK}">{amt}</text>
          <rect x="{x-3.5:.1f}" y="{y-5:.1f}" width="7" height="18" rx="2" fill="#E2C08F" stroke="#C99D6B" stroke-width="1"/></g>'''
    return f'<svg class="line" viewBox="0 0 390 100">{g}</svg>'

def prow(ic, t, sub, amt):
    return f'<div class="lrow plain"><div class="lic" style="background:{CAT.get(ic,("","","","#F3F6FA"))[3]}"><svg><use href="#ic-{ic}"/></svg></div><div><div class="lt">{t}</div><div class="ls">{sub}</div></div><div class="la n">{amt}</div></div>'
plan = f'''<div><div class="cap">Money plan<small>yarn</small></div>
<div class="phone">{SB}<div class="pad">
  <div class="title"><h1>Money plan</h1><div class="chipb">2 Dec – 5 Jan</div></div>
</div>
  {plan_tree()}
<div class="pad">
  <div class="daypill"><span class="face"><svg width="36" height="30"><use href="#cat-face"/></svg></span><span>That's about <b class="n">₹920</b> a day, or <b class="n">₹6,440</b> a week</span></div>
  <div class="sec8"><h2>Bills on the line</h2><a>+ Add</a></div>
</div>
  {clothesline()}
<div class="pad">{prow('home','Rent','1st of every month','₹18,000')}</div>
{dock('plan')}</div></div>'''

# ---------------- PAYDAY ----------------
gift = yarn(0, 0, 62, BLUE, BLUE_D, BLUE_L, loose=False)
bow = '''<g transform="translate(0 -60)"><path d="M0 0 C -26 -26 -40 -6 -26 6 C -16 14 -6 6 0 0Z M0 0 C 26 -26 40 -6 26 6 C 16 14 6 6 0 0Z" fill="#FF8FA3" stroke="#E86A82" stroke-width="2" stroke-linejoin="round"/>
  <circle r="7" fill="#FF8FA3" stroke="#E86A82" stroke-width="2"/><path d="M-4 6 L-12 26 M4 6 L12 26" stroke="#FF8FA3" stroke-width="5" stroke-linecap="round"/></g>'''
conf = ''.join(f'<rect x="{x}" y="{y}" width="8" height="13" rx="3" fill="{c}" transform="rotate({r} {x+4} {y+6})"/>' for x,y,c,r in [(40,80,'#FFC93C',20),(338,96,'#FF8FA3',-25),(64,230,'#9B83FF',35),(346,246,'#22A861',-15),(300,40,'#3B7BFF',10),(20,170,'#FF8A3D',-30)]) + \
       ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}"/>' for x,y,r,c in [(118,96,4.5,'#3B7BFF'),(286,170,4.5,'#FFC93C'),(366,56,3.5,'#9B83FF'),(150,40,3.5,'#FF8A3D')])
payday = f'''<div><div class="cap">Payday!<small>yarn</small></div>
<div class="phone">{SB}<svg class="conf" viewBox="0 0 390 300">{conf}</svg><div class="pad">
  <div class="pd-top"><div class="t1">Monday, 4 January</div><div class="pd-h">Payday!</div></div>
  <svg class="pdscene15" viewBox="0 0 390 230">
    <ellipse cx="196" cy="216" rx="170" ry="16" fill="#F1F6FF"/>
    <use href="#cat-party" x="20" y="44" width="160" height="178"/>
    <g transform="translate(280 148)">{gift}{bow}</g>
  </svg>
  <div class="pdamt"><span>A brand-new ball of yarn arrived</span><b class="n">₹65,000</b></div>
  <div class="pdq">You had <b>₹1,860</b> left last month. What should Patchy do with it?</div>
  <div class="pdch">
    <div class="o on"><div class="r" style="background:#E9F8F0"><svg><use href="#ic-savings"/></svg><i></i></div><b>Save it</b><span>Into savings</span></div>
    <div class="o"><div class="r" style="background:#FFF1E7"><svg><use href="#ic-shopping"/></svg></div><b>Spend it</b><span>+₹56 a day</span></div>
  </div>
  <div class="pdnew">New daily budget <b class="n">₹975</b> <span>for 33 days</span></div>
  <div class="btn" style="margin:14px 0 0">Start the new month</div>
</div><div class="homeind"></div></div></div>'''

# ---------------- MOODS ----------------
tangle = f'<path d="M-30 6 c10 -20 26 10 12 16 s-22 -18 0 -22 s 24 20 6 24 s-18 -10 -4 -16 s 26 6 30 -4" fill="none" stroke="#FF8A8A" stroke-width="2.6" stroke-linecap="round"/>'
def mood(sym, blob, t, s, q, extra):
    return f'''<div class="md15"><div class="blob" style="background:{blob}"></div>
      <svg class="mdart" viewBox="0 0 170 150"><use href="#{sym}" x="0" y="0" width="122" height="136"/><g transform="translate(132 112)">{extra}</g></svg>
      <div class="q">{q}</div><b>{t}</b><span>{s}</span></div>'''
moods = f'''<div><div class="cap">Patchy's moods<small>yarn</small></div>
<div class="phone">{SB}<div class="pad">
  <div class="title" style="margin-bottom:4px"><h1>Meet Patchy</h1></div>
  <div style="font:700 14px var(--body);color:var(--ink-2);margin-bottom:14px">Patchy plays with today's ball of yarn, and feels how your day is going.</div>
  <div class="mds15">
    {mood('cat-happy','#EAF1FF','Happy','Plenty of yarn left','Purr-fect day!', yarn(0,0,24,BLUE,BLUE_D,BLUE_L,loose=False))}
    {mood('cat-worried','#FFF4CF','A bit worried','85% of today used','Only ₹130 left!', yarn(0,8,13,BLUE,BLUE_D,BLUE_L,loose=False))}
    {mood('cat-sad','#FFE6EE','Sad','Over today\'s budget','It\'s ok, tomorrow adjusts', tangle)}
    {mood('cat-party','#E3F7EC','Party','Payday or 7-day streak','Woohoo!', yarn(0,0,22,'#FFC93C','#E0A800','#FFE59A',loose=False))}
  </div>
</div><div class="homeind"></div></div></div>'''

css = v14css + '''
.add15 .key{height:48px}
.add15 .btn{margin:8px 0 22px}
.bbs{display:grid;grid-template-columns:repeat(5,1fr);gap:4px 2px;margin:10px 0 10px}
.bb{display:flex;flex-direction:column;align-items:center;font:700 11px var(--body);color:var(--ink-2);text-align:center;line-height:1.15}
.bb.on{color:var(--ink)}
.spoolsh{display:flex;align-items:baseline;gap:6px;font:700 13px var(--body);color:var(--ink-3)}
.spoolsh b{font:600 24px var(--head);color:var(--ink)}
.spools{width:350px;height:112px;display:block;margin-top:10px}
.thread{position:relative;padding-left:40px}
.threadline{position:absolute;left:5px;top:8px;width:20px;height:600px}
.tlday{position:relative;margin-bottom:10px}
.knot{position:absolute;left:-42px;top:-4px;width:30px;height:30px}
.tree{width:390px;height:262px;display:block;margin-top:-4px}
.line{width:390px;height:100px;display:block;margin-bottom:6px}
.pdscene15{width:350px;height:210px;display:block;margin:2px auto 0}
.mds15{display:grid;grid-template-columns:1fr 1fr;gap:20px 10px}
.md15{position:relative;display:flex;flex-direction:column;align-items:center;text-align:center;padding-top:30px}
.md15 .blob{position:absolute;top:42px;width:140px;height:128px;border-radius:46% 54% 50% 50%/55% 45% 55% 45%}
.md15 .mdart{position:relative;width:160px;height:141px}
.md15 .q{position:absolute;top:0;background:#fff;border-radius:14px;padding:5px 10px;font:600 12.5px var(--head);box-shadow:0 6px 14px rgba(21,43,82,.10),0 0 0 1px rgba(21,43,82,.05);white-space:nowrap}
.md15 b{font:600 17px var(--head);margin-top:2px}
.md15 span{font:700 12px var(--body);color:var(--ink-3)}
'''
html = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Tally — all screens (yarn)</title>
<link rel="stylesheet" href="fonts/fonts.css">{style}{css}</style></head><body>
<svg width="0" height="0" style="position:absolute"><defs>{defs}</defs></svg>
{home14('evening')}{add}{activity}{plan}{payday}{moods}
</body></html>'''
open(f'{D}/mockups-v15.html','w').write(html); print('ok')
