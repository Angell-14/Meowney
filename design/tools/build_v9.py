"""Builds design/mockups-v9.html: every screen in the creative (card-free) style with fluffy Patchy."""
import math, re, os
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
v8 = open(f'{D}/v8-src.html').read()
v6 = open(f'{D}/mockups-v6.html').read()
style = v8[v8.index('<style>'):v8.index('</style>')]
sbar = re.search(r'<symbol id="sbar".*?</symbol>', v6, re.S).group(0)
coins = v6[v6.index('<!-- coins -->'):v6.index('</defs>')]
defs = sbar + open(f'{D}/tools/patchy-defs.svgfrag').read() + open(f'{D}/tools/icons-defs.svgfrag').read() + coins
pawprint = '<symbol id="pawprint" viewBox="0 0 32 32"><g fill="currentColor"><ellipse cx="16" cy="21" rx="6.2" ry="5.2"/><circle cx="8.6" cy="14.6" r="2.7"/><circle cx="13" cy="9.8" r="2.7"/><circle cx="19" cy="9.8" r="2.7"/><circle cx="23.4" cy="14.6" r="2.7"/></g></symbol>'

# v8 home block (between its marker and the v7 home marker)
a = v8.index('<div class="cap">Home<small>v8')
home = v8[v8.rindex('<div>', 0, a):v8.index('<!-- ========== HOME ========== -->')]
home = home.replace('v8 · creative (no cards)', 'creative')

def dock(on):
    t = ''.join(f'<div class="tab{" on" if k==on else ""}"><svg><use href="#ic-tab-{k}"/></svg>{k.title()}</div>' for k in ['home','activity','plan','settings'])
    return f'<div class="fade"></div><div class="dock"><div class="tabs">{t}</div><div class="fab"><svg><use href="#ic-ui-plus"/></svg></div></div><div class="homeind"></div>'

SB = '<div class="island"></div><div class="sb"><span>9:41</span><svg width="70" height="14"><use href="#sbar"/></svg></div>'
SBW = '<div class="island"></div><div class="sb" style="color:#fff"><span>9:41</span><svg width="70" height="14"><use href="#sbar"/></svg></div>'

# ---------- liquid jar ----------
_jid = [0]
def jar(w, frac, col, light, inner=''):
    _jid[0] += 1; j = _jid[0]
    top = 62 + (198-62)*(1-frac)
    wv = ''.join(f' Q{22+(i+.5)*21.0:.1f} {top+(4 if i%2==0 else -4):.1f} {22+(i+1)*21.0:.1f} {top:.1f}' for i in range(6))
    bubbles = ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff" opacity=".55"/>' for x,y,r in [(52,top+30,4),(110,top+52,3),(80,top+80,5),(124,top+20,2.5)] if y < 192)
    return f'''<svg viewBox="0 0 170 214" width="{w}" height="{w*214/170:.0f}">
  <defs><clipPath id="jc{j}"><path d="M28 62 Q22 70 22 86 V178 Q22 198 42 198 H128 Q148 198 148 178 V86 Q148 70 142 62Z"/></clipPath></defs>
  <ellipse cx="85" cy="205" rx="70" ry="7" fill="#E6EDF7"/>
  <g clip-path="url(#jc{j})"><rect width="170" height="214" fill="#F7FAFF"/>
    <path d="M22 {top:.1f}{wv} V214 H22Z" fill="{light}"/>
    <path d="M22 {top+6:.1f}{wv.replace(str(round(top,1)),str(round(top+6,1)))} V214 H22Z" fill="{col}" opacity=".9"/>
    {bubbles}{inner}</g>
  <path d="M28 62 Q22 70 22 86 V178 Q22 198 42 198 H128 Q148 198 148 178 V86 Q148 70 142 62Z" fill="rgba(255,255,255,.18)" stroke="#BCD3F2" stroke-width="3"/>
  <path d="M36 92 V170" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".85"/>
  <rect x="34" y="48" width="102" height="16" rx="6" fill="#EEF4FF" stroke="#BCD3F2" stroke-width="3"/>
  <rect x="28" y="30" width="114" height="22" rx="9" fill="{col}"/><rect x="34" y="34" width="60" height="5" rx="2.5" fill="#fff" opacity=".4"/>
</svg>'''

