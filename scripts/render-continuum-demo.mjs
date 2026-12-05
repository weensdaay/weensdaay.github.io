// Public demonstration shift used in the Day rhythm recording.
export const exampleDay = [
  ['09:10','10:05','references','Подобрать референсы для съёмки','Choose references for the shoot'],
  ['10:05','11:45','edit','Смонтировать первый эпизод','Edit the first episode'],
  ['11:45','12:05','voice','Записать закадровый голос','Record the voiceover'],
  ['12:05','12:45','break','Перерыв','Break'],
  ['12:45','14:40','voice','Записать закадровый голос','Record the voiceover'],
  ['14:40','15:00','final','Собрать финальную версию','Assemble the final cut'],
  ['15:00','15:15','break','Перерыв','Break'],
  ['15:15','16:55','final','Собрать финальную версию','Assemble the final cut'],
  ['16:55','17:05','other','Без отметки цели','Work without a goal']
];

const intervalRows = (en) => exampleDay.map(([start,end,kind,ru,english],i) =>
  `<li><button type="button" data-interval data-kind="${kind}" data-start="${start}" data-end="${end}" aria-pressed="${i===0}"><span class="interval-dot" aria-hidden="true"></span><time>${start}–${end}</time><span class="interval-name">${en?english:ru}</span></button></li>`
).join('');

export function renderDemo(en) {
  const t=(ru,english)=>en?english:ru;
  return `<section class="wrap lab" id="try" aria-labelledby="lab-title"><div class="lab-intro"><div><p class="kicker">${t('Бесплатный редактор','Free editor')}</p><h2 id="lab-title">${t('Создайте свою цель.','Make a goal of your own.')}</h2></div><p>${t('Цели сохраняются в этом браузере. Начните без регистрации или откройте веб-бету для синхронизации.','Goals are saved in this browser. Start without an account, or open the web beta to sync across devices.')}</p></div>
   <iframe class="native-goals" src="/assets/continuum-playground/index.html?lang=${en?'en':'ru'}" loading="lazy" title="${t('Локальный редактор целей Continuum','Local Continuum goal editor')}" referrerpolicy="no-referrer"></iframe>
   <div class="lab-actions"><a href="/assets/continuum-playground/index.html?lang=${en?'en':'ru'}">${t('Редактор на весь экран','Full-screen editor')}</a><a class="primary" href="https://continuum-beta.weensdaay.chatgpt.site/signin-with-chatgpt?return_to=%2F">${t('Войти в бесплатную бету','Sign in to the free beta')}</a></div>
  <details class="context-export"><summary>${t('Взять свои цели в Dot или другой чат','Use your goals in Dot or another chat')}</summary><p>${t('В редакторе нажмите «Скачать Markdown». Прикрепите файл к беседе с личным помощником, которая принимает файлы. В нём будут цели и вложенные шаги на момент экспорта. Когда планы поменяются, можно передать новый файл.','Choose Export Markdown in the editor. Attach that file in an assistant chat that supports uploads. It contains your goals and nested steps at the time of export. When your plans change, you can share a fresh copy.')}</p></details></section>
  <section class="wrap iphone-sequence" id="iphone" aria-labelledby="iphone-title">
   <div class="iphone-heading"><div><p class="kicker">Continuum / iPhone</p><h2 id="iphone-title">${t('От дня к месяцу.','From a day to a month.')}</h2></div><p>${t('Три вкладки мобильной беты. Нажмите на экран, чтобы рассмотреть его в полном разрешении.','Three tabs from the mobile beta. Tap a screen to see it at full resolution.')}</p></div>
   <div class="iphone-track" tabindex="0" role="region" aria-label="${t('Экраны iPhone','iPhone screens')}">${[['day','День','Day'],['week','Неделя','Week'],['month','Месяц','Month']].map(([id,ru,eng])=>`<figure><figcaption>${t(ru,eng)}</figcaption><a href="/assets/continuum-uhd/phone-${id}.webp"><img loading="lazy" decoding="async" src="/assets/continuum-uhd/phone-${id}.webp" width="1572" height="3408" alt="${t('Вкладка','Tab')} «${t(ru,eng)}» · Continuum"></a></figure>`).join('')}</div>
  </section>
  <section class="wrap studio"><div class="rhythm-card" id="rhythm"><div><p class="kicker">${t('Ритм дня','Day rhythm')}</p><h2>${t('Куда ушло время?','Where did the time go?')}</h2></div>
   <p class="rhythm-shift"><time>09:10</time> ${t('начало дня','day starts')} <span>—</span> <time>17:05</time> ${t('конец дня','day ends')}</p>
   <div class="rhythm-core"><div class="rhythm-ring"><i class="dial-hand" aria-hidden="true"></i><div><strong data-work-total>7:00</strong><small>${t('в работе','working')}</small></div></div>
   <div class="rhythm-readout"><time data-current-interval>16:55–17:05</time><strong data-time-detail>${t('Без отметки цели','Work without a goal')}</strong><p>${t('За день · 4 цели, 55 мин перерывов','Full day · 4 goals, 55 min of breaks')}</p></div></div>
   <div class="rhythm-controls"><button type="button" data-day-play aria-pressed="false"><span aria-hidden="true">▶</span> <span data-play-title>${t('Прожить день','Play the day')}</span></button><label class="time-scrub"><span>${t('Время','Time')} <output data-clock for="day-clock">17:05</output></span><input id="day-clock" type="range" min="0" max="475" value="475" step="1"></label></div>
   <details class="rhythm-log"><summary>${t('Расписание дня','Day timeline')}</summary><ol class="rhythm-timeline">${intervalRows(en)}</ol></details>
  </div>
  <div class="matter-card"><div><p class="kicker">Continuum / 3D</p><h2>${t('Живая форма.','Living form.')}</h2></div><div class="matter-stage"><img src="/assets/products/continuum-live-field-still.webp" alt="" width="192" height="192" loading="lazy"><canvas data-model-canvas width="288" height="288" tabindex="0" aria-label="${t('Повернуть форму мышью, пальцем или стрелками','Rotate the shape with a pointer, touch or arrow keys')}"></canvas></div><div class="models" role="group" aria-label="${t('Форма','Shape')}">${[['live-field','Живое поле','Live field'],['pearl','Перламутр','Pearl'],['tesseract','Тессеракт','Tesseract']].map(([key,ru,english],i)=>`<button type="button" data-model="${key}" aria-pressed="${i===0}">${t(ru,english)}</button>`).join('')}</div></div></section>`;
}
