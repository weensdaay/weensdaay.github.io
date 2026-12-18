// Only status and lease times are needed on the homepage. No map or location data.
(()=>{
 const links=[...document.querySelectorAll('.stream-link')];
 const ru=document.documentElement.lang==='ru';
 let checking=false,expiry,next,active=false;
 function display(on){
   if(on===active)return;
   active=on;
   for(const link of links){
     link.classList.toggle('is-live',on);
     link.querySelector('.stream-label').textContent=on?(ru?'В эфире':'Live now'):(ru?'Стрим':'Stream');
   }
 }
 async function check(){
   if(document.hidden||checking)return;
   clearTimeout(next);checking=true;
   const sent=Date.now();
   try{
     const res=await fetch('https://wensday-ride.weensdaay.chatgpt.site/live',{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(6500)});
     if(!res.ok)return;
     const data=await res.json();
     const left=Math.min(150000,data.until-data.now)-(Date.now()-sent);
     clearTimeout(expiry);
     display(data.online===true&&left>0);
     window.updateRideClock?.(data);
     if(active)expiry=setTimeout(()=>display(false),left);
   }catch{
     // Keep the normal link usable even if the status service cannot be reached.
   }finally{
     checking=false;
     if(!document.hidden)next=setTimeout(check,active?8000:12000);
   }
 }
 document.addEventListener('visibilitychange',check);
 window.addEventListener('pageshow',event=>{if(event.persisted)check()});
 window.addEventListener('pagehide',()=>{clearTimeout(next);clearTimeout(expiry);display(false)});
 check();
})();
