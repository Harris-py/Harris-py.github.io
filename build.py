#!/usr/bin/env python3
"""Builds index.html and projects/*.html. Edit PROJECTS, then run: python3 build.py"""
from html import escape as h
from pathlib import Path
GH='https://github.com/Harris-py/'
# slug, name, one line, stack, facts[(number,label)], what, points, images[(file,alt)], flow, repo, note
PROJECTS=[
dict(slug='emu8086-lab-studio',name='EMU8086 Lab Studio',line='A Windows editor, assembler and debugger for university assembly labs.',stack='Rust, Win32, x86 Assembly',
 facts=[('200','NIIT students using it (approx.)'),('16 + 32','bit programs in one app')],
 what='Assembly labs used to run in a 16-bit emulator, and moving to 32-bit meant setup code that confused beginners. Lab Studio keeps the familiar emulator windows and lets students write 32-bit programs in a short form.',
 points=['Runs old 16-bit lab programs unchanged.','Steps forward and back, and shows registers, memory and machine code at every step.','Accepts a short form that needs no include lines or main procedure.','Points to the student\'s own line when the code has an error.'],
 images=[('emu-hero.webp','The editor and debugger paused on the same line of a 32-bit program'),('emu-next.webp','Design mockup of the next version, not released yet')],repo='emu8086-lab-studio-showcase',note='The source is private because it includes worked answers to current labs.'),
dict(slug='oncovariant',name='OncoVariant AI',line='Predicts whether a change in a cancer gene is likely to be harmful.',stack='Python, LightGBM, QLoRA, ESM-2, Three.js',
 facts=[('342,000+','public ClinVar variants'),('0.993','ROC-AUC on an 800-variant test')],
 what='Two of us built this for our university labs. It compares seven trained models, two fine-tuned medical language models and three general AI models on the same held-out variants.',
 points=['Covers 106 cancer genes and shows how far the models agree.','Fine-tuning MedGemma 27B raised its ROC-AUC from 0.877 to 0.963.','On the same 800 variants, LightGBM scored 0.993, Gemini 4 Neon 0.980, GPT-6.3 Astra 0.977 and Claude Opus 5 0.956. Those three were not trained on this data.','Links each result to its public evidence.'],
 images=[('onco-compare.mp4','Animated results from the project: every model scored on the same test variants'),('onco-dna.mp4','The search page with its 3D DNA model'),('onco-variant.webp','The result page for one variant, PIK3CA H1047R')],repo='oncovariant-showcase',note='For research and learning only. It is not a medical device. The source is private while it is being graded.'),
dict(slug='switchboard',name='Switchboard',line='Lets AI coding agents work together as one team.',stack='TypeScript, Node.js, MCP',
 facts=[('275','agent jobs completed on my projects'),('26+','hours of agent work')],
 what='Coding agents know nothing about each other, and work stops when one reaches its usage limit. Switchboard gives them shared context, passes work between them and keeps them out of each other\'s files.',
 points=['Picks the agent and account with enough usage left for the job.','Hands a job over from its last saved step.','Runs each job in its own branch and checks it before merging.','Shows everything in a dashboard that stays on your computer.'],
 images=[('switchboard.mp4','Product film: shared context, then a hand-over when one agent reaches its limit'),('switchboard.webp','The dashboard, with demo data')],repo='agent-switchboard',note='The public version runs Claude Code and Codex. My own version also runs Antigravity and OpenCode, which are not released yet.'),
dict(slug='hot-experts',name='hot-experts',line='Runs large AI models on a 2019 laptop with a 4 GB graphics card.',stack='C++, Vulkan, llama.cpp, Python',
 facts=[('17–25%','faster on an 8B model'),('24B','largest model benchmarked')],
 what='Mixture-of-experts models use a few parts of themselves far more often than the rest. hot-experts measures which parts those are and keeps them on the graphics card.',
 points=['Reaches 30.5 to 32.5 tokens per second on LFM2 8B, against 26.0 for the best stock llama.cpp setup.','Runs LFM2.5 24B at about 14 tokens per second, the same speed as stock.','Gives the same output as stock llama.cpp for the same weights.','Keeps a public notebook of what worked and what did not.'],
 images=[],bars=[('hot-experts, best run',32.5),('hot-experts, 3-run test',30.5),('Stock llama.cpp',26.0)],repo='hot-experts',note=''),
dict(slug='zimma',name='Zimma',line='One shared record for an emergency, from the caller to the hospital.',stack='TypeScript, React Native, Fastify, PostgreSQL',
 facts=[('2nd','prize at HackX LUMS 2026'),('130','Lahore hospitals and clinics on the demo map')],
 what='Responders rarely share one record, and hospitals often hear about a patient late. Zimma shows the same live emergency to the control room, ambulance, hospital and family.',
 points=['Detects a possible crash or fall and gives the person time to cancel.','Lets only one ambulance and one hospital claim a case.','Shows a medical card to responders.','Staff screens work in English and Urdu.'],
 images=[('zimma.mp4','From the launch film. The people and hospital data are invented.'),('zimma-control.webp','The control room map with made-up emergencies in Lahore'),('zimma-phone.webp','The phone app: help button, protection and medical card')],repo='zimma',note='Hackathon prototype, not connected to any emergency service. In a real emergency in Pakistan, call 1122.'),
dict(slug='lab-report-studio',name='Lab Report Studio',line='Runs lab code and builds the formatted report from real results.',stack='Python, FastAPI, Docker, Chrome Extension',
 facts=[('30 → 5','minutes of formatting and writing per report'),('30+','classmates have used it')],
 what='Lab reports take longer to format than to work through. Lab Report Studio runs the code, captures the output and plots, and builds a Word file and PDF in the university format.',
 points=['Runs Python in Jupyter and other languages in Docker.','Takes every number from a real run and checks it before export.','Its companion extension, AMS Sync, downloads course material from the student portal.','Works on macOS and Windows.'],
 images=[('lab-hero.webp','A physics report built by the app from demo readings'),('lab-review.webp','The checks each report goes through before export'),('lab-asm.webp','The built-in assembly lab with registers and flags')],repo='lab-report-studio-showcase',note='The source is private.'),
dict(slug='devfest-check-in',name='DevFest Check-in',line='QR check-in that keeps working when the venue Wi-Fi does not.',stack='Rust, Cloudflare Workers, SQLite, PWA',
 facts=[('1,056','guest badges made'),('Offline','scans are saved, then synced')],
 what='Built for DevFest Cloud Lahore 2026. Door staff scan a badge with their own phone and see at once whether the guest is new, a VIP or already inside.',
 points=['Saves each scan on the phone first and syncs it later.','Flags a badge used twice, even at different gates, once the phones are online.','Puts only a pass ID in the QR code, with no personal details.','Gives organisers live counts and a CSV export.'],
 images=[('devfest.webp','Three scan results with test guests: checked in, VIP and already entered')],repo='devfest-check-in-showcase',note='The source is private to protect the event\'s guest data.'),
dict(slug='gpio-planner',name='GPIO Planner MCP',line='Plans ESP32 and Arduino wiring, and explains every pin choice.',stack='Python, MCP, ngspice',
 facts=[('MCP','works inside an AI assistant'),('Local','builds and simulation')],
 what='Picking the wrong pin on a microcontroller can stop it from starting. GPIO Planner checks the board\'s limits and produces a matching diagram and firmware.',
 points=['Avoids boot, flash and conflicting pins.','Draws the wiring diagram and writes the Arduino code from one plan.','Simulates the circuit before anything is built.','Asks for approval before it uploads to a board.'],
 images=[('gpio-pins.svg','The pins GPIO Planner chose for an ESP32 with five parts, redrawn from its plan. Power and ground are not shown.'),('gpio-wiring.svg','A wiring diagram made by GPIO Planner for an ESP32'),],repo='gpio-planner-mcp',note=''),
dict(slug='usb-sanitizer',name='USB Sanitizer',line='A Raspberry Pi station that scans a USB drive and copies over cleaned files.',stack='Python, Flask, ClamAV, YARA, Raspberry Pi 4',
 facts=[('2','drives: one untrusted, one clean'),('3','kinds of malware check')],
 what='Plug in an unknown drive and a clean one. The station scans every file, removes active content from documents and copies over what passes.',
 points=['Scans with ClamAV, YARA rules and its own Linux checks.','Rebuilds documents without scripts or macros.','Blocks programs from being copied.','Shows progress on a web page, a small screen and status lights.'],
 images=[('usb.webp','The web page after a scan, showing the built-in demo data')],repo='usb-sanitizer',note=''),
dict(slug='esp32-arcade',name='ESP32 Arcade',line='A handheld console with six two-player games.',stack='C++, ESP32, ESP-NOW, SDL2',
 facts=[('6','two-player games'),('2','consoles pair with no router')],
 what='A small console built from an ESP32, a 2.4 inch screen, two joysticks and a speaker. Two consoles can pair and play together.',
 points=['Pairs two consoles directly over ESP-NOW.','Plays its own sound effects from a small built-in synthesiser.','Runs the same firmware in a desktop window for testing.','Fits in about 32 KB of memory while playing.'],
 images=[('arcade.mp4','All six games, recorded from the real firmware running on a computer')],repo='esp32-arcade',note=''),
dict(slug='laser-link',name='Laser Link',line='Sends music, text and Morse code through the air on a laser beam.',stack='C++, ESP32, analog electronics',
 facts=[('650 nm','red laser'),('500','baud text link')],
 what='A physics project in free-space optical communication. One ESP32 changes the brightness of a laser, and a light sensor on the other side turns it back into sound or text.',
 points=['Plays a song from a phone over the beam.','Sends text as light pulses and measures the error rate.','Shows signal strength and error charts on a web page.','Uses a lens and filter to block room light.'],
 images=[('laser.webp','The receiver page with simulated signal data')],repo='laser-link-showcase',note='The source is not public yet.'),
dict(slug='robots',name='Drone and robots',line='An ESP32 quadcopter, a mapping car and line followers.',stack='ESP32, Arduino, Raspberry Pi, C++',
 facts=[('Drone','with my own motor driver board'),('SLAM','car that maps as it drives')],
 what='Robots I built and now use as live demonstrations when I teach robotics.',
 points=['The drone runs open-source flight firmware, with build fixes I made for it.','The drone\'s motors run from my own driver board.','The mapping car tracks its position in the map it is making.','Line followers and competition robots for the World Robot Olympiad.'],
 images=[('drone.svg','Illustration of the quadcopter layout')],repo=None,note=''),
dict(slug='carryover',name='Carryover',line='A private, searchable archive of your AI chats.',stack='TypeScript, SQLite, MCP, browser extension',
 facts=[('Local','chats stay on your computer'),('MCP','other AI tools can search it')],
 what='Useful answers get lost across chat apps and accounts. Carryover saves them on your computer, and can hand a chat to another account with its context.',
 points=['Saves chats from Claude Code, Codex and the browser.','Searches everything in one place.','Carries over the goal and the current step.','Removes the keys and passwords it recognises before saving.'],
 images=[('carryover.webp','The library, with made-up chats')],repo='carryover',note=''),
]
def page(title,desc,body,root=''):
    return f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{h(title)}</title><meta name="description" content="{h(desc)}"><meta property="og:title" content="{h(title)}"><meta property="og:description" content="{h(desc)}">
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='7' fill='%2318181b'/><text x='16' y='22' font-family='Arial' font-size='17' font-weight='700' fill='white' text-anchor='middle'>H</text></svg>">
<link rel="stylesheet" href="{root}style.css"></head><body>
<header class="top"><div class="wrap"><a class="brand" href="{root or './'}">Muhammad Haris</a><nav><a href="{root or './'}#projects">Projects</a><a href="https://github.com/Harris-py">GitHub</a><a href="mailto:m.haris2124@gmail.com">Email</a></nav></div></header>
<main class="wrap">{body}</main>
<footer class="wrap"><span>Muhammad Haris, Lahore</span><a href="mailto:m.haris2124@gmail.com">m.haris2124@gmail.com</a></footer>
<script src="{root}site.js" defer></script></body></html>'''
def race():
    rows=''.join(f'<div class="lane {c}"><p><span>{n}</span><b><output data-rate="{v}">{v}</output> tokens/s</b></p><div class="track"><i data-rate="{v}" style="width:{v/30.5*100:.1f}%"></i></div></div>' for n,v,c in(('hot-experts',30.5,'own'),('Stock llama.cpp, best setup',26.0,'')))
    return f'<div class="race"><h4>Same model, same laptop</h4>{rows}<small>LFM2 8B on a 4 GB graphics card. hot-experts is the average of 3 runs.</small></div>'
def media(f,alt,root='',card=False):
    if f.endswith('.mp4'):
        n=f[:-4]; return f'<div class="vid"><video muted loop playsinline preload="none" poster="{root}img/post-{n}.webp" aria-label="{h(alt)}"><source src="{root}media/{f}" type="video/mp4"></video><button class="pp" type="button" aria-label="Pause or play this video"></button></div>'
    return f'<img src="{root}img/{f}" alt="{"" if card else h(alt)}" loading="lazy">'
def visual(p): return media(*p['images'][0],card=True) if p['images'] else race()
CAP={'emu8086-lab-studio':'Stepping through a 32-bit program in the released app.','oncovariant':'Every model scored on the same 800 test cases.','zimma':'Hackathon prototype. The people and hospital data in the film are invented.','switchboard':'One agent reaches its limit and the other carries on.','lab-report-studio':'Demo report with made-up readings.','devfest-check-in':'Shown with test guests.','usb-sanitizer':'Shown with demo data.','laser-link':'Shown with simulated signal data.','esp32-arcade':'Recorded from the firmware running on a computer.','robots':'Illustration, not a photo.','carryover':'Shown with made-up chats.'}
F=['emu8086-lab-studio','oncovariant','zimma','switchboard']
by={p['slug']:p for p in PROJECTS}
def feat(p):
    fx=''.join(f'<div><dt>{h(b)}</dt><dd>{h(a)}</dd></div>' for a,b in p['facts'])
    return f'<article class="feat"><div class="ft"><div><h3><a href="projects/{p["slug"]}.html">{h(p["name"])}</a></h3><p>{h(p["line"])}</p></div><dl>{fx}</dl></div><div class="stage">{visual(p)}</div><p class="cap">{h(CAP.get(p["slug"],""))} <a href="projects/{p["slug"]}.html">Read more</a></p></article>'
def card(p,w=''): return f'<article class="card {w}"><div class="vis">{visual(p)}</div><div class="cb"><h3><a href="projects/{p["slug"]}.html">{h(p["name"])}</a></h3><p>{h(p["line"])}</p><small>{h(p["stack"])}</small><p class="cap">{h(CAP.get(p["slug"],""))} <a href="projects/{p["slug"]}.html" aria-label="Read more about {h(p["name"])}">Read more</a></p></div></article>'
feats=''.join(feat(by[x]) for x in F)
cards=''.join(card(p,'wide' if p['slug']=='hot-experts' else '') for p in PROJECTS if p['slug'] not in F)
Path('index.html').write_text(page('Muhammad Haris | AI student and builder, Lahore','AI student at NIIT Lahore who builds desktop tools, AI systems and robots.',f'''
<section class="hero"><h1>About 200 students do their assembly labs in software I wrote.</h1>
<p>I am Muhammad Haris, an Artificial Intelligence student at NIIT in Lahore. I build desktop tools, AI systems and robots, and I am looking for an internship.</p>
<div class="btns"><a class="btn" href="mailto:m.haris2124@gmail.com">Email me</a><a class="btn alt" href="https://github.com/Harris-py">See my GitHub</a></div></section>
<section id="projects"><h2 class="sr">Main projects</h2>{feats}</section>
<section class="exp"><h2 class="more">Experience</h2><dl>
<div><dt>Robotics Instructor, NASTP</dt><dd>I teach Arduino, Raspberry Pi, sensors and motor control through hands-on builds.</dd><dd class="d">July 2026 to now</dd></div>
<div><dt>Robotics Head, NIIT Robotics Society</dt><dd>I started daily robotics classes and led workshops and World Robot Olympiad preparation.</dd><dd class="d">2025 to 2026</dd></div>
<div><dt>Second prize, HackX LUMS</dt><dd>For Zimma, the emergency response prototype.</dd><dd class="d">2026</dd></div></dl></section>
<section><h2 class="more">More projects</h2><div class="grid">{cards}</div></section>'''))
for i,p in enumerate(PROJECTS):
    n=PROJECTS[(i+1)%len(PROJECTS)]
    figs=''.join(f'<figure>{media(f,a,"../")}<figcaption>{h(a)}</figcaption></figure>' for f,a in p['images'])
    first,rest=(figs.split('</figure>',1)+[''])[:2] if figs else ('',''); first=first+'</figure>' if first else f'<div class="panel">{race()}</div>'
    sc=(p['repo'] or '').endswith('-showcase')
    btn=f'<a class="btn" href="{GH}{p["repo"]}">{"Pictures on GitHub" if sc else "View the code"}</a>'+(f'<span class="pn">{h(p["note"])}</span>' if sc else '') if p['repo'] else ''
    Path(f'projects/{p["slug"]}.html').write_text(page(f'{p["name"]} | Muhammad Haris',p['line'],f'''
<article class="proj"><a class="back" href="../#projects">All projects</a><h1>{h(p["name"])}</h1><p class="lead">{h(p["line"])}</p>{'<div class="btns">'+btn+'</div>' if btn else ''}
<div class="lead-media">{first}</div>
<dl class="facts">{''.join(f'<div><dt>{h(b)}</dt><dd>{h(a)}</dd></div>' for a,b in p['facts'])}</dl>
<div class="cols"><section><h2>Why I built it</h2><p>{h(p["what"])}</p></section><section><h2>What it does</h2><ul>{''.join(f'<li>{h(x)}</li>' for x in p['points'])}</ul></section></div>
{rest}<p class="meta"><b>Built with</b> {h(p["stack"])}</p>{f'<p class="note">{h(p["note"])}</p>' if p['note'] and not sc else ''}
<a class="next" href="{n["slug"]}.html"><span>Next project</span><b>{h(n["name"])}</b></a></article>''','../'))
print(len(PROJECTS),'project pages')
