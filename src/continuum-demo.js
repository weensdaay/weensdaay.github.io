const en = document.documentElement.lang === 'en';
const t = (ru,english) => en?english:ru;
const clock = document.querySelector('#day-clock');
if (clock) {
  const minute = value => Number(value.slice(0,2))*60 + Number(value.slice(3));
  const format = value => Math.floor(value/60) + ':' + String(value%60).padStart(2,'0');
  const buttons = [...document.querySelectorAll('[data-interval]')];
  const start = minute(buttons[0].dataset.start);
  const intervals = buttons.map(button => ({
    button, start:minute(button.dataset.start)-start, end:minute(button.dataset.end)-start,
    kind:button.dataset.kind, title:button.querySelector('.interval-name').textContent
  }));
  const total = intervals.at(-1).end;
  const ring = document.querySelector('.rhythm-ring');
  const hand = ring.querySelector('.dial-hand');
  const elapsed = ring.querySelector('[data-work-total]');
  const intervalName = document.querySelector('[data-time-detail]');
  const intervalTime = document.querySelector('[data-current-interval]');
  const clockLabel = document.querySelector('[data-clock]');
  const play = document.querySelector('[data-day-play]');
  const playTitle = play.querySelector('[data-play-title]');
  const colors = {references:'#5e87c8',edit:'#429889',voice:'#a68ac4',final:'#e9a75d',break:'#dce2e7',other:'#8593a5'};
  ring.style.backgroundImage = 'conic-gradient('+intervals.map(({kind,start,end})=>
    colors[kind]+' '+(start/total*100)+'% '+(end/total*100)+'%').join(',')+')';
  let frame = 0, lastMinute = -1;
  function showTime(position, selected) {
    const minutes = Math.min(total,Math.floor(position));
    hand.style.transform = 'rotate('+(position/total*360-90)+'deg)';
    if (minutes === lastMinute && !selected) return;
    lastMinute = minutes;
    const item = selected || intervals.find(i=>minutes<i.end) || intervals.at(-1);
    let work = 0;
    for (const i of intervals) {
      if (i.kind !== 'break') work += Math.max(0, Math.min(minutes,i.end)-i.start);
      i.button.setAttribute('aria-pressed',String(i===item));
    }
    const time = format(start+minutes).padStart(5,'0');
    elapsed.textContent = format(work);
    clock.value = minutes;
    clock.setAttribute('aria-valuetext',time);
    clockLabel.value = time;
    intervalName.textContent = item.title;
    intervalTime.textContent = item.button.querySelector('time').textContent;
    ring.dataset.kind = item.kind;
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    play.setAttribute('aria-pressed','false');
    play.firstElementChild.textContent = '▶';
    playTitle.textContent = t('Прожить день','Play the day');
  }
  play.addEventListener('click',()=>{
    if (frame) return stop();
    const from = Number(clock.value) === total ? 0 : Number(clock.value);
    const began = performance.now();
    play.setAttribute('aria-pressed','true');
    play.firstElementChild.textContent = 'Ⅱ';
    playTitle.textContent = t('Пауза','Pause');
    function tick(now) {
      const pos = Math.min(total,from+(now-began)*total/22000);
      showTime(pos);
      if (pos<total) frame = requestAnimationFrame(tick);
      else stop();
    }
    frame = requestAnimationFrame(tick);
  });
  for (const item of intervals) item.button.addEventListener('click',()=>{
    stop(); showTime(item.start,item);
  });
  clock.addEventListener('input',()=>{stop();showTime(Number(clock.value));});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)stop();}).observe(ring.closest('.rhythm-card'));
  showTime(total);
}
const canvas=document.querySelector('[data-model-canvas]');
if(canvas){
  const modelButtons=[...document.querySelectorAll('[data-model]')];
  const poster=canvas.parentElement.querySelector('img');
  let controller, pending, visible=false, selected='live-field';
  async function mount(){
    if(pending || controller)return;
    const starting=selected;
    pending=import('./continuum-field.js').then(m=>m.mountField(canvas,starting));
    try {
      controller=await pending;
      if(controller && selected!==starting)await controller.select(selected);
      controller?.setVisible(visible);
    }catch{/* The local poster also works without WebGL. */}
  }
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if(visible)mount();
    controller?.setVisible(visible);
  },{rootMargin:'24px'}).observe(canvas);
  for(const b of modelButtons)b.addEventListener('click',()=>{
    selected=b.dataset.model;
    modelButtons.forEach(item=>item.setAttribute('aria-pressed',String(item===b)));
    poster.src='/assets/products/continuum-'+selected+'-still.webp';
    controller?.select(selected).catch(()=>{delete canvas.dataset.ready;});
  });
}
