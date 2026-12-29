// The opening: thousands of lit balls that build HARIS, then turn into a shape for each project as you scroll.
// Plain WebGL2, no libraries. Without WebGL2 the page stays a normal page; with reduced motion HARIS is drawn once.
(() => {
const cv = document.getElementById('balls'), gl = cv && cv.getContext('webgl2', {antialias: true, alpha: false, powerPreference: 'high-performance'})
if (!gl) { document.documentElement.classList.add('nogl'); return }
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, root = document.documentElement
const small = innerWidth < 800, FEW = small ? 5000 : 11000, N = small ? 9000 : 17000, hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), TAU = Math.PI * 2
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = x => (x = clamp(x), x * x * (3 - 2 * x)), mix = (a, b, x) => a + (b - a) * x

// ---------- shapes: each builder gets a ball spacing and returns [x, y, z, colour, flag] ----------
const letters = (word, w, h) => { // reads where the letters are from normal text
  const c = document.createElement('canvas'), k = 900 / w; c.width = 900; c.height = Math.ceil(h * k)
  const x = c.getContext('2d', {willReadFrequently: true}); let f = 400
  x.font = `700 ${f}px Instrument`; const m = x.measureText(word); f *= Math.min(900 / m.width, c.height / (m.actualBoundingBoxAscent)) * .985
  x.font = `700 ${f}px Instrument`; x.textAlign = 'center'; const a = x.measureText(word).actualBoundingBoxAscent; x.fillText(word, 450, c.height / 2 + a / 2)
  const d = x.getImageData(0, 0, c.width, c.height).data
  return (px, py) => { const i = Math.floor((px / w + .5) * c.width), j = Math.floor((.5 - py / h) * c.height); return i >= 0 && j >= 0 && i < c.width && j < c.height && d[(j * c.width + i) * 4 + 3] > 120 }
}
const box = (o, cx, cy, cz, w, h, d, s, col, flag = 1) => { // balls on the surface of a box
  const nx = Math.max(1, Math.round(w / s)), ny = Math.max(1, Math.round(h / s)), nz = Math.max(1, Math.round(d / s))
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) for (let k = 0; k <= nz; k++)
    if (!i || !j || !k || i === nx || j === ny || k === nz) { const x = (i / nx - .5) * w, y = (j / ny - .5) * h; o.push([cx + x, cy + y, cz + (k / nz - .5) * d, typeof col === 'function' ? col(x, y, k === nz) : col, flag]) }
}
const ball = (o, cx, cy, cz, R, s, col, at = () => 1) => {
  const n = Math.round(4 * Math.PI * R * R / (s * s) * 1.05)
  for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - y * y), a = i * 2.399963, d = [Math.cos(a) * r, y, Math.sin(a) * r], q = R * at(...d); o.push([cx + d[0] * q, cy + d[1] * q, cz + d[2] * q, col, 1]) }
}
const shapes = {
  haris: aspect => { const w = Math.min(aspect * (aspect < 1 ? 1.84 : 1.74), 3.4), h = w * .3, hit = letters('HARIS', w, h)
    return s => { const o = []; for (let l = -3; l <= 3; l++) { let row = 0; for (let y = -h / 2; y < h / 2; y += s * .866, row++) for (let x = -w / 2 + (row % 2 + (l & 1)) * s / 2; x < w / 2; x += s) if (hit(x, y)) o.push([x, y, l * s * .82, [255, 60, 40], 0]) } return o }; },
  phone: () => { // the Zimma app; its screen has the shape of the film, so it can turn into the film's frame
    const c = document.createElement('canvas'), w = .95, h = 1.689, b = .07; c.width = 380; c.height = 676; const x = c.getContext('2d', {willReadFrequently: true})
    x.fillStyle = '#0b0b0d'; x.fillRect(0, 0, 380, 676); x.textAlign = 'center'; const say = (t, y, f, col) => { x.fillStyle = col; x.font = `700 ${f}px Instrument`; x.fillText(t, 190, y) }, btn = (y, col) => { x.fillStyle = col; x.beginPath(); x.roundRect(28, y, 324, 92, 26); x.fill() }
    say('ZIMMA', 84, 50, '#ff4a36'); say('Are you OK?', 178, 58, '#ffffff'); say('24', 366, 206, '#ffffff'); btn(432, '#1fa04b'); btn(546, '#46464d'); say("I'm OK", 495, 50, '#ffffff'); say('Send help', 609, 50, '#ffffff')
    const d = x.getImageData(0, 0, 380, 676).data, W = w + b * 2, H = h + b * 2, R = .17
    return s => { const o = [], nx = Math.round(W / s), ny = Math.round(H / s); for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) { const px = (i / nx - .5) * W, py = (j / ny - .5) * H, qx = Math.max(0, Math.abs(px) - W / 2 + R), qy = Math.max(0, Math.abs(py) - H / 2 + R), e = Math.hypot(qx, qy); if (e > R) continue
        const inside = Math.abs(px) < w / 2 && Math.abs(py) < h / 2, k = (Math.min(675, Math.floor((.5 - py / h) * 676)) * 380 + Math.min(379, Math.floor((px / w + .5) * 380))) * 4; o.push([px, py, 0, inside ? [d[k], d[k + 1], d[k + 2]] : hex('#24242a'), 1])
        const rim = Math.min(W / 2 - Math.abs(px), H / 2 - Math.abs(py)) < s * .9 || e > R - s * 1.1; if (rim) for (let z = 1; z < 9; z++) o.push([px, py, -z * s, hex(z > 1 && z < 8 ? '#a9a9b4' : '#5a5a64'), 1]) } return o } },
  chip: () => { const hit = letters('8086', 1.35, .46), body = hex('#070d33'), ink = hex('#ffffff')
    return s => { const o = []; box(o, 0, 0, 0, 1.9, .98, .24, s, (x, y, top) => top && hit(x, y) ? ink : top && Math.hypot(x + .95, y) < .12 ? hex('#4d6bff') : body)
      for (let i = 0; i < 10; i++) for (const q of [-1, 1]) { box(o, -.81 + i * .18, q * .57, 0, .08, .14, .05, s, hex('#c9d4ff')); box(o, -.81 + i * .18, q * .63, -.13, .08, .04, .22, s, hex('#c9d4ff')) } return o } },
  team: () => { // the hub, with one app tile for each agent
    const c = document.createElement('canvas'); c.width = 768; c.height = 96; const x = c.getContext('2d', {willReadFrequently: true}); x.drawImage(icons, 0, 0); const d = x.getImageData(0, 0, 768, 96).data, Q = .47, R = .12
    return s => { const o = [], n = Math.round(Q / s); ball(o, 0, 0, 0, .25, s * 2, hex('#17171a')); o.forEach(p => p[5] = 2)
      for (let t = 0; t < 8; t++) { const a = Math.PI / 2 + .39 - t / 8 * TAU, cx = Math.cos(a) * .96, cy = Math.sin(a) * .96, cz = t % 2 ? .1 : -.1
        for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { const px = (i / n - .5) * Q, py = (j / n - .5) * Q, e = Math.hypot(Math.max(0, Math.abs(px) - Q / 2 + R), Math.max(0, Math.abs(py) - Q / 2 + R)); if (e > R) continue
          const k = (Math.min(95, Math.floor((.5 - py / Q) * 96)) * 768 + t * 96 + Math.min(95, Math.floor((px / Q + .5) * 96))) * 4, col = [d[k], d[k + 1], d[k + 2]]; o.push([cx + px, cy + py, cz, col, 1])
          if (Math.min(Q / 2 - Math.abs(px), Q / 2 - Math.abs(py)) < s * .9 || e > R - s * 1.1) for (let z = 1; z < 6; z++) o.push([cx + px, cy + py, cz - z * s, hex(t === 4 ? '#0b7d61' : '#c9c6bb'), 1]) }
        const m = Math.round(.5 / s / 1.5); for (let k = 0; k < m; k++) { const q = .25 + k / m * .52; o.push([cx * q / .96, cy * q / .96, cz * q - .04, hex('#77746b'), 1, 1.5]) } } return o } },
  cubes: () => { const hot = new Set([3, 14, 22, 27, 31, 47, 51, 60, 63]); return s => { const o = []; for (let i = 0; i < 64; i++) box(o, (i % 4 - 1.5) * .43, ((i >> 2) % 4 - 1.5) * .43, ((i >> 4) - 1.5) * .43, .27, .27, .27, s, hex(hot.has(i) ? '#fff2a8' : '#34120a'), hot.has(i) ? .5 : 1); return o } },
  dna: () => s => { const o = [], L = 2.5, turns = 2.1, R = .43, tube = .085, c = [hex('#5b2fd0'), hex('#a26bf2')]
    const arc = Math.hypot(L, TAU * turns * R), rings = Math.round(arc / s), per = Math.round(TAU * tube / s)
    for (let q = 0; q < 2; q++) for (let i = 0; i <= rings; i++) { const v = i / rings, a = v * TAU * turns + q * 2.5, n = [Math.cos(a), 0, Math.sin(a)], tx = -Math.sin(a) * TAU * turns * R / arc, ty = L / arc, tz = Math.cos(a) * TAU * turns * R / arc, b = [n[1] * tz - n[2] * ty, n[2] * tx - n[0] * tz, n[0] * ty - n[1] * tx]
      for (let k = 0; k < per; k++) { const g = (k + i % 2 / 2) / per * TAU, u = Math.cos(g) * tube, w = Math.sin(g) * tube; o.push([n[0] * (R + u) + b[0] * w, (v - .5) * L + b[1] * w, n[2] * (R + u) + b[2] * w, c[q], 1]) } }
    for (let i = 0; i < 22; i++) { const v = (i + .5) / 22, a = v * TAU * turns, p = [Math.cos(a) * R, Math.sin(a) * R], q = [Math.cos(a + 2.5) * R, Math.sin(a + 2.5) * R], n = Math.round(R * 1.9 / s)
      for (let k = 1; k < n; k++) for (let e = 0; e < 5; e++) { const g = e / 5 * TAU, m = k / n; o.push([mix(p[0], q[0], m), (v - .5) * L + Math.cos(g) * .03, mix(p[1], q[1], m) + Math.sin(g) * .03, hex((m < .5) === (i % 3 > 0) ? '#f0357f' : '#4f8df7'), 1]) } }
    return o },
}
const make = (build, most = FEW) => { // finds the spacing that uses about N balls
  let a = .008, b = .2; for (let i = 0; i < 11; i++) { const m = (a + b) / 2; build(m).length > most ? a = m : b = m }
  const o = build(b), n = o.length, r = b * (most > FEW ? .84 : .66); o.forEach(p => p.key = p[0] + (Math.random() - .5) * .35); while (o.length < N) { const p = o[Math.random() * n | 0].slice(); p.key = p[0]; o.push(p) }
  o.length = N; o.sort((p, q) => p.key - q.key) // left to right, so a change sweeps across the screen
  const P = new Float32Array(N * 4), C = new Uint8Array(N * 4); o.forEach((p, i) => { P.set([p[0], p[1], p[2], r * (p[5] || 1)], i * 4); C.set([...p[3], p[4] * 255], i * 4) })
  const pb = gl.createBuffer(), cb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, pb); gl.bufferData(gl.ARRAY_BUFFER, P, gl.STATIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, cb); gl.bufferData(gl.ARRAY_BUFFER, C, gl.STATIC_DRAW); return {pb, cb}
}

