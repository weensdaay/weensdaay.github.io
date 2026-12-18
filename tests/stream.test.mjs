import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
const read=path=>readFile(new URL('../docs/'+path,import.meta.url),'utf8');

test('Both locales expose a direct stream button, clock-limited status, a working map and a private thank-you',async()=>{
 for(const lang of ['', 'en/']){
  const home=await read(lang+'index.html'),ride=await read(lang+'stream/index.html');
  assert.equal((home.match(/class="stream-link"/g)||[]).length,2);
  assert(home.includes('href="/'+lang+'stream/"'));
  assert(home.includes('https://wensday-ride.weensdaay.chatgpt.site/live'));
  assert(!home.includes('Стримы'));
  assert(ride.includes('rel="canonical" href="https://weensdaay.com/'+lang+'stream/"'));
  for(const key of ['satellite','streets','journey','stopList','legend','groups','give','contact','credits','allStops'])assert(ride.includes('id="'+key+'"'));
  assert(ride.includes(lang?'personal Telegram video':'личный кружок'));
  assert(!ride.includes('/api/control/')&&!ride.includes('/host')&&!ride.includes('READ_TOKEN'));
  assert(ride.includes('https://tiles.maps.eox.at'));
 }
});

test('Status is independent of local clock, expires safely and uses no cookies or coordinates',async()=>{
 const code=await read('live.js');
 const actions=new Map(),timers=[],label={};let on=false;
 const link={classList:{toggle:(key,value)=>{assert.equal(key,'is-live');on=value}},querySelector:()=>label};
 const api=async(url,options)=>{
  assert.equal(url,'https://wensday-ride.weensdaay.chatgpt.site/live');
  assert.equal(options.credentials,'omit');
  return {ok:true,json:async()=>({online:true,now:500000,until:540000})};
 };
 runInNewContext(code,{document:{hidden:false,documentElement:{lang:'ru'},querySelectorAll:()=>[link],addEventListener:(k,v)=>actions.set(k,v)},
 window:{addEventListener:(k,v)=>actions.set(k,v)},fetch:api,AbortSignal,clearTimeout(){},setTimeout:(fn,wait)=>timers.push([fn,wait])});
 await new Promise(resolve=>setImmediate(resolve));
 assert(on);assert.equal(label.textContent,'В эфире');
 timers.find(([_,delay])=>delay>30000)[0]();
 assert(!on);assert.equal(label.textContent,'Стрим');
});
