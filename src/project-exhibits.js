const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const en = document.documentElement.lang === 'en';

for (const exhibit of document.querySelectorAll('[data-exhibit]')) {
  const buttons = [...exhibit.querySelectorAll('[data-exhibit-choice]')];
  const panels = [...exhibit.querySelectorAll('[data-exhibit-panel]')];
  const pause = exhibit.querySelector('[data-exhibit-pause]');
  let selected = 0, visible = false, paused = false, timer = 0;
  function schedule() {
    clearTimeout(timer);
    const allowed = !reduced.matches && !document.documentElement.classList.contains('motion-paused') && !navigator.connection?.saveData;
    pause.hidden = !allowed;
    if (allowed && visible && !paused && !document.hidden && !exhibit.matches(':focus-within')) {
      timer = setTimeout(()=>choose((selected+1)%panels.length),5500);
    }
  }
  const detailButtons = [...exhibit.querySelectorAll('[data-helmet-detail]')];
  function choose(index) {
    selected = index;
    for (const [i,panel] of panels.entries()) {
      panel.inert = i!==index;
      panel.setAttribute('aria-hidden',String(i!==index));
      buttons[i].setAttribute('aria-pressed',String(i===index));
    }
    detailButtons.forEach((button,i)=>{
      const preview=(index+(i?3:1))%panels.length;
      button.dataset.helmetDetail=preview;
      button.querySelector('img').src=panels[preview].querySelector('img').src;
      button.setAttribute('aria-label',buttons[preview].textContent);
    });
    schedule();
  }
  detailButtons.forEach(button=>button.addEventListener('click',()=>choose(Number(button.dataset.helmetDetail))));
  buttons.forEach((button,i)=>button.addEventListener('click',()=>choose(i)));
  const stage = exhibit.querySelector('.exhibit-stage');
  let touch = null, suppressTapUntil = 0;
  stage.addEventListener('touchstart', event => {
    touch = event.touches.length === 1 ? event.touches[0] : null;
    suppressTapUntil = 0;
    clearTimeout(timer);
  }, {passive:true});
  stage.addEventListener('touchend', event => {
    const end = event.changedTouches[0];
    if (touch && end.identifier === touch.identifier) {
      const dx = end.clientX - touch.clientX, dy = end.clientY - touch.clientY;
      if (Math.abs(dx) >= 42 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        suppressTapUntil = performance.now() + 500;
        choose((selected + (dx < 0 ? 1 : -1) + panels.length) % panels.length);
      }
    }
    touch = null;
    schedule();
  }, {passive:true});
  stage.addEventListener('touchcancel', () => { touch = null; schedule(); }, {passive:true});
  stage.addEventListener('click', event => {
    if (performance.now() < suppressTapUntil) {
      event.preventDefault();
      event.stopPropagation();
    }
  }, true);
  pause.addEventListener('click',()=>{
    paused=!paused;
    pause.textContent=paused?'▶':'Ⅱ';
    pause.setAttribute('aria-label',paused?(en?'Play slideshow':'Продолжить показ'):(en?'Pause slideshow':'Остановить показ'));
    schedule();
  });
  // Focus can move between two slide selectors in one turn.
  exhibit.addEventListener('focusin',schedule);
  exhibit.addEventListener('focusout',()=>setTimeout(schedule));
  reduced.addEventListener('change',schedule);
  document.addEventListener('visibilitychange',schedule);
  new MutationObserver(schedule).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule();},{threshold:.15}).observe(exhibit);
}
