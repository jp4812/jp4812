#!/usr/bin/env python3
"""Generates KenanGain-style dark & light bento SVG cards for jp4812's GitHub profile."""

import os
import html

OUT_DIR = os.path.join(os.path.dirname(__file__), "legacy-cards")
os.makedirs(OUT_DIR, exist_ok=True)

# 5x7 pixel font for section headings & header name
FONT_5X7 = {
    "A": ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
    "B": ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
    "C": ["01111", "10000", "10000", "10000", "10000", "10000", "01111"],
    "D": ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
    "E": ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
    "F": ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
    "G": ["01111", "10000", "10000", "10111", "10001", "10001", "01110"],
    "H": ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
    "I": ["11111", "00100", "00100", "00100", "00100", "00100", "11111"],
    "J": ["00111", "00010", "00010", "00010", "10010", "10010", "01100"],
    "K": ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
    "L": ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
    "M": ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
    "N": ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
    "O": ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
    "P": ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
    "Q": ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
    "R": ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
    "S": ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
    "T": ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
    "U": ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
    "V": ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
    "W": ["10001", "10001", "10001", "10101", "10101", "11011", "10001"],
    "X": ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
    "Y": ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
    "Z": ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
    "&": ["01100", "10010", "10100", "01000", "10101", "10010", "01101"],
    "/": ["00001", "00010", "00010", "00100", "01000", "01000", "10000"],
    "-": ["00000", "00000", "00000", "11111", "00000", "00000", "00000"],
    ".": ["00000", "00000", "00000", "00000", "00000", "01100", "01100"],
    " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
}

THEMES = {
    "dark": {
        "bg": "#000000",
        "card_alt": "#0D1117",
        "border": "#21262D",
        "divider": "#2A2F37",
        "text": "#E6EDF3",
        "muted": "#8B949E",
        "accent": "#58A6FF",
        "accent2": "#2F81F7",
        "accent_deep": "#1158C7",
        "pill_bg": "#161B22",
        "pill_border": "#30363D",
        "pixel": "#E6EDF3",
        "pixel_accent": "#58A6FF",
        "badge_bg": "#0D243E",
        "badge_text": "#79C0FF",
    },
    "light": {
        "bg": "#F6F8FA",
        "card_alt": "#FFFFFF",
        "border": "#D0D7DE",
        "divider": "#D8DEE4",
        "text": "#1F2328",
        "muted": "#656D76",
        "accent": "#0969DA",
        "accent2": "#1F6FEB",
        "accent_deep": "#0550AE",
        "pill_bg": "#FFFFFF",
        "pill_border": "#D0D7DE",
        "pixel": "#1F2328",
        "pixel_accent": "#0969DA",
        "badge_bg": "#DDF4FF",
        "badge_text": "#0969DA",
    },
}

FONT_STYLE = "text{font-family:ui-monospace,'SFMono-Regular',Menlo,Monaco,Consolas,monospace}"


def esc(s: str) -> str:
    return html.escape(s, quote=True)


def pixel_text_paths(text: str, start_x: int, start_y: int, size: int, gap: int, color: str, cls: str = "") -> str:
    step = size + gap
    char_w = 5 * step + step * 2
    paths = []
    cx = start_x
    for ch in text.upper():
        glyph = FONT_5X7.get(ch, FONT_5X7[" "])
        if ch != " ":
            d = []
            for r, row in enumerate(glyph):
                for c, bit in enumerate(row):
                    if bit == "1":
                        px = cx + c * step
                        py = start_y + r * step
                        d.append(f"M{px} {py}h{size}v{size}h-{size}z")
            if d:
                c_attr = f' class="{cls}"' if cls else ""
                paths.append(f'<path d="{"".join(d)}" fill="{color}"{c_attr}/>')
            cx += char_w
        else:
            cx += step * 4
    return "".join(paths)


