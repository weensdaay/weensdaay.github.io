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
  const share = `<strong class="share-action"><svg width="17" height="17" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 12V1.5m-3.5 3.6L10 1.5l3.5 3.6M6 8H3v10h14V8h-3"/></svg> ${t('«Поделиться»','Share')}</strong>`;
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
<link rel="icon" href="${assets}icon.png"><link rel="stylesheet" href="/continuum.css?v=paper30"><link rel="stylesheet" href="/orbit.css?v=folio29"><link rel="stylesheet" href="/continuum-tour.css?v=paper30"><script type="module" src="/continuum-film.js?v=folio29"></script><script type="module" src="/continuum-demo.js?v=uhd1"></script></head>
<body><header class="wrap mast"><a class="wordmark" href="${home}#projects"><img src="${assets}icon.png" width="43" height="43" alt="">Continuum</a><nav>
<a href="#try">${t('Редактор','Editor')}</a><a href="#install">${t('Установка','Install')}</a><a href="#feedback">${t('Отзыв','Feedback')}</a>
<a class="lang" href="${en?'/continuum/':'/en/continuum/'}" lang="${en?'ru':'en'}">${en?'RU':'EN'}</a></nav></header>
<main>${renderPlayer(en,false,web)}
<nav class="feature-links wrap" aria-label="${t('Возможности','Features')}">
 <a href="#film">${t('На компьютере','Desktop')}</a><a href="#calendar">${t('Календарь','Calendar')}</a><a href="#iphone">${t('На телефоне','Mobile')}</a><a href="#try">${t('Редактор целей','Goal editor')}</a><a href="#rhythm">${t('Ритм дня','Day rhythm')}</a>
</nav>
<div class="wrap calendar-frame">${renderCalendar(en)}</div>
${renderDemo(en)}
<section class="wrap downloads" id="install" aria-labelledby="release-title">
<link rel="stylesheet" href="/assets/continuum-install.css">
<div class="section-title"><h2 id="release-title">${t('Как установить Continuum','Install Continuum')}</h2><p>${t('Бесплатная веб-бета','Free web beta')} · ${release.webVersion}</p></div>
<div class="web-beta"><div>
<h3>${t('Откройте Continuum в Safari','Open Continuum in Safari')}</h3>
<p>${t('Выполните шаги ниже в новой вкладке Continuum. App Store, аккаунт Apple Developer и установщик не нужны.','Follow the steps below in the new Continuum tab. You don’t need the App Store, an Apple Developer account or an installer.')}</p>
</div><div class="web-actions"><a class="primary" href="${web}/" target="_blank" rel="noopener noreferrer">${t('Открыть Continuum','Open Continuum')} ↗</a><a class="text-link" href="${web}/release.html">${t('Данные и лицензии','Data and licenses')} ↗</a></div></div>
<div class="install-guides">
<article>
<header><svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true"><rect x="8" y="2" width="16" height="28" rx="4"/><path d="M14 5h4M14 27h4"/></svg><h3>iPhone</h3></header>
<ol>
<li><span>${t('В Safari нажмите','In Safari, tap')} ${share}. ${t('Если кнопки нет, откройте меню страницы.','If it’s hidden, open the page menu.')}</span></li>
<li><span>${t('Выберите <strong>«На экран Домой»</strong>.','Choose <strong>Add to Home Screen</strong>.')}</span></li>
<li><span>${t('Включите <strong>«Открыть как веб‑приложение»</strong> и нажмите <strong>«Добавить»</strong>.','Turn on <strong>Open as Web App</strong> and tap <strong>Add</strong>.')}</span></li>
</ol></article>
<article>
<header><svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true"><rect x="4" y="5" width="24" height="17" rx="2"/><path d="M4 22l-2.5 4h29L28 22M14 24h4"/></svg><h3>Mac</h3><small>${t('macOS Sonoma 14 и новее','macOS Sonoma 14 or later')}</small></header>
<ol>
<li><span>${t('В Safari на панели инструментов нажмите','In the Safari toolbar, click')} ${share}.</span></li>
<li><span>${t('Выберите <strong>«Добавить в Dock»</strong>.','Choose <strong>Add to Dock</strong>.')}</span></li>
<li><span>${t('Проверьте название и нажмите <strong>«Добавить»</strong>. Запускайте Continuum из Dock.','Check the name and click <strong>Add</strong>. Open Continuum from the Dock.')}</span></li>
</ol></article>
</div>
<p class="beta-hint">${t('<strong>Первый запуск.</strong> Откройте Continuum по значку. Для синхронизации войдите в тот же аккаунт ChatGPT на всех устройствах. Функции ИИ в бете отключены.','<strong>First launch.</strong> Open Continuum from its icon. Sign in with the same ChatGPT account on each device to sync your entries. AI connections are disabled in this beta.')}</p>
<p class="beta-hint">${t('На Android откройте Continuum в Chrome и выберите в меню «Добавить на главный экран».','On Android, open Continuum in Chrome and choose Add to Home screen from the menu.')}</p>
<details class="older"><summary class="beta-files">${t('Архив установщиков','Archived installers')} · ${release.tag.replace('continuum-v','')}</summary>
<p class="beta-hint">${t('Это предыдущая бета. Она отличается от веб-версии. Перед установкой проверьте платформу и контрольную сумму. Если система не доверяет подписи, используйте веб-версию.','These older beta packages differ from the web version. Check your platform and the checksum before installing. If your device does not trust the signature, use the web app.')}</p>
<p class="beta-hint">${t('Если записи хранятся только на компьютере, сначала завершите синхронизацию в установленном приложении. Для обновления веб-версии ничего скачивать не нужно.','If your entries are stored only on your computer, finish syncing them in your installed app first. The web update requires no download.')}</p>
<div class="platforms">${devices.map(([name,detail,links])=>`<article><h3>${name}</h3><p>${detail}</p><div>${links.length?links.map(file=>`<a href="${files}${file.name}">${en?file.en:file.ru} ↓</a>`).join(''):`<a href="${web}/">${browser} ↗</a>`}</div></article>`).join('')}</div>
<p class="release"><a href="https://github.com/weensdaay/weensdaay.github.io/releases/tag/${release.tag}">${t('Об установщиках','Installer notes')} ↗</a><a href="${files}SHA256SUMS.txt">SHA-256 ↓</a></p></details></section>
<section class="wrap feedback" id="feedback"><div><h2>${t('Как вам Continuum?','How was Continuum?')}</h2><p>${t('Оценка и текст видны вам и команде Continuum. Для отправки войдите в своё пространство.','Your rating and text are visible to you and the Continuum team. Sign in to send feedback.')}</p></div><a href="${web}/feedback">${t('Оставить отзыв','Leave feedback')} ↗</a></section></main><footer class="wrap"><a href="${home}#projects">← WENSDAY</a><span>Continuum Beta</span></footer></body></html>`;
}
