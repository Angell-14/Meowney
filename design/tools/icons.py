"""Tally icon set: chunky, rounded 'sticker' icons with a navy outline (32x32)."""
N = "#14305C"
S = f'stroke="{N}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"'
S14 = f'stroke="{N}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"'

I = {}
I["groceries"] = f'''<rect x="10" y="4.5" width="4.6" height="12" rx="2.3" transform="rotate(-20 12.3 10.5)" fill="#F4C77E" {S}/>
<circle cx="20.5" cy="10.8" r="3.8" fill="#7ED6A0" {S}/><path d="M20.5 7c.4-1.3 1.4-2 2.6-2.2" fill="none" {S14}/>
<path d="M4.5 13.5h23l-2.7 11.3a2.2 2.2 0 0 1-2.1 1.7H9.3a2.2 2.2 0 0 1-2.1-1.7Z" fill="#FFB37A" {S}/>
<path d="M12 17.8v5M16 17.8v5M20 17.8v5" fill="none" {S14}/>'''
I["eating"] = f'''<path d="M17 3.5l6 10.5M21.5 3l4 10" fill="none" {S}/>
<path d="M8.5 14.6c1.4-2.8 2.9-2.8 4.3 0s2.9 2.8 4.3 0 2.9-2.8 4.3 0" fill="none" stroke="#E5A800" stroke-width="1.8" stroke-linecap="round"/>
<path d="M4.5 15h23a11.5 10 0 0 1-23 0Z" fill="#FFD25E" {S}/>
<path d="M9 19.5h14" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".8"/>
<rect x="11.5" y="24.8" width="9" height="2.6" rx="1.3" fill="#E5A800" {S14}/>'''
I["transport"] = f'''<path d="M12 3.5h8M16 3.5v3" fill="none" {S}/>
<rect x="7" y="6.5" width="18" height="19" rx="5" fill="#B9A6FF" {S}/>
<rect x="10" y="9.5" width="12" height="7" rx="2" fill="#fff" {S14}/>
<circle cx="11.8" cy="21" r="1.7" fill="#FFD25E" {S14}/><circle cx="20.2" cy="21" r="1.7" fill="#FFD25E" {S14}/>
<path d="M10.5 25.5 8.5 29M21.5 25.5l2 3.5" fill="none" {S}/>'''
I["shopping"] = f'''<path d="M11.5 11.5V9a4.5 4.5 0 0 1 9 0v2.5" fill="none" {S}/>
<path d="M6.5 11h19l-1.3 14a2 2 0 0 1-2 1.8H9.8a2 2 0 0 1-2-1.8Z" fill="#FF9DBA" {S}/>
<path d="M16 23s-4-2.4-4-5.1a2.1 2.1 0 0 1 4-1 2.1 2.1 0 0 1 4 1c0 2.7-4 5.1-4 5.1z" fill="#fff" {S14}/>'''
I["fun"] = f'''<g transform="rotate(-12 16 16)"><path d="M4.5 9.5h23v4.2a2.6 2.6 0 0 0 0 5.2v4.6h-23v-4.6a2.6 2.6 0 0 0 0-5.2z" fill="#8FD3FF" {S}/>
<path d="M10.5 10v13" stroke="{N}" stroke-width="1.3" stroke-dasharray="1.6 2.2" stroke-linecap="round"/>
<path d="M19 12.4l1.2 2.5 2.7.3-2 1.9.5 2.7-2.4-1.3-2.4 1.3.5-2.7-2-1.9 2.7-.3z" fill="#FFD25E" {S14}/></g>'''
I["health"] = f'''<path d="M16 27S4.5 20.3 4.5 12.2A5.7 5.7 0 0 1 16 9a5.7 5.7 0 0 1 11.5 3.2C27.5 20.3 16 27 16 27z" fill="#FF8FA3" {S}/>
<path d="M16 13.5v7.2M12.4 17.1h7.2" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>'''
I["coffee"] = f'''<path d="M11.5 3.5c-1 1.5 1 2.5 0 4M15.5 3.5c-1 1.5 1 2.5 0 4" fill="none" {S14}/>
<path d="M22 12.5h1.8a3.2 3.2 0 0 1 0 6.4H22" fill="none" {S}/>
<path d="M5.5 10h16.5v8.5a6 6 0 0 1-6 6h-4.5a6 6 0 0 1-6-6z" fill="#E8B98A" {S}/>
<path d="M13.7 19.2s-2.6-1.6-2.6-3.3a1.4 1.4 0 0 1 2.6-.6 1.4 1.4 0 0 1 2.6.6c0 1.7-2.6 3.3-2.6 3.3z" fill="#fff"/>
<path d="M4 27.8h20" fill="none" {S}/>'''
I["gifts"] = f'''<rect x="5.5" y="13" width="21" height="13.5" rx="2" fill="#FFD25E" {S}/>
<rect x="4" y="9.5" width="24" height="5" rx="1.8" fill="#FF9DBA" {S}/>
<rect x="14.2" y="9.5" width="3.6" height="17" fill="#FF9DBA" {S14}/>
<path d="M16 9.5c-2-4.5-7-4.5-6-1.2.5 1.3 3 1.2 6 1.2zM16 9.5c2-4.5 7-4.5 6-1.2-.5 1.3-3 1.2-6 1.2z" fill="#FF9DBA" {S14}/>'''
I["home"] = f'''<path d="M7 14.5v11a1.5 1.5 0 0 0 1.5 1.5h15a1.5 1.5 0 0 0 1.5-1.5v-11" fill="#FFE3C7" {S}/>
<path d="M3.8 15.2 16 5l12.2 10.2c.6.5.2 1.3-.5 1.3H4.3c-.7 0-1.1-.8-.5-1.3z" fill="#FF9A6B" {S}/>
<rect x="13" y="19" width="6" height="8" rx="1.5" fill="#8FB8FF" {S14}/>'''
I["phone"] = f'''<rect x="9" y="3.5" width="14" height="25" rx="3.5" fill="#B9E3FF" {S}/>
<rect x="11.5" y="7" width="9" height="15" rx="1.5" fill="#fff" {S14}/><path d="M14.5 25h3" fill="none" {S}/>'''
I["insurance"] = f'''<path d="M16 3.8 26 7.6v7.2c0 6-4.2 10.6-10 12.8C10.2 25.4 6 20.8 6 14.8V7.6z" fill="#9FDDBA" {S}/>
<path d="m11.5 15.5 3.2 3.2 6-6.4" fill="none" stroke="{N}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'''
I["internet"] = f'''<path d="M10 14 8 5M22 14l2-9" fill="none" {S}/>
<rect x="4.5" y="14" width="23" height="10" rx="3" fill="#B9E3FF" {S}/>
<circle cx="10" cy="19" r="1.4" fill="#22A861"/><circle cx="14.5" cy="19" r="1.4" fill="#22A861"/>
<path d="M19.5 19h3.5M9 27h3M20 27h3" fill="none" {S}/>'''
I["gym"] = f'''<rect x="12" y="14.5" width="8" height="3" fill="#C9D6EA" {S14}/>
<rect x="3.5" y="11" width="5" height="10" rx="2" fill="#FFB37A" {S}/><rect x="7.5" y="7.5" width="4.5" height="17" rx="2" fill="#FFB37A" {S}/>
<rect x="20" y="7.5" width="4.5" height="17" rx="2" fill="#FFB37A" {S}/><rect x="23.5" y="11" width="5" height="10" rx="2" fill="#FFB37A" {S}/>'''
I["tv"] = f'''<path d="M12 4l4 4 4-4" fill="none" {S}/>
<rect x="3.5" y="8" width="25" height="17" rx="4" fill="#B9A6FF" {S}/>
<rect x="6.5" y="11" width="19" height="11" rx="2" fill="#fff" {S14}/>
<path d="M14.5 13.8v5.4l4.6-2.7z" fill="#2F7BFF"/><path d="M11 28h10" fill="none" {S}/>'''
I["salary"] = f'''<rect x="3" y="8" width="26" height="16" rx="3" fill="#9FDDBA" {S}/>
<circle cx="16" cy="16" r="4.8" fill="#fff" {S14}/>
<path d="M18 13.8a2.9 2.9 0 1 0 0 4.4M12.9 15.2h3.6M12.9 16.9h3.6" fill="none" stroke="{N}" stroke-width="1.3" stroke-linecap="round"/>
<circle cx="7.5" cy="12.5" r="1.2" fill="{N}"/><circle cx="24.5" cy="19.5" r="1.2" fill="{N}"/>'''
I["savings"] = f'''<circle cx="15.5" cy="4.8" r="2.7" fill="#FFC93C" {S14}/>
<path d="M6 16c0-5 4.6-8 10.5-8 2.2 0 4.2.4 5.8 1.2l3.2-2.2-.6 4.1c1.3 1.2 2.1 2.6 2.4 4.1h1.2v4.6h-2c-.8 1.6-2 2.8-3.5 3.7v3.7h-3.6v-2c-1 .2-2 .3-3 .3s-2-.1-3-.3v2H10v-3.4C7.6 22.5 6 19.5 6 16z" fill="#FFB0C4" {S}/>
<circle cx="21.5" cy="14.4" r="1.3" fill="{N}"/><path d="M13.2 10.4h4.6M6.2 15.4c-2.2 0-2.6-2.4-1-2.6" fill="none" {S14}/>'''
I["wallet"] = f'''<rect x="8" y="4.5" width="14" height="9" rx="1.6" fill="#9FDDBA" transform="rotate(-10 15 9)" {S14}/>
<rect x="4" y="10" width="24" height="17" rx="3.5" fill="#8FB8FF" {S}/>
<path d="M28 15h-5.5a2.5 2.5 0 0 0 0 5H28" fill="#fff" {S}/><circle cx="22.7" cy="17.5" r="1" fill="{N}"/>'''
I["more"] = f'''<circle cx="8" cy="16" r="2.4" fill="#8FA3C0"/><circle cx="16" cy="16" r="2.4" fill="#8FA3C0"/><circle cx="24" cy="16" r="2.4" fill="#8FA3C0"/>'''
I["flame"] = f'''<path d="M16 28c-5.5 0-9-3.6-9-8.4 0-4.6 3.4-7.2 4.6-11.6.3-1 1.5-1.2 2.1-.4 1 1.3 1.2 3 1 4.6 1.6-1 2.7-2.8 3-4.6.2-.9 1.3-1.2 1.9-.5C22.4 10 25 13.8 25 19.6c0 4.8-3.5 8.4-9 8.4z" fill="#FF9A3C" {S}/>
<path d="M16 26.6c-2.5 0-4.1-1.6-4.1-3.8 0-2.4 1.9-3.6 2.7-5.7.8 1.1 1.1 2.1 1.1 3.2 1-.6 1.6-1.4 1.9-2.5 1.3 1.3 2.5 2.9 2.5 5 0 2.2-1.6 3.8-4.1 3.8z" fill="#FFD25E"/>'''
I["paw"] = f'''<ellipse cx="16" cy="21" rx="6.2" ry="5.2" fill="#FFB0C4" {S14}/>
<circle cx="8.6" cy="14.6" r="2.7" fill="#FFB0C4" {S14}/><circle cx="13" cy="9.8" r="2.7" fill="#FFB0C4" {S14}/>
<circle cx="19" cy="9.8" r="2.7" fill="#FFB0C4" {S14}/><circle cx="23.4" cy="14.6" r="2.7" fill="#FFB0C4" {S14}/>'''
I["party"] = f'''<path d="M4.5 27.5 9 14.5l8.5 8.5z" fill="#FFD25E" {S}/>
<path d="M7.2 21.3l3.5 3.5M8.6 17.4l5.6 5.6" stroke="#FF8FA3" stroke-width="1.7" stroke-linecap="round"/>
<path d="M14 12c2.5-4 6.5-.5 4.5-6" fill="none" stroke="#22A861" stroke-width="1.8" stroke-linecap="round"/>
<circle cx="22.5" cy="8.5" r="1.7" fill="#2F7BFF"/><rect x="24" y="14" width="2.6" height="4.6" rx="1.1" fill="#FF8FA3" transform="rotate(30 25.3 16.3)"/>
<path d="M26.5 3.5l.8 1.8 1.8.8-1.8.8-.8 1.8-.8-1.8-1.8-.8 1.8-.8z" fill="#FFC93C"/><circle cx="20" cy="18" r="1.3" fill="#7B5CF0"/>'''
# small UI line icons (navy)
L = f'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'
I["ui-pencil"] = f'<path d="M6 26l1.4-5.6L21 6.8a2.6 2.6 0 0 1 3.7 3.7L11.1 24.1z" {L}/><path d="M18.5 9.3l4.2 4.2" {L}/>'
I["ui-cal"] = f'<rect x="5" y="7" width="22" height="20" rx="4" {L}/><path d="M5 13h22M11 4.5v5M21 4.5v5" {L}/>'
I["ui-search"] = f'<circle cx="14" cy="14" r="8" {L}/><path d="m26 26-6.3-6.3" {L}/>'
I["ui-back"] = f'<path d="M28 8H12l-8 8 8 8h16a1.5 1.5 0 0 0 1.5-1.5v-13A1.5 1.5 0 0 0 28 8z" {L}/><path d="m15 12.5 7 7m0-7-7 7" {L}/>'
I["ui-x"] = f'<path d="M9 9l14 14M23 9 9 23" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>'
I["ui-plus"] = f'<path d="M16 6.5v19M6.5 16h19" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/>'
# tab bar icons: outline in currentColor, fill via --tf
T = 'stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="fill:var(--tf,none)"'
I["tab-home"] = f'<path d="M5 14.2 16 5.5l11 8.7V25a2 2 0 0 1-2 2h-5.5v-7h-7v7H7a2 2 0 0 1-2-2z" {T}/>'
I["tab-activity"] = f'<path d="M7 4.5h18v23l-3-2-3 2-3-2-3 2-3-2-3 2z" {T}/><path d="M11.5 11h9M11.5 15.5h9M11.5 20h5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
I["tab-plan"] = f'<circle cx="16" cy="16" r="11" {T}/><circle cx="16" cy="16" r="6" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="16" cy="16" r="1.8" fill="currentColor"/>'
I["tab-settings"] = f'<path d="M13.6 4.5h4.8l.8 3.1 2.6 1.5 3.1-.9 2.4 4.2-2.3 2.2v3l2.3 2.2-2.4 4.2-3.1-.9-2.6 1.5-.8 3.1h-4.8l-.8-3.1-2.6-1.5-3.1.9-2.4-4.2 2.3-2.2v-3L4.7 12.4l2.4-4.2 3.1.9 2.6-1.5z" {T}/><circle cx="16" cy="16" r="3.6" fill="none" stroke="currentColor" stroke-width="2"/>'

def defs():
    return "\n".join(f'<symbol id="ic-{k}" viewBox="0 0 32 32">{v}</symbol>' for k, v in I.items())

if __name__ == "__main__":
    import sys
    open(sys.argv[1], "w").write(defs())