def write_card(name: str, content_fn):
    for mode, t in THEMES.items():
        svg = content_fn(t, mode)
        path = os.path.join(OUT_DIR, f"{name}-{mode}.svg")
        with open(path, "w", encoding="utf-8") as f:
            f.write(svg)


def make_heading(title: str):
    def _render(t, _mode):
        squares = pixel_text_paths(title, 8, 13, 4, 3, t["pixel"])
        return (
            f'<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="72" viewBox="0 0 1280 72" role="img" aria-label="{esc(title)}">'
            f'<style>{FONT_STYLE}</style>'
            f'{squares}'
            f'</svg>'
        )
    return _render


def make_header(t, _mode):
    name_pixels = pixel_text_paths("JEMIL PATEL", 44, 52, 8, 4, t["pixel"])
    # Right-side decorative contribution-grid square pattern
    grid_cells = []
    pattern = [
        [0, 1, 2, 0, 3, 1, 0, 2],
        [1, 3, 1, 2, 0, 3, 2, 1],
        [2, 0, 3, 4, 2, 1, 3, 0],
        [1, 2, 4, 3, 1, 4, 2, 3],
        [0, 3, 2, 4, 3, 2, 1, 4],
        [2, 1, 0, 2, 4, 3, 0, 2],
    ]
    shades = {
        0: t["divider"],
        1: t["accent_deep"],
        2: t["accent2"],
        3: t["accent"],
        4: t["badge_text"],
    }
    for r, row in enumerate(pattern):
        for c, val in enumerate(row):
            gx = 960 + c * 34
            gy = 48 + r * 34
            delay = round((r + c) * 0.12, 2)
            grid_cells.append(
                f'<rect x="{gx}" y="{gy}" width="26" height="26" rx="5" fill="{shades[val]}" opacity="0.9">'
                f'<animate attributeName="opacity" values="0.9;0.35;0.9" dur="4.2s" begin="{delay}s" repeatCount="indefinite"/>'
                f'</rect>'
            )

    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="300" viewBox="0 0 1280 300" role="img" aria-label="Jemil Patel: Computer Science Undergraduate">
  <style>
    {FONT_STYLE}
    @keyframes blink{{0%,49%{{opacity:1}}50%,100%{{opacity:0}}}}
    .cur{{animation:blink 1.1s step-end infinite}}
  </style>
  <rect x="1" y="1" width="1278" height="298" rx="16" fill="{t["bg"]}" stroke="{t["border"]}" stroke-width="2"/>
  {name_pixels}
  <text x="44" y="176" font-size="22" fill="{t["muted"]}">~/jemil $ whoami</text>
  <rect x="266" y="157" width="12" height="23" fill="{t["accent"]}" class="cur"/>
  <text x="44" y="214" font-size="23" fill="{t["text"]}" font-weight="600">Computer Science Undergraduate @ Nirma University</text>
  <rect x="44" y="236" width="380" height="34" rx="8" fill="{t["badge_bg"]}" stroke="{t["accent"]}" stroke-width="1"/>
  <circle cx="64" cy="253" r="5" fill="{t["accent"]}"/>
  <text x="80" y="259" font-size="16" fill="{t["badge_text"]}" font-weight="600">Open to Summer 2027 Internships</text>
  {"".join(grid_cells)}
</svg>'''


def make_connect_tile(label: str, sub: str, icon_path: str):
    def _render(t, _mode):
        return f'''<svg xmlns="http://www.w3.org/2000/svg" width="400" height="104" viewBox="0 0 400 104" role="img" aria-label="{esc(label)}: {esc(sub)}">
  <style>{FONT_STYLE}</style>
  <rect x="1" y="1" width="398" height="102" rx="16" fill="{t["bg"]}" stroke="{t["border"]}" stroke-width="2"/>
  <rect x="20" y="24" width="56" height="56" rx="12" fill="{t["badge_bg"]}"/>
  <g transform="translate(36,40)" fill="{t["accent"]}">{icon_path}</g>
  <text x="94" y="47" font-size="20" font-weight="700" fill="{t["text"]}">{esc(label)}</text>
  <text x="94" y="73" font-size="15" fill="{t["muted"]}">{esc(sub)}</text>
