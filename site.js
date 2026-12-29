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
