// Plays each video only while it is on screen, and never when the visitor asked for less motion.
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches
document.querySelectorAll('.vid').forEach(box=>{
  const v=box.querySelector('video'),b=box.querySelector('button');let stopped=calm
  const mark=()=>{b.classList.toggle('on',!v.paused);b.setAttribute('aria-label',v.paused?'Play video':'Pause video')}
  v.onplay=v.onpause=mark;mark()
  b.onclick=()=>{stopped=!v.paused;v.paused?v.play():v.pause()}
  new IntersectionObserver(([e])=>{if(e.isIntersecting){if(!stopped)v.play().catch(()=>{})}else v.pause()},{threshold:.35}).observe(v)
})
// The race: both lanes write the same 120 tokens at their measured speeds.
if(!calm)document.querySelectorAll('.race').forEach(r=>{
  const bars=[...r.querySelectorAll('i')];let start=0,seen=false
  const tick=t=>{if(!seen)return;start||=t;const s=(t-start)/1000
    bars.forEach(i=>i.style.width=Math.min(100,s*i.dataset.rate/120*100)+'%')
    if(s>7)start=0;requestAnimationFrame(tick)}
  new IntersectionObserver(([e])=>{const was=seen;seen=e.isIntersecting;if(seen&&!was){start=0;requestAnimationFrame(tick)}},{threshold:.3}).observe(r)
})
