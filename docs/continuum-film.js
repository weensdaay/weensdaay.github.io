const theatre = document.querySelector('.theatre');
const screen = theatre.querySelector('.screen');
const video = screen.querySelector('video');
const chapters = [...theatre.querySelectorAll('.chapters button')];
const heading = theatre.querySelector('.caption [data-heading]');
const copy = theatre.querySelector('.caption [data-copy]');
const toggle = theatre.querySelector('[data-play]');
const outro = theatre.querySelector('.outro');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const en = document.documentElement.lang === 'en';
let current = 0;
let wantsPlayback = !reduced.matches && !navigator.connection?.saveData;
let visible = false;
let generation = 0;

function syncControl() {
  const paused = video.paused;
  toggle.textContent = paused ? '▶' : 'Ⅱ';
  toggle.setAttribute('aria-label', paused ? (en ? 'Play' : 'Воспроизвести') : (en ? 'Pause' : 'Пауза'));
}
function playIfVisible() {
  if (!visible || document.hidden || !wantsPlayback || !outro.hidden) return;
  const pending = generation;
  video.play().catch(error => {
    if (pending === generation && error.name !== 'AbortError') {
      wantsPlayback = false;
      syncControl();
    }
  });
}
function select(index, play) {
  generation++;
  const button = chapters[index];
  const id = button.dataset.scene;
  current = index;
  wantsPlayback = play;
  video.pause();
  outro.hidden = true;
  toggle.hidden = false;
  screen.dataset.scene = id;
  theatre.querySelector('[data-day-link]').hidden = id !== 'rhythm';
  heading.textContent = button.dataset.heading;
  copy.textContent = button.dataset.copy;
  chapters.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  const rail = button.parentElement;
  if (rail.scrollWidth > rail.clientWidth) rail.scrollTo({left:rail.scrollLeft+button.getBoundingClientRect().left-rail.getBoundingClientRect().left-(rail.clientWidth-button.clientWidth)/2,behavior:reduced.matches?'instant':'smooth'});
  const media = button.dataset.media || '/assets/continuum-film/trailer';
  video.poster = media + '.' + (button.dataset.posterExt || 'jpg');
  video.src = media + '.mp4';
  video.setAttribute('aria-label', button.dataset.heading);
  if (!reduced.matches) video.animate([{opacity:.55},{opacity:1}],{duration:220,easing:'ease-out'});
  syncControl();
  playIfVisible();
}
for (const [i, button] of chapters.entries()) button.addEventListener('click', () => select(i,true));
toggle.addEventListener('click', () => {
  wantsPlayback = video.paused;
  if (wantsPlayback) {visible = true;playIfVisible();} else video.pause();
});
video.addEventListener('click', () => toggle.click());
video.addEventListener('play', syncControl);
video.addEventListener('pause', syncControl);
video.addEventListener('ended', () => {
  if (current !== 0 && current + 1 < chapters.length) select(current + 1, true);
  else {
    wantsPlayback = false;
    outro.hidden = false;
    toggle.hidden = true;
  }
});
theatre.querySelector('[data-replay]').addEventListener('click', () => select(0,true));
function visibilityChanged() {
  if (document.hidden || !visible) video.pause();
  else playIfVisible();
}
document.addEventListener('visibilitychange', visibilityChanged);
reduced.addEventListener('change', () => {if (reduced.matches) {wantsPlayback = false;video.pause();}});
video.addEventListener('error', () => {
  wantsPlayback = false;
  syncControl();
  copy.textContent = en ? 'Video unavailable. Select another chapter or try again.' : 'Видео не загрузилось. Выберите сцену ещё раз.';
});
const fullscreen=screen.querySelector('[data-movie-full]');
if (screen.requestFullscreen || video.webkitEnterFullscreen) {
  fullscreen.hidden=false;
  fullscreen.addEventListener('click',()=>{
    if(document.fullscreenElement) document.exitFullscreen().catch(()=>{});
    else if(screen.requestFullscreen)screen.requestFullscreen().catch(()=>{});
    else video.webkitEnterFullscreen();
  });
}
document.querySelector('a[href="#film"]')?.addEventListener('click',()=>select(0,true));
video.controls = false;
toggle.hidden = false;
syncControl();
new IntersectionObserver(([entry]) => {visible = entry.isIntersecting;visibilityChanged();},{threshold:0.18}).observe(screen);

const requestedScene = new URLSearchParams(location.search).get('scene');
const requestedIndex = chapters.findIndex(b => b.dataset.scene === requestedScene);
if (requestedIndex > 0) select(requestedIndex, wantsPlayback);
