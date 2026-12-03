import release from '../continuum-downloads.mjs';

const web = 'https://continuum-beta.weensdaay.chatgpt.site';
const assets = '/assets/continuum-film/';
const files = 'https://github.com/weensdaay/weensdaay.github.io/releases/download/' + release.tag + '/';
const scenes = [
  ['calendar', 'Календарь', 'Calendar', 'Год на ладони', 'A year at a glance', 'Проведите от месяца к неделе и дню. На орбите всплывут планы на выбранную дату.', 'Move from a month to a week to a day. Its plans appear around the orbit.'],
  ['overview', 'Цели', 'Goals', 'Последняя галочка', 'The last checkmark', 'Два дела до конца. С каждой галочкой растёт процент, а за полностью закрытый день появляется кубок.', 'Two tasks left. Each check fills the progress bar. Finish the day and a trophy appears.'],
  ['finance', 'Финансы', 'Finances', 'Полгода в движении', 'Six months in motion', 'Смените период и проведите курсором по графику. У каждого месяца свои доходы, расходы и итог.', 'Switch the range, then trace the chart. Each month reveals its income, spending and balance.'],
  ['notes', 'Заметки', 'Notes', 'Пока мысль свежая', 'Catch the thought', 'Откройте маршрут выходного дня и допишите одну вещь, которую важно взять с собой.', 'Open a weekend itinerary and add the one thing you want to remember to bring.'],
  ['lesson', 'Урок', 'Lesson', 'Слово за словом', 'Word by word', 'У слова есть значение и своя ступень освоения. Листайте карточки, чтобы познакомиться со словами урока.', 'Each word has a meaning and a mastery level. Move through the cards to meet the words in your lesson.'],
  ['languages', 'Карта слов', 'Word map', 'Английский целиком', 'A language in colour', 'Откройте мозаику, измените число знакомых слов и приблизьте цветные квадраты на карте.', 'Open the mosaic, adjust the vocabulary preview, then zoom in on the coloured tiles.'],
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
<meta name="theme-color" content="#111822"><meta name="referrer" content="no-referrer"><meta name="description" content="${description}">
<meta property="og:title" content="${title}"><meta property="og:description" content="${description}"><meta property="og:image" content="${site.origin}${assets}calendar.jpg">
<title>${title}</title><link rel="canonical" href="${site.origin}${home}continuum/">
<link rel="alternate" hreflang="ru" href="${site.origin}/continuum/"><link rel="alternate" hreflang="en" href="${site.origin}/en/continuum/">
<link rel="icon" href="${assets}icon.png"><link rel="stylesheet" href="/continuum.css?v=product-film"><script type="module" src="/continuum-film.js?v=1"></script></head>
<body><header class="wrap mast"><a class="wordmark" href="${home}#projects"><img src="${assets}icon.png" width="43" height="43" alt="">Continuum</a><nav><a href="#install">${t('Скачать','Download')}</a><a href="${web}/feedback">${t('Отзыв','Feedback')}</a><a class="lang" href="${en?'/continuum/':'/en/continuum/'}" lang="${en?'ru':'en'}">${en?'RU':'EN'}</a></nav></header>
<main><section class="wrap hero"><div><p class="eyebrow"><i></i>${t('Публичная бета','Public beta')} <span>0.9.110</span></p><h1>${t('День в','A day in')} <em>${t('движении.','motion.')}</em></h1></div>
<div class="intro"><p>${t('От первой цели до последней заметки. Посмотрите, как проходит день внутри Continuum.','From the first goal to the last note. Watch a day unfold inside Continuum.')}</p><a class="primary" href="#install">${download} <span>↓</span></a><a class="text-link" href="${web}/">${browser} ↗</a></div></section>
<section class="wrap theatre" aria-label="${t('Continuum в действии','Continuum in action')}">
<div class="screen" data-scene="calendar">
  <div class="glass"><video controls muted playsinline preload="metadata" poster="${assets}calendar.jpg" src="${assets}calendar.mp4" aria-label="${t('Запись экрана Continuum','Continuum screen recording')}"></video></div>
  <div class="outro" hidden><img src="${assets}icon.png" width="74" height="74" alt=""><h2>${t('Теперь ваш ход.','Your turn.')}</h2><a class="primary" href="#install">${download} ↓</a><button type="button" data-replay>↺ ${t('Смотреть сначала','Watch again')}</button></div>
</div>
<div class="chapters" role="group" aria-label="${t('Сцены','Chapters')}">${scenes.map(([id,ru,enLabel,ruTitle,enTitle,ruCopy,enCopy],i)=>`<button type="button" data-scene="${id}" data-heading="${t(ruTitle,enTitle)}" data-copy="${t(ruCopy,enCopy)}" aria-pressed="${i===0}">${t(ru,enLabel)}</button>`).join('')}</div>
<div class="caption"><div><h2 data-heading>${t(scenes[0][3],scenes[0][4])}</h2><p data-copy>${t(scenes[0][5],scenes[0][6])}</p></div><button class="play" data-play type="button" hidden aria-label="${t('Воспроизвести','Play')}">▶</button></div>
</section>
<section class="wrap downloads" id="install"><div class="section-title"><h2>${t('Скачать Continuum','Download Continuum')}</h2><p>${t('Публичная бета · у каждого своё пространство','Public beta · a workspace of your own')}</p></div>
<div class="platforms">${devices.map(([name,detail,links])=>`<article><h3>${name}</h3><p>${detail}</p><div>${links.length?links.map(file=>`<a href="${files}${file.name}">${en?file.en:file.ru} ↓</a>`).join(''):`<a href="${web}/">${browser} ↗</a>`}</div></article>`).join('')}</div>
<p class="release"><a href="https://github.com/weensdaay/weensdaay.github.io/releases/tag/${release.tag}">${t('О выпуске','Release notes')} ↗</a><a href="${files}SHA256SUMS.txt">SHA-256 ↓</a></p></section>
<section class="wrap feedback"><div><h2>${t('Как вам Continuum?','How was Continuum?')}</h2><p>${t('Поставьте оценку и расскажите, что стоит изменить.','Leave a rating and tell us what you would change.')}</p></div><a href="${web}/feedback">${t('Оставить отзыв','Leave feedback')} ↗</a></section></main><footer class="wrap"><a href="${home}#projects">← WENSDAY</a><span>Continuum Beta</span></footer></body></html>`;
}
