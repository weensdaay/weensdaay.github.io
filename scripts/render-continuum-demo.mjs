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
  const periods=[['day','День','Day'],['year','Год','Year'],['life','Жизнь','Life']];
  const options=periods.map(([key,ru,english])=>`<option value="${key}">${t(ru,english)}</option>`).join('');
  return `<section class="wrap lab" id="try" aria-labelledby="lab-title"><div class="lab-intro"><div><p class="kicker">Continuum / ${t('Интерактивное демо','Interactive demo')}</p><h2 id="lab-title">${t('Цель в ваших руках.','A goal in your hands.')}</h2></div><p>${t('Измените цель и посмотрите, как она выглядит на телефоне. Здесь всё происходит только в этой вкладке.','Edit a goal and see how it looks on the phone. This demo stays in this tab.')}</p></div>
  <div class="goal-workbench" data-goal-demo>
   <div class="goal-desk" id="goal-editor"><div class="desk-top"><strong>${t('Мои цели','My goals')}</strong><select data-period aria-label="${t('Период целей','Goal horizon')}">${options}</select></div>
    <a class="device-jump" href="#phone-preview">${t('На экране телефона','View on the phone')} ↓</a><div class="goal-picker" data-goal-picker></div>
    <label class="goal-edit-label">${t('Название цели','Goal title')}<input data-title maxlength="95" autocomplete="off"></label>
    <div class="goal-progress"><label for="goal-pct">${t('Выполнено','Progress')}</label><output data-pct for="goal-pct"></output></div>
    <input id="goal-pct" data-range type="range" min="0" max="100" step="1" value="25">
    <div class="goal-props"><label>${t('Тег','Tag')}<input data-tag maxlength="28" autocomplete="off"></label><label>${t('Дата','Date')}<select data-date><option value="today">${t('Сегодня','Today')}</option><option value="tomorrow">${t('Завтра','Tomorrow')}</option></select></label></div>
    <div class="goal-flags"><button type="button" data-flag="important"></button><button type="button" data-flag="urgent"></button></div>
    <div class="goal-marks"><label>${t('Галочек в цели','Checkmarks in this goal')}<select data-mark-count>${[1,2,3,4,5,6,7,8].map(n=>`<option value="${n}">${n}</option>`).join('')}</select></label><div data-marks></div></div>
    <div class="step-title"><h3>${t('Шаги','Steps')}</h3><button data-new-root type="button">＋ ${t('Добавить шаг','Add step')}</button></div><ul class="steps" data-steps></ul>
    <div class="day-award" data-award hidden role="status"><span>✦</span><div><strong data-award-title>${t('Все цели выполнены','All goals complete')}</strong><p data-award-text></p></div></div>
   </div>
   <aside class="device-demo" id="phone-preview"><div class="device-frame"><div class="device-top"><b>Continuum</b><span>${t('Цели','Goals')}</span></div><p class="device-period" data-phone-period></p><div data-phone></div></div><p>${t('Мобильный вид · демо синхронизации','Mobile view · sync demo')}</p><a class="device-jump" href="#goal-editor">↑ ${t('К редактированию','Back to the editor')}</a></aside>
  </div></section>
  <section class="wrap studio"><div class="rhythm-card" id="rhythm"><div><p class="kicker">${t('Ритм дня','Day rhythm')}</p><h2>${t('Куда ушло время?','Where did the time go?')}</h2></div>
   <p class="rhythm-shift"><time>09:10</time> ${t('начало дня','day starts')} <span>—</span> <time>17:05</time> ${t('конец дня','day ends')}</p>
   <div class="rhythm-core"><div class="rhythm-ring"><i class="dial-hand" aria-hidden="true"></i><div><strong data-work-total>7:00</strong><small>${t('в работе','working')}</small></div></div>
   <div class="rhythm-readout"><time data-current-interval>16:55–17:05</time><strong data-time-detail>${t('Без отметки цели','Work without a goal')}</strong><p>${t('За день · 4 цели, 55 мин перерывов','Full day · 4 goals, 55 min of breaks')}</p></div></div>
   <div class="rhythm-controls"><button type="button" data-day-play aria-pressed="false"><span aria-hidden="true">▶</span> <span data-play-title>${t('Прожить день','Play the day')}</span></button><label class="time-scrub"><span>${t('Время','Time')} <output data-clock for="day-clock">17:05</output></span><input id="day-clock" type="range" min="0" max="475" value="475" step="1"></label></div>
   <details class="rhythm-log"><summary>${t('Расписание дня','Day timeline')}</summary><ol class="rhythm-timeline">${intervalRows(en)}</ol></details>
  </div>
  <div class="matter-card"><div><p class="kicker">Continuum / 3D</p><h2>${t('Живая форма.','Living form.')}</h2></div><div class="matter-stage"><img src="/assets/products/continuum-live-field-still.webp" alt="" width="192" height="192" loading="lazy"><canvas data-model-canvas width="288" height="288" tabindex="0" aria-label="${t('Повернуть форму мышью, пальцем или стрелками','Rotate the shape with a pointer, touch or arrow keys')}"></canvas></div><div class="models" role="group" aria-label="${t('Форма','Shape')}">${[['live-field','Живое поле','Live field'],['pearl','Перламутр','Pearl'],['tesseract','Тессеракт','Tesseract']].map(([key,ru,english],i)=>`<button type="button" data-model="${key}" aria-pressed="${i===0}">${t(ru,english)}</button>`).join('')}</div></div></section>`;
}