# ---------- ADD ----------
cats = [('groceries','peach','Groceries',1),('eating','lemon','Eating out',0),('transport','lilac','Transport',0),('shopping','rose','Shopping',0),('fun','sky','Fun',0),
        ('health','rose','Health',0),('coffee','peach','Coffee',0),('gifts','lemon','Gifts',0),('home','mint','Home',0),('more','x','More',0)]
catrow = ''.join(f'<div class="cat{" on" if on else ""}"><div class="c" style="background:{"#F3F6FA" if bg=="x" else f"var(--c-{bg})"}"><svg><use href="#ic-{i}"/></svg></div>{n}</div>' for i,bg,n,on in cats)
add = f'''
<div><div class="cap">Add expense<small>creative</small></div>
<div class="phone">{SBW}<div class="dim"></div>
  <svg class="apeek"><use href="#cat-peek"/></svg>
  <div class="asay">After this you still have <b>€10.80</b> today</div>
  <div class="sheet add9" style="top:150px">
    <svg class="apaws"><use href="#cat-paws"/></svg>
    <div class="grab"></div>
    <div class="shead"><div class="circ"><svg><use href="#ic-ui-x"/></svg></div><div class="toggle"><span class="on">Expense</span><span>Income</span></div><div style="width:38px"></div></div>
    <div class="amtWrap" style="margin:10px 0 0"><div class="amt n"><span class="cur">€</span>12.80<span class="caret"></span></div></div>
    <div class="catrow" style="margin:16px 0 12px">{catrow}</div>
    <div class="meta"><div><svg><use href="#ic-ui-pencil"/></svg>REWE</div><div class="d"><svg><use href="#ic-ui-cal"/></svg>Today</div></div>
    <div class="keys">{''.join(f'<div class="key{" pressed" if k=="8" else ""}">{k}</div>' for k in "123456789.0")}<div class="key"><svg><use href="#ic-ui-back"/></svg></div></div>
    <div class="btn">Add expense</div>
  </div><div class="homeind"></div>
</div></div>'''

# ---------- ACTIVITY ----------
spend = [31.2,18.5,44.1,12.8,0,0,0]; names=['M','T','W','T','F','S','S']
stacks=''
for i,(s,nm) in enumerate(zip(spend,names)):
    x = 28+i*49; n = round(s/4.2); base=118
    for k in range(n):
        y = base - k*6
        over = s>34.6 and k >= round(34.6/4.2)
        c1,c2 = ('#E05656','#FF8A8A') if over else (('#2D68F0','#6E9DFF') if i==3 else ('#E9A700','#FFC93C'))
        stacks += f'<ellipse cx="{x}" cy="{y+2.5}" rx="15" ry="5.5" fill="{c1}"/><ellipse cx="{x}" cy="{y}" rx="15" ry="5.5" fill="{c2}"/>'
    if s==0: stacks += f'<ellipse cx="{x}" cy="{base}" rx="15" ry="5.5" fill="none" stroke="#D5DEEA" stroke-width="1.5" stroke-dasharray="3 3"/>'
    col = '#3B7BFF' if i==3 else '#9AA8BF'
    stacks += f'<text x="{x}" y="{base+22}" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="12" fill="{col}">{nm}</text>'
    if i in (2,3): stacks += f'<text x="{x}" y="{base-n*6-8}" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="12" fill="{"#E5352B" if i==2 else "#3B7BFF"}">€{s:.2f}</text>'
liney = 118 - round(34.6/4.2)*6 + 3
stacks = f'<line x1="4" x2="346" y1="{liney}" y2="{liney}" stroke="#BCD3F2" stroke-width="1.5" stroke-dasharray="5 5"/><text x="346" y="{liney-6}" text-anchor="end" font-family="Nunito" font-weight="800" font-size="10.5" fill="#9AA8BF">€34.60 a day</text>' + stacks

def tl_day(coin, title, total, rows, last=False):
    r = ''.join(f'<div class="tlrow"><div class="lic" style="background:var(--c-{bg})"><svg><use href="#ic-{ic}"/></svg></div><div><div class="lt">{t}</div><div class="ls">{sub}</div></div><div class="la n">{amt}</div></div>' for ic,bg,t,sub,amt in rows)
    return f'<div class="tlday"><div class="node"><svg><use href="#coin-{coin}"/></svg></div><div class="tlh"><b>{title}</b><span class="n">{total}</span></div>{r}</div>'