</svg>'''
    return _render


def make_about(t, _mode):
    commits = [
        ("2027", "HEAD -> main", "Open to Summer 2027 internship opportunities", True),
        ("2026", "5702d62", "National Finalist — Odoo Hackathon 2026", False),
        ("DSA", "93e9015", "400+ Data Structures & Algorithms problems solved", False),
        ("Cert", "87445b5", "IBM AI Foundations for Everyone Specialization", False),
        ("2024–2028", "84c0f36", "B.Tech CSE @ Nirma University — CGPA 8.81 / 10", False),
        ("2024", "5d01737", "JEE Main 98.59 Percentile · JEE Advanced Qualified", False),
    ]
    rows = []
    for i, (date_str, sha, msg, is_head) in enumerate(commits):
        y = 206 + i * 50
        dot_fill = t["badge_text"] if is_head else t["accent2"]
        if is_head:
            text_el = (
                f'<text x="92" y="{y}" font-size="19" fill="{t["accent"]}" font-weight="700">({esc(sha)})</text>'
                f'<text x="252" y="{y}" font-size="19" fill="{t["text"]}">{esc(msg)}</text>'
            )
        else:
            text_el = (
                f'<text x="92" y="{y}" font-size="19" fill="{t["accent"]}">{esc(sha)}</text>'
                f'<text x="190" y="{y}" font-size="19" fill="{t["text"]}">{esc(msg)}</text>'
            )
        rows.append(
            f'<rect x="49" y="{y - 15}" width="18" height="18" rx="4" fill="{dot_fill}"/>'
            f'{text_el}'
            f'<text x="1240" y="{y}" font-size="17" fill="{t["muted"]}" text-anchor="end">{esc(date_str)}</text>'
        )

    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="496" viewBox="0 0 1280 496" role="img" aria-label="About Me">
  <style>
    {FONT_STYLE}
    @keyframes blink{{0%,49%{{opacity:1}}50%,100%{{opacity:0}}}}
    .cur{{animation:blink 1.1s step-end infinite}}
  </style>
  <rect x="1" y="1" width="1278" height="494" rx="16" fill="{t["bg"]}" stroke="{t["border"]}" stroke-width="2"/>
  <text x="40" y="54" font-size="19" fill="{t["muted"]}">~/jemil $ git log --graph --oneline</text>
  <rect x="450" y="37" width="11" height="21" fill="{t["accent"]}" class="cur"/>
  <text x="40" y="100" font-size="21" fill="{t["text"]}">Computer Science undergraduate at Nirma University focused on software</text>
  <text x="40" y="132" font-size="21" fill="{t["text"]}">development, full-stack systems, backend engineering, and exploring AI.</text>
  <rect x="40" y="160" width="1200" height="2" fill="{t["divider"]}"/>
  <rect x="56.5" y="200" width="3" height="250" fill="{t["accent_deep"]}"/>
  {"".join(rows)}
</svg>'''