// ---------- shaders ----------
const program = (vs, fs, names) => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([t, src]) => { const s = gl.createShader(t); gl.shaderSource(s, '#version 300 es\nprecision highp float;\n' + src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s) })
  names.forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n) } return {p, u} }
const back = program(`out vec2 q;uniform float asp;void main(){vec2 v=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);q=v*vec2(asp,1.);gl_Position=vec4(v,0.,1.);}`,
`in vec2 q;out vec4 o;uniform vec3 A,B;uniform float w,time,asp;
void main(){float a=atan(q.y,q.x),R=w*1.25*length(vec2(asp,1.));
float wave=(.10*sin(a*3.+time*.9)+.06*sin(a*7.-time*1.3)+.03*sin(a*13.+time*2.))*sin(3.1416*w);
float m=1.-smoothstep(-.004,.004,length(q)-R-wave*(.5+R));if(w<=0.)m=0.;if(w>=1.)m=1.;
vec3 c=mix(A,B,m);c+=(dot(c,vec3(.33))<.06?.05:.07)*vec3(1.)*(.55-.45*length(q-vec2(.3*asp,.35)))*(.4+c);
c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5)-.5)/255.;o=vec4(c,1.);}`, [])
const dots = program(`in vec4 a,b,ca,cb,rnd;out vec3 col;out float hot;out float dep;out float rad;
uniform mat3 MA,MB;uniform vec4 oa,ob;uniform float t,halo,time,asp,H,intro,stream,rip;uniform vec2 mouse,rc;uniform float still;
vec3 band(float x){x=fract(x)*5.;vec3 c[6]=vec3[6](vec3(1.,.16,.11),vec3(1.,.42,.05),vec3(1.,.78,.12),vec3(1.,.27,.5),vec3(.5,.33,1.),vec3(1.,.16,.11));int i=int(x);return mix(c[i],c[i+1],smoothstep(0.,1.,fract(x)));}
vec3 pick(vec4 c,vec3 p){return c.a<.2?band(p.x*.17-time*.07+p.y*.12+.1):c.rgb;}
void main(){
 float ord=float(gl_VertexID)/${N}.,k=smoothstep(0.,1.,clamp(t*1.7-.7*(ord*.75+rnd.x*.25),0.,1.)),arc=sin(k*3.14159);
 vec3 pa=MA*(a.xyz*oa.w)+oa.xyz,pb=MB*(b.xyz*ob.w)+ob.xyz,p=mix(pa,pb,k);float r=mix(a.w*oa.w,b.w*ob.w,k);
 vec3 dir=normalize(rnd.xyz-.5);float an=arc*(1.1+rnd.y);mat2 tw=mat2(cos(an),sin(an),-sin(an),cos(an));p.xz=mix(p.xz,tw*p.xz,.6);
 p+=arc*(dir*.34+.16*vec3(sin(p.y*5.+time),cos(p.x*4.+time*1.1),sin(p.x*3.)));
 float e=1.-pow(1.-clamp(intro*1.5-.5*rnd.w,0.,1.),4.);float sp=(1.-e)*(5.+rnd.z*3.);p=mix(vec3(cos(sp+rnd.x*6.28)*2.4*asp*(.4+rnd.y),sin(sp+rnd.x*6.28)*2.2*(.4+rnd.y),rnd.z*5.-1.5),p,e);
 p.z+=.045*sin(p.x*2.6-time*1.5)*(1.-halo)*(1.-still);
 float h=smoothstep(0.,1.,clamp(halo*1.6-.6*rnd.x,0.,1.));
 vec3 f=vec3((rnd.x*2.-1.)*asp*1.25,fract(rnd.y+stream*(.25+rnd.z*.5)+time*.012)*3.-1.5,rnd.z*3.2-1.7);
 p=mix(p,f,h);r*=mix(1.,rnd.w>.93?1.6+2.4*fract(rnd.w*97.):0.,h);
 float w=(6.-p.z)/6.;vec2 s=p.xy/w,d=s-mouse;float g=dot(d,d);vec2 push=d/(sqrt(g)+.01)*exp(-g*16.)*.17;s+=push;p.z+=length(push)*1.5;
 vec2 q=s-rc;float l=length(q),ring=exp(-pow((l-rip*2.2)*7.,2.))*exp(-rip*1.6);s+=q/(l+.01)*ring*.16;
 gl_Position=vec4(s.x/asp,s.y,-p.z*.12,1.);gl_PointSize=r*H/w;rad=r*.06;if(r*H<.4)gl_Position=vec4(3.);
 col=mix(pick(ca,pa),pick(cb,pb),k);float fl=mix(1.-step(.3,abs(ca.a-.5)),1.-step(.3,abs(cb.a-.5)),k);hot=fl*(.6+.4*sin(time*3.+p.x*5.+p.y*3.))+ring*.8;dep=mix(smoothstep(-.9,.5,p.z),smoothstep(-.35,.12,p.z),(1.-k)*step(ca.a,.2));}`,
`in vec3 col;in float hot;in float dep;in float rad;out vec4 o;
void main(){vec2 c=gl_PointCoord*2.-1.;float r2=dot(c,c);if(r2>1.)discard;vec3 n=vec3(c.x,-c.y,sqrt(1.-r2)),L=normalize(vec3(-.45,.75,.62));
 float d=max(dot(n,L),0.),s=pow(max(dot(reflect(-L,n),vec3(0,0,1)),0.),38.),fr=pow(1.-n.z,3.);
 vec3 k=col*col;vec3 x=k*(.3+1.05*d)*mix(.42,1.12,dep)+vec3(1.)*s*.5+mix(k,vec3(1.),.35)*fr*.16*max(n.y+.4,0.);x+=k*hot*.35;
 gl_FragDepth=gl_FragCoord.z-n.z*rad;float w=fwidth(sqrt(r2));o=vec4(sqrt(x),1.-smoothstep(1.-w*1.4,1.,sqrt(r2)));}`, ['a', 'b', 'ca', 'cb', 'rnd'])
