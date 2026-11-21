import test from 'node:test';
import assert from 'node:assert/strict';
import { saveQuoteClient } from './quote-client-storage.js';

const quote={clientName:'Cliente sintético',clientPhone:'4420000000',clientEmail:'',clientRfc:'',clientContact:'',projectLocation:''};
const storage=raw=>{let value=raw;return{getItem:()=>value,setItem:(key,next)=>{value=next;}};};
test('new quote clients require only a name and preserve latest existing records',()=>{
  const old={id:9,name:'Anterior',privateMetadata:'conservar'};const s=storage(JSON.stringify([old]));
  const saved=saveQuoteClient(s,{clientName:'Nuevo'});assert.equal(saved.clients.length,2);assert.deepEqual(saved.clients[1],old);assert.equal(saved.client.phone,'');assert.equal(saved.client.email,'');
  assert.equal(JSON.parse(s.getItem())[0].name,'Nuevo');
});
test('an unnamed client cannot replace stored data',()=>{
  const s=storage('[{"id":"intacto"}]');const before=s.getItem();assert.throws(()=>saveQuoteClient(s,{clientName:'  '}));assert.equal(s.getItem(),before);
});
test('malformed client lists and quota errors do not report successful saves',()=>{
  const s=storage('{invalid');assert.throws(()=>saveQuoteClient(s,quote));assert.equal(s.getItem(),'{invalid');
  assert.throws(()=>saveQuoteClient({getItem:()=>'[]',setItem(){throw new DOMException('Full','QuotaExceededError');}},quote),{name:'QuotaExceededError'});
});
test('client writes must be verified before returning success',()=>{
  assert.throws(()=>saveQuoteClient({getItem:()=>'[]',setItem(){}},quote),/verificar/);
});
