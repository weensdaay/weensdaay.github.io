import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import config from '../site.config.mjs';
import media from '../media.config.mjs';
import translations from '../translations.mjs';
import analytics from '../analytics.config.mjs';
import {analyticsCatalog,destinationID} from './analytics-catalog.mjs';
import {renderFilms} from './render-portfolio.mjs';
import {renderStats} from './render-stats.mjs';
import {renderExhibits} from './render-exhibits.mjs';
import {renderBaliPreview} from './render-projects.mjs';
import {renderContinuum} from './render-continuum.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'docs');
const latestVlogs = JSON.parse(await fs.readFile(path.join(root,'stats/vlogs.json'),'utf8'));
const stats = JSON.parse(await fs.readFile(path.join(root,'stats/snapshot.json'),'utf8'));
const esc = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const icon = name => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const validUrl = url => {
  if (url === null) return false;
  const parsed = new URL(url);
  if (parsed.protocol !== 'https:' || parsed.username || parsed.password) throw new Error(`Public links must use HTTPS: ${url}`);
  return true;
};
const external = url => `href="${esc(url)}" target="_blank" rel="noopener noreferrer"`;
const soon = name => `type="button" data-soon="${esc(name)}" aria-label="${esc(name)} — скоро"`;
const social = items => items.map(item => {
  const available = validUrl(item.url);
  const tag = available ? 'a' : 'button';
  return `<${tag} class="social-row${available ? '' : ' is-soon'}" ${available ? external(item.url) : soon(item.name)}>${icon(item.icon)}<span class="social-copy"><strong>${esc(item.name)}</strong><span>${esc(item.label)}</span></span>${available ? icon('arrow') : '<span class="soon-label">скоро</span>'}</${tag}>`;
}).join('\n');
const telegram = (label, classes='') => config.telegram
  ? `<a class="telegram-link ${classes}" ${external(config.telegram)}>${icon('telegram')}<span>${label}</span>${icon('arrow')}</a>`
  : `<button class="telegram-link ${classes}" ${soon('Telegram')}>${icon('telegram')}<span>${label}</span><span class="tg-soon">скоро</span></button>`;
const project = (key, label) => config.projects[key]
  ? `<a class="project-link" ${external(config.projects[key])}><span>${label}</span>${icon('arrow')}</a>`
  : `<button class="project-link" ${soon(label)}><span>${label}</span><span class="soon-label">скоро ${icon('arrow')}</span></button>`;

const platformInfo = {youtube:['youtube','YouTube'],shorts:['youtube','YouTube Shorts'],tiktok:['tiktok','TikTok'],instagram:['instagram','Instagram · Reels']};
const gallery = (items, {label, classes='', interval=6000, controls=true, eager=false, offset=0, captions=true}={}) => {
  if (!items.length) return '';
  const ordered = [...items.slice(offset), ...items.slice(0,offset)];
  return `<div class="media-gallery ${classes}" data-gallery data-interval="${interval}" role="group" aria-label="${esc(label)}" aria-roledescription="карусель">
    <div class="media-stage">${ordered.map((item,index) => {
      if (item.url) validUrl(item.url);
      const tag = item.url ? 'a' : 'div';
      const platform = platformInfo[item.platform];
      return `<${tag} class="media-slide${index === 0 ? ' is-active' : ''}" ${item.url ? external(item.url) : ''} ${index ? 'aria-hidden="true" inert' : ''} data-title="${esc(item.title)}">
        <img ${index ? 'data-src' : 'src'}="./${esc(item.src)}" width="${item.width || 720}" height="${item.height || 960}" alt="${esc(item.alt)}" ${index ? '' : eager ? '' : 'loading="lazy"'} decoding="async">
        ${platform ? `<span class="slide-platform">${icon(platform[0])}${platform[1]}</span>` : ''}
        ${captions ? `<span class="slide-copy"><span>${esc(item.title)}</span>${item.url ? icon('arrow') : ''}</span>` : ''}
      </${tag}>`;
    }).join('')}</div>
    ${controls ? `<div class="gallery-controls"><span class="gallery-count" aria-hidden="true">01 / ${String(items.length).padStart(2,'0')}</span><button type="button" data-slide="-1" aria-label="Предыдущий кадр: ${esc(label)}">←</button><button type="button" data-slide="1" aria-label="Следующий кадр: ${esc(label)}">→</button><span class="sr-only gallery-status" role="status"></span></div>` : ''}
  </div>`;
};
// Linked portrait clips stay accessible with native horizontal scrolling, including without JS.
const clipStrip = (items, label) => `<div class="clip-strip" data-clip-strip role="group" aria-label="${esc(label)}">
  <div class="clip-track">${items.map(item => `<a class="clip" ${external(item.url)}><img src="./${esc(item.src)}" width="${item.width}" height="${item.height}" loading="lazy" decoding="async" alt=""><span class="clip-platform">${icon(platformInfo[item.platform][0])}${platformInfo[item.platform][1]}</span><strong>${esc(item.title)}</strong></a>`).join('')}</div>
  <div class="gallery-controls" hidden><span class="gallery-count" aria-hidden="true"></span><button type="button" data-step="-1" aria-label="Предыдущий кадр: ${esc(label)}">←</button><button type="button" data-step="1" aria-label="Следующий кадр: ${esc(label)}">→</button></div></div>`;