const R4 = new Float32Array(N * 4).map(Math.random), rb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, rb); gl.bufferData(gl.ARRAY_BUFFER, R4, gl.STATIC_DRAW)

// ---------- where each shape sits ----------
const rot = (yaw, pitch, roll, spin = 0) => { const m = (a, b) => { const o = []; for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) o.push(a[r] * b[c * 3] + a[r + 3] * b[c * 3 + 1] + a[r + 6] * b[c * 3 + 2]); return o }
  const Y = a => [Math.cos(a), 0, -Math.sin(a), 0, 1, 0, Math.sin(a), 0, Math.cos(a)], X = a => [1, 0, 0, 0, Math.cos(a), Math.sin(a), 0, -Math.sin(a), Math.cos(a)], Z = a => [Math.cos(a), Math.sin(a), 0, -Math.sin(a), Math.cos(a), 0, 0, 0, 1]
  return m(X(pitch), m(Y(yaw), m(Z(roll), Y(spin)))) }
const order = ['haris', 'phone', 'chip', 'team', 'cubes', 'dna']
const pose = (i, T, turn) => { const wide = asp > 1, S = Math.min(.84, asp * .84), ox = wide ? asp * .42 : 0, oy = wide ? .06 : .34, mx = eye[0] * .28, my = -eye[1] * .2
  if (!i) return [rot(Math.sin(T * .5) * .3 + mx * 1.2, Math.sin(T * .37) * .1 - .1 + my, 0), [0, wide ? .2 : .3, 0, 1]]
  if (i === 1) { const k = dock.k, z = mix(wide ? S * 1.02 : S * 1.25, dock.s, k), sway = 1 - k // turns on its side and lands around the film
    return [rot((Math.sin(T * .6) * .3 - .3 + mx * 1.3 + turn * .5) * sway, (Math.sin(T * .45) * .08 + my) * sway, mix(.07, -Math.PI / 2, k)), [mix(ox, 0, k), mix(oy, dock.y, k), 0, z]] }
  if (i === 2) return [rot(Math.sin(T * .45) * .28 - .35 + mx + turn * .6, -.55 + my, .12), [ox, oy, 0, S * .98]]
  if (i === 3) return [rot(Math.sin(T * .5) * .34 + mx, Math.sin(T * .4) * .1 - .06 + my, Math.sin(T * .33) * .07 + turn * .25), [wide ? asp * .48 : 0, wide ? .14 : oy, 0, wide ? S * .76 : S * .96]]
  if (i === 4) return [rot(.7 + T * .16 + mx + turn, .5 + my, 0), [ox, oy, 0, S * .74]]
  return [rot(mx, my, -.38, T * .55 + turn * 2.4), [ox, oy, 0, S * .8]] }

