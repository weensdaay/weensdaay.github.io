const card=document.querySelector('.product-continuum');
if(card) {
  const video=card.querySelector('video');
  const buttons=[...card.querySelectorAll('[data-chapter]')];
  const still=card.querySelector('.continuum-screen-still');
  const pauseButton=card.querySelector('[data-preview-pause]');
  const screen=card.querySelector('.continuum-screen');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const filmScenes = new Set(['calendar','customize','progress','rhythm','phone','finance','trailer']);
  const allowed = new Set([...filmScenes,'diary','books']);
  const asset = (name,extension) => {
    if (filmScenes.has(name)) {
      const file = name;
      return new URL('./assets/continuum-film/'+file+'.'+(extension==='mp4'?'mp4':'jpg'),import.meta.url).href;
    }
    return new URL('./assets/products/continuum-'+name+'.'+extension,import.meta.url).href;
  };
  const english=document.documentElement.lang==='en';
  let index=0, visible=false, paused=false, userSelected=false;
  function motionAllowed(){return !reduced.matches&&!navigator.connection?.saveData&&!document.documentElement.classList.contains('motion-paused')}
  function sync() {
    const key=buttons[index].dataset.chapter;
    if(!allowed.has(key))return;
    const requestedTrailer=key==='trailer'&&userSelected;
    const play=visible&&!document.hidden&&!paused&&(motionAllowed()||requestedTrailer);
    if(!play){video.pause();return}
    if(video.dataset.chapter!==key){video.dataset.chapter=key;video.src=asset(key,'mp4');}
    video.play().catch(()=>{screen.classList.remove('playing')});
  }
  function select(next,manual) {
    index=next;if(manual)userSelected=true;
    const key=buttons[next].dataset.chapter;
    video.pause();screen.classList.remove('playing');
    still.src=asset(key,'webp');
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
    still.alt=buttons[next].textContent.trim()+' · Continuum';
    card.querySelector('.continuum-view-info span').textContent = key === 'rhythm'
      ? (english ? 'Demo day · 7h of work, 55m of breaks' : 'Демодень · 7 ч работы, 55 мин перерывов')
      : (english ? 'Continuum · demo data' : 'Continuum · демоданные');
    if (manual && key === 'trailer') {
      paused = false;
      pauseButton.setAttribute('aria-pressed','false');
      pauseButton.textContent = english ? 'Pause' : 'Пауза';
      const box = screen.getBoundingClientRect();
      const shown = Math.min(innerHeight,box.bottom) - Math.max(0,box.top);
      if (shown < Math.min(box.height,innerHeight) * .75) {
        screen.scrollIntoView({block:'center',behavior:'instant'});
      }
    }
    sync();
  }
  buttons.forEach((b,i)=>b.addEventListener('click',()=>select(i,true)));
  video.addEventListener('playing',()=>screen.classList.add('playing'));
  video.addEventListener('error',()=>screen.classList.remove('playing'));
  video.addEventListener('ended',()=>{if(userSelected&&buttons[index].dataset.chapter==='trailer'){paused=true;pauseButton.setAttribute('aria-pressed','true');pauseButton.textContent=english?'Play':'Смотреть';return;}if(!userSelected)select((index+1)%buttons.length,false);else if(visible&&!paused&&motionAllowed()){video.currentTime=0;sync()}});
  pauseButton.addEventListener('click',()=>{
    paused=!paused;pauseButton.setAttribute('aria-pressed',String(paused));
    pauseButton.textContent=paused?(english?'Play':'Смотреть'):(english?'Pause':'Пауза');sync();
  });
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()},{threshold:.12});
  observer.observe(screen);
  document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);
  new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  const expand = screen.querySelector('[data-expand]');
  if (screen.requestFullscreen || video.webkitEnterFullscreen) {
    expand.hidden = false;
    expand.addEventListener('click', () => {
      if (document.fullscreenElement) document.exitFullscreen().catch(()=>{});
      else if (screen.requestFullscreen) screen.requestFullscreen().catch(()=>{});
      else video.webkitEnterFullscreen();
    });
  }
}
