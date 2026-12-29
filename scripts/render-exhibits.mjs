import config from '../site.config.mjs';
import {renderCalendar} from './render-portfolio.mjs';
import {renderPlayer} from './render-continuum-player.mjs';

const tripBase='/bali-trips/preview/';
const asset='/assets/products/';
const external='target="_blank" rel="noopener noreferrer"';
const esc=value=>value.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const trips=[
 ['source-ulun-beratan.webp','munduk-lakes-banyumala','Бератан','Beratan','Три озера и водопад Баньюмала','Three lakes and Banyumala Falls'],
 ['source-batur-view.webp','batur-water-circle','Батур','Batur','Вокруг озера Батур','Around Lake Batur'],
 ['source-brahmavihara.webp','north-first-day','Север Бали','North Bali','От водопада к монастырю','From the waterfall to the monastery']
];
const platforms=[
 ['mac','macOS','ICNS','Предпросмотр иконки для macOS','macOS app icon preview'],
 ['iphone','iPhone','AppIcon','Иконка на домашнем экране iPhone','An icon on the iPhone Home Screen'],
 ['android','Android','Adaptive','Адаптивная иконка Android','An adaptive Android icon'],
 ['windows','Windows','ICO','Проверка иконки в Windows','An icon preview in Windows']
];
const helmets=[
 ['/assets/helmet.webp','Спереди','Front'],[asset+'hundred-profile.webp','В профиль','Profile'],
 [asset+'hundred-reverse-profile.webp','Обратная сторона','Other side'],[asset+'hundred-crown.webp','Роспись сверху','Crown artwork'],[asset+'hundred-bike.webp','На мотоцикле','On the bike']
];

function controls(items,en,label){
 return `<div class="exhibit-controls" role="group" aria-label="${esc(label)}"><div class="exhibit-select">${items.map((x,i)=>`<button type="button" data-exhibit-choice aria-pressed="${i===0}">${esc(x)}</button>`).join('')}</div><button class="exhibit-pause" type="button" data-exhibit-pause aria-label="${en?'Pause slideshow':'Остановить показ'}">Ⅱ</button></div>`;
}

