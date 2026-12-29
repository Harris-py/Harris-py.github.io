const calm=matchMedia('(prefers-reduced-motion:reduce)').matches
// Films: the front page shows first, then the film plays while it is on screen.
document.querySelectorAll('.film').forEach(box=>{
  const v=box.querySelector('video'),b=box.querySelector('button');let timer,seen=false,stopped=calm
  const play=()=>v.play().catch(()=>{}),later=ms=>{clearTimeout(timer);timer=setTimeout(()=>seen&&!stopped&&play(),ms)}
  const mark=on=>{box.classList.toggle('playing',on);b.setAttribute('aria-label',on?'Pause film':'Play film')}
  v.onplaying=()=>mark(true)
  v.onpause=()=>{b.setAttribute('aria-label','Play film');if(!seen)mark(false)}
  v.onended=()=>{mark(false);v.currentTime=0;later(3000)}
  b.onclick=()=>{clearTimeout(timer);stopped=!v.paused;v.paused?play():(v.pause(),mark(false))}
  new IntersectionObserver(([e])=>{seen=e.isIntersecting;if(seen)later(1500);else{clearTimeout(timer);v.pause()}},{threshold:.6}).observe(box)
})
// Opening: shaded balls gather into words, like the ones in my OncoVariant slides.
const cv=document.getElementById('balls')
if(cv){
  const c=cv.getContext('2d'),words=[['HARIS','#ea3428'],['ZIMMA','#ff6a13'],['8086','#3d62ff'],['24B','#ffd02e'],['HARIS','#9b6cf0']]
  let W,H,d,R,balls=[],k=0,on=true,raf,mx=-9999,my=-9999,then=0
  const sprite=hex=>{const s=document.createElement('canvas');s.width=s.height=48;const x=s.getContext('2d'),g=x.createRadialGradient(17,14,2,24,24,24),n=parseInt(hex.slice(1),16),m=(f,w)=>`rgb(${[n>>16,n>>8&255,n&255].map(v=>Math.round(v*f+255*w))})`
    g.addColorStop(0,m(.55,.45));g.addColorStop(.35,hex);g.addColorStop(1,m(.35,0));x.fillStyle=g;x.arc(24,24,23,0,7);x.fill();return s}
  const spr=words.map(w=>sprite(w[1]))
  const points=(word,n)=>{const o=document.createElement('canvas');o.width=W;o.height=H;const x=o.getContext('2d',{willReadFrequently:true});let f=400;x.font=`700 ${f}px Instrument`;f=Math.min(f*W*.88/x.measureText(word).width,H*.56);x.font=`700 ${f}px Instrument`;x.textAlign='center';x.textBaseline='middle';x.fillText(word,W/2,H*(W<900?.34:.4))
    const a=x.getImageData(0,0,W,H).data,step=R*1.55,p=[];for(let y=0;y<H;y+=step*.87)for(let i=(Math.round(y/step/.87)%2)*step/2;i<W;i+=step)if(a[(Math.floor(y)*W+Math.floor(i))*4+3]>120)p.push([i,y])
    for(let i=p.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[p[i],p[j]]=[p[j],p[i]]}return p}
  let sets=[]
  const size=()=>{d=Math.min(devicePixelRatio,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*d;cv.height=H*d;R=Math.max(3.4,W/190);sets=words.map(w=>points(w[0]));const n=Math.max(...sets.map(s=>s.length))
    balls=Array.from({length:n},(_,i)=>balls[i]||{x:Math.random()*W,y:-Math.random()*H,vx:0,vy:0,s:0,e:.045+Math.random()*.05,z:.8+Math.random()*.45});aim()}
  const aim=()=>{const s=sets[k];balls.forEach((b,i)=>{const p=s[i%s.length];b.tx=p[0]+(i>=s.length?(Math.random()-.5)*R:0);b.ty=p[1];b.n=k;b.wait=Math.random()*26})}
  const draw=()=>{c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,W,H);for(const b of balls){const r=R*b.z;c.drawImage(spr[b.s],b.x-r,b.y-r,r*2,r*2)}}
  const tick=t=>{if(!on)return;if(!then)then=t;if(t-then>5200){then=t;k=(k+1)%words.length;for(const b of balls){b.vx+=(Math.random()-.5)*34;b.vy+=(Math.random()-.62)*30}aim()}
    for(const b of balls){if(b.wait>0)b.wait--;else{b.s=b.n;b.vx+=(b.tx-b.x)*b.e;b.vy+=(b.ty-b.y)*b.e}
      const x=b.x-mx,y=b.y-my,q=x*x+y*y;if(q<14000&&q>1){const f=(1-q/14000)*5/Math.sqrt(q);b.vx+=x*f;b.vy+=y*f}
      b.vx*=.8;b.vy*=.8;b.x+=b.vx;b.y+=b.vy}
    draw();raf=requestAnimationFrame(tick)}
  document.fonts.load('700 100px Instrument').then(()=>{size();if(calm){balls.forEach(b=>{b.x=b.tx;b.y=b.ty});draw()}else raf=requestAnimationFrame(tick)
    let w=innerWidth;addEventListener('resize',()=>{if(innerWidth===w)return;w=innerWidth;size();if(calm){balls.forEach(b=>{b.x=b.tx;b.y=b.ty});draw()}})
    if(!calm)new IntersectionObserver(([e])=>{const was=on;on=e.isIntersecting;if(on&&!was){then=0;raf=requestAnimationFrame(tick)}}).observe(cv)})
  const hero=cv.parentElement;hero.onpointermove=e=>{mx=e.offsetX;my=e.offsetY;const r=cv.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top};hero.onpointerleave=()=>mx=my=-9999
}
