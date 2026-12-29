import {collection} from '../src/films.mjs';

export function renderFilms(en) {
  const t=(ru,english)=>en?english:ru;
  const films=collection(en);
  return `<section class="wrap cinema" id="travel-films" aria-labelledby="films-title">
    <header class="shelf-head"><div><a class="credit" href="https://www.youtube.com/@wensdayblog/videos" target="_blank" rel="noopener noreferrer"><svg class="icon" aria-hidden="true"><use href="#i-youtube"/></svg>@wensdayblog</a>
    <h2 id="films-title">${t('Влоги','Vlogs')}</h2></div>
    <div class="rail-tools" hidden><button type="button" aria-expanded="false" aria-controls="films" data-expand>${t('Все выпуски','All episodes')}</button>
    <button type="button" aria-label="${t('Назад','Previous')}" data-scroll="-1" disabled>‹</button>
    <button type="button" aria-label="${t('Вперёд','Next')}" data-scroll="1">›</button></div></header>
    <div class="film-rail" id="films" tabindex="0" role="region" aria-labelledby="films-title">${films.map(f=>`
      <a href="${f.url}" target="_blank" rel="noopener noreferrer" data-id="${f.id}" class="episode">
        <span class="poster"><img src="${f.src}" alt="" width="640" height="360" loading="lazy" decoding="async"><small>${f.time}</small></span>
        <strong>${f.title}</strong><time datetime="${f.date}">${new Date(f.date).toLocaleDateString(en?'en-GB':'ru-RU',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})}</time>
      </a>`).join('')}
    </div>
  </section>`;
}

export function renderCalendar(en) {
  const t=(ru,english)=>en?english:ru;
  const shift=(step,prev,next)=>`<button type="button" data-shift="${step}" aria-label="${step<0?prev:next}">${step<0?'‹':'›'}</button>`;
  const arrow=step=>shift(step,t('Предыдущий месяц','Previous month'),t('Следующий месяц','Next month'));
  const months=t('Янв Фев Мар Апр Май Июн Июл Авг Сен Окт Ноя Дек','Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec').split(' ');
  return `<section class="orbit-demo" id="calendar" aria-label="${t('Демо календаря выпусков','Episode calendar demo')}" hidden>
    <div class="orbit-top"><strong>${t('Календарь выпусков','Episode calendar')}</strong>
      <div class="orbit-views" role="group" aria-label="${t('Вид','View')}"><button type="button" data-view="year">${t('Год','Year')}</button><button type="button" data-view="month">${t('Месяц','Month')}</button></div>
      <span>${t('Демо на датах публикаций WENSDAY','Demo with WENSDAY publication dates')}</span></div>
    <div class="orbit-workspace">
      <div class="orbit-year">
        <div class="orbit-wheel" role="group" aria-label="${t('Выбрать месяц','Choose month')}">
          <svg viewBox="-200 -200 400 400" aria-hidden="true"></svg>
          <div class="orbit-center"><span data-year></span><span data-selected></span>
          <div><button type="button" data-year-step="-1" aria-label="${t('Предыдущий год','Previous year')}">‹</button><button type="button" data-year-step="1" aria-label="${t('Следующий год','Next year')}">›</button></div></div>
          ${months.map((label,i)=>`<button type="button" class="sector" data-month="${i}">${label}</button>`).join('')}
        </div>
      </div>
      <div class="orbit-month">
        <div class="date-step">${arrow(-1)}<strong aria-live="polite" data-month-label></strong>${arrow(1)}</div>
        <div class="weekdays" aria-hidden="true">${t('Пн Вт Ср Чт Пт Сб Вс','Mo Tu We Th Fr Sa Su').split(' ').map(d=>`<span>${d}</span>`).join('')}</div>
        <div class="orbit-dates" role="group" aria-label="${t('Выбрать день','Choose a day')}"></div>
      </div>
    </div>
    <div class="entry-strip">
      <div class="entry-info" aria-live="polite" aria-atomic="true"><img width="128" height="72" alt="" loading="lazy"><div><small></small><a target="_blank" rel="noopener noreferrer" data-track="youtube-life"></a><span hidden>${t('В подборке нет выпуска за этот день','No episode in the collection on this day')}</span></div></div>
      <div class="entry-nav"><button type="button" data-entry="1" aria-label="${t('Более ранний выпуск','Earlier episode')}">‹</button><span>${t('Выпуски','Episodes')}</span><button type="button" data-entry="-1" aria-label="${t('Более поздний выпуск','Later episode')}">›</button></div>
    </div>
    <p class="orbit-hint">${t('Точки отмечают даты выхода влогов. Листайте календарь или переходите от выпуска к выпуску.','Dots mark video releases. Swipe through the calendar or jump between episodes.')}</p>
  </section>`;
}
