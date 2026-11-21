import test from 'node:test';
import assert from 'node:assert/strict';
import {acceptanceStatus,acceptanceContent,acceptanceConsent,recordAcceptance,applyAcceptance,canAcceptDocument,documentWorkflowStatus} from './quote-acceptance.js';
const quote={id:'test',folio:'COT-2026-001',date:'21 nov 2026',validityDays:'10',clientName:'Prueba sintética',issuerSnapshot:{name:'Negocio sintético',phone:'4420000000'},scope:'Alcance confirmado',items:[{description:'Trabajo',quantity:60,unitPrice:100}],photos:[]};
const signature='data:image/png;base64,c3ludGhldGlj';
test('acceptance requires a uniquely saved commercially complete matching version',()=>{
 assert.equal(canAcceptDocument(quote,[quote]),true);assert.equal(canAcceptDocument(quote,[]),false);
 assert.equal(canAcceptDocument(quote,[quote,quote]),false);assert.equal(canAcceptDocument({...quote,scope:'Cambio'},[quote]),false);
 assert.equal(canAcceptDocument({...quote,clientName:''},[{...quote,clientName:''}]),false);
});
test('acceptance preserves exact content, explicit consent and timestamp without changing source',async()=>{
 const before=structuredClone(quote),evidence=await recordAcceptance(quote,signature,acceptanceConsent(quote));
 const accepted={...quote,signatureClient:signature,clientAcceptance:evidence,status:'Aprobado'};
 assert.equal(acceptanceStatus(accepted).kind,'accepted');assert.equal(evidence.sha256.length,64);assert.ok(Number.isFinite(Date.parse(evidence.acceptedAt)));assert.deepEqual(quote,before);
 assert.equal(evidence.content,acceptanceContent(quote));
 await assert.rejects(()=>recordAcceptance(quote,signature,''));
 for(const change of [{scope:'Cambio'},{clientName:'Otra persona'},{issuerSnapshot:{name:'Otro emisor'}},{validityDays:'3'},{items:[{description:'Trabajo',quantity:61,unitPrice:100}]},{signatureClient:'otra firma'}]){
  const status=acceptanceStatus({...accepted,...change});assert.equal(status.kind,'changed');assert.equal(status.signature,'');
 }
 assert.equal(acceptanceStatus({...accepted,id:'duplicado'}).kind,'changed');
 const revised={...accepted,scope:'Alcance nuevo confirmado'};const second=await recordAcceptance(revised,signature,acceptanceConsent(revised));const signedAgain=applyAcceptance(revised,signature,second);
 assert.deepEqual(signedAgain.acceptanceHistory,[evidence]);assert.equal(acceptanceStatus(signedAgain).kind,'accepted');assert.equal(signedAgain.clientAcceptance.content,acceptanceContent(revised));
 assert.equal(documentWorkflowStatus({...accepted,scope:'Cambio posterior'}),'Borrador');
 assert.equal(documentWorkflowStatus(accepted),'Aprobado');assert.equal(documentWorkflowStatus({...quote,status:'Aprobado'}),'Aprobado');
 for(const change of [{acceptedAt:'invalid'},{sha256:'abc'},{consentText:'otro consentimiento'},{preliminary:true}])assert.equal(acceptanceStatus({...accepted,clientAcceptance:{...evidence,...change}}).kind,'changed');
});
test('legacy signatures remain explicitly unverified and preliminary consent stays preliminary',async()=>{
 assert.equal(acceptanceStatus({...quote,signatureClient:signature}).kind,'legacy');
 const preliminary={...quote,waterproof:{preliminary:true}};
 const evidence=await recordAcceptance(preliminary,signature,acceptanceConsent(preliminary));assert.equal(evidence.preliminary,true);assert.match(evidence.consentText,/no es definitivo/);
 assert.equal(acceptanceStatus({...preliminary,signatureClient:signature,clientAcceptance:evidence}).kind,'accepted');
 assert.equal(acceptanceStatus({...preliminary,waterproof:{preliminary:false},signatureClient:signature,clientAcceptance:evidence}).kind,'changed');
});