export function renderExhibits(en){
 const t=(ru,eng)=>en?eng:ru;
 const local=(url)=>url+(en?'?lang=en':'');
 return `<div class="product-showcase">
  <article class="product-card product-continuum" id="continuum"><header class="continuum-heading"><div class="continuum-name"><img src="/assets/continuum-film/icon.png" width="48" height="48" alt="" loading="lazy"><h3><a data-track="project-continuum" href="${en?'/en':''}/continuum/">Continuum</a></h3></div><span class="product-status">${t('Бесплатная бета','Free beta')}</span></header>
   <p class="intro-line">${t('Планируйте неделю, отмечайте прогресс и находите записи в круговом календаре.','Plan your week, track progress and revisit journal entries on a circular calendar.')}</p>
   <div class="preview-switch" data-switch-preview role="group" aria-label="${t('Демонстрация Continuum','Continuum preview')}" hidden>
     <button type="button" data-preview="tour">${t('Обзор','Tour')}</button><button type="button" data-preview="calendar">${t('Календарь','Calendar')}</button>
   </div>
   ${renderCalendar(en)}
   ${renderPlayer(en,true)}<a class="product-cta continuum-open" data-track="project-continuum" href="${en?'/en':''}/continuum/">${t('Открыть Continuum','Explore Continuum')}</a></article>

  <article class="exhibit exhibit-bali reveal" data-exhibit id="bali-trips">
   <header class="exhibit-header"><div><img src="${tripBase}favicon.svg" width="32" height="32" loading="lazy" alt=""><h3>Bali Trips</h3></div><span>${t('Путеводитель','Travel guide')}</span></header>
   <div class="exhibit-stage" aria-label="${t('Маршруты на Бали','Bali routes')}">${trips.map(([image,slug,ru,enLabel,name,eng],i)=>`<a class="exhibit-panel" data-exhibit-panel data-track="project-bali" href="${local(tripBase+'routes/'+slug+'/')}" ${i?'inert':''} aria-hidden="${i!==0}"><img src="${tripBase}images/${image}" width="1000" height="670" loading="lazy" decoding="async" alt=""><span class="route-caption"><small>${t(ru,enLabel)}</small><strong>${t(name,eng)}</strong></span></a>`).join('')}</div>
   ${controls(trips.map(x=>t(x[2],x[3])),en,t('Выбрать маршрут','Select a route'))}
   <div class="exhibit-copy"><p>${t('Выберите маршрут и откройте на карте каждую остановку, от озера до водопада.','Pick a route and find every stop on the map, from the lake to the falls.')}</p><a data-track="project-bali" href="${local(tripBase)}">${t('Открыть маршруты','Explore routes')}</a></div>
  </article>
  <article class="exhibit exhibit-icon reveal" data-exhibit id="iconbeast">
   <header class="exhibit-header"><div><img src="${asset}iconbeast-mark.webp" width="32" height="32" alt="" loading="lazy"><h3>IconBeast</h3></div><span>${t('Студия иконок','Icon studio')}</span></header>
   <div class="exhibit-stage">${platforms.map(([id,os,format,ru,eng],i)=>`<a class="exhibit-panel" data-exhibit-panel ${i?'inert':''} aria-hidden="${i!==0}" href="${config.projects.iconbeast}" ${external}><img src="${asset}iconbeast-detail-${id}.webp" width="1100" height="800" alt="${t(ru,eng)}" loading="lazy" decoding="async"><span class="format-caption">${os}<small>${format}</small></span></a>`).join('')}</div>
   ${controls(platforms.map(x=>x[1]),en,t('Выбрать платформу','Select a platform'))}
   <div class="exhibit-copy"><p>${t('Примерьте иконку на четырёх платформах. Скачайте ZIP с нужными размерами.','Preview one icon on four platforms. Download a ZIP with the sizes you need.')}</p><a href="${config.projects.iconbeast}" ${external}>${t('Открыть студию','Open the studio')}</a></div>
  </article>
  <article class="directory" id="glowroster">
   <div><span class="directory-label">${t('Веб-разработка · 18+','Web development · 18+')}</span><h3>GlowRoster</h3>
   <p>${t('Поиск по нику и псевдонимам, страницы с разметкой для поисковиков и навигация с клавиатуры.','Search by handle or alias, profile pages with structured data, and keyboard navigation.')}</p>
   <a href="${config.projects.glowroster}" ${external}>${t('Открыть каталог','Open directory')} ↗</a></div>
   <div class="directory-diagram" aria-hidden="true"><svg viewBox="0 0 320 165" fill="none"><path d="M160 38V71Q160 79 148 79H53Q41 79 41 91V135M160 38V135M160 38V71Q160 79 172 79H267Q279 79 279 91V135" stroke="currentColor" stroke-width="2"/><rect x="50" y="4" width="220" height="49" rx="24" fill="white"/><g stroke="#664984" stroke-width="3"><circle cx="78" cy="26" r="8"/><path d="m84 32 6 6"/></g><text fill="#352448" x="108" y="35">@username</text>${['HTML','SEO','Tab ↹'].map((v,i)=>`<g transform="translate(${i*119},113)"><rect width="82" height="43" rx="14" fill="#fff" opacity=".95"/><text text-anchor="middle" font-size="14" x="41" y="27" fill="#493363">${v}</text></g>`).join('')}</svg></div>
  </article>
  <article class="exhibit exhibit-hundred reveal" data-exhibit id="the-hundred">
   <div class="hundred-story"><span>${t('Авторская серия · скоро','Artist series · coming soon')}</span><h3>The Hundred</h3><p>${t('Первый шлем серии, 000/100. Я расписал его вручную. Здесь можно рассмотреть роспись со всех сторон.','The first helmet in the series, 000/100. I painted it by hand. Explore the artwork from every side.')}</p><small>${t('Коллекция будет пополняться.','The collection will grow over time.')}</small></div>
   <div class="hundred-photos"><div class="hundred-contact-sheet"><div class="exhibit-stage">${helmets.map(([src,ru,enLabel],i)=>`<a href="${src}" class="exhibit-panel" data-exhibit-panel ${i?'inert':''} aria-hidden="${i!==0}"><img src="${src}" width="900" height="1200" alt="${t('Шлем 000/100','Helmet 000/100')} · ${t(ru,enLabel)}" loading="lazy" decoding="async"></a>`).join('')}</div>
   <div class="hundred-details">${[1,3].map(i=>`<button type="button" data-helmet-detail="${i}" aria-label="${t(helmets[i][1],helmets[i][2])}"><img src="${helmets[i][0]}" width="900" height="1200" loading="lazy" decoding="async" alt=""></button>`).join('')}</div></div>
   ${controls(helmets.map(x=>t(x[1],x[2])),en,t('Выбрать ракурс шлема','Choose a helmet view'))}</div>
  </article>
 </div>`;
}