// ---------- scroll story ----------
let W, H, dpr, asp, S = [], builtFor = 0
const eye = [0, 0], want = [0, 0], M = [9, 9], Mw = [9, 9], secs = [...document.querySelectorAll('.proj')], hero = document.querySelector('.hero')
const rgb = h => hex(h).map(v => v / 255), INK = '#070707', bgs = [INK, ...secs.map(s => s.style.getPropertyValue('--bg').trim())], fgs = ['#f6f4ef', ...secs.map(s => s.style.getPropertyValue('--fg').trim())]
let quality = 2
const size = () => { dpr = Math.min(devicePixelRatio, quality); W = cv.clientWidth; H = cv.clientHeight; asp = W / H; const w = Math.round(W * dpr), h = Math.round(H * dpr); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h }
  if (Math.abs(asp - builtFor) > .02) { if (S[0]) { gl.deleteBuffer(S[0].pb); gl.deleteBuffer(S[0].cb) } S[0] = make(shapes.haris(asp)); builtFor = asp } }
const top = e => { let y = 0; for (; e; e = e.offsetParent) y += e.offsetTop; return y }
let marks = [], frame = {}
const dock = {k: 0, y: 0, s: 1}
const measure = () => { marks = secs.map(s => { const r = s.querySelector('.reel'); return {a: top(s), r: top(r), e: top(r) + r.offsetHeight} }); const f = secs[0].querySelector('.in'); frame = {w: f.offsetWidth, h: f.offsetHeight, top: parseFloat(getComputedStyle(f).top) || 0} }
const where = y => { const v = innerHeight; let from = 0, t = 0, halo = 0, wipe = 0, turn = 0 // which two shapes, how far between them, how scattered
  const m0 = marks[0]; if (y < m0.a - v * .02) { t = clamp((y - v * .12) / (m0.a - v * .5)); return {from: 0, t, halo, wipe: ease(clamp((t - .25) / .6)), turn: 0} }
  for (let i = 0; i < marks.length; i++) { const m = marks[i], land = i === 0; if (y >= m.e - v * .05 && i < marks.length - 1) continue; from = i + 1; const span = m.e - v - m.r, out = land ? ease((y - m.r - span * .3) / (span * .4)) : ease((y - (m.r - v)) / (v * .8)), mid = clamp((y - m.r - span * (land ? .35 : .1)) / (span * (land ? .6 : .75))), back = i < marks.length - 1 ? ease((y - (m.e - v * .92)) / (v * .8)) : 0
    t = mid; halo = out * (1 - back); wipe = ease(mid); turn = clamp((y - m.a + v) / (m.r - m.a + v)) - .5; break }
  return {from, t, halo, wipe, turn} }
