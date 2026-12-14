"""Generates SVG <symbol> defs for Patchy, the fluffy white-and-orange cat mascot."""
import math

def fluff(cx, cy, rx, ry, n, puff=0.10, start=0.0):
    """Closed path around an ellipse made of n outward bumps (fluffy outline)."""
    pts = []
    for i in range(n + 1):
        t = start + 2 * math.pi * i / n
        pts.append((cx + rx * math.cos(t), cy + ry * math.sin(t)))
    d = f"M{pts[0][0]:.1f} {pts[0][1]:.1f}"
    for i in range(n):
        t = start + 2 * math.pi * (i + 0.5) / n
        qx = cx + rx * (1 + puff) * math.cos(t)
        qy = cy + ry * (1 + puff) * math.sin(t)
        x, y = pts[i + 1]
        d += f"Q{qx:.1f} {qy:.1f} {x:.1f} {y:.1f}"
    return d + "Z"

W = "#FFFFFF"; CREAM = "#FFF3E6"; OR = "#FF9A3C"; OR_D = "#F07F1E"; LINE = "#E8BFA0"
PINK = "#FFB0BE"; INK = "#2B2140"

head = fluff(80, 74, 50, 41, 22, 0.07, 0.15)
body = fluff(80, 128, 40, 30, 16, 0.09)
belly = fluff(80, 134, 24, 18, 12, 0.08)

def ears(droop=0):
    # left ear orange, right ear white with orange tip; droop rotates ears outward
    return f'''
  <g transform="rotate({-droop} 50 52)"><path d="M36 58 Q34 18 50 22 Q62 30 66 46Z" fill="{OR}" stroke="{OR_D}" stroke-width="1.6" stroke-linejoin="round"/><path d="M42 52 Q42 30 50 31 Q56 36 59 46Z" fill="{PINK}"/></g>
  <g transform="rotate({droop} 110 52)"><path d="M124 58 Q126 18 110 22 Q98 30 94 46Z" fill="{W}" stroke="{LINE}" stroke-width="1.6" stroke-linejoin="round"/><path d="M118 52 Q118 30 110 31 Q104 36 101 46Z" fill="{PINK}"/><path d="M121 30 Q122 18 110 22 Q113 25 121 30Z" fill="{OR}"/></g>'''

def base(tail=True, droop=0):
    t = f'<path d="M112 140 Q150 140 146 108 Q144 92 132 96" fill="none" stroke="{OR_D}" stroke-width="16" stroke-linecap="round"/><path d="M112 140 Q150 140 146 108 Q144 92 132 96" fill="none" stroke="{OR}" stroke-width="12.5" stroke-linecap="round"/><circle cx="133" cy="96" r="7" fill="{W}"/>' if tail else ""
    return f'''
  <ellipse cx="80" cy="162" rx="44" ry="6" fill="#7FA6D8" opacity=".28"/>
  {t}
  <path d="{body}" fill="{W}" stroke="{LINE}" stroke-width="1.6"/>
  <path d="M96 108 Q118 112 116 134 Q108 128 98 126Z" fill="{OR}" opacity=".95"/>
  <path d="{belly}" fill="{CREAM}"/>
  {ears(droop)}
  <path d="{head}" fill="{W}" stroke="{LINE}" stroke-width="1.6"/>
  <path d="M96 40 Q122 40 128 70 Q118 64 108 66 Q98 56 96 40Z" fill="{OR}"/>
  <path d="M74 36 Q80 30 86 36 Q82 42 80 48 Q78 42 74 36Z" fill="{OR}" opacity=".9"/>'''

def paws(y=154, lift_left=False):
    l = (f'<ellipse cx="34" cy="112" rx="10" ry="12" fill="{W}" stroke="{LINE}" stroke-width="1.5" transform="rotate(-20 34 112)"/><path d="M30 104v5M36 103v5" stroke="{LINE}" stroke-width="1.3" stroke-linecap="round"/><ellipse cx="62" cy="{y}" rx="11" ry="8" fill="{W}" stroke="{LINE}" stroke-width="1.5"/>' if lift_left else f'<ellipse cx="62" cy="{y}" rx="11" ry="8" fill="{W}" stroke="{LINE}" stroke-width="1.5"/>')
    r = f'<ellipse cx="98" cy="{y}" rx="11" ry="8" fill="{W}" stroke="{LINE}" stroke-width="1.5"/><path d="M95 {y-3}v5M101 {y-3}v5" stroke="{LINE}" stroke-width="1.3" stroke-linecap="round"/>'
    return l + r

whiskers = f'<path d="M30 84 L48 86 M30 92 L48 90 M130 84 L112 86 M130 92 L112 90" stroke="#C9B3A3" stroke-width="1.6" stroke-linecap="round"/>'
blush = f'<ellipse cx="50" cy="90" rx="8" ry="4.5" fill="{PINK}" opacity=".75"/><ellipse cx="110" cy="90" rx="8" ry="4.5" fill="{PINK}" opacity=".75"/>'
nose = f'<path d="M76.5 83 Q80 81.5 83.5 83 Q81 87 80 87 Q79 87 76.5 83Z" fill="#FF8FA3"/>'

