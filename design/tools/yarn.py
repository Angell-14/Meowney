"""Yarn-ball drawing used by the Yarn home (v14+): wrapped bands of strands, occlusion, loose end."""
_u = [0]
def yarn(cx, cy, r, col, dark, light, loose=True):
    _u[0] += 1; u = _u[0]
    bands = [(-32, -0.50, 0.50), (-32, 0.12, 0.42), (58, -0.28, 0.55), (58, 0.40, 0.40), (-82, -0.05, 0.62), (14, 0.62, 0.30)]
    body = ''
    for ang, off, bend in bands:
        o = off * r; b = bend * r
        d = f'M{cx-1.25*r:.1f} {cy+o:.1f} Q{cx:.1f} {cy+o-b:.1f} {cx+1.25*r:.1f} {cy+o:.1f}'
        tr = f'transform="rotate({ang} {cx} {cy})"'
        body += f'<path d="{d}" {tr} fill="none" stroke="{col}" stroke-width="{r*0.36:.1f}"/>'   # occluder
        for k in (-0.12, -0.04, 0.04, 0.12):
            dk = f'M{cx-1.25*r:.1f} {cy+o+k*r:.1f} Q{cx:.1f} {cy+o+k*r-b:.1f} {cx+1.25*r:.1f} {cy+o+k*r:.1f}'
            body += f'<path d="{dk}" {tr} fill="none" stroke="{light}" stroke-width="{max(1.1, r*0.032):.1f}" stroke-linecap="round" opacity=".9"/>'
        de = f'M{cx-1.25*r:.1f} {cy+o+0.17*r:.1f} Q{cx:.1f} {cy+o+0.17*r-b:.1f} {cx+1.25*r:.1f} {cy+o+0.17*r:.1f}'
        body += f'<path d="{de}" {tr} fill="none" stroke="{dark}" stroke-width="{max(1, r*0.03):.1f}" opacity=".45"/>'
    end = ''
    if loose:
        end = f'<path d="M{cx+r*0.62:.1f} {cy-r*0.78:.1f} q{r*0.25:.1f} {-r*0.25:.1f} {r*0.42:.1f} {-r*0.12:.1f} q{r*0.12:.1f} {r*0.1:.1f} {r*0.02:.1f} {r*0.22:.1f}" fill="none" stroke="{col}" stroke-width="{max(2.2, r*0.06):.1f}" stroke-linecap="round"/>'
    return f'''<g><clipPath id="yb{u}"><circle cx="{cx}" cy="{cy}" r="{r}"/></clipPath>
  <ellipse cx="{cx}" cy="{cy+r*0.98:.1f}" rx="{r*0.9:.1f}" ry="{r*0.14:.1f}" fill="#1B3A7A" opacity=".10"/>
  <circle cx="{cx}" cy="{cy}" r="{r}" fill="{col}"/>
  <g clip-path="url(#yb{u})">{body}
    <circle cx="{cx+r*0.42:.1f}" cy="{cy+r*0.5:.1f}" r="{r*0.95:.1f}" fill="{dark}" opacity=".16"/>
    </g>
  <circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{dark}" stroke-width="{max(1.6, r*0.035):.1f}"/>
  {end}</g>'''
