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

test('Stream platforms have the confirmed Twitch channel first and no sticker arrows in either language',async()=>{
 for(const lang of ['', 'en/']){
  const html=await read(lang+'stream/index.html');
  const links=html.split('<div class="platforms">')[1].split('</div>')[0];
  assert.match(links,/class="twitch" data-track="stream-twitch" href="https:\/\/www\.twitch\.tv\/weensdaay1"/);
  assert.deepEqual(Array.from(links.matchAll(/data-track="stream-([a-z]+)"/g),m=>m[1]),['twitch','youtube','tiktok']);
  assert(!/↗|arrow|disabled/.test(links));
  for(const image of ['akra','klaxon']){
   assert(html.includes('/assets/ride-'+image+'.webp'));
   const file=await readFile(new URL('../docs/assets/ride-'+image+'.webp',import.meta.url));
   assert.equal(file.toString('ascii',8,12),'WEBP');assert(file.length<120000);
  }
  assert(html.includes('data-countdown') && (await read(lang+'index.html')).includes('data-countdown'));
 }
});

test('Countdown uses server time, waits for live, and clears on start, cancellation or stale date',async()=>{
 const script=await read('countdown.js');
 for(const lang of ['ru','en']){
  let tick;
  const parts={time:{},b:{},strong:{}};
  const panel={hidden:true,querySelector:id=>parts[id]};
  const env={document:{documentElement:{lang},querySelector:()=>panel,addEventListener(){}},window:{},setTimeout:fn=>{tick=fn},clearTimeout(){},Date:class extends Date{static now(){return 9999999000}}};
  runInNewContext(script,env);
  const clock=env.window.updateRideClock,now=1800000000000;
  clock({now,nextAt:now+90061000});
  assert.equal(panel.hidden,false);
  assert.equal(parts.strong.textContent,lang==='ru'?'1 д 01:01:01':'1d 01:01:01');
  assert.equal(parts.time.dateTime,new Date(now+90061000).toISOString());
  tick();
  clock({now,nextAt:now});assert.equal(parts.strong.textContent,lang==='ru'?'Ждём начала':'Any moment');
  clock({now,nextAt:now,online:true});assert(panel.hidden);
  clock({now,nextAt:now-21600000});assert(panel.hidden);
  clock({now,nextAt:now+1000});assert(!panel.hidden);
  clock({now,nextAt:null});assert(panel.hidden);
 }
});

test('Legacy HTTP on our domain preserves query and fragment, local previews stay local',async()=>{
 const script=await read('secure.js');
 for(const host of ['weensdaay.com','www.weensdaay.com','127.0.0.1','example.org']){
  let redirected=null;
  const location=new URL('http://'+host+'/stream/?utm_source=instagram#ride');
  location.replace=url=>{redirected=url};
  runInNewContext(script,{URL,location});
  assert.equal(redirected,host.endsWith('weensdaay.com')?'https://weensdaay.com/stream/?utm_source=instagram#ride':null);
 }
});
