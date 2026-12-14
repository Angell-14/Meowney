"""Writes src/art/sprite.svg: Patchy (patchy2.py), the icon set (icons.py) and the ₹ coins
(taken from design/mockups-v15.html) as one hidden SVG sprite for the app."""
import os, re, sys
D = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(D))
sys.path.insert(0, D)
import patchy2, icons
html = open(os.path.join(ROOT, 'design/mockups-v15.html')).read()
coins = re.findall(r'<symbol id="coin-[a-z]+".*?</symbol>', html, re.S)
assert len(coins) == 4, coins
coins = [c.replace('font-family="Nunito"', 'font-family="Nunito, system-ui"') for c in coins]
out = ('<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="position:absolute;width:0;height:0;overflow:hidden"><defs>'
       + patchy2.defs + icons.defs() + ''.join(coins) + '</defs></svg>\n')
dst = os.path.join(ROOT, 'src/art/sprite.svg'); os.makedirs(os.path.dirname(dst), exist_ok=True)
open(dst, 'w').write(out)
print('wrote', dst, len(out), 'bytes,', out.count('<symbol'), 'symbols')
