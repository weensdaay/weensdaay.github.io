import {collection} from './films.mjs';

const en=document.documentElement.lang==='en';
const locale=en?'en-GB':'ru-RU';
const films=collection(en);
const dateOf=f=>new Date(f.date+'T12:00:00Z');
const dateKey=d=>d.toISOString().slice(0,10);
const utc=(y,m,d=1)=>{
  const date=new Date(0);
  date.setUTCFullYear(y,m,d);
  date.setUTCHours(12);
  return date;
};
const format=(d,options)=>d.toLocaleDateString(locale,{timeZone:'UTC',...options});
const titleCase=s=>s[0].toUpperCase()+s.slice(1);
const canMove=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches&&!document.documentElement.classList.contains('motion-paused');

// Keep vertical page scrolling and pinch zoom native. Commit at most once on release.
export function swipe(node,change) {
  let start=null, suppress=0;
  node.addEventListener('touchstart',e=>{
    start=e.touches.length===1?e.touches[0]:null;
    suppress=0;
  },{passive:true});
  node.addEventListener('touchcancel',()=>{start=null},{passive:true});
  node.addEventListener('touchend',e=>{
    const end=e.changedTouches[0], origin=start;
    start=null;
    if(!origin||origin.identifier!==end.identifier)return;
    const dx=end.clientX-origin.clientX,dy=end.clientY-origin.clientY;
    if(Math.abs(dx)<38||Math.abs(dx)<1.5*Math.abs(dy))return;
    suppress=performance.now()+420;
    change(dx<0?1:-1);
  },{passive:true});
  node.addEventListener('click',e=>{
    if(e.detail && e.sourceCapabilities?.firesTouchEvents !== false && performance.now()<suppress){e.preventDefault();e.stopPropagation();}
  },true);
}

