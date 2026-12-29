#!/usr/bin/env python3
"""Builds index.html and projects/*.html. Edit PROJECTS, then run: python3 build.py"""
from html import escape as h
from pathlib import Path
from hashlib import md5
V=lambda f:f+"?v="+md5(Path(f).read_bytes()).hexdigest()[:8]  # new address when a file changes, so browsers never mix old and new
GH='https://github.com/Harris-py/'
PROJECTS=[
dict(slug='zimma',
  name='Zimma',
  line='Emergency help that starts even when nobody can call.',
  what='I was one of a team of four at HackX LUMS 2026, where it won second prize. The control room, ambulance, hospital and family all see the same live record.',
  points=['Notices a possible crash and gives you time to cancel.', 'One ambulance and one hospital take each case.', 'Works in English and Urdu.'],
  note='Hackathon prototype with invented people and hospital data. In a real emergency in Pakistan, call 1122. The code is private.',
  images=[('zimma-control.webp', 'The control room'), ('zimma-phone.webp', 'The phone app')],
  film='zimma',
  bg='#c9241a',
  fg='#fff',
  stack='TypeScript, React Native, Fastify, PostgreSQL',
  repo='zimma-showcase'),
dict(slug='emu8086-lab-studio',
  name='EMU8086 Lab Studio',
  line='An editor, assembler and debugger for university assembly labs.',
  what="About 200 NIIT students use it. It keeps the old emulator's familiar windows and adds 32-bit programs.",
  points=['Steps forward and back through a program.', 'Shows registers, memory and machine code.', 'Still runs the old 16-bit labs.'],
  note='The code is private because it includes answers to current labs.',
  images=[('emu-hero.webp', 'The released app'), ('emu-next.webp', 'Design for the next version, not released yet')],
  film='emu8086-lab-studio',
  bg='#0a1f8f',
  fg='#fff',
  stack='Rust, Win32, x86 Assembly',
  repo='emu8086-lab-studio-showcase'),
dict(slug='switchboard',
  name='Switchboard',
  line='Makes AI coding agents work as one team.',
  what='Coding agents stop when they reach a usage limit. Switchboard saves the work and passes it to the next one. It has finished 275 jobs on my own projects.',
  points=['Shares the same context with every agent.', 'Hands work over from the last saved step.', 'Gives each job its own branch.'],
  note='The code is private. It supports Claude Code and Codex today.',
  images=[('switchboard.webp', 'The dashboard, with demo data')],
  film='switchboard',
  bg='#dcdad0',
  fg='#131315',
  stack='TypeScript, Node.js, MCP',
  repo='switchboard-showcase'),
dict(slug='hot-experts',
  name='hot-experts',
  line='Runs big AI models on a 2019 laptop.',
  what='Large models keep a few busy parts and many idle ones. I keep the busy parts on the 4 GB graphics card.',
  points=['17% faster than standard llama.cpp on an 8B model, and 25% in the best run.', 'Runs a 24B model at about 14 tokens per second, level with standard.', 'Gives the same output for the same weights.'],
  note='',
  images=[],
  film='hot-experts',
  bg='#ff6a13',
  fg='#1a0a02',
  stack='C++, Vulkan, llama.cpp',
  repo='hot-experts'),
dict(slug='oncovariant',
  name='OncoVariant AI',
  line="A small model we trained, level with today's big AIs on one task.",
  what='Two of us trained models to tell harmful cancer gene changes from harmless ones. On the same 800 cases, our small model scored 0.993. Gemini, GPT and Claude scored 0.956 to 0.980 without that training.',
  points=['Learned from public records in 106 cancer genes.', 'Fine-tuning lifted MedGemma 27B from 0.877 to 0.963.', 'Compares seven models on every result.'],
  note='Scores are ROC-AUC, where 1 is perfect. For research only, not a medical device. The code is private while it is being graded.',
  images=[('onco-variant.webp', 'The result page for one gene change')],
  film='onco-compare',
  bg='#cdbbec',
  fg='#1f1040',
  stack='Python, LightGBM, QLoRA',
  repo='oncovariant-showcase'),
dict(slug='lab-report-studio',
  name='Lab Report Studio',
  line='Runs the lab code and builds the finished report.',
  what='Formatting took longer than the lab. This runs the code, collects the results and writes the Word file and PDF.',
  points=['Uses results from real runs.', 'Checks the report before export.', 'Works on Mac and Windows.'],
  note='The code is private. Pictures use made-up readings.',
  images=[('lab-review.webp', 'Checks before export')],
  film='lab-report-studio',
  bg='#ffd02e',
  fg='#17130a',
  stack='Python, FastAPI, Docker',
  repo='lab-report-studio-showcase'),
dict(slug='devfest-check-in',
  name='DevFest Check-in',
  line='Event check-in that works without Wi-Fi.',
  what='Made for DevFest Cloud Lahore 2026, with 1,056 guest badges.',
  points=['Saves every scan on the phone first.', 'Flags a badge used twice.', 'Keeps personal details out of the QR code.'],
  note='The code is private to protect guest data. Pictures use test guests.',
  images=[('devfest.webp', 'New guest, VIP and already entered')],
  film=None,
  bg='#0b6b3c',
  fg='#fff',
  stack='Rust, Cloudflare Workers, SQLite, PWA',
  repo='devfest-check-in-showcase'),
dict(slug='esp32-arcade',
  name='ESP32 Arcade',
  line='A handheld console with six two-player games.',
  what='I built it on an ESP32 with a small screen, two joysticks and a speaker.',
  points=['Two consoles pair without a router.', 'Has its own sound effects.', 'The same code runs on a computer for testing.'],
  note="The film is recorded from the console's code running on a computer.",
  images=[('arcade-real.webp', 'The real console')],
  film='arcade',
  bg='#0d3d42',
  fg='#fff',
  stack='C++, ESP32, ESP-NOW, SDL2',
  repo='esp32-arcade'),
dict(slug='gpio-planner',
  name='GPIO Planner',
  line='Picks the right pins for ESP32 and Arduino.',
  what='A wrong pin can stop a board from starting. This checks the board first, then draws the wiring and writes the code.',
  points=['Avoids risky and clashing pins.', 'Simulates the circuit.', 'Asks before it uploads to a board.'],
  note='',
  images=[('gpio-wiring.svg', 'Wiring list made by GPIO Planner')],
  film=None,
  bg='#cdee5a',
  fg='#13180a',
  stack='Python, MCP, ngspice',
  repo='gpio-planner-mcp'),
dict(slug='usb-sanitizer',
  name='USB Sanitizer',
  line='Cleans the files on an unknown USB drive.',
  what='A Raspberry Pi scans the drive and copies cleaned files to a second one.',
  points=['Scans with ClamAV and YARA.', 'Rebuilds documents without macros.', 'Blocks programs.'],
  note='Pictures use demo data.',
  images=[('usb.webp', 'After a scan')],
  film=None,
  bg='#3a20d6',
  fg='#fff',
  stack='Python, Flask, ClamAV, YARA',
  repo='usb-sanitizer'),
dict(slug='laser-link',
  name='Laser Link',
  line='Sends music, text and Morse code on a laser beam.',
  what='One ESP32 flickers the laser. Another reads the light and turns it back into sound or text.',
  points=['Plays a song from a phone.', 'Measures its own error rate.', 'Shows the signal live on a web page.'],
  note='The code is not public yet. The picture uses a simulated signal.',
  images=[('laser.webp', 'The receiver page')],
  film=None,
  bg='#7a0b18',
  fg='#fff',
  stack='C++, ESP32, analog electronics',
  repo='laser-link-showcase'),
dict(slug='robots',
  name='Drone and robots',
  line='A drone, a mapping car and line followers.',
  what='I build these and use them to teach robotics.',
  points=['The drone has my own motor driver board.', 'The car maps a room as it drives.', 'Line followers for World Robot Olympiad practice.'],
  note='The code is private. The orange picture is an illustration.',
  images=[('drone-real.webp', 'The real drone')],
  film=None,
  bg='#ff7420',
  fg='#1a0b02',
  stack='ESP32, Arduino, Raspberry Pi, C++',
  repo='robots-showcase'),
dict(slug='carryover',
  name='Carryover',
  line='One private place for all your AI chats.',
  what='Good answers get lost across apps. Carryover saves them on your computer.',
  points=['Searches every chat at once.', 'Moves a chat to another account.', 'Hides the passwords it recognises.'],
  note='Pictures use made-up chats.',
  images=[('carryover.webp', 'The library')],
  film=None,
  bg='#f1ece0',
  fg='#1c1a15',
  stack='TypeScript, SQLite, MCP, browser extension',
  repo='carryover'),
]
FEATURED=5  # the first five get a full-screen panel
def page(title,desc,body,root='',cls='',img='cover-zimma',top=''):
    return f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#070707">
