import {validateVlogs} from './vlogs-model.mjs';

const rail=document.querySelector('.film-rail');
const tools=document.querySelector('.rail-tools');
const expand=tools.querySelector('[data-expand]');
const previous=tools.querySelector('[data-scroll="-1"]');
const next=tools.querySelector('[data-scroll="1"]');
const en=document.documentElement.lang==='en';
function limits(){
  previous.disabled=rail.scrollLeft<2;
  next.disabled=rail.scrollLeft>=rail.scrollWidth-rail.clientWidth-2;
}
function move(dir) {
  const step=rail.children[1].offsetLeft-rail.children[0].offsetLeft;
  const reduce=document.documentElement.classList.contains('motion-paused') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  rail.scrollBy({left:dir*step,behavior:reduce?'instant':'smooth'});
}
expand.addEventListener('click',()=>{
  const expanded=rail.classList.toggle('expanded');
  expand.setAttribute('aria-expanded',expanded);
  expand.textContent=expanded?(en?'Collapse':'Свернуть'):(en?'All episodes':'Все выпуски');
  previous.hidden=next.hidden=expanded;
  limits();
});
previous.addEventListener('click',()=>move(-1));
next.addEventListener('click',()=>move(1));
rail.addEventListener('keydown',e=>{
  if(e.target!==rail||rail.classList.contains('expanded'))return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}
});
rail.addEventListener('scroll',limits,{passive:true});
new ResizeObserver(limits).observe(rail);
tools.hidden=false;
limits();

// A new upload can precede the hand-picked collection without replacing its archive.
async function refreshVlogs() {
  const response=await fetch('https://raw.githubusercontent.com/weensdaay/weensdaay.github.io/public-metrics/vlogs.json',{
    credentials:'omit',redirect:'error',signal:AbortSignal.timeout(6000)
  });
  if(!response.ok)return;
  const {videos}=validateVlogs(await response.json());
  for(const {id,title} of videos.reverse()){
    if(rail.querySelector('[data-id="'+id+'"]'))continue;
    const link=document.createElement('a');
    link.className='episode';
    link.href='https://www.youtube.com/watch?v='+id;
    link.target='_blank';link.rel='noopener noreferrer';link.dataset.id=id;link.dataset.track='youtube-life';
    const poster=document.createElement('span'),image=new Image();
    poster.className='poster';
    image.alt='';image.loading='lazy';
    image.src='https://i.ytimg.com/vi/'+id+'/hqdefault.jpg';
    image.addEventListener('error',()=>{image.hidden=true},{once:true});
    const caption=document.createElement('strong');
    caption.lang='ru';caption.textContent=title;
    poster.append(image);link.append(poster,caption);rail.prepend(link);
  }
  limits();
}
const observer=new IntersectionObserver(([entry])=>{
  if(!entry.isIntersecting)return;
  observer.disconnect();refreshVlogs().catch(()=>{});
},{rootMargin:'600px'});
observer.observe(rail);