def eyes_open(dy=0, look=0):
    return f'''<ellipse cx="62" cy="{76+dy}" rx="8.5" ry="10" fill="{INK}"/><ellipse cx="98" cy="{76+dy}" rx="8.5" ry="10" fill="{INK}"/>
  <circle cx="{65+look}" cy="{72+dy}" r="3.4" fill="#fff"/><circle cx="{101+look}" cy="{72+dy}" r="3.4" fill="#fff"/>
  <circle cx="{59+look}" cy="{80+dy}" r="1.6" fill="#fff"/><circle cx="{95+look}" cy="{80+dy}" r="1.6" fill="#fff"/>'''

mouth_happy = f'<path d="M72 90 Q76 95 80 90 Q84 95 88 90" fill="none" stroke="{INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'

def sym(id_, inner, vb="0 0 160 170"):
    return f'<symbol id="{id_}" viewBox="{vb}">{inner}</symbol>'

happy = base() + paws(lift_left=True) + eyes_open() + blush + nose + mouth_happy + whiskers + \
    f'<path d="M50 130 Q40 118 52 112" fill="none" stroke="{LINE}" stroke-width="0"/>'

worried = base(droop=10) + paws() + eyes_open(dy=2) + nose + whiskers + \
    f'<path d="M52 67 L69 61 M108 67 L91 61" stroke="{INK}" stroke-width="2.8" stroke-linecap="round"/>' + \
    f'<path d="M72 94 q4 -3 8 0 t8 0" fill="none" stroke="{INK}" stroke-width="2.6" stroke-linecap="round"/>' + \
    f'<path d="M128 58 q7 9 0 14 q-7 -5 0 -14z" fill="#8CCBFF"/>'

sad = base(droop=22) + paws() + \
    f'<path d="M54 78 Q62 84 70 78 M90 78 Q98 84 106 78" fill="none" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>' + \
    f'<path d="M54 66 L70 62 M106 66 L90 62" stroke="{INK}" stroke-width="2.6" stroke-linecap="round"/>' + nose + whiskers + \
    f'<path d="M73 96 Q80 90 87 96" fill="none" stroke="{INK}" stroke-width="2.6" stroke-linecap="round"/>' + \
    f'<path d="M60 86 q5 9 0 13 q-5 -4 0 -13z" fill="#8CCBFF"/>'

party = base() + \
    f'<ellipse cx="44" cy="118" rx="10" ry="8" fill="{W}" stroke="{LINE}" stroke-width="1.5" transform="rotate(-30 44 118)"/><ellipse cx="116" cy="118" rx="10" ry="8" fill="{W}" stroke="{LINE}" stroke-width="1.5" transform="rotate(30 116 118)"/>' + \
    paws(y=156) + \
    f'<path d="M54 78 Q62 70 70 78 M90 78 Q98 70 106 78" fill="none" stroke="{INK}" stroke-width="3.2" stroke-linecap="round"/>' + blush + nose + whiskers + \
    f'<path d="M71 90 Q80 92 89 90 Q88 104 80 104 Q72 104 71 90Z" fill="{INK}"/><path d="M75 99 Q80 96 85 99 Q83 103 80 103 Q77 103 75 99Z" fill="#FF7E95"/>' + \
    f'<path d="M66 40 L80 6 L94 40 Q80 46 66 40Z" fill="#2F7BFF"/><path d="M71 28 L89 28 M75 18 L85 18" stroke="#FFD34D" stroke-width="3.5" stroke-linecap="round"/><circle cx="80" cy="6" r="5" fill="#FFD34D"/>'

face = base(tail=False) + eyes_open() + blush + nose + mouth_happy + whiskers


# Peeking pose: head only (sits behind a card edge) + paws drawn on top of the card.
peek_head = ears() + f'<path d="{head}" fill="{W}" stroke="{LINE}" stroke-width="1.6"/>' + \
    f'<path d="M96 40 Q122 40 128 70 Q118 64 108 66 Q98 56 96 40Z" fill="{OR}"/>' + \
    f'<path d="M74 36 Q80 30 86 36 Q82 42 80 48 Q78 42 74 36Z" fill="{OR}" opacity=".9"/>' + \
    eyes_open() + blush + nose + mouth_happy + whiskers
peek_paws = f'<ellipse cx="58" cy="10" rx="13" ry="9" fill="{W}" stroke="{LINE}" stroke-width="1.6"/><path d="M53 6v5M58 5v6M63 6v5" stroke="{LINE}" stroke-width="1.4" stroke-linecap="round"/>' + \
    f'<ellipse cx="102" cy="10" rx="13" ry="9" fill="{OR}" stroke="{OR_D}" stroke-width="1.6"/><path d="M97 6v5M102 5v6M107 6v5" stroke="{OR_D}" stroke-width="1.4" stroke-linecap="round"/>'

defs = "\n".join([
    sym("cat-happy", happy), sym("cat-worried", worried), sym("cat-sad", sad),
    sym("cat-party", party, "0 0 160 170"), sym("cat-face", face, "24 16 112 96"),
    sym("cat-peek", peek_head, "0 0 160 120"), sym("cat-paws", peek_paws, "0 0 160 22"),
])
if __name__ == "__main__":
    import sys
    open(sys.argv[1], "w").write(defs)