activity = f'''
<div><div class="cap">Activity<small>creative</small></div>
<div class="phone">{SB}<div class="pad">
  <div class="title"><h1>Activity</h1><div class="chipb"><svg width="16" height="16"><use href="#ic-ui-cal"/></svg>This week</div></div>
  <svg class="stacks" viewBox="0 0 350 150">{stacks}</svg>
  <div class="search" style="margin-top:6px"><svg><use href="#ic-ui-search"/></svg>Search shops, notes…</div>
  <div class="filters"><span class="on">All</span><span>Spent</span><span>Income</span><span>Fixed</span></div>
  <div class="tl">
    {tl_day('now','Today','−€12.80',[('groceries','peach','REWE','Groceries · 18:42','−€12.80')])}
    {tl_day('bad','Wednesday, 16 Dec','−€44.10',[('eating','lemon','Ramen with Lea','Eating out · 19:30','−€24.50'),('shopping','rose','Socks &amp; scarf','Shopping · 14:05','−€15.40'),('coffee','peach','Coffee','Coffee · 08:15','−€4.20')])}
  </div>
</div>{dock('activity')}</div></div>'''

# ---------- PLAN ----------
days = {1:['home','insurance','gym'],3:['internet'],15:['phone'],19:['tv']}
strip=''
POS={(1,0):18,(1,1):50,(1,2):82,(3,0):116,(15,0):163,(19,0):210}
for d in range(1,32):
    x = 8+(d-1)*11.1
    has = d in days
    strip += f'<circle cx="{x:.1f}" cy="62" r="{4 if has else 2}" fill="{"#3B7BFF" if has else "#D5DEEA"}"/>'
    if d in (1,5,10,15,20,25,31): strip += f'<text x="{x:.1f}" y="82" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="10" fill="#9AA8BF">{d}</text>'
    if has:
        for k,ic in enumerate(days[d]):
            xx = POS[(d,k)]; yy = 30
            strip += f'<line x1="{x:.1f}" y1="58" x2="{xx:.1f}" y2="{yy+12}" stroke="#D5DEEA" stroke-width="1.2"/><circle cx="{xx:.1f}" cy="{yy}" r="14" fill="#fff" stroke="#E6EDF7" stroke-width="1.5"/><use href="#ic-{ic}" x="{xx-10:.1f}" y="{yy-10}" width="20" height="20"/>'
def prow(ic,bg,t,sub,amt):
    return f'<div class="lrow plain"><div class="lic" style="background:var(--c-{bg})"><svg><use href="#ic-{ic}"/></svg></div><div><div class="lt">{t}</div><div class="ls">{sub}</div></div><div class="la n">{amt}</div></div>'
plan = f'''
<div><div class="cap">Money plan<small>creative</small></div>
<div class="phone">{SB}<div class="pad">
  <div class="title"><h1>Money plan</h1><div class="chipb">2 Dec – 5 Jan</div></div>
  <div class="sal"><span>Your salary</span><b class="n">€2,480.00</b><span>splits into three jars</span></div>
  <div class="jars">
    <div>{jar(104,0.40,'#9B83FF','#DCD2FF')}<b class="n">€993.99</b><span>Fixed costs</span></div>
    <div>{jar(104,0.12,'#33B877','#C6F0DA')}<b class="n">€300.00</b><span>Savings</span></div>
    <div>{jar(104,0.48,'#3B7BFF','#C9DCFF')}<b class="n">€1,186.01</b><span>To spend</span></div>
  </div>
  <div class="daypill"><span class="face"><svg width="36" height="30"><use href="#cat-face"/></svg></span><span>That's <b class="n">€33.90</b> a day, or <b class="n">€237</b> a week</span></div>
  <div class="sec8"><h2>Bills this month</h2><a>+ Add</a></div>
  <svg class="strip" viewBox="0 0 350 90">{strip}</svg>
  {prow('home','lilac','Rent','1st of every month','€850.00')}{prow('insurance','mint','Insurance','1st of every month','€45.00')}
</div>{dock('plan')}</div></div>'''

# ---------- PAYDAY ----------
falling = ''.join(f'<g transform="translate({x} {y}) rotate({r})"><ellipse rx="11" ry="6" fill="#E9A700" cy="2.5"/><ellipse rx="11" ry="6" fill="#FFC93C"/><ellipse rx="6.5" ry="3.2" fill="none" stroke="#F0AE12" stroke-width="1.4"/></g>'
                  for x,y,r in [(90,-40,-20),(60,-70,15),(110,-95,-35),(75,-120,25)])
