// Server time fixes an incorrect device clock. Only the displayed date uses the viewer's zone.
(()=>{
 const panel=document.querySelector('[data-countdown]');
 if(!panel)return;
 const en=document.documentElement.lang==='en';
 let at=null,offset=0,live=false,tick;
 const digits=v=>String(v).padStart(2,'0');
 const time=panel.querySelector('time');
 const title=panel.querySelector('b'),numbers=panel.querySelector('strong');
 const stamp=new Intl.DateTimeFormat(en?'en-US':'ru-RU',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZoneName:'short'});
 function draw(){
  clearTimeout(tick);
  const left=Math.ceil((at-(Date.now()+offset))/1000);
  if(!at||live||left<=-21600){panel.hidden=true;return}
  if(document.hidden)return;
  const days=Math.floor(left/86400);
  numbers.textContent=left<=0?(en?'Any moment':'Ждём начала'):(days>0?days+(en?'d ':' д '):'')+digits(Math.floor(left/3600)%24)+':'+digits(Math.floor(left/60)%60)+':'+digits(left%60);
  title.textContent=en?'Next stream':'Следующий стрим';
  time.dateTime=new Date(at).toISOString();
  time.textContent=stamp.format(at);
  panel.hidden=false;
  tick=setTimeout(draw,left>0?1000:30000);
 }
 window.updateRideClock=(data)=>{
  at=Number.isSafeInteger(data.nextAt)?data.nextAt:null;
  live=!!data.online;offset=Number.isSafeInteger(data.now)?data.now-Date.now():0;
  draw();
 };
 document.addEventListener('visibilitychange',draw);
})();