let sy = scrollY, vel = 0, t0 = 0, last = 0, slow = 0, rip = 9, rc = [0, 0], shown = -1
const bind = (loc, buf, type, norm) => { gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 4, type, norm, 0, 0) }
const draw = (T, intro, s) => { const A = S[s.from], end = s.from >= order.length - 1, B = S[end ? s.from : s.from + 1] || A
  gl.viewport(0, 0, cv.width, cv.height); gl.disable(gl.DEPTH_TEST); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.useProgram(back.p); for (let i = 0; i < 5; i++) gl.disableVertexAttribArray(i)
  gl.uniform3fv(back.u.A, rgb(bgs[s.from])); gl.uniform3fv(back.u.B, rgb(end ? INK : bgs[s.from + 1])); gl.uniform1f(back.u.w, s.wipe); gl.uniform1f(back.u.time, T); gl.uniform1f(back.u.asp, asp); gl.drawArrays(gl.TRIANGLES, 0, 3)
  gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.useProgram(dots.p)
  bind(0, A.pb, gl.FLOAT, false); bind(1, B.pb, gl.FLOAT, false); bind(2, A.cb, gl.UNSIGNED_BYTE, true); bind(3, B.cb, gl.UNSIGNED_BYTE, true); bind(4, rb, gl.FLOAT, false)
  const [ma, oa] = pose(s.from, T, s.turn), [mb, ob] = pose(end ? s.from : s.from + 1, T, s.from ? -.5 : -.5), u = dots.u
  gl.uniformMatrix3fv(u.MA, false, ma); gl.uniformMatrix3fv(u.MB, false, mb); gl.uniform4fv(u.oa, oa); gl.uniform4fv(u.ob, ob)
  gl.uniform1f(u.t, end ? 0 : s.t); gl.uniform1f(u.halo, s.halo); gl.uniform1f(u.still, s.from === 1 ? dock.k : 0); gl.uniform1f(u.time, T); gl.uniform1f(u.asp, asp); gl.uniform1f(u.H, cv.height); gl.uniform1f(u.intro, intro); gl.uniform1f(u.stream, sy / innerHeight * .5); gl.uniform1f(u.rip, rip); gl.uniform2fv(u.mouse, M); gl.uniform2fv(u.rc, rc)
  gl.drawArrays(gl.POINTS, 0, N) }
