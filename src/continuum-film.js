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
  heading.textContent = button.dataset.heading;
  copy.textContent = button.dataset.copy;
  chapters.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  const rail = button.parentElement;
  rail.scrollTo({left:button.offsetLeft - rail.offsetLeft - (rail.clientWidth - button.clientWidth)/2,behavior:reduced.matches?'instant':'smooth'});
  video.poster = '/assets/continuum-film/' + id + '.jpg';
  video.src = '/assets/continuum-film/' + id + '.mp4';
  video.setAttribute('aria-label', button.dataset.heading);
  theatre.classList.remove('is-changing');
  void theatre.offsetWidth;
  theatre.classList.add('is-changing');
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
  if (current + 1 < chapters.length) select(current + 1, true);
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
video.controls = false;
toggle.hidden = false;
syncControl();
new IntersectionObserver(([entry]) => {visible = entry.isIntersecting;visibilityChanged();},{threshold:0.18}).observe(screen);
