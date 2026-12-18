import test from 'node:test';
import assert from 'node:assert/strict';
import {createPaymentClock,validInvoice,matchesInvoice,verifiedTx,invoiceLifetime} from '../src/ride-invoice.mjs';
const now=1800000000000;
const sample={kind:'bike',id:'803689bd-dad5-4882-8de9-10f2744c950a',amount:'4.99993741',now,expires:now+1200000,
 wallet:'0x9Ba866F6593c9E251082Ea33D373698b954978C1',token:'0x55d398326f99059ff775485246999027b3197955'};
test('Only a USDT invoice for this wallet, action, time and exact amount is payable',()=>{
 assert(validInvoice(sample));assert(matchesInvoice(sample,'bike',500));
 for(const change of [{wallet:sample.wallet.slice(0,-1)+'0'},{token:sample.wallet},{amount:'5.00000000'},{amount:'4.99990000'},
 {amount:'4.9999374'},{amount:'5.00000001'},{amount:'10.00000001'},{kind:'route'},{now:null},{expires:now+2000000},{id:'x'}]){
  assert(!matchesInvoice({...sample,...change},'bike',500));
 }
 for(const [amount,cents] of [['0.00990001',1],['4.99999999',500],['999999.99999999',100000000]]){
  assert(matchesInvoice({...sample,amount},'bike',cents));
 }
 assert(!validInvoice({}));assert(!validInvoice(null));assert(!validInvoice({...sample,amount:0.12345678}));
 assert(verifiedTx('0x'+'a'.repeat(64)));assert(!verifiedTx('0x'+'a'.repeat(63)));assert(!verifiedTx('https://example.org'));
});
test('Invoice expiry uses fresh server time and suspends payment on an uncertain clock',()=>{
 const clock=createPaymentClock();
 assert.equal(invoiceLifetime,1200000);assert.equal(clock.now(),null);
 clock.update(now);assert(clock.now()>=now&&clock.now()<now+5000);
 clock.pause();assert.equal(clock.now(),null);clock.update('0');assert.equal(clock.now(),null);
 clock.update(now+invoiceLifetime);assert(clock.now()>=sample.expires);
});
