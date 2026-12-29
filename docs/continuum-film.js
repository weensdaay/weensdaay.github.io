import {swipe} from './orbit.js?v=folio29';
const en = document.documentElement.lang === 'en';
const t = (ru,english) => en?english:ru;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const autoAllowed = () => !reduce.matches&&!navigator.connection?.saveData&&!document.documentElement.classList.contains('motion-paused');

function mountTour(root) {
  const el = name=>root.querySelector('[data-'+name+']');
  const scenes=[...root.querySelectorAll('button[data-scene]')];
  const screen=el('screen'), still=el('still'), video=el('movie'), toggle=el('play'), quality=el('quality');
  const product=root.dataset.tour==='product';
  let index=0, visible=false, running=autoAllowed(), manual=false, timer=0, revision=0, failed=false;
  let resumeTime=0;
  const scene=()=>scenes[index];
  const useUhd=()=>quality.value==='4k'||(quality.value==='auto'&&!navigator.connection?.saveData&&
    (document.fullscreenElement===screen||screen.clientWidth*devicePixelRatio>=1800));
  const isPlaying=()=>visible&&running&&!document.hidden;
  function displayControl(){
    toggle.textContent=running?'Ⅱ':'▶';
    toggle.setAttribute('aria-label',running?t('Пауза','Pause'):t('Воспроизвести','Play'));
  }
  function scheduleImage(){
    clearTimeout(timer);
    if(!isPlaying())return;
    const d=scene().dataset;
    timer=setTimeout(()=>{
      if(d.alternate&&still.dataset.stage!=='alternate'){
        still.src=d.alternate;still.dataset.stage='alternate';
        timer=setTimeout(next,3500);
      }else next();
    },d.alternate?3800:6500);
  }
  function sync(){
    clearTimeout(timer);displayControl();
    if(!visible||document.hidden){video.pause();return}
    const d=scene().dataset, uhd=useUhd(), file=uhd||!d.hd?d.video:d.hd;
    if(still.dataset.stage!=='alternate')still.src=uhd||!d.small?d.poster:d.small;
    el('format').textContent = (uhd||(!d.hd&&file)?'4K':'HD')+' · '+
      (file&&!failed?'60 fps':t('Крупный план','Detail'));
    if(file&&!failed&&video.hasAttribute('src')&&video.getAttribute('src')!==file){
      resumeTime=video.currentTime;
      screen.classList.remove('has-video');
      video.src=file;
    }
    if(!running){video.pause();return}
    if(!file||failed){scheduleImage();return}
    if(!video.hasAttribute('src'))video.src=file;
    const id=revision;
    video.play().catch(error=>{
      if(id!==revision||error.name==='AbortError')return;
      if(error.name==='NotAllowedError'){running=false;displayControl();}
      else {failed=true;screen.classList.remove('has-video');scheduleImage();}
    });
  }
  function select(i,explicit=false){
    revision++;index=(i+scenes.length)%scenes.length;failed=false;resumeTime=0;
    const b=scene(), d=b.dataset;
    clearTimeout(timer);video.pause();screen.classList.remove('has-video');
    if(video.hasAttribute('src')){video.removeAttribute('src');video.load();}
    still.dataset.stage='initial';still.alt=d.heading;
    still.src=useUhd()||!d.small?d.poster:d.small;
    if(!reduce.matches&&!document.documentElement.classList.contains('motion-paused'))still.animate([{opacity:.45},{opacity:1}],{duration:190,easing:'ease-out'});
    root.querySelector('[data-heading]').textContent=d.heading;
    root.querySelector('[data-copy]').textContent=d.copy;
    el('active-name').textContent=b.textContent;
    el('full-title').textContent=d.heading;el('full-copy').textContent=d.copy;
    scenes.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    if(el('counter'))el('counter').textContent=String(index+1).padStart(2,'0')+' / '+scenes.length;
    if(el('day-link'))el('day-link').hidden=d.scene!=='rhythm';
    if(el('phone-link'))el('phone-link').hidden=d.scene!=='phone';
    if(product&&(explicit||location.hash==='#film'||new URLSearchParams(location.search).has('scene'))){
      const languageLink=document.querySelector('.mast .lang');
      const translated=new URL(languageLink.href);
      translated.searchParams.set('scene',d.scene);translated.hash='film';
      languageLink.href=translated.href;
    }
    if(!product && explicit) {
      const track=b.parentElement;
      track.scrollTo({left:b.offsetLeft-track.offsetLeft-(track.clientWidth-b.offsetWidth)/2,behavior:autoAllowed()?'smooth':'instant'});
    }
    if(product&&explicit){
      const url=new URL(location.href);url.searchParams.set('scene',d.scene);
      history.replaceState(null,'',url);
    }
    sync();
  }
  function next(){
    if(product&&index===scenes.length-1){running=false;displayControl();return}
    select(index+1);
  }
  scenes.forEach((b,i)=>b.addEventListener('click',()=>{
    select(i,true);
    if(product&&b.closest('details')){
      b.closest('details').open=false;
      screen.focus({preventScroll:true});
      root.scrollIntoView({block:'start',behavior:reduce.matches?'instant':'smooth'});
    }
  }));
  swipe(screen,step=>select(index+step,true));
  screen.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();select(index+(e.key==='ArrowRight'?1:-1),true);
    }
  });
  el('full-back').addEventListener('click',()=>select(index-1,true));
  el('full-next').addEventListener('click',()=>select(index+1,true));
  el('prev').addEventListener('click',()=>select(index-1,true));
  el('next').addEventListener('click',()=>select(index+1,true));
  toggle.addEventListener('click',()=>{manual=true;running=!running;
    if(running&&video.ended)video.currentTime=0;sync();});
  quality.addEventListener('change',()=>{failed=false;sync();});
  if(el('trailer'))el('trailer').addEventListener('click',()=>{
    manual=true;running=true;select(scenes.findIndex(b=>b.dataset.scene==='trailer'),true);
    screen.scrollIntoView({block:'center',behavior:reduce.matches?'instant':'smooth'});
  });
  video.addEventListener('loadedmetadata',()=>{
    if(resumeTime>0){video.currentTime=Math.min(resumeTime,video.duration||resumeTime);resumeTime=0;}
  });
  video.addEventListener('playing',()=>screen.classList.add('has-video'));
  video.addEventListener('ended',()=>{if(isPlaying())next()});
  video.addEventListener('error',()=>{if(!video.getAttribute('src'))return;failed=true;screen.classList.remove('has-video');sync();});
  el('full').addEventListener('click',async()=>{
    try {
      if(document.fullscreenElement)await document.exitFullscreen();
      else if(screen.requestFullscreen)await screen.requestFullscreen();
      else if(video.webkitEnterFullscreen&&screen.classList.contains('has-video'))video.webkitEnterFullscreen();
      else screen.classList.toggle('expanded');
    }catch{screen.classList.toggle('expanded')}
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape')screen.classList.remove('expanded')});
  function motionPreference(){
    if(!autoAllowed()||!manual)running=autoAllowed();sync();
  }
  reduce.addEventListener('change',motionPreference);
  new MutationObserver(motionPreference).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()},{threshold:.08}).observe(screen);
  document.addEventListener('visibilitychange',sync);
  document.addEventListener('fullscreenchange',sync);
  const requested=product?new URLSearchParams(location.search).get('scene'):null;
  select(Math.max(0,scenes.findIndex(b=>b.dataset.scene===requested)));
}
document.querySelectorAll('[data-tour]').forEach(mountTour);