conf = '''<svg class="conf" viewBox="0 0 390 300"><rect x="40" y="70" width="9" height="15" rx="3" fill="#FFC93C" transform="rotate(20 45 78)"/><rect x="330" y="90" width="9" height="15" rx="3" fill="#FF8FA3" transform="rotate(-25 334 97)"/>
<rect x="70" y="200" width="8" height="13" rx="3" fill="#9B83FF" transform="rotate(35 74 206)"/><rect x="340" y="220" width="8" height="13" rx="3" fill="#22A861" transform="rotate(-15 344 226)"/>
<circle cx="120" cy="100" r="4.5" fill="#3B7BFF"/><circle cx="300" cy="160" r="4.5" fill="#FFC93C"/><circle cx="360" cy="40" r="3.5" fill="#9B83FF"/><circle cx="24" cy="150" r="3.5" fill="#FF8A3D"/>
<path d="M270 50l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" fill="#FFC93C"/><path d="M150 40l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#FF8FA3"/></svg>'''
payjar = jar(150, 0.78, '#FFC93C', '#FFE7A3')
payday = f'''
<div><div class="cap">Payday!<small>creative</small></div>
<div class="phone">{SB}{conf}<div class="pad">
  <div class="pd-top"><div class="t1">Mon, 4 January</div><div class="pd-h">Payday!</div></div>
  <div class="pdscene">
    <svg class="pdcat"><use href="#cat-party"/></svg>
    <div class="pdjar"><svg class="fall" viewBox="0 -130 170 140" width="150" height="90">{falling}</svg>{payjar}</div>
  </div>
  <div class="pdamt"><span>Your salary arrived</span><b class="n">€2,480.00</b></div>
  <div class="pdq">You had <b>€64.20</b> left last month. What should Patchy do with it?</div>
  <div class="pdch">
    <div class="o on"><div class="r" style="background:var(--c-mint)"><svg><use href="#ic-savings"/></svg><i></i></div><b>Save it</b><span>Into savings</span></div>
    <div class="o"><div class="r" style="background:var(--c-peach)"><svg><use href="#ic-shopping"/></svg></div><b>Spend it</b><span>+€1.95 a day</span></div>
  </div>
  <div class="pdnew">New daily budget <b class="n">€35.70</b> <span>for 33 days</span></div>
  <div class="btn" style="margin:14px 0 0">Start new month</div>
</div><div class="homeind"></div></div></div>'''

# ---------- MOODS ----------
def mood(sym, blob, t, s, q):
    return f'<div class="md"><div class="blob" style="background:{blob}"></div><svg><use href="#{sym}"/></svg><div class="q">{q}</div><b>{t}</b><span>{s}</span></div>'
moods = f'''
<div><div class="cap">Patchy's moods<small>creative</small></div>
<div class="phone">{SB}<div class="pad">
  <div class="title" style="margin-bottom:4px"><h1>Meet Patchy</h1></div>
  <div style="font:700 14px var(--body);color:var(--ink-2);margin-bottom:10px">Patchy lives on Home and reacts to how your day is going.</div>
  <div class="mds">
    {mood('cat-happy','#EAF1FF','Happy','Under today\'s budget','Purr-fect day!')}
    {mood('cat-worried','#FFF4CF','A bit worried','85% of today used','Only €4 left!')}
    {mood('cat-sad','#FFE6EE','Sad','Over today\'s budget','It\'s ok, tomorrow adjusts')}
    {mood('cat-party','#E3F7EC','Party','Payday or 7-day streak','Woohoo!')}
  </div>
</div><div class="homeind"></div></div></div>'''