<title>{h(title)}</title><meta name="description" content="{h(desc)}"><meta property="og:title" content="{h(title)}"><meta property="og:description" content="{h(desc)}"><meta property="og:image" content="https://harris-py.github.io/img/{img}.webp">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%23ea3428'/%3E%3Cpath d='M10 8v16M22 8v16M10 16h12' stroke='white' stroke-width='4.5'/%3E%3C/svg%3E">
<link rel="preload" href="{root}fonts/instrument-sans.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="{root}{V("style.css")}"></head><body class="{cls}"{top}>
<header><a class="me" href="{root or './'}">Muhammad Haris</a><nav><a href="{root or './'}#projects">Projects</a><a href="https://github.com/Harris-py">GitHub</a><a href="mailto:m.haris2124@gmail.com">Email</a></nav></header>
<main>{body}</main>
<footer><p>Looking for an internship.</p><a href="mailto:m.haris2124@gmail.com">m.haris2124@gmail.com</a><small>Muhammad Haris, Lahore</small></footer>
<script src="{root}{V("site.js")}" defer></script>{'<script src="'+V('scene.js')+'" defer></script>' if cls=="home" else ""}</body></html>'''
def show(p,root='',eager=False):
    c=f'<img class="cover" src="{root}img/cover-{p["slug"]}.webp" width="1600" height="900" alt="{h(p["name"])}: {h(p["line"])}" loading="{"eager" if eager else "lazy"}">'
    if not p['film']: return f'<div class="show">{c}</div>'
    return f'<div class="show film"><video muted playsinline preload="none" aria-label="Short film about {h(p["name"])}"><source src="{root}media/{p["film"]}.mp4" type="video/mp4"></video>{c}<button type="button" aria-label="Play film"></button></div>'
def stack(p): return '<ul class="stack">'+''.join(f'<li>{h(x)}</li>' for x in p['stack'].split(', '))+'</ul>'
SPLIT={'emu8086-lab-studio':['EMU8086','Lab Studio'],'oncovariant':['Onco','Variant AI']}  # names drawn on two lines
SMALL={'switchboard':'Claude Code and Codex work today. The others are coming.'}
def drawn(p):
    l=SPLIT.get(p['slug'],[p['name']])
    return f'<svg class="name" style="--n:{len(l)}" role="img" aria-label="{h(p["name"])}"><text>'+''.join(f'<tspan x=".03em" y="{.8+.95*i:.2f}em">{h(x)}</tspan>' for i,x in enumerate(l))+'</text></svg>'
panels=''.join(f'''<section class="proj" id="{p['slug']}" style="--bg:{p['bg']};--fg:{p['fg']}"><div class="stage"><div class="pin"><h2><a href="projects/{p['slug']}.html">{drawn(p)}</a></h2><div class="cap"><p>{h(p['line'])}</p>{f'<p class="small">{SMALL[p["slug"]]}</p>' if p['slug'] in SMALL else ''}{stack(p)}</div></div></div><div class="reel"><div class="in">{show(p,eager=i==0)}</div></div></section>''' for i,p in enumerate(PROJECTS[:FEATURED]))
dots='<nav class="dots" aria-label="Jump to a project"><a href="#top" aria-label="Top"></a>'+''.join(f'<a href="#{p["slug"]}" aria-label="{h(p["name"])}"></a>' for p in PROJECTS[:FEATURED])+'</nav>'
cards=''.join(f'''<article class="card">{show(p)}<h3><a href="projects/{p['slug']}.html">{h(p['name'])}</a></h3><p>{h(p['line'])}</p></article>''' for p in PROJECTS[FEATURED:])
SKILLS=[('Languages','Python, C, C++, Rust, TypeScript, JavaScript, Java, SQL'),('AI and machine learning','Model training, fine-tuning, PyTorch, TensorFlow, scikit-learn'),('Web','Node.js, React, FastAPI, Flask'),('Databases','PostgreSQL, SQLite, MongoDB, Supabase'),('Tools','Git, Docker, Linux, Claude Code'),('Hardware','ESP32, Arduino, Raspberry Pi, embedded systems')]
Path('index.html').write_text(page('Muhammad Haris | AI student in Lahore','AI student at NIIT Lahore who builds software, AI tools and robots.',f'''
<canvas id="balls" aria-hidden="true"></canvas>{dots}<button class="sound" type="button" aria-pressed="false"><i aria-hidden="true"><b></b><b></b><b></b></i><span>Sound off</span></button>
<section class="hero" id="top"><div class="say"><h1>I build things people use.</h1><p>I am Muhammad Haris, an AI student at NIIT Lahore. About 200 students run their labs on my software.</p></div></section>
<div id="projects">{panels}</div>
<section class="more"><h2>More projects</h2><div class="grid">{cards}</div></section>
<section class="about"><div><h2>Experience</h2><dl><dt>Robotics Instructor, NASTP</dt><dd>July 2026 to now</dd><dt>Robotics Head, NIIT Robotics Society</dt><dd>2025 to 2026</dd><dt>Second prize, HackX LUMS</dt><dd>2026, with Zimma</dd></dl></div>
<div><h2>Skills</h2><dl>{''.join(f'<dt>{h(a)}</dt><dd>{h(b)}</dd>' for a,b in SKILLS)}</dl></div></section>''',cls='home'))
for i,p in enumerate(PROJECTS):
    n=PROJECTS[(i+1)%len(PROJECTS)];sc=(p['repo'] or '').endswith('-showcase')
    link=f'<a class="btn" href="{GH}{p["repo"]}">{"Pictures on GitHub" if sc else "Code on GitHub"}</a>' if p['repo'] else ''
    pics=''.join(f'<figure><img src="../img/{f}" alt="{h(a)}" loading="lazy"><figcaption>{h(a)}</figcaption></figure>' for f,a in p['images'])
    Path(f'projects/{p["slug"]}.html').write_text(page(f'{p["name"]} | Muhammad Haris',p['line'],f'''
<section class="panel solo" style="--bg:{p['bg']};--fg:{p['fg']}"><div class="in">{show(p,'../',True)}</div></section>
<article><h1>{h(p['name'])}</h1><div class="tx"><p class="lead">{h(p['what'])}</p><ul class="pts">{''.join(f'<li>{h(x)}</li>' for x in p['points'])}</ul>{stack(p)}{link}{f'<p class="note">{h(p["note"])}</p>' if p['note'] else ''}</div></article>
<div class="pics">{pics}</div><a class="next" href="{n['slug']}.html" style="--bg:{n['bg']};--fg:{n['fg']}"><span>Next</span>{h(n['name'])}</a>''','../',img='cover-'+p['slug'],top=f' style="--top:{p["fg"]}"'))
print(len(PROJECTS),'project pages')
