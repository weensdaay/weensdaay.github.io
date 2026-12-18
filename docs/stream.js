const $=id=>document.getElementById(id);
const en=document.documentElement.lang==='en';
const t=(ru,eng)=>en?eng:ru;
const locale=en?'en-US':'ru-RU';
const format=(value,digits=2)=>value.toLocaleString(locale,{maximumFractionDigits:digits});
const money=cents=>format(cents/100)+' USDT';
const km=meters=>format(meters/1000,3)+t(' км',' km');
const parse=value=>/^\d{1,7}([.,]\d{1,2})?$/.test(value.trim())?Math.round(Number(value.replace(',','.'))*100):NaN;
const node=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;return el};
const button=(title,handler)=>{const el=node('button',title);el.type='button';el.onclick=handler;return el};
const errors={
 moved:t('Старт изменился. Нажми на карту для нового расчёта.','The starting point changed. Tap the map for a new quote.'),
 offline:t('Эфир или показ района остановлен.','The stream or location sharing is paused.'),
 reserved:t('Часть суммы уже зарезервирована. Обнови страницу или выбери меньший взнос.','Some funds are already reserved. Refresh or choose a smaller contribution.'),
 expired:t('Срок расчёта истёк. Выбери точку снова.','The quote expired. Pick a destination again.'),
 busy:t('Подожди пару секунд и повтори.','Please wait a few seconds and try again.'),
 telegram:t('Проверь ник в Telegram. Например, @username.','Check your Telegram handle, e.g. @username.'),
 range:t('Выбери маршрут от 50 метров или увеличь лимит.','Pick a route of at least 50 metres or increase the budget.'),
 road:t('Не нашёл проезд. Выбери точку ближе к дороге.','No route found. Choose a point closer to a road.'),
 changed:t('Цена изменилась. Обнови страницу.','The price changed. Refresh the page.'),
 mismatch:t('Сеть, сумма, адрес или время перевода не совпали. Если уже отправил, напиши мне с хешем.','The amount, network, address or time did not match. If you sent funds, contact me with the hash.'),
 hash:t('Хеш начинается с 0x и содержит ещё 64 символа.','The hash starts with 0x followed by 64 characters.'),
 used:t('Этот платёж уже учтён.','This transfer has already been counted.'),
 rpc:t('Сеть BNB пока не отвечает. Попробуй позже.','BNB is temporarily unavailable. Please try later.'),
 invalid:t('Проверь сумму и выбранную точку.','Check the amount and destination.')
};
const fallback=t('Нет связи с сервером. Попробуй ещё раз чуть позже.','Connection unavailable. Please try again shortly.');
async function request(path,body){
 const options={credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(18000)};
 if(body)Object.assign(options,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 const response=await fetch(document.body.dataset.api+path,options);
 const data=await response.json();
 if(response.status===409)refresh();
 if(!response.ok)throw new Error(errors[data.error]||fallback);
 return data;
}
const known=error=>Object.values(errors).includes(error.message)?error.message:fallback;
let state,from,shared=false,quote=null,requestNumber=0,activeLine,destination,start,area,previous='',timer;
const reverse=p=>[p[1],p[0]];
const L=window.L;
const map=L.map('map',{scrollWheelZoom:false,attributionControl:false,zoomAnimation:!matchMedia('(prefers-reduced-motion: reduce)').matches}).setView([-8.507,115.262],12);
L.control.attribution({prefix:false}).addTo(map);
const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OSM</a> · <a href="https://routing.openstreetmap.de/">OSRM</a> · <a href="https://www.openstreetmap.org/fixthemap">Fix the map</a>'}).addTo(map);
let tileError=false;
tiles.on('tileerror',()=>{if(!tileError){tileError=true;$('mapmsg').textContent=t('Карта загружается с перебоями. Проверь соединение.','Map tiles are slow to load. Check your connection.')}});
$('center').onclick=()=>map.setView(reverse(from||[115.262,-8.507]),13);
const satellite=L.tileLayer('https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg',{
  maxZoom:19,maxNativeZoom:14,attribution:'<a href="https://s2maps.eu/">Sentinel-2 · EOX</a> · <a href="https://routing.openstreetmap.de/">OSRM</a>'
});
const journey=L.layerGroup().addTo(map);
let satelliteFailures=0,journeyKey='',previewTimeout;
function switchMap(aerial){
  const incoming=aerial?satellite:tiles,leaving=aerial?tiles:satellite;
  if(map.hasLayer(incoming))return;
  satelliteFailures=0;incoming.addTo(map);leaving.remove();
  $('streets').setAttribute('aria-pressed',String(!aerial));
  $('satellite').setAttribute('aria-pressed',String(aerial));
  $('credits').hidden=!aerial;
}
$('streets').onclick=()=>switchMap(false);
$('satellite').onclick=()=>switchMap(true);
satellite.on('tileload',()=>{satelliteFailures=0});
satellite.on('tileerror',()=>{
 if(map.hasLayer(satellite)&&++satelliteFailures>=3){
   switchMap(false);$('mapmsg').textContent=t('Снимки не загрузились. Вернул обычную карту.','Satellite imagery unavailable. Back to the street map.');
 }
});
const view=(points,maxZoom=15)=>{
 if(!points.length)return;
 map.fitBounds(L.latLngBounds(points.map(reverse)),{paddingTopLeft:[50,69],paddingBottomRight:[50,74],maxZoom});
};
function overview(){
 if(!state?.point)return;
 view([state.point,...state.trail,...state.queue.flatMap(r=>[...r.path,r.destination]),...state.arrivals.map(r=>r.destination)],14);
}
$('allStops').onclick=overview;
function line(points,color,opacity=1,dashArray=null){
 if(points.length<2)return;
 const path=points.map(reverse);
 for(const [stroke,weight] of [['#fff',9],[color,5]]){
  L.polyline(path,{interactive:false,weight,color:stroke,opacity,dashArray,lineCap:'round'}).addTo(journey);
 }
}
function marker(route,label,kind,title,go){
 const pin=L.marker(reverse(route.destination),{
  keyboard:true,title,alt:title,riseOnHover:true,zIndexOffset:kind==='focus'?150:0,
  icon:L.divIcon({className:'route-pin '+kind,html:String(label),iconSize:[30,30],iconAnchor:[15,15]})
 }).addTo(journey);
 pin.getElement()?.setAttribute('aria-label',title);
 pin.on('click',go);
}
function inspectStop(route){
 clearRoute();
 view([...(route.path||[]),route.destination]);
 $('mapmsg').textContent=t('Точка №','Stop ')+route.position+' · '+km(route.meters)+' · '+(route.arrived?t('пройдена','arrived'):!route.path.length?t('перестраиваю дорогу','updating directions'):t('оплачена','funded'));
}
function inspectGroup(route,scroll){
 shared=true;clearRoute();
 view([route.destination,...(state.start?[state.start]:[])]);
 if(scroll)$('ride').scrollIntoView({block:'start'});
 quote={...route,group:true};updateMode();
 $('distance').textContent=km(route.meters);
 $('cost').textContent=money(route.price-route.raised);
 $('mapmsg').textContent=t('Осталось собрать ','Still needed ')+money(route.price-route.raised)+t('. Путь уточню после полной оплаты.','. I’ll confirm the road once funded.');
}
function drawJourney(data){
 const key=JSON.stringify([data.trail,data.queue,data.arrivals,data.routes]);
 if(journeyKey===key)return;
 journeyKey=key;
 journey.clearLayers();
 const {trail,queue,arrivals,routes}=data;
 $('journey').hidden=!(queue.length||arrivals.length||trail.length>1);
 $('traceKey').hidden=trail.length<2;$('legKey').hidden=!queue.length;$('poolKey').hidden=!routes.length;
 $('legend').hidden=trail.length<2&&!queue.length&&!routes.length;
 let chunk=[];
 for(const p of trail){
   if(chunk.length&&map.distance(reverse(chunk.at(-1)),reverse(p))>5000){
    line(chunk,'#cf562e',1,'5 9');chunk=[];
   }
   chunk.push(p);
 }
 line(chunk,'#cf562e',1,'5 9');
 $('stopList').replaceChildren();
 const progress=[];
 if(arrivals.length)progress.push(t('Пройдено · ','Reached · ')+arrivals.length);
 if(queue.length)progress.push(t('В пути к №','Heading for #')+queue[0].position);
 $('progressText').textContent=progress.join('   /   ')||t('Путь с начала эфира','Ride so far');
 for(const route of [...arrivals,...queue]){
  const next=route===queue[0],kind=route.arrived?'arrived':next?'focus':'funded';
  const title=(route.arrived?'✓ ':'')+'№'+route.position+' · '+(route.shared?t('Вместе','Shared'):t('Соло','Solo'));
  if(!route.arrived)line(route.path,'#126751',next?1:.72);
  const go=()=>inspectStop(route);
  marker(route,route.position,kind,title,go);
  const card=button('',go);card.className=kind;
  card.append(node('b',title),node('span',!route.arrived&&!route.path.length?t('Обновляем путь','Recalculating'):km(route.meters)));
  $('stopList').append(card);
 }
 for(const [i,r] of routes.entries())marker(r,'+'+(i+1),'pool',t('Сбор №','Shared #')+(i+1),()=>inspectGroup(r,false));
 const current=$('stopList').querySelector('.focus');
 if(current)$('stopList').scrollLeft=Math.max(0,current.offsetLeft-$('stopList').offsetLeft-8);
}
function clearRoute(){
 clearTimeout(previewTimeout);
 requestNumber++;
 quote=null;
 for(const layer of [activeLine,destination])if(layer)layer.remove();
 $('distance').textContent='— '+t('км','km');$('cost').textContent='— USDT';$('mapmsg').textContent='';
 updateMode();
}
function updateMode(){
 $('solo').setAttribute('aria-pressed',String(!shared));$('together').setAttribute('aria-pressed',String(shared));
 $('instructions').textContent=shared?t('Поставь точку и внеси свою часть. После подтверждения другие зрители смогут присоединиться.','Drop a pin and chip in. Once confirmed, other viewers can join.'):t('Нажми на карту. Я покажу дорогу и цену за весь маршрут.','Tap a point on the map to see the road and the full price.');
 $('ridePay').disabled=!quote||quote.preview||!state?.point;
 $('ridePay').textContent=!state?.point?state?.online?t('Ждём включения карты','Waiting for location'):t('Оплата маршрута во время эфира','Route funding opens when live'):!quote?t('Выбери точку на карте','Pick a point on the map'):shared?t('Внести свою часть','Chip in'):t('Оплатить маршрут','Fund this route');
 const limit=parse($('budget').value);
 $('range').textContent=limit&&state?t('До ','Up to ')+km(Math.floor(limit*1000/state.settings.rate)):t('Лимит можно пропустить.','Leave blank for the full route.');
}
$('solo').onclick=()=>{if(shared){shared=false;clearRoute()}};
$('together').onclick=()=>{if(!shared){shared=true;clearRoute()}};
$('budget').oninput=clearRoute;
function showLine(data){
 activeLine?.remove();destination?.remove();
 const path=data.path.map(reverse);
 activeLine=L.polyline(path,{color:'#283b71',weight:6,opacity:.95}).addTo(map);
 destination=L.circleMarker(path.at(-1),{radius:9,color:'#fff',weight:3,fillColor:'#ef5539',fillOpacity:1}).addTo(map);
 map.fitBounds(activeLine.getBounds(),{padding:[38,42],maxZoom:16});
 $('distance').textContent=km(data.meters);$('cost').textContent=money(data.price);
}
map.on('click',async event=>{
 clearRoute();
 if(!state){$('mapmsg').textContent=fallback;return}
 const limit=$('budget').value.trim(),budget=limit?parse(limit):null;
 if(limit&&(!budget||budget>100000000)){$('mapmsg').textContent=errors.invalid;return}
 const revision=requestNumber;
 destination=L.circleMarker(event.latlng,{radius:9,color:'#fff',fillColor:'#ef5539',fillOpacity:1}).addTo(map);
 $('mapmsg').textContent=t('Ищу дорогу…','Finding a route…');
 try{
  const result=await request('/quote',{to:[event.latlng.lng,event.latlng.lat],budget,shared});
  if(revision!==requestNumber)return;
  if(String(result.from)!==String(from)||result.preview===!!state.point){$('mapmsg').textContent=errors.moved;refresh();return}
  quote=result;showLine(quote);
  document.dispatchEvent(new Event('ride-route'));
  if(!quote.preview)previewTimeout=setTimeout(()=>{clearRoute();$('mapmsg').textContent=errors.expired},298000);
  $('mapmsg').textContent=[quote.limited?t('Показана часть пути в пределах лимита.','The line stops at your budget.'):null,quote.preview?t('Пример от центра Убуда. Оплата откроется, когда я включу карту.','Preview from central Ubud. Funding opens when I share my location.'):t('Цена зафиксирована на 5 минут.','Quote valid for five minutes.')].filter(Boolean).join(' ');
  updateMode();
 }catch(error){if(revision===requestNumber)$('mapmsg').textContent=known(error)}
});
function drawActions(){
 $('actionList').replaceChildren();
 $('availability').textContent=state.online?t('Выполню на безопасной остановке, когда увижу подтверждение.','I’ll do it at a safe stop once the transfer is confirmed.'):t('Действия откроются, когда начнётся стрим.','These actions open when I go live.');
 for(const action of state.settings.actions){
  const name=en?action.en:action.name;
  const el=button('',()=>openCheckout({kind:'action',action:action.id,cents:action.price},name));
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
  const shape=document.createElementNS(svg.namespaceURI,'path');
  shape.setAttribute('d',action.id==='horn'?'M3 10h4l6-5v14l-6-5H3z M16 9q3 3 0 6 M19 6q6 6 0 12':action.id==='engine'?'M3 17a10 10 0 1 1 18 0H3z M12 14l5-6 M6 13h1 M12 6v1':'M12 3v18M3 12h18M6 6l12 12M18 6 6 18');
  for(const [key,val] of Object.entries({fill:'none',stroke:'currentColor','stroke-width':'1.8','stroke-linejoin':'round','stroke-linecap':'round'}))shape.setAttribute(key,val);
  svg.append(shape);el.append(svg,node('span',name),node('strong',money(action.price)));el.disabled=!state.online;$('actionList').append(el);
 }
 $('actions').hidden=!state.settings.actions.length;
}
function drawGroups(){
 $('groups').hidden=!state.routes.length;$('groupList').replaceChildren();
 for(const [i,route] of state.routes.entries()){
  const box=node('article',''),progress=node('progress','');
  progress.max=route.price;progress.value=route.raised;
  box.append(node('b',t('Сбор №','Shared #')+(i+1)+' · '+km(route.meters)),node('p',money(route.raised)+' / '+money(route.price)),progress,
    button(t('На карте','View pin'),()=>inspectGroup(route,true)),
    button(t('Присоединиться','Join ride'),()=>fundRide(route)));
  $('groupList').append(box);
 }
}
function render(data){
 const old=state;
 state=data;
 $('network').hidden=true;
 $('live').textContent=data.online?t('В прямом эфире','Live now'):t('Вне эфира','Offline');
 $('live').classList.toggle('on',data.online);
 $('location').textContent=data.point?(data.queue.length?t('Старт от №','Start at #')+data.queue.at(-1).position:t('Примерный район','Approximate area')):t('Пример · Убуд','Preview · Ubud');
 $('price').textContent=money(data.settings.rate)+t(' / км',' / km');
 const move=String(old?.point)!==String(data.point)||!from;
 const basis=data.start||data.point||data.demo;
 const changed=String(from)!==String(basis)||Boolean(old?.point)!==Boolean(data.point);
 from=basis;
 if(move){
  start?.remove();area?.remove();
  const rider=reverse(data.point||data.demo);
  if(data.point)area=L.circle(rider,{radius:800,color:'#263e32',weight:1,fillOpacity:.14,interactive:false}).addTo(map);
  start=L.circleMarker(rider,{radius:10,weight:4,color:'#192621',fillColor:'#d4fc59',fillOpacity:1,interactive:false}).addTo(map);
  if(!old||!old.point||!data.point)map.setView(rider,12);
 }
 if(quote?.group){
  const target=data.routes.find(r=>r.id===quote.id);
  if(!target)clearRoute();
  else if(target.raised!==quote.raised)inspectGroup(target,false);
 }else if(changed){
  const stale=!!quote;clearRoute();
  if(stale&&data.point)$('mapmsg').textContent=errors.moved;
 }
 const key=JSON.stringify([data.settings,data.online,data.routes]);
 if(key!==previous){drawActions();drawGroups();previous=key}
 drawJourney(data);
 if(data.queue.length&&!quote&&(!old?.point||old?.queue.at(-1)?.id!==data.queue.at(-1).id))overview();
 $('raised').textContent=money(data.bike.total);
 $('target').textContent=t('из ','of ')+money(data.settings.target);
 $('total').max=data.settings.target;$('total').value=data.bike.total;
 $('give').disabled=false;updateMode();
 clearTimeout(timer);
 if(data.online){
   const end=data.point?Math.min(data.until,data.gpsUntil||data.until):data.until;
   const delay=Math.max(0,Math.min(150000,end-data.now));
   timer=setTimeout(()=>render({...state,now:end,online:data.until>end,point:null,start:null,routes:[],trail:[],queue:[],arrivals:[]}),delay);
 }
}
let reading=false;
async function refresh(){
 if(reading||document.hidden)return;reading=true;
 try{
  const received=await request('/state');
  render({trail:[],arrivals:[],queue:[],...received});
 }catch{
  $('network').hidden=false;$('network').textContent=fallback;
  if(!state)$('live').textContent=t('Статус недоступен','Status unavailable');
 }finally{reading=false}
}
const modal=$('checkout');
let order=null,draft=null,waiting=false,deadline;
const stored='wensday-ride-invoices';
function historyList(){try{return JSON.parse(localStorage.getItem(stored)||'[]').filter(o=>o.expires>Date.now()-6*86400000)}catch{return []}}
function remember(list){
 try{localStorage.setItem(stored,JSON.stringify(list.slice(0,12)))}catch{}
 $('resume').replaceChildren();
 for(const o of list)$('resume').append(button(t('Проверить счёт · ','Check invoice · ')+o.amount+' USDT',()=>showInvoice(o)));
}
function openCheckout(input,title,limit){
 if(waiting)return;
 order=null;draft={input,title,limit};
 $('caption').textContent=title;
 $('choose').hidden=false;$('transfer').hidden=true;$('receipt').hidden=true;$('message').textContent='';
 $('edit').hidden=!limit;$('custom').value='';$('contact').value='';
 $('terms').textContent=limit?(input.kind==='bike'?t('От 0,01 USDT. Укажи Telegram, и я лично запишу тебе кружок со словами благодарности.','From 0.01 USDT. Leave a Telegram handle and I’ll send you a personal thank-you video.'):t('Вклад до ','Contribute up to ')+money(limit)+t('. Если цель не соберётся, вклад останется донатом.','. Partial contributions remain donations.')):money(input.cents);
 const presets=document.querySelector('.presets');presets.replaceChildren();
 presets.setAttribute('role','group');presets.setAttribute('aria-label',t('Сумма в USDT','Amount in USDT'));
 if(limit)for(const cents of [...new Set([500,1000,2500,5000].map(v=>Math.min(v,limit)))])presets.append(button(format(cents/100),()=>{$('custom').value=String(cents/100)}));
 modal.showModal();
}
function fundRide(data){
 const limit=data.shared?data.price-(data.raised||0):null;
 openCheckout({kind:'route',route:data.id,cents:data.price},(data.shared?t('Вместе','Together'):t('Соло','Solo'))+' · '+km(data.meters),limit);
}
$('ridePay').onclick=()=>fundRide(quote);
$('give').onclick=()=>openCheckout({kind:'bike'},t('На новый мотоцикл','New motorbike'),100000000);
$('cancel').onclick=()=>modal.close();
modal.addEventListener('close',()=>{order=null;clearInterval(deadline)});
$('choose').onsubmit=async event=>{
 event.preventDefault();
 if(waiting)return;
 const {input,title,limit}=draft;
 const cents=limit?parse($('custom').value):input.cents;
 if(!cents||cents>(limit||100000000)){$('message').textContent=errors.invalid;return}
 waiting=true;$('issue').disabled=true;$('message').textContent=t('Проверяю сеть…','Checking the network…');
 try{
  const record=await request('/invoice',{...input,cents,contact:$('contact').value.trim()});
  document.dispatchEvent(new Event('ride-checkout'));
  record.title=title;
  remember([record,...historyList()]);
  if(modal.open)showInvoice(record);
 }catch(e){$('message').textContent=known(e)}finally{waiting=false;$('issue').disabled=false}
};
function showInvoice(item){
 if(item.wallet!=='0x9Ba866F6593c9E251082Ea33D373698b954978C1'||!/^\d+\.\d{8}$/.test(item.amount))return;
 order=item;
 $('choose').hidden=true;$('transfer').hidden=false;$('receipt').hidden=true;
 $('caption').textContent=item.title;$('amount').textContent=item.amount+' USDT';$('wallet').textContent=item.wallet;
 $('message').textContent=t('Жду подтверждения в сети…','Waiting for network confirmation…');$('hash').value='';
 if(!modal.open)modal.showModal();
 const tick=()=>{
  const left=Math.ceil((item.expires-Date.now())/1000);
  $('timer').textContent=left>0?Math.floor(left/60)+':'+String(left%60).padStart(2,'0'):t('Счёт истёк. Не отправляй средства.','Expired. Do not send funds.');
  $('copyWallet').disabled=$('copyAmount').disabled=left<=0;
 };
 clearInterval(deadline);tick();deadline=setInterval(tick,1000);
}
async function copy(value){
 try{await navigator.clipboard.writeText(value);$('message').textContent=t('Скопировано.','Copied.')}
 catch{$('message').textContent=t('Выдели текст и скопируй вручную.','Select and copy the text manually.')}
}
$('copyAmount').onclick=()=>copy(order.amount);$('copyWallet').onclick=()=>copy(order.wallet);
let checking=false;
async function verify(manual){
 if(!order||checking||document.hidden||!manual&&Date.now()>order.expires+120000)return;
 const current=order;checking=true;$('check').disabled=true;
 try{
  const result=await request('/check',{id:current.id,hash:manual?$('hash').value.trim():''});
  if(order!==current)return;
  if(result.paid){
   $('transfer').hidden=true;$('receipt').href='https://bscscan.com/tx/'+result.tx;$('receipt').hidden=false;
   $('message').textContent=t('Спасибо! Перевод подтверждён. Заявка появилась у меня в пульте.','Thank you! Payment confirmed. Your request is in my inbox.');
   remember(historyList().filter(o=>o.id!==current.id));order=null;clearInterval(deadline);refresh();
  }else if(manual)$('message').textContent=t('Подтверждения пока нет. Повторно платить не нужно.','Still awaiting confirmation. Please don’t pay twice.');
 }catch(e){if(order===current)$('message').textContent=manual?known(e):t('Автопроверка задерживается. Вставь хеш перевода для проверки.','Auto-check delayed. Paste the transaction hash to verify.')}
 finally{checking=false;$('check').disabled=false}
}
$('check').onclick=()=>verify(true);
setInterval(()=>verify(false),14000);
setInterval(refresh,9000);
document.addEventListener('visibilitychange',refresh);
remember(historyList());updateMode();refresh();