css = '''
/* ===== v9 creative screens ===== */
.add9 .key{height:50px}
.add9 .btn{margin:8px 0 22px}
.add9 .catrow{gap:8px 4px}
.apeek{position:absolute;right:26px;top:52px;width:150px;height:112px;z-index:35}
.apaws{position:absolute;right:18px;top:-10px;width:150px;height:21px;z-index:45}
.asay{position:absolute;left:16px;top:84px;z-index:36;max-width:180px;background:#fff;border-radius:18px 18px 4px 18px;padding:10px 13px;font:700 13.5px var(--body);color:var(--ink-2);box-shadow:0 8px 20px rgba(21,43,82,.15)}
.asay b{font:600 16px var(--head);color:#1E9E57}
.stacks{width:350px;height:150px;display:block;margin:4px 0 6px}
.tl{position:relative;padding-left:34px}
.tl::before{content:"";position:absolute;left:13px;top:14px;bottom:-40px;border-left:2px dashed #D5DEEA}
.tlday{position:relative;margin-bottom:12px}
.node{position:absolute;left:-34px;top:-1px;width:28px;height:28px;background:#fff;border-radius:50%}
.node svg{width:28px;height:28px}
.tlh{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:4px}
.tlh b{font:600 16px var(--head)}
.tlh span{font:600 14px var(--head);color:var(--ink-2)}
.tlrow{display:grid;grid-template-columns:44px 1fr auto;gap:12px;align-items:center;padding:7px 0}
.tlrow .lic{width:44px;height:44px}
.sal{display:flex;flex-direction:column;align-items:center;margin-top:2px}
.sal span{font:700 13px var(--body);color:var(--ink-3)}
.sal b{font:600 40px/1.1 var(--head);color:var(--blue);letter-spacing:-.02em}
.jars{display:flex;justify-content:space-between;margin-top:6px;padding:0 4px}
.jars>div{display:flex;flex-direction:column;align-items:center}
.jars b{font:600 17px var(--head);margin-top:2px}
.jars span{font:700 12px var(--body);color:var(--ink-3)}
.strip{width:350px;height:90px;display:block}
.lrow.plain{border-bottom:1px solid var(--line)}
.conf{position:absolute;left:0;top:40px;width:390px;height:300px;pointer-events:none}
.pd-top{text-align:center;margin-top:8px}
.pd-top .t1{font:700 13px var(--body);color:var(--ink-3)}
.pd-h{font:600 30px var(--head)}
.pdscene{position:relative;height:236px;margin-top:0}
.pdcat{position:absolute;left:14px;top:50px;width:160px;height:178px}
.pdjar{position:absolute;right:26px;top:24px;display:flex;flex-direction:column;align-items:center}
.pdjar .fall{position:absolute;top:-40px;left:10px;z-index:2}
.pdamt{text-align:center;margin-top:6px}
.pdamt span{display:block;font:700 13px var(--body);color:var(--ink-3)}
.pdamt b{font:600 50px/1.05 var(--head);letter-spacing:-.02em}
.pdq{text-align:center;font:700 14px var(--body);color:var(--ink-2);margin:10px 10px 12px}
.pdq b{color:var(--ink)}
.pdch{display:flex;justify-content:center;gap:34px}
.pdch .o{display:flex;flex-direction:column;align-items:center}
.pdch .r{position:relative;width:78px;height:78px;border-radius:50%;display:grid;place-items:center}
.pdch .r svg{width:40px;height:40px}
.pdch .o.on .r{box-shadow:0 0 0 3px #fff,0 0 0 6px var(--blue)}
.pdch .o.on .r i{position:absolute;right:-4px;top:-4px;width:24px;height:24px;border-radius:50%;border:2px solid #fff;background:var(--blue) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='m6 12.5 4 4 8-9' fill='none' stroke='white' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/15px no-repeat}
.pdch b{font:600 16px var(--head);margin-top:8px}
.pdch span{font:700 12px var(--body);color:var(--ink-3)}
.pdnew{text-align:center;margin-top:14px;font:700 14px var(--body);color:var(--ink-2)}
.pdnew b{font:600 22px var(--head);color:var(--blue);margin:0 2px}
.mds{display:grid;grid-template-columns:1fr 1fr;gap:22px 10px}
.md{position:relative;display:flex;flex-direction:column;align-items:center;text-align:center;padding-top:30px}
.md .blob{position:absolute;top:44px;width:132px;height:132px;border-radius:46% 54% 50% 50%/55% 45% 55% 45%}
.md svg{position:relative;width:132px;height:146px}
.md .q{position:absolute;top:0;background:#fff;border-radius:14px;padding:5px 10px;font:600 12.5px var(--head);box-shadow:0 6px 14px rgba(21,43,82,.10),0 0 0 1px rgba(21,43,82,.05);white-space:nowrap}
.md b{font:600 17px var(--head);margin-top:4px}
.md span{font:700 12px var(--body);color:var(--ink-3)}
'''
html = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Tally — v9 (creative everywhere)</title>
<link rel="stylesheet" href="fonts/fonts.css">{style}{css}</style></head><body>
<svg width="0" height="0" style="position:absolute"><defs>{defs}{pawprint}</defs></svg>
{home}{add}{activity}{plan}{payday}{moods}
</body></html>'''
open(f'{D}/mockups-v9.html','w').write(html)
print('ok')