const mailto = `mailto:${config.contact.email}?subject=${encodeURIComponent(config.contact.subject)}`;
const quickLinks = [
  {name:'Стрим',icon:'star',url:'/stream/',detail:'Выбрать маршрут эфира'},
  ...config.science.map(item => ({...item, name:`${item.name} · научпоп`, detail:'Научно-познавательный контент', soonName:item.name})),
  ...config.life.map(item => ({...item, name:`${item.name} · ${item.icon === 'youtube' ? 'влоги' : 'жизнь'}`,detail:'Путешествия и личный блог', soonName:item.name})),
  ...config.music.map(item => ({...item,detail:'Andry Wednesday · музыка'})),
  ...config.books.map(item => ({...item,icon:'book',detail:'Андрей Середа · книги'})),
  {name:'Telegram',icon:'telegram',url:config.telegram,detail:'Главное место встречи'},
  {name:'Continuum',icon:'star',url:config.projects.continuum,detail:'Пространство для целей'},
  {name:'The Hundred',icon:'star',url:config.projects.hundred,detail:'Искусство на шлемах'},
  {name:'Bali Trips',icon:'arrow',url:config.projects.bali,detail:'Путешествия по Бали'},
  {name:'GlowRoster',icon:'star',url:config.projects.glowroster,detail:'Каталог креаторов · 18+'},
  {name:'IconBeast',icon:'star',url:config.projects.iconbeast,detail:'Студия иконок для приложений'},
  {name:'Сотрудничество и реклама',icon:'mail',url:mailto,detail:config.contact.email},
  ...media.albums.map(item => ({...item,name:item.title,icon:'music',detail:'Andry Wednesday · релиз'})),
  ...media.science.map(item => ({...item,name:item.title,icon:item.platform === 'tiktok' ? 'tiktok' : 'youtube',detail:item.platform === 'tiktok' ? 'TikTok · научпоп' : 'YouTube · научпоп'})),
  ...media.reels.map(item => ({...item,name:item.title,icon:'instagram',detail:'Instagram · путешествия'})),
  ...media.vlogs.map(item => ({...item,name:item.title,icon:'youtube',detail:'Смотреть · влог'}))
];
// A mixed order without JavaScript, reshuffled once per visit in the browser.
const mixedLinks = quickLinks.map((item,index) => ({item,order:(index * 13) % quickLinks.length})).sort((a,b)=>a.order-b.order).map(({item}) => item);
const quickLink = item => {
  const available = item.url !== null;
  const tag = available ? 'a' : 'button';
  const destination = item.url === mailto || item.url === '/stream/' ? `href="${esc(item.url)}"` : available && validUrl(item.url) ? external(item.url) : soon(item.soonName || item.name);
  return `<${tag} class="quick-chip" ${destination}>${icon(item.icon)}<span><strong>${esc(item.name)}</strong><small>${esc(item.detail)}</small></span>${available ? icon('arrow') : '<span class="soon-label">скоро</span>'}</${tag}>`;
};

