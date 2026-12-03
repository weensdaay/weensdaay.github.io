import {validateVlogs} from './vlogs-model.mjs';

const list = document.querySelector('.vlog-latest-list');
async function refreshVlogs() {
  const response = await fetch('https://raw.githubusercontent.com/weensdaay/weensdaay.github.io/public-metrics/vlogs.json', {
    credentials: 'omit', redirect: 'error', signal: AbortSignal.timeout(6000)
  });
  if (!response.ok) return;
  const {videos} = validateVlogs(await response.json());
  const existing = new Map([...list.children].map(link => [link.dataset.id, link]));
  if (videos.every(({id}, index) => list.children[index]?.dataset.id === id) && videos.length === existing.size) return;
  const links = videos.map(({id, title}) => {
    if (existing.has(id)) return existing.get(id);
    const link = document.createElement('a');
    link.className = 'vlog-latest-item';
    link.href = 'https://www.youtube.com/watch?v=' + id;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.dataset.id = id;
    link.dataset.track = 'youtube-life';
    const img = document.createElement('img');
    img.loading = 'lazy';
    img.width = 320;
    img.height = 180;
    img.alt = '';
    img.src = 'https://i.ytimg.com/vi/' + id + '/mqdefault.jpg';
    img.addEventListener('error', () => { img.src = '/assets/hero-lake-road.webp'; }, {once:true});
    const caption = document.createElement('span');
    caption.lang = 'ru';
    caption.textContent = title;
    link.append(img, caption);
    return link;
  });
  list.replaceChildren(...links);
}
if (list && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    refreshVlogs().catch(() => {});
  }, {rootMargin: '600px'});
  observer.observe(list);
} else if (list) refreshVlogs().catch(() => {});