def make_skills(t, _mode):
    groups = [
        ("Languages", ["C++", "C", "Python", "JavaScript", "TypeScript"]),
        ("Frontend", ["React", "Next.js", "Vue.js", "HTML", "CSS", "Tailwind"]),
        ("Backend", ["Node.js", "Express.js", "REST APIs"]),
        ("Databases & Cache", ["MongoDB", "PostgreSQL", "MySQL", "Redis"]),
        ("AI & Machine Learning", ["Python", "Scikit-Learn", "XGBoost"]),
        ("Developer Tools", ["Git", "GitHub", "Docker", "Postman", "Linux", "VS Code"]),
    ]
    cards = []
    for idx, (cat, items) in enumerate(groups):
        col = idx % 2
        row = idx // 2
        bx = 40 + col * 610
        by = 40 + row * 124
        pills = []
        px = bx + 20
        py = by + 62
        for item in items:
            pw = len(item) * 10 + 24
            pills.append(
                f'<rect x="{px}" y="{py}" width="{pw}" height="32" rx="8" fill="{t["pill_bg"]}" stroke="{t["pill_border"]}" stroke-width="1"/>'
                f'<text x="{px + pw / 2}" y="{py + 21}" font-size="14" fill="{t["text"]}" text-anchor="middle">{esc(item)}</text>'
            )
            px += pw + 10
        cards.append(
            f'<rect x="{bx}" y="{by}" width="590" height="108" rx="12" fill="{t["card_alt"]}" stroke="{t["border"]}" stroke-width="1.5"/>'
            f'<text x="{bx + 20}" y="{by + 36}" font-size="18" font-weight="700" fill="{t["accent"]}">{esc(cat)}</text>'
            + "".join(pills)
        )

    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="440" viewBox="0 0 1280 440" role="img" aria-label="Technical Skills">
  <style>{FONT_STYLE}</style>
  <rect x="1" y="1" width="1278" height="438" rx="16" fill="{t["bg"]}" stroke="{t["border"]}" stroke-width="2"/>
  {"".join(cards)}
</svg>'''


def make_project_card(name: str, desc1: str, desc2: str, tags: list[str], badge: str = "Featured"):
    def _render(t, _mode):
        tag_els = []
        tx = 24
        for tag in tags:
            tw = len(tag) * 9 + 20
            tag_els.append(
                f'<rect x="{tx}" y="196" width="{tw}" height="28" rx="6" fill="{t["pill_bg"]}" stroke="{t["pill_border"]}" stroke-width="1"/>'
                f'<text x="{tx + tw / 2}" y="215" font-size="13" fill="{t["muted"]}" text-anchor="middle">{esc(tag)}</text>'
            )
            tx += tw + 8

        return f'''<svg xmlns="http://www.w3.org/2000/svg" width="400" height="250" viewBox="0 0 400 250" role="img" aria-label="{esc(name)}">
  <style>{FONT_STYLE}</style>
  <rect x="1" y="1" width="398" height="248" rx="16" fill="{t["bg"]}" stroke="{t["border"]}" stroke-width="2"/>
  <rect x="24" y="24" width="94" height="24" rx="6" fill="{t["badge_bg"]}"/>
  <text x="71" y="40" font-size="12" font-weight="700" fill="{t["badge_text"]}" text-anchor="middle">{esc(badge)}</text>
  <text x="24" y="84" font-size="24" font-weight="700" fill="{t["text"]}">{esc(name)}</text>
  <text x="24" y="118" font-size="15" fill="{t["muted"]}">{esc(desc1)}</text>
  <text x="24" y="142" font-size="15" fill="{t["muted"]}">{esc(desc2)}</text>
  {"".join(tag_els)}
</svg>'''
    return _render


def make_more_projects(t, _mode):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="148" viewBox="0 0 1280 148" role="img" aria-label="More Projects">
  <style>{FONT_STYLE}</style>
  <rect x="1" y="1" width="1278" height="146" rx="16" fill="{t["bg"]}" stroke="{t["border"]}" stroke-width="2"/>
  <text x="36" y="54" font-size="20" font-weight="700" fill="{t["accent"]}">PeoplePay360</text>
  <text x="230" y="54" font-size="18" fill="{t["text"]}">Human resource management and payroll automation platform.</text>
  <text x="1244" y="54" font-size="15" fill="{t["muted"]}" text-anchor="end">Full-Stack Development</text>
  <rect x="36" y="74" width="1208" height="1.5" fill="{t["divider"]}"/>
  <text x="36" y="112" font-size="20" font-weight="700" fill="{t["accent"]}">SolarIntel</text>
  <text x="230" y="112" font-size="18" fill="{t["text"]}">Predictive solar inverter monitoring and anomaly detection platform.</text>
  <text x="1244" y="112" font-size="15" fill="{t["muted"]}" text-anchor="end">Python · XGBoost · REST APIs</text>
</svg>'''


