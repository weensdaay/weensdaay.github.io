export function renderStream(language, config) {
  const en=language==='en';
  const t=(ru,english)=>en?english:ru;
  const home=en?'/en/':'/';
  const api='https://wensday-ride.weensdaay.chatgpt.site';
  const icon=(id)=>'<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#'+id+'"/></svg>';
  const external='target="_blank" rel="noopener noreferrer"';
  const twitch=config.twitch&&/^https:\/\/www\.twitch\.tv\/[a-z0-9_]{3,25}\/?$/i.test(config.twitch)?config.twitch:null;
  return `<!doctype html>
<html lang="${language}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; font-src 'self'; script-src 'self'; img-src 'self' https://tile.openstreetmap.org https://tiles.maps.eox.at data:; connect-src 'self' ${api} https://wensday-analytics.zendard78.workers.dev https://api.country.is; form-action 'none'; base-uri 'none'; object-src 'none'">
<script src="/secure.js"></script>
<meta name="referrer" content="strict-origin-when-cross-origin"><meta name="theme-color" content="#efede6">
<title>${t('Стрим с байка','Live ride')} · WENSDAY</title>
<meta name="description" content="${t('Еду по Бали, а вы выбираете дорогу. Смотрите стрим и собирайте километры вместе.','Ride with me in Bali. Watch the stream, pick a destination and fund the next ride together.')}">
<link rel="canonical" href="${config.origin}${home}stream/"><meta property="og:image" content="${config.origin}/assets/hero-beach-ride.webp">
<link rel="icon" href="/favicon.svg"><link rel="stylesheet" href="/assets/leaflet/leaflet.css"><link rel="stylesheet" href="/stream.css?v=5">
<script defer src="/countdown.js?v=1"></script><script defer src="/locale.js?v=3"></script><script defer src="/assets/leaflet/leaflet.js"></script><script type="module" src="/stream.js?v=5"></script><script type="module" src="/analytics.js?v=ride2"></script>
</head><body data-api="${api}">
<svg class="symbols" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<symbol id="twitch" viewBox="0 0 24 24"><path fill="currentColor" fill-rule="evenodd" d="M4.75 0 .5 4.25v15.5H6v4.2l4.22-4.2H14L23.5 10V0Zm1.6 1.7h15.4v7.55l-4.4 4.45H13l-3.87 3.91V13.7H6.35Zm5.05 3.1h1.85v5.2H11.4Zm5.2 0h1.85v5.2H16.6Z"/></symbol>
<symbol id="yt" viewBox="0 0 24 24"><path fill="currentColor" d="M23 6q-.3-2-3-2.4C16 3 8 3 4 3.6Q1 4 1 7a38 38 0 0 0 0 10q.3 3 3 3.3a78 78 0 0 0 16 0q3-.3 3-3.3a42 42 0 0 0 0-11M10 8l7 4-7 4Z" fill-rule="evenodd"/></symbol>
<symbol id="tt" viewBox="0 0 24 24"><path fill="currentColor" d="M14 2h3c.5 3.2 2.3 5 5.3 5.3v3.8a9.4 9.4 0 0 1-5.6-1.9v6.3a7.1 7.1 0 1 1-8.4-7V12a3.5 3.5 0 1 0 4.6 3.3V2Z"/></symbol>
<symbol id="star" viewBox="0 0 24 24"><path fill="currentColor" d="M12 0l2 7 7-4-4 7 7 2-7 2 4 7-7-4-2 7-2-7-7 4 4-7-7-2 7-2-4-7 7 4Z"/></symbol>
</svg>
<header class="wrap top"><a class="brand" href="${home}">WENSDAY${icon('star')}</a><nav><a href="#ride">${t('Маршрут','Route')}</a><a href="#actions">${t('Донаты','Donations')}</a><a href="#bike">${t('На байк','Bike fund')}</a></nav>
<a class="lang" data-lang="${en?'ru':'en'}" href="${en?'/stream/?lang=ru':'/en/stream/?lang=en'}" lang="${en?'ru':'en'}">${en?'RU':'EN'}</a></header>
<main class="wrap"><section class="intro">
<div class="lead">
<div class="status"><span id="live" role="status">${t('Проверяю эфир…','Checking stream…')}</span><span>IRL / BALI</span></div>
<h1>${t('Стрим<br><em>с байка.</em>','Live<br><em>ride.</em>')}</h1>
<p>${t('Я за рулём. Куда едем дальше — решаете вы.','I’m riding. You decide where we go next.')}</p>
<div class="next-ride" hidden data-countdown><span><b></b><time></time></span><strong role="timer" aria-live="off"></strong></div>
<div class="platforms">
${twitch?`<a class="twitch" data-track="stream-twitch" href="${twitch}" ${external}>${icon('twitch')} Twitch</a>`:`<button type="button" class="twitch" disabled>${icon('twitch')} Twitch <small>${t('Скоро','Coming soon')}</small></button>`}
<a data-track="stream-youtube" href="${config.science[0].url}/live" ${external}>${icon('yt')} YouTube</a><a data-track="stream-tiktok" href="${config.science[1].url}/live" ${external}>${icon('tt')} TikTok</a></div></div>
<div class="photos" aria-hidden="true"><figure class="back"><img src="/assets/hero-lake-road.webp" alt=""></figure><figure class="front"><img src="/assets/hero-beach-ride.webp" alt=""></figure><div class="sticker">${icon('star')}<b>RIDE<br>WITH ME</b></div></div>
</section>
<div id="network" hidden role="status"></div>
<section id="ride"><div class="titlebar"><h2>${t('Куда едем?','Where to?')}</h2><span id="price"></span></div>
<div id="journey" hidden>
 <div class="journey-head"><strong id="progressText"></strong><button type="button" id="allStops">${t('Весь путь','Full route')} <span aria-hidden="true">⤢</span></button></div>
 <div id="stopList" aria-label="${t('Оплаченные точки','Funded stops')}"></div>
</div>
<div class="planner">
<div class="mapwrap"><div id="map" aria-label="${t('Карта маршрута','Route map')}"></div><div class="map-modes" role="group" aria-label="${t('Вид карты','Map style')}"><button type="button" id="streets" aria-pressed="true">${t('Карта','Map')}</button><button type="button" id="satellite" aria-pressed="false">${t('Спутник','Satellite')}</button></div>
<button type="button" id="center" aria-label="${t('К старту','Recenter')}" title="${t('К старту','Recenter')}"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2.5" fill="currentColor"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4"/></svg></button><span id="location"></span></div>
<div class="options"><div class="mode" role="group" aria-label="${t('Как собрать','Funding mode')}"><button id="solo" aria-pressed="true">${t('Соло','Solo')}</button><button id="together" aria-pressed="false">${t('Вместе','Together')}</button></div>
<p id="instructions"></p>
<label for="budget">${t('Лимит на маршрут','Route budget')}</label>
<div class="money"><input id="budget" type="text" inputmode="decimal" placeholder="${t('Без лимита','No limit')}" maxlength="10"><span>USDT</span></div>
<p id="range"></p>
<div class="result" aria-live="polite"><b id="distance">— ${t('км','km')}</b><b id="cost">— USDT</b></div>
<p id="mapmsg" role="status"></p><button id="ridePay" class="cta" disabled>${t('Выбрать маршрут','Select route')}</button></div></div>
<div class="map-key" hidden id="legend"><span id="traceKey">${t('Проехал · примерно','Travelled · approx.')}</span><span id="legKey">${t('Оплачено','Funded')}</span><span id="poolKey">${t('Идёт сбор','Open goal')}</span></div>
<div id="credits" hidden><a href="https://s2maps.eu/" ${external}>Sentinel-2 cloudless</a> by <a href="https://eox.at/" ${external}>EOX IT Services GmbH</a> (Contains modified Copernicus Sentinel data 2016 &amp; 2017) · <a href="https://creativecommons.org/licenses/by/4.0/" ${external}>CC BY 4.0</a></div>
<div class="route-notes"><p>${t('На карте виден примерный район. Новую дорогу считаю от последней оплаченной точки. Задай лимит и нажми на карту, чтобы увидеть, докуда хватит.','My location is approximate. Each new leg starts at the last funded stop. Set a budget and tap the map to see how far it takes you.')}</p>
<details><summary>${t('Как проходит поездка?','How does it work?')}</summary><p>${t('Вместе — это одна точка и несколько донатов. После первого подтверждённого взноса маршрут появляется у остальных зрителей. Очередь общая для «Соло» и «Вместе». Кто первым собрал всю сумму, тот едет первым. Если очередь изменилась во время оплаты, обновится дорога, а сумма останется прежней. Еду, когда это безопасно. Если доехать нельзя, предложу замену в эфире. Частичные взносы поддерживают поездку, даже если сбор не закроется. Автоматического возврата нет.','Contribute together towards one destination. The route appears for everyone after the first confirmed donation. Solo and shared rides enter the same queue in the order they’re fully funded. If the queue changes during payment, the road updates and your price stays the same. I ride when it’s safe. If the road is blocked, I’ll suggest an alternative live. Partial contributions support the ride even if the target isn’t reached. No automatic refunds.')}</p></details></div>
<div id="groups" hidden><h3>${t('Собираем вместе','Shared rides')}</h3><div id="groupList"></div></div>
</section>
<section id="actions"><div class="titlebar"><h2>${t('В прямом эфире','On the road')}</h2><button type="button" id="sound" aria-pressed="false"><svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-5v16l-5-5H3Z"/><path class="mute" d="m16 9 6 6m0-6-6 6"/><path class="waves" d="M16 9q2 3 0 6m3-9q5 6 0 12"/></svg><span>${t('Звук выкл.','Sound off')}</span></button></div><p id="availability"></p><div id="actionList"></div></section>
<template id="honk-art"><span class="ride-object"><img src="/assets/ride-klaxon.webp" width="840" height="560" alt="" loading="lazy" decoding="async"></span></template>
<template id="motor-art"><span class="ride-object"><img src="/assets/ride-akra.webp" width="840" height="560" alt="" loading="lazy" decoding="async"></span></template>
<template id="extra-art"><svg class="toy" viewBox="0 0 216 130" aria-hidden="true"><path d="m116 7 6 32 37-21-20 35 36 9-33 9 17 34-33-18-11 34-11-34-35 18 17-34-34-9 35-9-18-35 34 21Z" stroke="#172920" stroke-width="4" fill="#f5f6e8" stroke-linejoin="round"/></svg></template>
<section id="bike"><div class="bike-copy"><div class="eyeline">${icon('star')} ${t('ОБЩАЯ ЦЕЛЬ','OUR GOAL')}</div>
<h2>${t('На новый<br><em>мотоцикл.</em>','The next<br><em>motorbike.</em>')}</h2>
<div class="round-thanks"><div class="bubble"><img loading="lazy" src="/assets/portrait.webp" alt=""><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 12 21 5l-3 15-6-5-3 3v-4l8-6-10 5z"/></svg></div>
<div><strong>${t('Запишу тебе личный кружок в Telegram','A personal Telegram video from me')}</strong><p>${t('За любую сумму. Оставь свой @ник при переводе, чтобы я мог тебя найти.','For any amount. Leave your @username when you donate so I can reach you.')}</p></div></div>
<div class="progress-label"><b id="raised">—</b><span id="target">—</span></div><progress value="0" max="1" id="total"></progress><button class="cta" id="give" disabled>${t('Поддержать','Contribute')}</button></div>
<img loading="lazy" src="/assets/night-ride.webp" alt="${t('На байке ночью','A night ride')}"></section>
<div id="resume"></div></main>
<footer class="wrap"><a href="${home}">WENSDAY</a><a href="${config.telegram}" data-track="telegram" ${external}>Telegram</a><a data-track="contact-email" href="mailto:${config.contact.email}">${t('Помощь с донатом','Donation help')}</a><button data-analytics-opt-out data-enabled="${t('Отключить статистику','Opt out of analytics')}" data-disabled="${t('Включить статистику','Enable analytics')}"></button></footer>
<dialog id="checkout" aria-labelledby="caption"><button id="cancel" aria-label="${t('Закрыть','Close')}">×</button>
<small>USDT / BNB SMART CHAIN · BEP20</small><h3 id="caption"></h3>
<form id="choose"><div id="edit"><div class="presets"></div><div class="money"><input id="custom" placeholder="${t('Своя сумма','Other amount')}" inputmode="decimal" maxlength="10" aria-label="${t('Сумма','Amount')}"><span>USDT</span></div></div>
<p id="terms"></p><label for="contact">Telegram · ${t('по желанию','optional')}</label><input id="contact" placeholder="@username" maxlength="33" autocomplete="off" autocapitalize="none" spellcheck="false"><p>${t('Ник вижу только я. Хранится до 30 дней для личной благодарности.','Only I can see your handle. It stays on file up to 30 days for your thank-you.')}</p>
<button class="cta" id="issue">${t('Получить реквизиты','Get payment details')}</button></form>
<div id="transfer" hidden><div class="payment"><img src="/assets/travel-usdt-bep20.png" width="112" height="112" alt="BEP20 QR"><div><strong id="amount"></strong><button id="copyAmount">${t('Копировать сумму','Copy amount')}</button><div id="timer"></div></div></div>
<code id="wallet"></code><button class="secondary" id="copyWallet">${t('Копировать адрес','Copy address')}</button>
<p>${t('QR содержит адрес. Отправь точную сумму со всеми знаками после запятой. Последние цифры связывают платёж со счётом. Комиссия оплачивается отдельно. Используй кошелёк, который сохраняет все цифры.','QR contains the address. Send the exact amount with all decimal places. The last digits identify your payment. Pay fees separately. Use a wallet that preserves every digit.')}</p>
<label for="hash">${t('Хеш транзакции, если платёж задержался','Transaction hash if delayed')}</label><input id="hash" placeholder="0x…" autocomplete="off"><button class="cta" id="check">${t('Проверить перевод','Check payment')}</button></div>
<p id="message" role="status"></p><a id="receipt" hidden ${external}>BscScan</a><a id="help" href="mailto:${config.contact.email}">${t('Помощь с переводом','Payment support')}</a></dialog>
</body></html>`;
}
