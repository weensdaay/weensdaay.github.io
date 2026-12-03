import release from '../continuum-downloads.mjs';
import {renderDemo} from './render-continuum-demo.mjs';

const web = 'https://continuum-beta.weensdaay.chatgpt.site';
const assets = '/assets/continuum-film/';
const files = 'https://github.com/weensdaay/weensdaay.github.io/releases/download/' + release.tag + '/';
const scenes = [
  ['calendar', 'Календарь', 'Calendar', 'Год на ладони', 'A year at a glance', 'Проведите от месяца к неделе и дню. На орбите всплывут планы на выбранную дату.', 'Move from a month to a week to a day. Its plans appear around the orbit.'],
  ['overview', 'Цели', 'Goals', 'Последняя галочка', 'The last checkmark', 'Два дела до конца. С каждой галочкой растёт процент, а за полностью закрытый день появляется кубок.', 'Two tasks left. Each check fills the progress bar. Finish the day and a trophy appears.'],
  ['customize','Редактор цели','Goal editor','У каждого шага свой вес','Every step counts','Поставьте 25% или 50%, добавьте тег и подцели или перенесите цель на завтра.','Set 25% or 50%, add a tag and subgoals, or move a goal to tomorrow.'],
  ['progress','Графики','Charts','Прогресс за день','Progress through the day','Посмотрите, какие цели уже закрыты и сколько осталось.','See what is finished and how much is left.'],
  ['rhythm','Ритм дня','Day rhythm','Работа и паузы на одном круге','Work and breaks on one dial','С 09:10 до 17:05 закрыты четыре цели. На круге видны семь часов работы и 55 минут перерывов.','From 09:10 to 17:05, four goals completed. Follow seven hours of work and 55 minutes of breaks around the dial.'],
  ['phone','На телефоне','Mobile','День с собой','Take your day with you','Откройте тот же аккаунт беты на телефоне и компьютере. Отмеченные цели появятся на обоих устройствах.','Open the same beta account on your phone and computer. Completed goals appear on both devices.'],
  ['finance', 'Финансы', 'Finances', 'Полгода в движении', 'Six months in motion', 'Смените период и проведите курсором по графику. У каждого месяца свои доходы, расходы и итог.', 'Switch the range, then trace the chart. Each month reveals its income, spending and balance.'],
  ['diary','Дневник','Journal','Что осталось от дня','A day worth recording','Откройте запись дня и вернитесь к другим датам через календарь дневника.','Open an entry and revisit other dates in the journal calendar.'],
  ['books','Библиотека','Library','Вернуться к чтению','Back to the book','В библиотеке собраны книги и прогресс чтения.','Find your books and their reading progress in the library.'],
  ['notes', 'Заметки', 'Notes', 'Пока мысль свежая', 'Catch the thought', 'Откройте маршрут выходного дня и допишите одну вещь, которую важно взять с собой.', 'Open a weekend itinerary and add the one thing you want to remember to bring.'],
  ['lesson', 'Урок', 'Lesson', 'Слово за словом', 'Word by word', 'У слова есть значение и своя ступень освоения. Листайте карточки, чтобы познакомиться со словами урока.', 'Each word has a meaning and a mastery level. Move through the cards to meet the words in your lesson.'],
  ['languages', 'Карта слов', 'Word map', 'Английский целиком', 'A language in colour', 'Откройте мозаику, измените число знакомых слов и приблизьте цветные квадраты на карте.', 'Open the mosaic, adjust the vocabulary preview, then zoom in on the coloured tiles.'],
  ['models','3D-формы','3D shapes','Формы Continuum','The shapes of Continuum','Три формы из приложения. Ниже можно выбрать каждую и повернуть пальцем.','Three shapes from the app. Try each one below and turn it with your finger.'],
];

