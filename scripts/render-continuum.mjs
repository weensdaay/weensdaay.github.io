import release from '../continuum-downloads.mjs';

const webOrigin = 'https://continuum-beta.weensdaay.chatgpt.site';

export function renderContinuum(language, site) {
  const en = language === 'en';
  const t = (ru, english) => en ? english : ru;
  const route = en ? '/en/continuum/' : '/continuum/';
  const home = en ? '/en/' : '/';
  const title = t('Continuum Beta — планы, дневник и деньги в одном месте', 'Continuum Beta — plans, a journal and money in one place');
  const description = t('Откройте Continuum в браузере и помогите сделать его лучше.', 'Try Continuum in your browser and help shape the next release.');
  const action = t('Открыть веб-бету', 'Open web beta');
  const feedback = t('Оставить отзыв', 'Leave feedback');
  const releaseUrl = 'https://github.com/weensdaay/weensdaay.github.io/releases/tag/' + release.tag;
  const assetUrl = 'https://github.com/weensdaay/weensdaay.github.io/releases/download/' + release.tag + '/';
  const available = release.android.length + release.mac.length + release.windows.length > 0;
  const features = [
    ['◉', t('Планы на любой срок', 'Plans at every scale'), t('День, неделя, месяц или год. Разбейте большую цель на шаги и отмечайте прогресс по мере работы.', 'From today to this year. Break a big goal into steps and see your progress as you go.')],
    ['✳', t('Дневник и календарь', 'Journal and calendar'), t('Записывайте события и возвращайтесь к ним через календарь с месяцами, неделями и днями.', 'Capture what happened and come back to it through months, weeks and days on the calendar.')],
    ['↗', t('Деньги и идеи', 'Money and ideas'), t('Ведите расходы и доходы, сохраняйте заметки и держите список книг под рукой.', 'Track income and spending, save your notes and keep your reading list nearby.')],
  ];
  const devices = [
    ['Android', t('Откройте веб-бету в Chrome. В меню браузера выберите «Установить» или «Добавить на главный экран».', 'Open the web beta in Chrome, then choose Install or Add to Home screen from the browser menu.'), release.android],
    ['Windows', release.windows.length ? t('Приложение для Windows 10 и 11 на ПК с процессором x64.', 'For x64 PCs running Windows 10 or 11.') : t('Установщик проходит проверку. Веб-бета открывается в браузере.', 'The standalone installer is being tested. The web beta is available now.'), release.windows],
    ['macOS', t('Сборки для Apple Silicon и Intel. Для пакетов использована локальная подпись.', 'Apple Silicon and Intel builds with local signing.'), release.mac],
    ['iPhone', t('Откройте веб-бету в Safari. Нажмите «Поделиться», затем «На экран Домой».', 'Open the web beta in Safari. Choose Share, then Add to Home Screen.'), []],
  ];

  return `<!doctype html>
<html lang="${language}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; img-src 'self'; base-uri 'none'; object-src 'none'; form-action 'none'">
  <meta name="referrer" content="no-referrer">
  <meta name="theme-color" content="#0a0c19">
  <meta name="description" content="${description}">
  <title>${title}</title>
  <link rel="canonical" href="${site.origin}${route}">
  <link rel="alternate" hreflang="ru" href="${site.origin}/continuum/">
  <link rel="alternate" hreflang="en" href="${site.origin}/en/continuum/">
  <link rel="icon" href="/assets/continuum-logo.webp">
  <link rel="stylesheet" href="/continuum.css">
  <link rel="preload" as="image" href="/assets/products/continuum-orbit-hero.jpg">
</head>
<body>
  <header class="c-header c-width">
    <a class="c-brand" href="${home}#projects"><img src="/assets/continuum-logo.webp" width="34" height="34" alt=""> <span>Continuum</span></a>
    <nav aria-label="${t('Навигация', 'Navigation')}">
      <a href="#install">${t('Установка', 'Install')}</a>
      <a href="${webOrigin}/feedback">${feedback}</a>
      <a class="c-language" href="${en ? '/continuum/' : '/en/continuum/'}" lang="${en ? 'ru' : 'en'}">${en ? 'RU' : 'EN'}</a>
    </nav>
  </header>
  <main>
    <section class="c-hero">
      <div class="c-width c-intro">
        <p class="c-tag"><span></span>${t('Публичная бета · предварительная версия', 'Public beta · prerelease')}</p>
        <h1>Continuum<span>.</span></h1>
        <p class="c-lede">${t('Планы, дневник и деньги<br>в одном месте.', 'Plans, a journal and money<br>in one place.')}</p>
        <div class="c-actions">
          <a class="c-button c-button--primary" href="${webOrigin}/">${action}<span aria-hidden="true">↗</span></a>
          <a class="c-button c-button--ghost" href="#install">${available ? t('Скачать', 'Download') : t('Как установить', 'How to install')}<span aria-hidden="true">↓</span></a>
        </div>
        <p class="c-hero-detail">${t('Вход через ChatGPT. У каждого тестировщика своё пространство.', 'Sign in with ChatGPT. Every tester gets a separate workspace.')}</p>
      </div>
    </section>
    <section class="c-width c-feature-list" aria-label="${t('Возможности', 'Features')}">
      ${features.map(([glyph, heading, detail]) => `<article><span class="c-feature-glyph" aria-hidden="true">${glyph}</span><h2>${heading}</h2><p>${detail}</p></article>`).join('')}
    </section>
    <section id="install" class="c-width c-section">
      <div class="c-section-heading"><h2>${t('Установить', 'Install')}</h2><p>${available ? t('Выберите свою платформу. Веб-бету можно установить через браузер.', 'Choose your platform. You can also install the web beta from your browser.') : t('Браузерная версия устанавливается на домашний экран. Отдельные установщики появятся после проверки.', 'Install the web app on your home screen. Standalone downloads will appear as they pass testing.')}</p></div>
      <div class="c-install-list">
        ${devices.map(([heading, detail, files]) => `<article><h3>${heading}</h3><p>${detail}</p>
          <div class="c-install-actions">
            ${files.map(file => `<a class="c-install-download" href="${assetUrl}${file.name}">${en ? file.en : file.ru} ↓</a>`).join('')}
            <a href="${webOrigin}/">${action} ↗</a>
          </div></article>`).join('')}
      </div>
    </section>
    ${release.checksums ? `<div class="c-width c-release-links"><a href="${releaseUrl}">${t('Пререлиз и примечания', 'Prerelease notes')} ↗</a><a href="${assetUrl}SHA256SUMS.txt">SHA-256 ↓</a></div>` : ''}
    <section class="c-width c-feedback">
      <div><h2>${t('Помогите улучшить Continuum', 'Help improve Continuum')}</h2><p>${t('Поставьте оценку от 1 до 5 и расскажите, чего вам не хватило.', 'Rate it from 1 to 5 and tell us what you would change.')}</p></div>
      <a class="c-button c-button--ghost" href="${webOrigin}/feedback">${feedback}<span aria-hidden="true">↗</span></a>
    </section>
  </main>
  <footer class="c-width c-footer"><a href="${home}#projects">← WENSDAY</a><span>Continuum Beta</span></footer>
</body>
</html>`.replace(/[ \t]+$/gm, '');
}