const nav = document.querySelector('.dots'), links = nav ? [...nav.children] : [], say = document.querySelector('.say')
const page = (y, s) => { const v = innerHeight, i = s.t > .5 && s.from < secs.length ? s.from + 1 : s.from
  if (i !== shown) { shown = i; root.style.setProperty('--now', fgs[i]); links.forEach((l, k) => l.toggleAttribute('aria-current', k === i)); sound.note(i) }
  say.style.opacity = 1 - clamp((y - v * .15) / (v * .35)); say.style.transform = `translateY(${-clamp(y / v) * 60}px)`; say.style.pointerEvents = y > v * .4 ? 'none' : ''
  root.classList.toggle('past', y > marks[marks.length - 1].e - v * .5)
  if (secs[0]._k !== dock.k) { secs[0]._k = dock.k; secs[0].querySelector('.pin').style.opacity = clamp(1 - dock.k * 3) }
  secs.forEach((e, k) => { const d = clamp((y - marks[k].a + v * .62) / (v * .72)); if (e._d !== d) { e._d = d; e.style.setProperty('--d', d.toFixed(3)); e.style.setProperty('--f', ease((d - .62) / .3).toFixed(3)) } }) }

// ---------- sound: off until asked for, made in the browser ----------
const sound = (() => { let ac, out, wind, wf, on = false; const chords = [[220, 277, 330], [196, 247, 294], [233, 294, 349], [262, 330, 392], [175, 220, 262], [247, 311, 370]], b = document.querySelector('.sound')
  const start = () => { ac = new AudioContext(); out = ac.createGain(); out.gain.value = 0; out.connect(ac.destination)
    const n = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    const src = ac.createBufferSource(); src.buffer = n; src.loop = true; wf = ac.createBiquadFilter(); wf.type = 'bandpass'; wf.frequency.value = 300; wf.Q.value = .8; wind = ac.createGain(); wind.gain.value = 0; src.connect(wf).connect(wind).connect(out); src.start()
    const lp = ac.createBiquadFilter(); lp.frequency.value = 420; const pad = ac.createGain(); pad.gain.value = .05; lp.connect(pad).connect(out); [110, 110.4, 165].forEach(f => { const o = ac.createOscillator(); o.type = 'triangle'; o.frequency.value = f; o.connect(lp); o.start() }) }
  const note = i => { if (!on) return; chords[i].forEach((f, k) => [1, 2].forEach(h => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + k * .09; o.frequency.value = f * 2 * h; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.09 / h / h, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + 1.9 / h); o.connect(g).connect(out); o.start(t); o.stop(t + 2) })) }
  if (b) b.onclick = () => { on = !on; if (!ac) start(); ac.resume(); out.gain.setTargetAtTime(on ? .8 : 0, ac.currentTime, .15); b.setAttribute('aria-pressed', on); b.lastElementChild.textContent = on ? 'Sound on' : 'Sound off'; if (on) note(Math.max(0, shown)) }
  return {note, wind: v => { if (on) { wind.gain.setTargetAtTime(Math.min(.16, v * .9), ac.currentTime, .08); wf.frequency.setTargetAtTime(260 + v * 5200, ac.currentTime, .1) } }} })()