def make_dsa(t, _mode):
    stats = [
        ("TOTAL SOLVED", "400+", "DSA & Algorithmic Problems"),
        ("LEETCODE", "315+", "DP, Graphs & Data Structures"),
        ("CODEFORCES", "90+", "Competitive Programming"),
    ]
    blocks = []
    for i, (lbl, num, sub) in enumerate(stats):
        bx = 40 + i * 406
        blocks.append(
            f'<rect x="{bx}" y="32" width="388" height="136" rx="12" fill="{t["card_alt"]}" stroke="{t["border"]}" stroke-width="1.5"/>'
            f'<text x="{bx + 24}" y="66" font-size="14" font-weight="700" fill="{t["accent"]}">{esc(lbl)}</text>'
            f'<text x="{bx + 24}" y="116" font-size="40" font-weight="800" fill="{t["text"]}">{esc(num)}</text>'
            f'<text x="{bx + 24}" y="148" font-size="14" fill="{t["muted"]}">{esc(sub)}</text>'
        )
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="200" viewBox="0 0 1280 200" role="img" aria-label="Problem Solving">
  <style>{FONT_STYLE}</style>
  <rect x="1" y="1" width="1278" height="198" rx="16" fill="{t["bg"]}" stroke="{t["border"]}" stroke-width="2"/>
  {"".join(blocks)}
</svg>'''


def make_exploring(t, _mode):
    topics = [
        "Software Engineering and System Design",
        "Backend Architecture and REST APIs",
        "Artificial Intelligence and Deep Learning",
        "Database Design and Caching",
        "Containerization and Deployment",
        "Data Structures and Algorithms",
    ]
    items = []
    for i, topic in enumerate(topics):
        col = i % 2
        row = i // 2
        x = 40 + col * 610
        y = 54 + row * 46
        items.append(
            f'<rect x="{x}" y="{y - 14}" width="12" height="12" rx="3" fill="{t["accent"]}"/>'
            f'<text x="{x + 26}" y="{y - 2}" font-size="18" fill="{t["text"]}">{esc(topic)}</text>'
        )
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="190" viewBox="0 0 1280 190" role="img" aria-label="Currently Exploring">
  <style>{FONT_STYLE}</style>
  <rect x="1" y="1" width="1278" height="188" rx="16" fill="{t["bg"]}" stroke="{t["border"]}" stroke-width="2"/>
  {"".join(items)}
</svg>'''


def make_fold(title: str, sub: str):
    def _render(t, _mode):
        return f'''<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="72" viewBox="0 0 1280 72" role="img" aria-label="{esc(title)}">
  <style>{FONT_STYLE}</style>
  <rect x="1" y="1" width="1278" height="70" rx="14" fill="{t["bg"]}" stroke="{t["border"]}" stroke-width="2"/>
  <text x="32" y="43" font-size="20" font-weight="700" fill="{t["accent"]}">{esc(title)}</text>
  <text x="1248" y="43" font-size="16" fill="{t["muted"]}" text-anchor="end">{esc(sub)}</text>
</svg>'''
    return _render


def make_education(t, _mode):
    rows_data = [
        ("B.Tech — Computer Science and Engineering", "Nirma University, 2024–2028"),
        ("CGPA", "8.81 / 10 (Till Semester 4)"),
        ("JEE Main", "98.59 Percentile"),
        ("JEE Advanced", "Qualified"),
        ("Odoo Hackathon 2026", "National Finalist"),
        ("IBM Certification", "AI Foundations for Everyone Specialization"),
    ]
    rows = []
    for i, (k, v) in enumerate(rows_data):
        y = 54 + i * 50
        rows.append(
            f'<text x="40" y="{y}" font-size="18" font-weight="700" fill="{t["text"]}">{esc(k)}</text>'
            f'<text x="1240" y="{y}" font-size="18" fill="{t["accent"]}" text-anchor="end">{esc(v)}</text>'
        )
        if i < len(rows_data) - 1:
            rows.append(f'<rect x="40" y="{y + 18}" width="1200" height="1.5" fill="{t["divider"]}"/>')

    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="340" viewBox="0 0 1280 340" role="img" aria-label="Education and Achievements">
  <style>{FONT_STYLE}</style>
  <rect x="1" y="1" width="1278" height="338" rx="16" fill="{t["bg"]}" stroke="{t["border"]}" stroke-width="2"/>
  {"".join(rows)}
