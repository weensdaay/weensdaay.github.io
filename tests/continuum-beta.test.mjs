import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {renderContinuum} from '../scripts/render-continuum.mjs';
import site from '../site.config.mjs';
import release from '../continuum-downloads.mjs';

for (const lang of ['ru','en']) test('Public Continuum has separate Web and desktop releases · '+lang,()=>{
  const html=readFileSync(new URL('../docs/'+(lang==='en'?'en/':'')+'continuum/index.html',import.meta.url),'utf8');
  assert.equal(renderContinuum(lang,site),html);
  const page=html.split('id="install"')[1].split('</section>')[0];
  const origin='https://continuum-beta.weensdaay.chatgpt.site';
  assert.ok(page.includes('href="'+origin+'/"'));
  assert.ok(page.includes('href="'+origin+'/release.html"'));
  assert.ok(page.includes(release.webVersion));
  assert.ok(page.includes(release.tag.replace('continuum-v','')));
  assert.doesNotMatch(html,/continuum-mobile\.|[?&](deviceId|token|apiKey|email)=/i);
  const assets=[...release.mac,...release.android,...release.windows].map(file=>file.name);
  for(const entry of [...assets,'SHA256SUMS.txt']){
    assert.ok(page.includes('href="https://github.com/weensdaay/weensdaay.github.io/releases/download/'+release.tag+'/'+entry+'"'));
  }
  assert.equal([...page.matchAll(/\/releases\/download\//g)].length,assets.length+1);
  assert.match(page,/нотарификац|notariz/i);
  assert.match(page,/Подпись издателя отсутствует|Publisher signature unavailable/);
  assert.match(page,/ИИ в бете отключены|AI connections are disabled/);
  assert.doesNotMatch(page,/<script|<iframe|data-track=|<form/);
})
