import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import test from 'node:test';
import {collection} from '../src/films.mjs';
import {destinationID} from '../scripts/analytics-catalog.mjs';
import release from '../continuum-downloads.mjs';

const file=path=>new URL('../docs/'+path,import.meta.url);
const read=path=>readFileSync(file(path),'utf8');

test('the film calendar uses distinct public dates, real local covers and the same episodes in both languages',()=>{
  const films=collection(false);
  const originals=films.map(({title,...film})=>film);
  assert.deepEqual(collection(true).map(({title,...film})=>film),originals);
  assert.ok(films.length>=15);
  assert.equal(new Set(films.map(f=>f.id)).size,films.length);
  for(const [i,f] of films.entries()){
    assert.match(f.id,/^[A-Za-z0-9_-]{11}$/);
    assert.match(f.time,/^\d+:[0-5]\d$/);
    assert.equal(new Date(f.date).toISOString().slice(0,10),f.date);
    if(i)assert.ok(f.date<films[i-1].date);
    assert.ok(existsSync(file(f.src.slice(1))));
    assert.ok(destinationID(f.url));
  }
  assert.equal(destinationID('https://www.youtube.com/watch?v=unrelated00'),undefined);
  const calendar=read('orbit.js');
  assert.doesNotMatch(calendar,/fetch\(|XMLHttpRequest|localStorage|sessionStorage|indexedDB|innerHTML|document\.cookie/);
});
for(const lang of ['ru','en']){
  const prefix=lang==='ru'?'':'en/';
  const home=read(prefix+'index.html'),product=read(prefix+'continuum/index.html');
  test('the original masthead, paired social links and section order are preserved · '+lang,()=>{
    assert.match(home,/<div class="masthead"[^>]*><span>WENSDAY<\/span>/);
    const pair=home.split('<div class="hero-pair">')[1].split('</div>')[0];
    assert.ok(pair.includes('href="https://www.instagram.com/weensdaay/"'));
    assert.ok(pair.includes('href="/'+prefix+'stream/"'));
    const order=['worlds','travel-films','music','projects','support'].map(id=>home.indexOf('id="'+id+'"'));
    assert.ok(order.every((index,i)=>index>=0&&(!i||index>order[i-1])));
    assert.equal((home.match(/class="episode"/g)||[]).length,collection(false).length);
  });
  test('a public visitor can reach the localized product and start on the web · '+lang,()=>{
    assert.ok(home.includes('class="product-cta continuum-open" data-track="project-continuum" href="/'+prefix+'continuum/"'));
    assert.match(product,/class="primary web-entry" href="https:\/\/continuum-beta\.weensdaay\.chatgpt\.site\/"/);
    assert.doesNotMatch(product,/signin-with-chatgpt|releases\/latest|oauth\/authorize/);
    assert.ok(product.indexOf(release.webVersion)<product.indexOf('<details class="older">'));
    const [lead,archive]=product.split('<details class="older">');
    assert.doesNotMatch(lead,/releases\/download/);
    assert.match(archive,/releases\/download/);
    assert.match(archive,/Архив установщиков|Archived installers/);
    assert.match(product,/Add to Home Screen|На экран Домой/);
    for(const s of [home,product]){
      assert.equal((s.match(/<h1\b/g)||[]).length,1);
      assert.equal((s.match(/id="calendar"/g)||[]).length,1);
      assert.equal((s.match(/data-month="\d+"/g)||[]).length,12);
      for(const [,id] of s.matchAll(/<a [^>]*href="#([^"]+)"/g))assert.ok(s.includes('id="'+id+'"'),id);
      if(lang==='en')assert.doesNotMatch(s,/[а-яё]/i);
    }
  });
  test('all video URLs and timestamps are rendered without JavaScript · '+lang,()=>{
    for(const f of collection(lang==='en')){
      assert.ok(home.includes('data-id="'+f.id+'"'));
      assert.ok(home.includes('datetime="'+f.date+'"'));
      assert.ok(home.includes('href="'+f.url+'"'));
    }
    assert.ok(home.includes('https://getglowroster.org/'));
    assert.ok(home.includes('https://iconbeast.org/'));
  });
}
