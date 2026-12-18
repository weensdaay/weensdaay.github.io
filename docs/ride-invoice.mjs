// Only the documented token and the owner's receiving address are valid for a ride.
const wallet='0x9Ba866F6593c9E251082Ea33D373698b954978C1';
const token='0x55d398326f99059ff775485246999027b3197955';
export const invoiceLifetime=20*60*1000;
export function validInvoice(record){
 return !!record && record.wallet===wallet&&record.token===token&&
   ['action','route','bike'].includes(record.kind)&&
   typeof record.id==='string'&&/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(record.id)&&
   Number.isSafeInteger(record.expires)&&record.expires>0&&
   typeof record.amount==='string'&&/^(0|[1-9][0-9]{0,5})\.\d{8}$/.test(record.amount)&&
   Number(record.amount)>0;
}
export function matchesInvoice(record,kind,cents){
 if(!validInvoice(record)||record.kind!==kind||!Number.isSafeInteger(cents)||cents<1||cents>100000000)return false;
 const rounding=cents*1000000-Number(record.amount.replace('.',''));
 return rounding>=1&&rounding<=9999&&Number.isSafeInteger(record.now)&&record.expires===record.now+invoiceLifetime;
}
export const verifiedTx=hash=>typeof hash==='string'&&/^0x[a-f0-9]{64}$/.test(hash);

// An incorrect system clock cannot reopen an expired QR after a page reload.
// A returning tab waits for a server clock before showing payment details again.
export function createPaymentClock(){
 let sample=null;
 return {
   update(time){if(Number.isSafeInteger(time))sample={time,at:performance.now()}},
   pause(){sample=null},
   now(){return sample?Math.floor(sample.time+performance.now()-sample.at):null}
 };
}