// ---------- run ----------
const tick = now => { requestAnimationFrame(tick); if (document.hidden) { last = now; return }
  if (!t0) t0 = now; const dt = Math.min(50, now - (last || now)), f = 1 - Math.pow(.0012, dt / 1000 * 1.35); last = now
  const old = sy; sy = Math.abs(scrollY - sy) < .2 ? scrollY : sy + (scrollY - sy) * f; vel = Math.abs(sy - old) / innerHeight; sound.wind(vel)
  for (let i = 0; i < 2; i++) { eye[i] += (want[i] - eye[i]) * f * .5; M[i] = Mw[i] > 5 ? Mw[i] : M[i] > 5 ? Mw[i] : M[i] + (Mw[i] - M[i]) * f } rip += dt / 1000
  const covered = sy > marks[marks.length - 1].e; cv.style.visibility = covered ? 'hidden' : ''; const s = where(sy); { const m = marks[0]; dock.k = ease((scrollY - m.r + innerHeight * .95) / (innerHeight * .85)); dock.y = 1 - 2 * (Math.max(m.r - scrollY, frame.top) + frame.h / 2) / H; dock.s = 2 * frame.h / H / .95 } page(sy, s); if (covered) return
  draw((now - t0) / 1000, clamp((now - t0) / 2600), s)
  if (now - t0 > 3000 && quality > 1) { slow = slow * .96 + dt * .04; if (slow > 27) { quality = 1; size() } } } // slower computers get a lighter picture
