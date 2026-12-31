import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import config from '../site.config.mjs';
import media from '../media.config.mjs';
import {normalizeSnapshot, snapshotToMarkdown} from '../assets/continuum-playground/markdown.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const docs=path.join(root,'docs');
const html=await fs.readFile(path.join(docs,'index.html'),'utf8');

test('guest goal progress, nested steps and repeat settings survive a browser reload',()=>{
  const goal={id:'walk',title:'Sunrise walk',date:'2026-12-04',horizon:'day',progressPercent:25};
  const child={id:'map',title:'Download map',horizon:'day',parentId:'walk'};
  const recurrence={id:'weekly-walk',sourceGoalId:'walk',frequency:'weekly',interval:2,weekdays:[1,3],startDate:goal.date,endDate:'2027-01-31'};
  const first=normalizeSnapshot({goals:[goal,child],recurrences:[recurrence]});
  const restored=normalizeSnapshot(JSON.parse(JSON.stringify(first)));
  assert.deepEqual(restored,first);
  assert.deepEqual(restored.recurrences,[recurrence]);
  assert.equal(restored.goals[0].recurrenceId,recurrence.id);
  assert.match(snapshotToMarkdown(restored,'en'),/25%\n  - \[ \] Download map/);
});

test('published HTML has every configured live link, with safe external navigation',()=>{
  const urls=[...config.science,...config.life,...config.music,...config.books].map(x=>x.url).filter(Boolean);
  for(const url of urls) assert.ok(html.includes(`href="${url}" target="_blank" rel="noopener noreferrer"`),url);
  assert.ok(html.includes('<html lang="ru">'));
  assert.equal((html.match(/<h1\b/g)||[]).length,1);
  assert.doesNotMatch(html,/\{\{[a-z-]+\}\}/);
});
test('unfinished destinations remain honest buttons, never fabricated links',()=>{
  assert.equal(config.telegram,'https://t.me/weensdaay1');
  assert.doesNotMatch(html,/data-soon="Telegram"/);
  assert.equal((html.match(/href="https:\/\/t.me\/weensdaay1"/g)||[]).length,5);
  assert.doesNotMatch(html,/href="(?:javascript:|#soon|https?:\/\/localhost)/);
  assert.match(html,/data-soon="Instagram"/);
  assert.match(html,/<dialog[^>]+aria-labelledby="soon-title"/);
});
test('all public relative assets and anchor destinations exist',async()=>{
  for(const match of html.matchAll(/(?:src|href)="\.\/([^"#]+)"/g)) await fs.access(path.join(docs,match[1]));
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);
  assert.equal(new Set(ids).size,ids.length,'duplicate IDs');
  for(const match of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(match[1]),`missing anchor ${match[1]}`);
  await fs.access(path.join(docs,'assets/social-preview.png'));
  await fs.access(path.join(docs,'.nojekyll'));
});
test('page stays lean and self-contained',async()=>{
  assert.doesNotMatch(html,/<(?:script|iframe)[^>]+src="https?:/);
  const css=await fs.readFile(path.join(docs,'styles.css'),'utf8');
  assert.doesNotMatch(css,/@import|url\(['"]?https?:/);
  assert.match(css,/prefers-reduced-motion/);
  let weight=Buffer.byteLength(html)+Buffer.byteLength(css)+(await fs.stat(path.join(docs,'app.js'))).size;
  for(const file of ['portfolio.css','orbit.css','continuum-tour.css'])weight+=(await fs.stat(path.join(docs,file))).size;
  for(const name of ['manrope.woff2','portrait.webp','desert.webp','night-ride.webp']) weight+=(await fs.stat(path.join(docs,'assets',name))).size;
  assert.ok(weight<350_000,`initial uncompressed assets ${weight} B exceed 350 KB budget`);
});
test('contact is the selected iCloud alias and creates a draft rather than sending a message',()=>{
  assert.match(config.contact.email,/^[a-z0-9._-]+@icloud\.com$/i);
  assert.ok(html.includes(`mailto:${config.contact.email}?subject=${encodeURIComponent(config.contact.subject)}`));
  assert.ok(html.includes(`data-copy-email="${config.contact.email}"`));
  assert.doesNotMatch(html,/@gmail\.com/);
});
test('both language versions include working local gallery assets and complete translations',async()=>{
  const en=await fs.readFile(path.join(docs,'en/index.html'),'utf8');
  assert.match(en,/<html lang="en">/);
  assert.doesNotMatch(en,/[А-Яа-яЁё]/,'English copy still contains untranslated text');
  for(const page of [html,en]){
    for(const match of page.matchAll(/(?:src|data-src|href)="\.\.?\/([^"#]+)"/g)) await fs.access(path.join(docs,match[1]));
    for(const image of [...media.photos,...media.science,...media.vlogs,...media.reels,...media.albums]) assert.ok(page.includes(image.src),image.src);
  }
  assert.match(en,/rel="canonical" href="https:\/\/weensdaay\.com\/en\/"/);
  assert.match(html,/hreflang="en"/);
});
test('ribbon includes every destination including email, albums and individual videos',()=>{
  const ribbon=html.split('<div class="quick-group">')[1].split('</div></div></div>')[0];
  const destinations=[...config.science,...config.life,...config.music,...config.books,...media.science,...media.vlogs,...media.reels,...media.albums].map(x=>x.url).filter(Boolean);
  for(const url of destinations) assert.ok(ribbon.includes(url.replaceAll('&','&amp;')),url);
  assert.ok(ribbon.includes('mailto:'+config.contact.email));
  for(const project of ['The Hundred','Continuum','Bali Trips'])assert.ok(ribbon.includes(project));
});

test('both product tours ship a sharp scene for every chapter and a real UHD trailer',async()=>{
  const expected=['calendar','overview','customize','plans','progress','rhythm','results','finance','diary','stickers','quotes','notes','books','languages','lesson','brain','chat','awards','models','phone','trailer'];
  const directory=path.join(docs,'assets/continuum-uhd');
  for(const route of ['continuum','en/continuum']){
    const page=await fs.readFile(path.join(docs,route,'index.html'),'utf8');
    assert.deepEqual([...page.matchAll(/<button type="button" data-scene="([a-z]+)"/g)].map(x=>x[1]),expected);
    assert.match(page,/href="\/assets\/continuum-film\/icon\.png"/);
    assert.match(page,/frame-src 'self'/);
    assert.match(page,/src="\/assets\/continuum-playground\/index.html\?lang=(ru|en)"/);
    for(const match of page.matchAll(/data-(?:poster|video|hd|alternate|small)="(\/assets\/[^"]+)"/g)) await fs.access(path.join(docs,match[1]));
  }
  for(const id of expected) {
    await fs.access(path.join(directory,id+'.webp'));
    await fs.access(path.join(directory,id+'-small.webp'));
  }
  for(const id of ['calendar','customize','rhythm','finance','diary','phone','stickers','quotes','languages','trailer']){
    const master=await fs.readFile(path.join(directory,id+'.mp4'));
    const stsd=master.indexOf('stsd'),avc=master.indexOf('avc1',stsd+12);
    assert.ok(stsd>0&&avc>stsd,id);
    assert.deepEqual([master.readUInt16BE(avc+28),master.readUInt16BE(avc+30)],[3840,2160],id);
    await fs.access(path.join(directory,id+'-hd.mp4'));
  }
  for(const id of ['day','week','month'])await fs.access(path.join(directory,'phone-'+id+'.webp'));
  assert.match(html,/data-tour="home"/);
  assert.doesNotMatch(html,/class="demo-tasks"/);
});

test('secondary exhibits link real routes and expose all five helmet photographs',async()=>{
  for(const route of ['','en']){
    const page=await fs.readFile(path.join(docs,route,'index.html'),'utf8');
    assert.doesNotMatch(page,/class="product-window-bar"/);
    const trips=[...page.matchAll(/href="(\/bali-trips\/preview\/(?:en\/)?routes\/[^"?]+\/)"/g)];
    assert.equal(trips.length,3);
    for(const [,href] of trips){
      assert.equal(href.includes('/preview/en/'),route==='en');
      await fs.access(path.join(docs,href,'index.html'));
    }
    for(const id of ['profile','reverse-profile','crown','bike'])assert.ok(page.includes('/assets/products/hundred-'+id+'.webp'),id);
    assert.ok(page.includes('/assets/helmet.webp'));
    assert.match(page,/data-track="project-continuum"/);assert.match(page,/data-track="project-bali"/);
  }
});

test('the bilingual Day rhythm timeline accounts for every working minute and break in the film', async () => {
  for (const route of ['continuum','en/continuum']) {
    const page = await fs.readFile(path.join(docs,route,'index.html'),'utf8');
    const toMinutes = time => Number(time.slice(0,2))*60+Number(time.slice(3));
    const rows = [...page.matchAll(/data-kind="([a-z]+)" data-start="([0-9:]+)" data-end="([0-9:]+)"/g)];
    assert.equal(rows[0][2],'09:10');
    assert.equal(rows.at(-1)[3],'17:05');
    let worked = 0, breaks = 0;
    const goals = new Set();
    for (const [i,[,kind,start,end]] of rows.entries()) {
      if (i) assert.equal(start,rows[i-1][3]);
      const minutes = toMinutes(end)-toMinutes(start);
      assert.ok(minutes>0);
      if (kind==='break') breaks+=minutes;
      else {
        worked+=minutes;
        if (kind!=='other') goals.add(kind);
      }
    }
    assert.deepEqual([worked,breaks,goals.size],[420,55,4]);
    assert.match(page,/data-work-total>7:00/);
    assert.match(page,/href="#rhythm"/);
  }
});

test('Pages hostname, sitemap discovery and canonical URLs agree across the public site',async()=>{
  assert.equal(config.origin,'https://weensdaay.com');
  const read=relative=>fs.readFile(path.join(docs,relative),'utf8');
  assert.equal(await read('CNAME'),'weensdaay.com\n');
  const maps=[...(await read('robots.txt')).matchAll(/^Sitemap: (.+)$/gm)].map(m=>new URL(m[1]));
  assert.deepEqual(maps.map(m=>m.pathname),['/sitemap.xml','/bali-trips/preview/sitemap.xml']);
  for(const map of maps){
    assert.equal(map.origin,config.origin);
    const locs=[...(await read(map.pathname)).matchAll(/<loc>([^<]+)<\/loc>/g)];
    assert.ok(locs.length);
    for(const [,loc] of locs){
      const url=new URL(loc);
      assert.equal(url.origin,config.origin);
      const page=await read(url.pathname+'index.html');
      const canonical=/rel="canonical" href="([^"]+)"/.exec(page)?.[1];
      assert.equal(canonical,['/bali-trips/','/en/bali-trips/'].includes(url.pathname)
        ? config.origin+'/bali-trips/preview/'+(url.pathname.startsWith('/en/')?'en/':'') : loc);
      assert.ok(!page.includes('https://weensdaay.github.io/'),loc);
    }
  }
});
