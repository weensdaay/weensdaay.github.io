const string=(x,n=1000)=>typeof x==='string'?x.replace(/\0/g,'').slice(0,n):'';
const date=x=>/^\d{4}-\d{2}-\d{2}$/.test(x)?x:undefined;
const color=x=>/^#[\da-f]{3,8}$/i.test(x)?x:undefined;
const horizons=['day','week','month','year','lifetime'];
/** Accept only visitor goal fields. Never retain arbitrary profile/config keys. */
export function normalizeSnapshot(input){
 const goals=[],labels=[],appearances=Object.create(null),ids=new Set();
 for(const item of (Array.isArray(input?.goals)?input.goals:[]).slice(0,500)){
  if(!item||typeof item!=='object')continue;
  const id=string(item.id,100);if(!id||ids.has(id)||!horizons.includes(item.horizon))continue;ids.add(id);
  const goal={id,title:string(item.title),horizon:item.horizon,date:date(item.date),area:'personal',color:color(item.color)||'#7f9aca',completed:!!item.completed,createdAt:string(item.createdAt,40),order:Number.isFinite(item.order)?item.order:goals.length,tagIds:Array.isArray(item.tagIds)?item.tagIds.slice(0,30).map(x=>string(x,100)):[],parentId:string(item.parentId,100)||undefined,important:typeof item.important==='boolean'?item.important:undefined,urgent:typeof item.urgent==='boolean'?item.urgent:undefined,failed:!!item.failed,skipped:!!item.skipped,failureReason:string(item.failureReason,500)||undefined};
  if([1,2,3].includes(item.checkmarks?.count)&&Array.isArray(item.checkmarks.checked))goal.checkmarks={version:1,count:item.checkmarks.count,checked:[0,1,2].map(i=>!!item.checkmarks.checked[i])};
  if([0,25,50,75,100].includes(item.progressPercent))goal.progressPercent=item.progressPercent;
  if(/^\d{2}:\d{2}$/.test(item.time)){goal.time=item.time;goal.timeMode=item.timeMode==='deadline'?'deadline':'event';goal.remindMinutesBefore=[0,10,30,60,120,1440].includes(item.remindMinutesBefore)?item.remindMinutesBefore:30;}
  goals.push(goal);
  const a=input.appearances?.[id];if(a&&typeof a==='object')appearances[id]={size:['small','standard','large'].includes(a.size)?a.size:undefined,glass:typeof a.glass==='number'?Math.min(1,Math.max(0,a.glass)):undefined,highlightColor:color(a.highlightColor),textColor:color(a.textColor)};
 }
 for(const goal of goals){if(!ids.has(goal.parentId)||goal.parentId===goal.id)delete goal.parentId;const seen=new Set([goal.id]);let parent=goal.parentId;while(parent){if(seen.has(parent)){delete goal.parentId;break;}seen.add(parent);parent=goals.find(x=>x.id===parent)?.parentId;}}
 for(const label of (Array.isArray(input?.labels)?input.labels:[]).slice(0,100)){const id=string(label?.id,100),name=string(label?.name,120);if(id&&name&&!labels.some(x=>x.id===id))labels.push({id,name,color:color(label.color)||'#7f9aca'});}
 const recurrences=[];
 for(const rule of (Array.isArray(input?.recurrences)?input.recurrences:[]).slice(0,500)){
  if(!rule||!['daily','weekly','monthly','yearly'].includes(rule.frequency))continue;
  const goal=goals.find(item=>item.id===rule.sourceGoalId);
  const id=string(rule.id,100);
  if(!goal||!id||goal.recurrenceId||recurrences.some(item=>item.id===id))continue;
  goal.recurrenceId=id;
  recurrences.push({id,sourceGoalId:goal.id,frequency:rule.frequency,
   interval:Number.isSafeInteger(rule.interval)&&rule.interval>0?rule.interval:1,
   weekdays:Array.isArray(rule.weekdays)?[...new Set(rule.weekdays.filter(day=>Number.isInteger(day)&&day>=0&&day<=6))]:[],
   startDate:date(rule.startDate)||goal.date,endDate:date(rule.endDate)});
 }
 return{schemaVersion:2,goals,labels,appearances,recurrences};
}
const escape=x=>String(x).replace(/[\\`*_{}[\]<>#]/g,'\\$&').replace(/\r?\n/g,' ');
export function snapshotToMarkdown(input,language='ru'){
 const state=normalizeSnapshot(input),en=language==='en';
 const periods=en?{day:'Day',week:'Week',month:'Month',year:'Year',lifetime:'Life'}:{day:'День',week:'Неделя',month:'Месяц',year:'Год',lifetime:'Жизнь'};
 const out=[en?'# My Continuum goals':'# Мои цели Continuum','',en?'Exported from your guest workspace.':'Экспорт из твоего гостевого пространства.',''];
 const walk=(goals,depth)=>{for(const goal of goals){out.push(`${'  '.repeat(depth)}- [${goal.completed?'x':' '}] ${escape(goal.title|| (en?'Untitled':'Без названия'))}`);const meta=[periods[goal.horizon],goal.date];if(goal.checkmarks)meta.push(`${goal.checkmarks.checked.slice(0,goal.checkmarks.count).filter(Boolean).length}/${goal.checkmarks.count}`);if(goal.progressPercent!==undefined)meta.push(`${goal.progressPercent}%`);if(goal.important)meta.push(en?'Important':'Важно');if(goal.urgent)meta.push(en?'Urgent':'Срочно');if(goal.time)meta.push(goal.time);if(goal.failed)meta.push(en?'Could not complete':'Не получилось');meta.push(...goal.tagIds.map(id=>state.labels.find(x=>x.id===id)?.name).filter(Boolean).map(x=>'#'+x));out.push(`${'  '.repeat(depth+1)}${meta.filter(Boolean).map(escape).join(' · ')}`);if(goal.failureReason)out.push(`${'  '.repeat(depth+1)}${escape(goal.failureReason)}`);walk(state.goals.filter(x=>x.parentId===goal.id),depth+1);}};
 walk(state.goals.filter(x=>!x.parentId),0);return out.join('\n')+'\n';
}