for (const url of [config.origin, config.telegram, ...Object.values(config.projects)]) validUrl(url);
let html = await fs.readFile(path.join(root,'src/index.html'), 'utf8');
const tokens = {
  'fund-wallets': [
    {id:'bsc', network:'BNB Smart Chain', standard:'BEP20', address:'0x9Ba866F6593c9E251082Ea33D373698b954978C1'},
    {id:'tron', network:'TRON', standard:'TRC20', address:'TKkZEUpZEYkQn79Fs8PqR8caygJhCYBGRh'},
  ].map(({id,network,standard,address}) => `<div class="fund-wallet wallet-${id}">
    <img src="./assets/travel-usdt-${standard.toLowerCase()}.png" width="296" height="296" loading="lazy" alt="QR-код адреса для USDT в сети ${network}">
    <div class="fund-network"><strong>USDT · ${network} (${standard})</strong><p>Выбери эту сеть при отправке. Сумму укажи в своём кошельке.</p>
      <code dir="ltr">${address}</code>
      <button type="button" class="fund-copy-address" data-standard="${standard}" hidden>Скопировать адрес</button>
    </div></div>`).join(''),
  'public-stats': '<!--PUBLIC-STATS-->',
  'analytics-privacy': analytics.endpoint ? '<details class="analytics-privacy"><summary>Конфиденциальность</summary><p>Считаем посещения и переходы по кнопкам: платформа, страна, тип устройства. Без cookies, записи экрана и имён. IP-адреса не сохраняем. Случайный номер визита живёт до 30 минут бездействия, максимум 4 часа; история событий — 90 дней. Страна определяется по соединению и может отражать VPN. Для сбора используем Cloudflare. Сигналы Do Not Track и Global Privacy Control учитываются.</p><button type="button" data-analytics-opt-out data-enabled="Отключить статистику в этом браузере" data-disabled="Статистика отключена · включить со следующего открытия" aria-pressed="false">Отключить статистику в этом браузере</button></details>' : '',
  'analytics-connect': analytics.endpoint ? ` ${esc(new URL(analytics.endpoint).origin)}` : '',
  title: esc(config.title), description: esc(config.description), origin: esc(config.origin),
  'contact-email': esc(config.contact.email),
  'thanks-mailto': `mailto:${esc(config.contact.email)}?subject=WENSDAY%20%2F%20Telegram`,
  'contact-mailto': `mailto:${esc(config.contact.email)}?subject=${encodeURIComponent(config.contact.subject)}`,
  'quick-links': mixedLinks.map(quickLink).join(''),
  'hero-left': gallery(media.photos.filter((_,index)=>index%3===1),{label:'По пути',classes:'polaroid-gallery',interval:7400,controls:false,eager:true,captions:false}),
  'hero-center': gallery(media.photos.filter((_,index)=>index%3===0),{label:'Моменты моей жизни',classes:'polaroid-gallery',interval:6200,controls:false,eager:true,captions:false}),
  'hero-right': gallery(media.photos.filter((_,index)=>index%3===2),{label:'За кадром',classes:'polaroid-gallery',interval:8600,controls:false,eager:true,captions:false}),
  'science-gallery': clipStrip(media.science,'Видео о науке'),
  'life-gallery': gallery(media.photos,{label:'Путешествия и жизнь',classes:'travel-gallery',offset:1,interval:7200,controls:false,captions:false}),
  'reel-gallery': clipStrip(media.reels,'Instagram — путешествия и Reels'),
  'latest-vlogs': `<div class="latest-vlogs"><strong class="vlog-archive-label">Свежие выпуски</strong><div class="vlog-latest-list">${latestVlogs.videos.map(({id,title}) => `<a class="vlog-latest-item" data-video="${esc(id)}" ${external('https://www.youtube.com/watch?v=' + id)}><img loading="lazy" decoding="async" src="./assets/vlog-${esc(id)}.webp" width="320" height="180" alt=""><span>${esc(title)}</span></a>`).join('')}</div></div>`,
  'popular-vlogs': `<div class="vlog-latest-list">${['vlog-grodno','vlog-braslav'].map(name => {
    const item = media.vlogs.find(item => item.src === 'assets/'+name+'.webp');
    return `<a class="vlog-latest-item" ${external(item.url)}><img src="./${esc(item.src)}" width="${item.width}" height="${item.height}" loading="lazy" decoding="async" alt=""><span>${esc(item.title)}</span></a>`;
  }).join('')}</div>`,
  'album-gallery': gallery(media.albums,{label:'Релизы Andry Wednesday',classes:'album-gallery',interval:6700}),
  'science-links': social(config.science), 'life-links': social(config.life),
  'instagram-hero': `<a class="social-cta hero-instagram" ${external(config.life.find(link=>link.icon==='instagram').url)}>${icon('instagram')}<span>Мой Instagram</span></a>`,
  'telegram-hero': `<a class="text-link" ${external(config.telegram)}>${icon('telegram')}Мой Telegram</a>`,
  'telegram-footer': telegram('Быть на связи', 'footer-telegram'),
  'telegram-mobile': telegram('Telegram', 'mobile-telegram'),
  'music-links': config.music.map(item => {
    const available = validUrl(item.url);
    return `<${available ? 'a' : 'button'} class="music-link" ${available ? external(item.url) : soon(item.name)}>${icon(item.icon)}<span>${esc(item.name)}</span>${available ? icon('arrow') : '<span class="soon-label">скоро</span>'}</${available ? 'a' : 'button'}>`;
  }).join('\n'),
  'book-links': config.books.map(book => `<a class="book-link" ${external(book.url)}><span>${esc(book.name)}</span>${icon('arrow')}</a>`).join('\n'),
  'project-hundred': project('hundred', 'The Hundred'),
  'project-continuum': project('continuum', 'Continuum'),
  'project-bali': project('bali', 'Bali Trips'),
  'project-iconbeast': project('iconbeast', 'IconBeast'),
  'project-showcase': '<!--PROJECT-EXHIBITS-->',
};
html = html.replace(/\{\{([a-z-]+)\}\}/g, (_, key) => {
  if (!(key in tokens)) throw new Error(`Unknown template token: ${key}`);
  return tokens[key];
}).replace(/[ \t]+$/gm,'');
if (analytics.endpoint && (!validUrl(analytics.endpoint) || new URL(analytics.endpoint).pathname !== '/v1/events')) throw new Error('Invalid analytics endpoint');
// Stable destination IDs also survive cloning the infinite quick-link carousel.
const trackedLinks = html => html.replace(/<a\b([^>]*?)href="([^"]+)"([^>]*)>/g,(match,before,href,after)=>{
  const id=href==='/stream/'?'stream-open':destinationID(href.replaceAll('&amp;','&'));
  return id ? `<a${before}href="${href}"${after} data-track="${esc(id)}">` : match;
});
html=trackedLinks(html);
await fs.mkdir(output, {recursive:true});
await fs.writeFile(path.join(output,'analytics-settings.mjs'),`export default ${JSON.stringify(analytics)};\n`);
await fs.writeFile(path.join(root,'analytics/catalog.json'),JSON.stringify(analyticsCatalog,null,2)+'\n');
await fs.writeFile(path.join(output,'index.html'),html.replace('<!--FILMS-->',trackedLinks(renderFilms(false))).replace('<!--PROJECT-EXHIBITS-->',trackedLinks(renderExhibits(false))).replace('<!--PUBLIC-STATS-->',trackedLinks(renderStats(stats,'ru'))));
let englishHtml = html;
for (const [ru,en] of Object.entries(translations).sort((a,b)=>b[0].length-a[0].length)) {
  englishHtml = englishHtml.replaceAll(ru.includes('<br>') ? ru : esc(ru), en.includes('<br>') ? en : esc(en));
}
englishHtml = englishHtml.replace('<html lang="ru">','<html lang="en">')
  .replaceAll('href="/stream/"','href="/en/stream/"')
  .replaceAll(config.origin+'/stream/',config.origin+'/en/stream/')
  .replaceAll(`${config.origin}/bali-trips/`,`${config.origin}/en/bali-trips/`)
  .replaceAll(`${config.origin}/continuum/`,`${config.origin}/en/continuum/`)
  .replace('content="ru_RU"','content="en_US"')
  .replace(`rel="canonical" href="${config.origin}/"`,`rel="canonical" href="${config.origin}/en/"`)
  .replace(`property="og:url" content="${config.origin}/"`,`property="og:url" content="${config.origin}/en/"`)
  .replaceAll(encodeURIComponent(config.contact.subject),encodeURIComponent('WENSDAY — collaborations and advertising'))
  .replaceAll('"./','"../');
