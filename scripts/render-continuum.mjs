import release from '../continuum-downloads.mjs';
import {renderPlayer} from './render-continuum-player.mjs';
import {renderCalendar} from './render-portfolio.mjs';
import {renderDemo} from './render-continuum-demo.mjs';

const web = 'https://continuum-beta.weensdaay.chatgpt.site';
const assets = '/assets/continuum-film/';
const files = 'https://github.com/weensdaay/weensdaay.github.io/releases/download/' + release.tag + '/';
export function renderContinuum(language, site) {
  const en = language === 'en';
  const t = (ru, eng) => en ? eng : ru;
  const home = en ? '/en/' : '/';
  const title = t('Continuum — календарь, цели и ритм дня','Continuum — calendar, goals and day rhythm');
  const description = t('Посмотрите, как в Continuum закрывают цели, листают календарь, исследуют расходы и учат английский. Откройте бесплатную веб-версию.', 'See goals, a radial calendar, finances, notes and English lessons in action. Open the free web beta.');
  const browser = t('Открыть в браузере', 'Open in browser');
  const devices = [
    ['macOS', t('Для Mac с Apple Silicon и Intel. Локальная подпись. Нотарификации Apple нет.', 'For Macs with Apple Silicon or Intel. Locally signed without Apple notarization.'), release.mac],
    ['Windows', t('Установщик x64 для Windows 10 и 11. Подпись издателя отсутствует.', 'An x64 installer for Windows 10 and 11. Publisher signature unavailable.'), release.windows],
    ['Android', t('APK открывает Continuum в системном браузере.', 'The APK opens Continuum in your system browser.'), release.android],
    ['iPhone', t('В Safari откройте веб-бету. Нажмите «Поделиться» → «На экран Домой».', 'Open the web beta in Safari, then choose Share → Add to Home Screen.'), []],
  ];
  return `<!doctype html><html lang="${language}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; frame-src 'self'; img-src 'self'; media-src 'self'; base-uri 'none'; object-src 'none'; form-action 'none'">
<script src="/secure.js"></script>
<meta name="theme-color" content="#f6f7f9"><meta name="referrer" content="no-referrer"><meta name="description" content="${description}">
<meta property="og:url" content="${site.origin}${home}continuum/"><meta property="og:title" content="${title}"><meta property="og:description" content="${description}"><meta property="og:image" content="${site.origin}/assets/continuum-uhd/calendar.webp">
<title>${title}</title><link rel="canonical" href="${site.origin}${home}continuum/">
<link rel="alternate" hreflang="x-default" href="${site.origin}/continuum/"><link rel="alternate" hreflang="ru" href="${site.origin}/continuum/"><link rel="alternate" hreflang="en" href="${site.origin}/en/continuum/">
<link rel="icon" href="${assets}icon.png"><link rel="stylesheet" href="/continuum.css?v=folio29"><link rel="stylesheet" href="/orbit.css?v=folio29"><link rel="stylesheet" href="/continuum-tour.css?v=folio29"><script type="module" src="/continuum-film.js?v=folio29"></script><script type="module" src="/continuum-demo.js?v=uhd1"></script></head>
<body><header class="wrap mast"><a class="wordmark" href="${home}#projects"><img src="${assets}icon.png" width="43" height="43" alt="">Continuum</a><nav>
<a href="#try">${t('Редактор','Editor')}</a><a href="#install">${t('Установка','Install')}</a><a href="#feedback">${t('Отзыв','Feedback')}</a>
<a class="lang" href="${en?'/continuum/':'/en/continuum/'}" lang="${en?'ru':'en'}">${en?'RU':'EN'}</a></nav></header>
<main>
<section class="wrap product-intro">
 <h1>Continuum</h1>
 <p>${t('Поставьте цель на год, разбейте её на шаги и отмечайте, что удалось сделать сегодня.','Set a goal for the year, break it into steps and track what you get done today.')}</p>
 <div><a class="primary web-entry" href="${web}/">${t('Открыть бесплатно','Open for free')} ↗</a>
 <a class="text-link" href="#install">${t('Как установить','How to install')} ↓</a></div>
 <small>${t('Для входа нужен аккаунт ChatGPT. Демо ниже работает без входа.','Sign in with ChatGPT to use the web app. Try the demo below without an account.')}</small>
</section>
<div class="wrap calendar-frame">${renderCalendar(en)}</div>
<nav class="feature-links wrap" aria-label="${t('Возможности','Features')}">
 <a href="#film">${t('На компьютере','Desktop')}</a><a href="#iphone">${t('На телефоне','Mobile')}</a><a href="#try">${t('Редактор целей','Goal editor')}</a><a href="#rhythm">${t('Ритм дня','Day rhythm')}</a>
</nav>
${renderPlayer(en)}
${renderDemo(en)}
<section class="wrap downloads" id="install" aria-labelledby="release-title">
<div class="section-title"><h2 id="release-title">${t('Как начать','Getting started')}</h2><p>${t('Бесплатная публичная бета','Free public beta')}</p></div>
<ol class="start-steps">
<li><h3>${t('Откройте веб-версию','Open the web app')}</h3><p>${t('На телефоне или компьютере войдите через свой аккаунт ChatGPT. Установщик для этого не нужен.','On your phone or computer, sign in with your own ChatGPT account. No installer is required.')}</p></li>
<li><h3>${t('Добавьте первую цель','Add your first goal')}</h3><p>${t('Откройте план на день, нажмите «+» и напишите, что хотите сделать. Отметьте результат, когда закончите.','Open the day plan, press + and write down what you want to do. Mark your progress when you finish.')}</p></li>
<li><h3>${t('Сохраните ярлык','Keep it handy')}</h3><p>${t('На iPhone в Safari выберите «Поделиться» → «На экран Домой». На Android откройте меню Chrome и выберите «Добавить на главный экран». На компьютере сохраните закладку.','In Safari on iPhone, choose Share → Add to Home Screen. In Chrome on Android, choose Add to Home screen. On desktop, bookmark the page.')}</p></li>
</ol>
<div class="web-beta"><div><h3>${t('Веб-версия','Web app')} · ${release.webVersion}</h3>
<p>${t('Цветные теги целей, заметки и карта связей в браузере. Чтобы продолжить с прежними записями, войдите в тот же аккаунт ChatGPT.','Goal tags, notes and a map of connections in your browser. Sign in with the same ChatGPT account to keep working with your synced entries.')}</p>
<p>${t('Записи синхронизируются между вашими устройствами. Функции ИИ в бете отключены.','Entries sync across your devices. AI connections are disabled in this beta.')}</p></div>
<div class="web-actions"><a class="primary" href="${web}/">${browser} ↗</a><a class="text-link" href="${web}/release.html">${t('Данные и лицензии','Data and licenses')} ↗</a></div></div>
<details class="older"><summary class="beta-files">${t('Архив установщиков','Archived installers')} · ${release.tag.replace('continuum-v','')}</summary>
<p class="beta-hint">${t('Это предыдущая бета. Она отличается от веб-версии. Перед установкой проверьте платформу и контрольную сумму. Если система не доверяет подписи, используйте веб-версию.','These older beta packages differ from the web version. Check your platform and the checksum before installing. If your device does not trust the signature, use the web app.')}</p>
<p class="beta-hint">${t('Если записи хранятся только на компьютере, сначала завершите синхронизацию в установленном приложении. Для обновления веб-версии ничего скачивать не нужно.','If your entries are stored only on your computer, finish syncing them in your installed app first. The web update requires no download.')}</p>
<div class="platforms">${devices.map(([name,detail,links])=>`<article><h3>${name}</h3><p>${detail}</p><div>${links.length?links.map(file=>`<a href="${files}${file.name}">${en?file.en:file.ru} ↓</a>`).join(''):`<a href="${web}/">${browser} ↗</a>`}</div></article>`).join('')}</div>
<p class="release"><a href="https://github.com/weensdaay/weensdaay.github.io/releases/tag/${release.tag}">${t('Об установщиках','Installer notes')} ↗</a><a href="${files}SHA256SUMS.txt">SHA-256 ↓</a></p></details></section>
<section class="wrap feedback" id="feedback"><div><h2>${t('Как вам Continuum?','How was Continuum?')}</h2><p>${t('Оценка и текст видны вам и команде Continuum. Для отправки войдите в своё пространство.','Your rating and text are visible to you and the Continuum team. Sign in to send feedback.')}</p></div><a href="${web}/feedback">${t('Оставить отзыв','Leave feedback')} ↗</a></section></main><footer class="wrap"><a href="${home}#projects">← WENSDAY</a><span>Continuum Beta</span></footer></body></html>`;
}
