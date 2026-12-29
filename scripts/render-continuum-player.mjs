import {continuumScenes,groupLabels} from './continuum-scenes.mjs';
const esc = value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function renderPlayer(en,compact=false){
 const t=(ru,english)=>en?english:ru;
 const all=continuumScenes(en);
 const selectedIds=['calendar','customize','rhythm','diary','finance','phone','trailer'];
 const scenes=compact?selectedIds.map(id=>all.find(s=>s.id===id)):all;
 const first=scenes[0];
 const button=s=>`<button type="button" data-scene="${s.id}" data-heading="${esc(s.title)}" data-copy="${esc(s.copy)}" data-poster="${s.poster}" data-small="${s.small}" data-video="${s.video}" data-hd="${s.hd}" data-alternate="${s.alternate}" aria-pressed="${s===first}">${esc(s.name)}</button>`;
 const catalogue=compact
  ? `<div class="tour-chapters tour-chapters-inline" role="group" aria-label="${t('Главы Continuum','Continuum chapters')}">${scenes.map(button).join('')}</div>`
  : `<details class="tour-index"><summary>${t('Все возможности','Explore every feature')} <span data-counter></span></summary><div class="tour-chapters">${Object.entries(groupLabels).map(([key,names])=>`<div class="tour-group"><h3>${names[en?1:0]}</h3><div>${scenes.filter(s=>s.group===key).map(button).join('')}</div></div>`).join('')}</div></details>`;
 return `<section class="tour ${compact?'tour-compact':'tour-full wrap'}" data-tour="${compact?'home':'product'}" ${compact?'':'id="film"'} aria-label="${t('Презентация Continuum','Continuum presentation')}">
   ${compact?'':`<div class="tour-intro"><p class="tour-kicker">${t('Обзор на демоданных · 21 глава','Tour with sample data · 21 chapters')}</p><h2 data-heading>${first.title}</h2><p data-copy>${first.copy}</p><div class="tour-entry"><a href="#try" class="primary">${t('Создать цель','Create a goal')}</a><button data-trailer type="button">${t('Смотреть фильм','Watch the film')}</button></div></div>`}
   <div class="tour-media" data-screen tabindex="-1">
    <img data-still src="${first.small||first.poster}" alt="${esc(first.title)}" width="3840" height="2160" ${compact?'loading="lazy"':'fetchpriority="high"'} decoding="async">
    <video data-movie playsinline muted preload="none" aria-label="${t('Демонстрация приложения','App demonstration')}"></video>
    <div class="tour-full-caption"><div><strong data-full-title>${first.title}</strong><p data-full-copy>${first.copy}</p></div><div><button type="button" data-full-back aria-label="${t('Предыдущая глава','Previous chapter')}">‹</button><button type="button" data-full-next aria-label="${t('Следующая глава','Next chapter')}">›</button></div></div>
    <button type="button" class="tour-expand" data-full aria-label="${t('На весь экран','Full screen')}" title="${t('На весь экран','Full screen')}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/></svg></button>
   </div>
   <div class="tour-controls"><div class="tour-controls-title"><b data-active-name>${first.name}</b><small data-format></small></div>
    <div class="tour-tools"><label class="tour-quality"><span class="visually-hidden">${t('Качество изображения','Image quality')}</span><select data-quality><option value="auto">${t('Авто','Auto')}</option><option value="4k">4K</option><option value="hd">HD</option></select></label>
    <button data-prev type="button" aria-label="${t('Предыдущая глава','Previous chapter')}">‹</button><button data-play type="button" aria-label="${t('Воспроизвести','Play')}">▶</button><button data-next type="button" aria-label="${t('Следующая глава','Next chapter')}">›</button></div></div>
   ${compact?`<div class="tour-caption"><strong data-heading>${first.title}</strong><p data-copy>${first.copy}</p></div>`:''}
   ${catalogue}
   ${compact?'':`<a class="tour-jump" data-day-link hidden href="#rhythm">${t('Пролистать этот день','Explore this day')}</a><a class="tour-jump" data-phone-link hidden href="#iphone">${t('Рассмотреть вкладки iPhone','Explore the iPhone tabs')}</a>`}
 </section>`.replace(/^[ \t]+$/gm,'');
}