export function renderContinuum(language, site) {
  const en = language === 'en';
  const t = (ru, eng) => en ? eng : ru;
  const home = en ? '/en/' : '/';
  const title = t('Continuum — один день в движении', 'Continuum — a day in motion');
  const description = t('Посмотрите, как в Continuum закрывают цели, листают календарь, исследуют расходы и учат английский. Скачайте публичную бету.', 'See goals, a radial calendar, finances, notes and English lessons in action. Download the public beta.');
  const download = t('Скачать бету', 'Download beta');
  const browser = t('Открыть в браузере', 'Open in browser');
  const devices = [
    ['macOS', t('Для Mac с Apple Silicon и Intel. Локальная подпись без нотарификации Apple.', 'For Macs with Apple Silicon or Intel. Locally signed without Apple notarization.'), release.mac],
    ['Windows', t('Установщик x64 для Windows 10 и 11. Подпись издателя отсутствует.', 'An x64 installer for Windows 10 and 11. Publisher signature unavailable.'), release.windows],
    ['Android', t('APK открывает Continuum в системном браузере.', 'The APK opens Continuum in your system browser.'), release.android],
    ['iPhone', t('В Safari откройте веб-бету. Нажмите «Поделиться» → «На экран Домой».', 'Open the web beta in Safari, then choose Share → Add to Home Screen.'), []],
  ];
  return `<!doctype html><html lang="${language}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self'; media-src 'self'; base-uri 'none'; object-src 'none'; form-action 'none'">
<meta name="theme-color" content="#f6f7f9"><meta name="referrer" content="no-referrer"><meta name="description" content="${description}">
<meta property="og:title" content="${title}"><meta property="og:description" content="${description}"><meta property="og:image" content="${site.origin}${assets}calendar.jpg">
<title>${title}</title><link rel="canonical" href="${site.origin}${home}continuum/">
<link rel="alternate" hreflang="ru" href="${site.origin}/continuum/"><link rel="alternate" hreflang="en" href="${site.origin}/en/continuum/">
<link rel="icon" href="${assets}icon.png"><link rel="stylesheet" href="/continuum.css?v=studio5"><script type="module" src="/continuum-film.js?v=studio5"></script><script type="module" src="/continuum-demo.js?v=studio5"></script></head>
<body><header class="wrap mast"><a class="wordmark" href="${home}#projects"><img src="${assets}icon.png" width="43" height="43" alt="">Continuum</a><nav><a href="#try">${t('Попробовать','Try it')}</a><a href="#install">${t('Скачать','Download')}</a><a href="${web}/feedback">${t('Отзыв','Feedback')}</a><a class="lang" href="${en?'/continuum/':'/en/continuum/'}" lang="${en?'ru':'en'}">${en?'RU':'EN'}</a></nav></header>
<main><section class="wrap hero"><div><p class="eyebrow"><i></i>${t('Публичная бета','Public beta')} <span>0.9.110</span></p><h1>${t('День в','A day in')} <em>${t('движении.','motion.')}</em></h1></div>
<div class="intro"><p>${t('От первой цели до последней заметки. Посмотрите, как проходит день внутри Continuum.','From the first goal to the last note. Watch a day unfold inside Continuum.')}</p><a class="primary" href="#film">${t('Смотреть фильм','Watch the film')} <span>↓</span></a><a class="text-link" href="${web}/signin-with-chatgpt?return_to=%2F">${t('Войти в Continuum','Sign in to Continuum')}</a></div></section>
<section id="film" class="wrap theatre" aria-label="${t('Continuum в действии','Continuum in action')}">
<div class="screen" data-scene="trailer">
  <div class="glass"><video controls muted playsinline preload="metadata" poster="${assets}trailer.jpg" src="${assets}trailer.mp4" aria-label="${t('Запись экрана Continuum','Continuum screen recording')}"></video></div>
  <button type="button" class="movie-full" data-movie-full hidden aria-label="${t('На весь экран','Full screen')}">⛶</button>
  <div class="outro" hidden><img src="${assets}icon.png" width="74" height="74" alt=""><h2>${t('Теперь ваш ход.','Your turn.')}</h2><a class="primary" href="#install">${download} ↓</a><button type="button" data-replay>↺ ${t('Смотреть сначала','Watch again')}</button></div>
</div>
<div class="chapters" role="group" aria-label="${t('Сцены','Chapters')}"><button type="button" data-scene="trailer" data-heading="${t('Continuum в действии','Continuum in action')}" data-copy="${t('От первой цели до конца рабочего дня.','From the first goal to the close of the working day.')}" aria-pressed="true">${t('Фильм','Film')}</button>${scenes.map(([id,ru,enLabel,ruTitle,enTitle,ruCopy,enCopy],i)=>`<button type="button" data-scene="${id}" data-media="${['diary','books'].includes(id)?'/assets/products/continuum-'+id:assets+id}" data-poster-ext="${['diary','books'].includes(id)?'webp':'jpg'}" data-heading="${t(ruTitle,enTitle)}" data-copy="${t(ruCopy,enCopy)}" aria-pressed="false">${t(ru,enLabel)}</button>`).join('')}</div>
<div class="caption"><div><h2 data-heading>${t('Continuum в действии','Continuum in action')}</h2><p data-copy>${t('От первой цели до конца рабочего дня.','From the first goal to the close of the working day.')}</p><a data-day-link class="text-link" href="#rhythm" hidden>${t('Пролистать этот день','Explore this day')} ↓</a></div><button class="play" data-play type="button" hidden aria-label="${t('Воспроизвести','Play')}">▶</button></div>
</section>
${renderDemo(en)}
<section class="wrap downloads" id="install"><div class="section-title"><h2>${t('Скачать Continuum','Download Continuum')}</h2><p>${t('Публичная бета · у каждого своё пространство','Public beta · a workspace of your own')}</p></div>
<div class="platforms">${devices.map(([name,detail,links])=>`<article><h3>${name}</h3><p>${detail}</p><div>${links.length?links.map(file=>`<a href="${files}${file.name}">${en?file.en:file.ru} ↓</a>`).join(''):`<a href="${web}/">${browser} ↗</a>`}</div></article>`).join('')}</div>
<div class="signin-note"><div><h3>${t('Личное пространство','Your private workspace')}</h3><p>${t('Вход через OpenAI. На следующем шаге выберите Google или почту своего аккаунта.','Sign in with OpenAI. On the next screen, choose Google or the email for your account.')}</p></div><a class="primary" href="${web}/signin-with-chatgpt?return_to=%2F">${t('Войти','Sign in')}</a></div><p class="release"><a href="https://github.com/weensdaay/weensdaay.github.io/releases/tag/${release.tag}">${t('О выпуске','Release notes')} ↗</a><a href="${files}SHA256SUMS.txt">SHA-256 ↓</a></p></section>
<section class="wrap feedback"><div><h2>${t('Как вам Continuum?','How was Continuum?')}</h2><p>${t('Оценка и текст видны вам и команде Continuum. Для отправки войдите в своё пространство.','Your rating and text are visible to you and the Continuum team. Sign in to send feedback.')}</p></div><a href="${web}/feedback">${t('Оставить отзыв','Leave feedback')} ↗</a></section></main><footer class="wrap"><a href="${home}#projects">← WENSDAY</a><span>Continuum Beta</span></footer></body></html>`;
}