await fs.mkdir(path.join(output,'en'),{recursive:true});
await fs.writeFile(path.join(output,'en/index.html'),englishHtml.replace('<!--FILMS-->',trackedLinks(renderFilms(true))).replace('<!--PROJECT-EXHIBITS-->',trackedLinks(renderExhibits(true))).replace('<!--PUBLIC-STATS-->',trackedLinks(renderStats(stats,'en'))));
const independentBaliApp = await fs.access(path.join(output,'bali-trips/preview/index.html')).then(() => true, () => false);
if (!independentBaliApp) for (const language of ['ru','en']) {
  const directory=path.join(output,language === 'en' ? 'en/bali-trips' : 'bali-trips');
  await fs.mkdir(directory,{recursive:true});
  await fs.writeFile(path.join(directory,'index.html'),renderBaliPreview(language,config));
}
const {renderStream} = await import('./render-stream.mjs');
for (const language of ['ru','en']) {
  const streamDirectory=path.join(output,language==='en'?'en/stream':'stream');
  await fs.mkdir(streamDirectory,{recursive:true});
  await fs.writeFile(path.join(streamDirectory,'index.html'),renderStream(language,config));
  const betaDirectory = path.join(output, language === 'en' ? 'en/continuum' : 'continuum');
  await fs.mkdir(betaDirectory, { recursive: true });
  await fs.writeFile(path.join(betaDirectory, 'index.html'), renderContinuum(language, config));
}
await fs.writeFile(path.join(output,'stats.json'),JSON.stringify(stats)+'\n');
for(const name of ['stream.css','stream.js','ride-invoice.mjs','live.js','secure.js','countdown.js'])await fs.copyFile(path.join(root,'src',name),path.join(output,name));
await Promise.all(['portfolio.css','orbit.css','orbit.js','films.mjs','styles.css','continuum.css','continuum-film.js','continuum-showcase.js','continuum-tour.css','project-exhibits.js','continuum-demo.js','app.js','thanks.js','continuum-field.js','vlogs.js','vlogs-model.mjs','locale.js','analytics.js','analytics-model.mjs','stats.js','stats-model.mjs','favicon.svg','social-preview.svg'].map(name => fs.copyFile(path.join(root,'src',name),path.join(output,name))));
await fs.cp(path.join(root,'assets'),path.join(output,'assets'),{recursive:true,filter:source=>!path.basename(source).startsWith('.')});
await fs.writeFile(path.join(output,'.nojekyll'),'');
await fs.writeFile(path.join(output,'CNAME'),new URL(config.origin).hostname+'\n');
const sitemaps = ['/sitemap.xml', ...(independentBaliApp ? ['/bali-trips/preview/sitemap.xml'] : [])];
await fs.writeFile(path.join(output,'robots.txt'), 'User-agent: *\nAllow: /\n'+sitemaps.map(p=>'Sitemap: '+config.origin+p+'\n').join(''));
await fs.writeFile(path.join(output,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['/','/en/','/bali-trips/','/en/bali-trips/','/continuum/','/en/continuum/','/stream/','/en/stream/'].map(route=>`<url><loc>${esc(config.origin)}${route}</loc></url>`).join('')}</urlset>\n`);
const securityMeta = html.match(/<meta http-equiv="Content-Security-Policy"[^>]+>/)[0];
await fs.writeFile(path.join(output,'404.html'),`<!doctype html><html lang="ru"><meta charset="utf-8">${securityMeta}<meta name="referrer" content="no-referrer"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Страница не найдена — WENSDAY</title><link rel="stylesheet" href="/styles.css"><body><main class="not-found"><span class="eyebrow">404 / НЕМНОГО НЕ ТУДА</span><h1>Свернули<br>с маршрута.</h1><p>Этой страницы нет. Всё самое интересное — на главной.</p><a class="text-link" href="/">Вернуться к WENSDAY ↗</a></main></body></html>`);
console.log('Built docs/ — static HTML, local assets, no runtime dependencies.');