</svg>'''


def make_footer(t, _mode):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="96" viewBox="0 0 1280 96" role="img" aria-label="Footer">
  <style>{FONT_STYLE}</style>
  <rect x="1" y="1" width="1278" height="94" rx="16" fill="{t["bg"]}" stroke="{t["border"]}" stroke-width="2"/>
  <text x="40" y="55" font-size="19" fill="{t["muted"]}">~/jemil $ git push origin main</text>
  <text x="1240" y="55" font-size="19" fill="{t["accent"]}" text-anchor="end">Stay curious. Keep learning. Keep building.</text>
</svg>'''


# Icons (24x24 paths)
ICON_GLOBE = '<path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm7.93 9h-3.09a15.3 15.3 0 0 0-1.38-5.07A8.03 8.03 0 0 1 19.93 11zM12 4.07A13.3 13.3 0 0 1 14.82 11H9.18A13.3 13.3 0 0 1 12 4.07zM4.07 13h3.09a15.3 15.3 0 0 0 1.38 5.07A8.03 8.03 0 0 1 4.07 13zM7.16 11H4.07a8.03 8.03 0 0 1 4.47-5.07A15.3 15.3 0 0 0 7.16 11zm4.84 8.93A13.3 13.3 0 0 1 9.18 13h5.64A13.3 13.3 0 0 1 12 19.93zm3.46-1.86A15.3 15.3 0 0 0 16.84 13h3.09a8.03 8.03 0 0 1-4.47 5.07z"/>'
ICON_LINKEDIN = '<path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>'
ICON_MAIL = '<path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z"/>'

# Generate all cards
write_card("header", make_header)
write_card("h-connect", make_heading("CONNECT"))
write_card("connect-portfolio", make_connect_tile("Portfolio", "jemil-patel-portfolio.vercel.app", ICON_GLOBE))
write_card("connect-linkedin", make_connect_tile("LinkedIn", "in/jemil-patel-630292304", ICON_LINKEDIN))
write_card("connect-email", make_connect_tile("Email", "jemilpatel4812@gmail.com", ICON_MAIL))
write_card("about", make_about)
write_card("h-skills", make_heading("TECH STACK"))
write_card("skills", make_skills)
write_card("h-projects", make_heading("PROJECTS"))
write_card("proj-assetflow", make_project_card("AssetFlow", "Enterprise asset management platform", "with lifecycle & approval workflows.", ["React", "TypeScript", "Node.js", "PostgreSQL"]))
write_card("proj-nexus", make_project_card("Nexus", "Collaborative workspace with team,", "task & calendar management.", ["Node.js", "Express.js", "MongoDB"]))
write_card("proj-claimguard", make_project_card("ClaimGuard", "AI-powered misinformation detection", "and fact-checking platform.", ["React", "Tailwind", "AI APIs"]))
write_card("proj-more", make_more_projects)
write_card("h-dsa", make_heading("PROBLEM SOLVING"))
write_card("dsa", make_dsa)
write_card("h-exploring", make_heading("EXPLORING"))
write_card("exploring", make_exploring)
write_card("h-analytics", make_heading("ANALYTICS"))
write_card("fold-analytics", make_fold("GitHub Stats & Activity Graph", "Click to expand or collapse"))
write_card("h-education", make_heading("EDUCATION"))
write_card("education", make_education)
write_card("footer", make_footer)

print(f"Generated {len(os.listdir(OUT_DIR))} SVG cards in {OUT_DIR}")