const icons = new Image(); icons.src = 'img/agents.png'
Promise.all([document.fonts.load('700 100px Instrument'), icons.decode()]).then(() => { size(); if (!secs.length) return
  if (calm) { root.classList.add('still'); size(); dock.k = 0; const once = () => draw(1.2, 1, {from: 0, t: 0, halo: 0, wipe: 0, turn: 0}); S[1] = S[0]; once(); addEventListener('resize', () => { size(); S[1] = S[0]; once() }); return }
  root.classList.add('live'); size(); order.slice(1).forEach(k => S.push(make(shapes[k](), k === 'phone' || k === 'team' ? N : FEW))); measure()
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior: 'instant'}); sy = scrollY
  addEventListener('resize', () => { size(); measure() }); addEventListener('load', measure)
  addEventListener('pointermove', e => { want[0] = e.clientX / innerWidth * 2 - 1; want[1] = 1 - e.clientY / innerHeight * 2; if (e.pointerType === 'mouse') { Mw[0] = want[0] * asp; Mw[1] = want[1] } }, {passive: true})
  document.addEventListener('pointerleave', () => { Mw[0] = Mw[1] = 9 })
  addEventListener('pointerdown', e => { if (e.target.closest('a,button')) return; rc = [(e.clientX / innerWidth * 2 - 1) * asp, 1 - e.clientY / innerHeight * 2]; rip = 0 }, {passive: true})
  requestAnimationFrame(tick) })
})()
