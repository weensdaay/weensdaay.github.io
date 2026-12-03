const root = document.querySelector('[data-goal-demo]');
const en = document.documentElement.lang === 'en';
const t = (ru, english) => en ? english : ru;
const el = (tag, text, className) => {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
};
const button = (text, action) => {
  const b = el('button', text);
  b.type = 'button';
  b.addEventListener('click', action);
  return b;
};
if (root) {
  const find = selector => root.querySelector(selector);
  const periods = [t('День','Day'), t('Год','Year'), t('Жизнь','Life')];
  const titles = [
    [t('Снять утро в горах','Film a morning in the mountains'),t('Собрать рюкзак','Pack the backpack')],
    [t('Снять серию о путешествиях','Film a travel series'),t('Выбрать три маршрута','Choose three routes')],
    [t('Увидеть океан на рассвете','See the ocean at sunrise'),t('Побывать на пяти континентах','Visit five continents')]
  ];
  const makeStep = (title, done=false) => ({title,done,children:[]});
  const stepNames = [t('Выбрать место','Pick a location'),t('Наметить маршрут','Plan the route'),t('Снять первый кадр','Film the first shot'),t('Записать звук','Record the sound')];
  const goals = Object.fromEntries(['day','year','life'].map((key,i)=>[key,titles[i].map((title,j)=>({
    title,tag:t('Путешествия','Travel'),pct:j ? 100 : 25,markCount:4,urgent:false,important:!j,date:'today',
    steps:stepNames.map((name,k)=>makeStep(name,j || k===0))
  }))]));
  const earned = new Set();
  let period='day', index=0;
  const goal=()=>goals[period][index];
  const leaves = nodes => nodes.flatMap(s => s.children.length ? leaves(s.children) : [s]);
  const setTree = (nodes,done) => nodes.forEach(s=>{s.done=done;setTree(s.children,done);});
  const complete = g => g.pct === 100;
  function pct(value) {
    const g=goal();g.pct=value;
    const list=leaves(g.steps);list.forEach((s,i)=>s.done=i<Math.round(value/100*list.length));
  }
  function fromSteps() {
    const g=goal(), list=leaves(g.steps);g.pct=list.length ? Math.round(100*list.filter(s=>s.done).length/list.length) : 0;
  }
  function setGoal(i) {index=i;render();}
  function newStep(nodes) {
    const s=makeStep(t('Новый шаг','New step'));nodes.push(s);fromSteps();render();
    const target=[...root.querySelectorAll('[data-step-name]')].find(n=>n.step===s);target?.focus();target?.select();
  }
  function renderSteps(nodes) {
    return nodes.map(s=>{
      const row=el('li');const line=el('div',undefined,'step-row');
      const c=el('input');c.type='checkbox';c.checked=leaves([s]).every(x=>x.done);c.indeterminate=!c.checked&&leaves([s]).some(x=>x.done);
      const input=el('input');input.type='text';input.maxLength=80;input.value=s.title;input.dataset.stepName='';input.step=s;
      const label=t('Название шага','Step title');input.setAttribute('aria-label',label);
      c.setAttribute('aria-label',s.title||label);c.addEventListener('change',()=>{setTree([s],c.checked);fromSteps();render();});
      input.addEventListener('input',()=>{s.title=input.value;c.setAttribute('aria-label',s.title||label);renderPhone();});
      const add=button('＋',()=>newStep(s.children));add.title=t('Добавить подшаг','Add substep');add.setAttribute('aria-label',add.title+' · '+s.title);
      line.append(c,input,add);row.append(line);
      if(s.children.length){const ul=el('ul',undefined,'steps');ul.append(...renderSteps(s.children));row.append(ul);}
      return row;
    });
  }
  const expandedPhoneGoals = new WeakSet();
  function phoneSteps(steps) {
    const list = el('ul',undefined,'phone-steps');
    for (const step of steps) {
      const item = el('li');
      const label = el('span',step.title);
      const done = leaves([step]).every(child=>child.done);
      item.append(el('span',done?'✓':'○','step-symbol'),label);
      if (step.children.length) item.append(phoneSteps(step.children));
      list.append(item);
    }
    return list;
  }
  function renderPhone(){
    find('[data-phone-period]').textContent=periods[['day','year','life'].indexOf(period)];
    find('[data-phone]').replaceChildren(...goals[period].map((g,i)=>{
      const row=el('article',undefined,'phone-goal');const cb=el('input');cb.type='checkbox';cb.checked=complete(g);
      cb.setAttribute('aria-label',g.title);cb.addEventListener('change',()=>{index=i;pct(cb.checked?100:0);render();});
      const top=el('div',undefined,'phone-goal-title');top.append(cb,el('strong',g.title));row.append(top);
      row.append(el('small',[g.tag,g.date==='today'?t('Сегодня','Today'):t('Завтра','Tomorrow'),g.important?t('Важно','Important'):'',g.urgent?t('Срочно','Urgent'):''].filter(Boolean).join(' · ')));
      const meter=el('progress');meter.max=100;meter.value=g.pct;meter.setAttribute('aria-label',g.title);
      row.append(meter,el('b',g.pct+'%'));
      const detail=el('details',undefined,'phone-detail');
      const leavesInGoal=leaves(g.steps);
      const summary=el('summary',t('Шаги','Steps')+' · '+leavesInGoal.filter(step=>step.done).length+'/'+leavesInGoal.length);
      detail.open=expandedPhoneGoals.has(g);
      detail.addEventListener('toggle',()=>{
        if(!detail.isConnected)return;
        if(detail.open)expandedPhoneGoals.add(g);else expandedPhoneGoals.delete(g);
      });
      detail.append(summary,phoneSteps(g.steps));row.append(detail);
      return row;
    }));
  }
  function render(){
    const g=goal();find('[data-title]').value=g.title;find('[data-tag]').value=g.tag;find('[data-date]').value=g.date;
    find('[data-mark-count]').value=String(g.markCount);
    const checked=Math.round(g.markCount*g.pct/100);
    find('[data-marks]').replaceChildren(...Array.from({length:g.markCount},(_,i)=>{
      const mark=button(i<checked?'✓':'○',()=>{pct(Math.round(100*(i+1===checked?i:i+1)/g.markCount));render();});
      mark.setAttribute('aria-pressed',String(i<checked));mark.setAttribute('aria-label',t('Отметка','Checkmark')+' '+(i+1));return mark;
    }));
    find('[data-range]').value=g.pct;find('[data-pct]').value=g.pct+'%';
    find('[data-goal-picker]').replaceChildren(...goals[period].map((item,i)=>{
      const b=button((complete(item)?'✓ ':'')+item.title,()=>setGoal(i));b.setAttribute('aria-pressed',String(i===index));return b;
    }));
    for(const name of ['important','urgent']){
      const b=find('[data-flag='+name+']');b.setAttribute('aria-pressed',String(g[name]));
      b.textContent=name==='important' ? (g.important?t('Важно','Important'):t('Неважно','Not important')) : (g.urgent?t('Срочно','Urgent'):t('Несрочно','Not urgent'));
    }
    find('[data-steps]').replaceChildren(...renderSteps(g.steps));
    const count = goals[period].filter(complete).length;
    const allDone = count === goals[period].length;
    if (period !== 'life' && allDone) earned.add(period);
    find('[data-award]').hidden = !earned.has(period);
    find('[data-award-title]').textContent = allDone
      ? t('Все цели выполнены','All goals complete') : t('Победа сохранена','Achievement saved');
    const name = period === 'day' ? t('День сложился','Day complete') : t('Год завершён','Year complete');
    find('[data-award-text]').textContent = name+' · '+count+'/'+goals[period].length;
    renderPhone();
  }
  find('[data-mark-count]').addEventListener('change',event=>{goal().markCount=Number(event.target.value);render();});
  find('[data-period]').addEventListener('change',event=>{period=event.target.value;setGoal(0);});
  find('[data-title]').addEventListener('input',event=>{goal().title=event.target.value;find('[data-goal-picker]').children[index].textContent=goal().title;renderPhone();});
  find('[data-tag]').addEventListener('input',event=>{goal().tag=event.target.value;renderPhone();});
  find('[data-date]').addEventListener('change',event=>{goal().date=event.target.value;renderPhone();});
  find('[data-range]').addEventListener('input',event=>{pct(Number(event.target.value));render();});
  root.querySelectorAll('[data-flag]').forEach(b=>b.addEventListener('click',()=>{const key=b.dataset.flag;goal()[key]=!goal()[key];render();}));
  find('[data-new-root]').addEventListener('click',()=>newStep(goal().steps));
  render();
}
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