function mountCalendar(root) {
  const get=sel=>root.querySelector(sel);
  const months=[...root.querySelectorAll('[data-month]')];
  const grid=get('.orbit-dates'), wheel=get('.orbit-wheel'), info=get('.entry-info');
  const views=[...root.querySelectorAll('[data-view]')];
  const narrow=matchMedia('(max-width: 740px)');
  let selected=dateOf(films[0]);
  function view(v){
    root.dataset.mode=v;
    views.forEach(b=>b.setAttribute('aria-pressed',String(v===b.dataset.view)));
  }
  function animate(node,dir){
    if(!canMove())return;
    node.getAnimations().forEach(a=>a.cancel());
    node.animate([{opacity:.6,transform:'translateX('+dir*10+'px)'},{opacity:1,transform:'none'}],
      {duration:185,easing:'cubic-bezier(.17,.76,.24,1)'});
  }
  // Concentric segments have a full-size HTML button at their midpoint.
  const pos=(r,a)=>[r*Math.sin(a),-r*Math.cos(a)].map(x=>+x.toFixed(2));
  const arcs=months.map((button,i)=>{
    const a=i*Math.PI/6, start=a+.012, end=a+Math.PI/6-.012;
    const [x,y]=pos(150,a+Math.PI/12);
    button.style.left=50+x/4+'%';
    button.style.top=50+y/4+'%';
    const path=document.createElementNS('http://www.w3.org/2000/svg','path');
    path.setAttribute('d',`M${pos(194,start)} A194 194 0 0 1 ${pos(194,end)} L${pos(108,end)} A108 108 0 0 0 ${pos(108,start)} Z`);
    path.setAttribute('fill',['#c1d8ff','#bddffc','#a8e4de','#b9eacc','#d8eabb','#fee1b1','#ffd1b4','#ffcfce','#eacbf3','#d6c7f8','#c9ccff','#b8d0fe'][i]);
    get('svg').append(path);
    path.addEventListener('click',()=>button.click());
    button.addEventListener('click',()=>{
      const handoff=narrow.matches && document.activeElement===button;
      view('month');
      jumpMonth(selected.getUTCFullYear(),i,handoff);
    });
    return path;
  });
  function draw(next,focus=false){
    const y=next.getUTCFullYear(), m=next.getUTCMonth(), day=next.getUTCDate();
    if(y<1||y>9999)return;
    const dir=Math.sign(next-selected);
    const monthChanged=selected.getUTCMonth()!==m||selected.getUTCFullYear()!==y;
    selected=next;
    get('[data-year]').textContent=y;
    get('[data-selected]').textContent=format(next,{day:'numeric',month:'long'});
    get('[data-month-label]').textContent=titleCase(format(next,{month:'long',year:'numeric'}));
    const releases=films.filter(f=>dateOf(f).getUTCFullYear()===y);
    months.forEach((b,i)=>{
      const marked=releases.some(f=>dateOf(f).getUTCMonth()===i);
      b.setAttribute('aria-pressed',String(i===m));
      b.classList.toggle('marked',marked);
      b.setAttribute('aria-label',format(utc(y,i),{month:'long'})+(marked?(en?', with episodes':', есть выпуски'):''));
      arcs[i].classList.toggle('current',i===m);
    });
    const offset=(utc(y,m).getUTCDay()+6)%7;
    const count=utc(y,m+1,0).getUTCDate();
    const rows=[];
    for(let n=1;n<=count;n++){
      const d=utc(y,m,n), b=document.createElement('button');
      const f=releases.find(f=>f.date===dateKey(d));
      b.type='button'; b.textContent=n;
      b.tabIndex=n===day?0:-1;
      b.setAttribute('aria-pressed',String(n===day));
      b.setAttribute('aria-label',format(d,{weekday:'long',day:'numeric',month:'long'})+(f?', '+f.title:''));
      if(n===1)b.style.gridColumnStart=offset+1;
      if(f)b.classList.add('marked');
      b.addEventListener('click',()=>draw(d,true));
      rows.push(b);
    }
    grid.replaceChildren(...rows);
    if(focus)rows[day-1].focus({preventScroll:true});
    const film=films.find(f=>f.date===dateKey(next));
    const link=info.querySelector('a'), img=info.querySelector('img');
    info.querySelector('small').textContent=format(next,{day:'numeric',month:'long',year:'numeric'})+(film?' · '+film.time:'');
    info.querySelector('span').hidden=!!film;
    link.hidden=img.hidden=!film;
    if(film){
      link.href=film.url;link.textContent=film.title+' ↗';
      img.src=film.src;
    }else{
      link.removeAttribute('href');link.textContent='';img.removeAttribute('src');
    }
    if(monthChanged)animate(grid,dir);
    if(dir)animate(info,dir);
  }
  function jumpMonth(year,month,focus=false){
    const first=utc(year,month);
    const film=films.find(f=>f.date.startsWith(dateKey(first).slice(0,7)));
    draw(film?dateOf(film):first,focus);
  }
  const step=n=>jumpMonth(selected.getUTCFullYear(),selected.getUTCMonth()+n);
  const stepYear=n=>jumpMonth(selected.getUTCFullYear()+n,selected.getUTCMonth());
  grid.addEventListener('keydown',e=>{
    const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key];
    if(!delta)return;
    e.preventDefault();
    draw(utc(selected.getUTCFullYear(),selected.getUTCMonth(),selected.getUTCDate()+delta),true);
  });
  views.forEach(b=>b.addEventListener('click',()=>view(b.dataset.view)));
  root.querySelectorAll('[data-shift]').forEach(b=>b.addEventListener('click',()=>step(+b.dataset.shift)));
  root.querySelectorAll('[data-year-step]').forEach(b=>b.addEventListener('click',()=>stepYear(+b.dataset.yearStep)));
  root.querySelectorAll('[data-entry]').forEach(b=>b.addEventListener('click',()=>{
    const earlier=+b.dataset.entry===1;
    const order=earlier?films:[...films].reverse();
    const film=order.find(f=>earlier?dateOf(f)<selected:dateOf(f)>selected)||order[0];
    view('month');
    draw(dateOf(film));
  }));
  swipe(get('.orbit-month'),step);
  swipe(wheel,stepYear);
  view('year');
  draw(selected);
  root.hidden=false;
}

const calendar=document.querySelector('.orbit-demo');
if(calendar)mountCalendar(calendar);
const picker=document.querySelector('[data-switch-preview]');
if(picker && calendar){
  const tour=document.querySelector('[data-tour=home]');
  picker.hidden=false;
  function switchTo(id){
    tour.hidden=id!=='tour';
    calendar.hidden=id!=='calendar';
    picker.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.preview===id)));
  }
  picker.addEventListener('click',e=>{if(e.target.dataset.preview)switchTo(e.target.dataset.preview)});
  switchTo(location.hash==='#calendar'?'calendar':'tour');
  window.addEventListener('hashchange',()=>{if(location.hash==='#calendar')switchTo('calendar')});
}
