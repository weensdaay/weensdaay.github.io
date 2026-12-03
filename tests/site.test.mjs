import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import config from '../site.config.mjs';
import media from '../media.config.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const docs=path.join(root,'docs');
const html=await fs.readFile(path.join(docs,'index.html'),'utf8');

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
  assert.match(en,/rel="canonical" href="https:\/\/weensdaay.github.io\/en\/"/);
  assert.match(html,/hreflang="en"/);
});
test('ribbon includes every destination including email, albums and individual videos',()=>{
  const ribbon=html.split('<div class="quick-group">')[1].split('</div></div></div>')[0];
  const destinations=[...config.science,...config.life,...config.music,...config.books,...media.science,...media.vlogs,...media.reels,...media.albums].map(x=>x.url).filter(Boolean);
  for(const url of destinations) assert.ok(ribbon.includes(url.replaceAll('&','&amp;')),url);
  assert.ok(ribbon.includes('mailto:'+config.contact.email));
  for(const project of ['The Hundred','Continuum','Bali Trips'])assert.ok(ribbon.includes(project));
});

test('both Continuum pages ship the complete local product film and current app mark', async () => {
  const ids = ['calendar','overview','customize','progress','rhythm','phone','finance','diary','books','notes','lesson','languages','models'];
  for (const route of ['continuum','en/continuum']) {
    const page = await fs.readFile(path.join(docs,route,'index.html'),'utf8');
    assert.deepEqual([...page.matchAll(/<button type="button" data-scene="([a-z]+)"/g)].map(match => match[1]), ['trailer',...ids]);
    assert.match(page, /href="\/assets\/continuum-film\/icon\.png"/);
    assert.match(page, /media-src 'self'/);
  }
  for (const id of ids) {
    const product = ['diary','books'].includes(id);
    for (const ext of ['mp4',product?'webp':'jpg']) {
      const filename = product?'products/continuum-'+id:'continuum-film/'+id;
      await fs.access(path.join(docs,'assets',filename+'.'+ext));
    }
  }
  assert.match(html,/data-chapter="trailer"/);
  await fs.access(path.join(docs,'assets','continuum-film','trailer.mp4'));
  assert.doesNotMatch(html,/class="demo-tasks"/);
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
