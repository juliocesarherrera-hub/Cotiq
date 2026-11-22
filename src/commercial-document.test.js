import test from 'node:test';
import assert from 'node:assert/strict';
import {documentReadiness,documentFolio,nextDocumentFolio,commercialSummaryRows,prepareNewCommercialData,documentIssuer,commercialDocumentData} from './commercial-document.js';
const company={name:'Negocio sintético',phone:'4420000000'};
const quote={id:'internal',issuerSnapshot:company,folio:'COT-2026-0001',date:'20 nov 2026',validityDays:'10',clientName:'Cliente sintético',items:[{description:'Servicio',quantity:60,unitPrice:100}]};

test('document modality comes only from the frozen service and never rewrites historical line data',()=>{
 for(const [includes,offering]of [['materials','Suministro de materiales'],['labor','Aplicación · Solo mano de obra'],['materials-labor','Materiales y mano de obra']]){
  const document={...quote,waterproof:{groupId:'g',template:{includes}},items:[{...quote.items[0],id:'g:base',waterproofManaged:true},{...quote.items[0],id:'manual'}]};
  const before=structuredClone(document),data=commercialDocumentData(document,company,[document]);
  assert.equal(data.lines[0].offering,offering);assert.equal(data.lines[1].offering,'');assert.equal(data.lines[0].description,'Servicio');assert.deepEqual(document,before);
 }
 assert.equal(commercialDocumentData(quote,company,[quote]).lines[0].offering,'');
 const incomplete={...quote,waterproof:{groupId:'g',template:null},items:[{...quote.items[0],id:'g:base',waterproofManaged:true}]};
 const pending=commercialDocumentData(incomplete,company,[incomplete]);assert.equal(pending.ready,false);assert.equal(pending.lines[0].offeringNote,'');
});

test('new commercial data copies company without replacing document edits or historical omissions',()=>{
 const draft={id:'new',clientName:'Cliente elegido',validityDays:'12',scope:'Alcance particular'};
 const prepared=prepareNewCommercialData(draft,company,[quote]);
 assert.deepEqual(prepared.issuerSnapshot,company);assert.notEqual(prepared.issuerSnapshot,company);
 assert.equal(prepared.folio,'COT-'+new Date().getFullYear()+'-0002');
 const changed={...company,name:'Otro negocio'};
 assert.deepEqual(prepareNewCommercialData(prepared,changed,[quote]),prepared);
 const legacy={...draft,id:'legacy'};assert.equal(prepareNewCommercialData(legacy,company,[legacy]),legacy);
 assert.deepEqual(documentIssuer(legacy,changed),{});
 assert.equal(prepared.clientName,draft.clientName);assert.equal(prepared.validityDays,'12');assert.equal(prepared.scope,draft.scope);
 assert.equal(prepareNewCommercialData({...draft,validityDays:''},company,[quote]).validityDays,'');
});
test('commercial readiness identifies omissions without changing the draft',()=>{const q={...quote,clientName:'',validityDays:''};const before=structuredClone(q);assert.equal(documentReadiness(q,company).ready,false);assert.deepEqual(q,before);assert.equal(documentReadiness(quote,company,[quote]).ready,true);});
test('placeholder data, duplicate folios and invalid lines cannot be issued as complete',()=>{assert.equal(documentReadiness({...quote,clientName:'Cliente no especificado'},company).ready,false);assert.equal(documentReadiness(quote,company,[{...quote,id:'other'}]).ready,false);assert.equal(documentReadiness({...quote,items:[{description:'',quantity:0,unitPrice:NaN}]},company).ready,false);});
test('commercial folios remain distinct and internal UUIDs are not printed as headings',()=>{assert.equal(nextDocumentFolio([quote],2026),'COT-2026-0002');assert.equal(documentFolio({id:'COT-12345678-1234-1234-1234-123456789abc'}),'');assert.equal(documentFolio({id:'COT-0001'}),'COT-0001');});
test('issuer snapshots are preserved and preliminary output never becomes definitive',()=>{const q={...quote,issuerSnapshot:company,waterproof:{preliminary:true}};const status=documentReadiness(q,{name:'Empresa distinta'});assert.equal(status.issuer.name,company.name);assert.equal(status.preliminary,true);});
test('missing prices and nonfinite legacy quantities are never confirmed zero charges',()=>{for(const unitPrice of ['',null,' ',undefined])assert.equal(documentReadiness({...quote,items:[{description:'Trabajo',quantity:60,unitPrice}]},company,[quote]).financialValid,false);assert.equal(documentReadiness({...quote,items:[{description:'Trabajo',quantity:Infinity,unitPrice:100}]},company,[quote]).ready,false);assert.equal(documentReadiness({...quote,items:[{description:'Trabajo',quantity:60,unitPrice:0}]},company,[quote]).ready,true);});
test('unsaved folios cannot be emitted as final and duplicate checks are structured',()=>{assert.equal(documentReadiness(quote,company,[]).folioReserved,false);assert.equal(documentReadiness(quote,company,[]).ready,false);assert.equal(documentReadiness(quote,company,[quote]).folioReserved,true);assert.equal(documentReadiness(quote,company,[{...quote,id:'other'}]).duplicateFolio,true);});
test('invalid dates and legacy adjustments remain drafts without changing their historical arithmetic',()=>{for(const date of ['31 feb 2026','texto','2026-13-01'])assert.equal(documentReadiness({...quote,date},company,[quote]).ready,false);assert.equal(documentReadiness({...quote,date:'2026-11-21'},company,[quote]).ready,true);assert.equal(documentReadiness({...quote,discount:'abc'},company,[quote]).financialValid,false);});
test('summary omits duplicate subtotals without adjustments and keeps advance distinct from total',()=>{assert.deepEqual(commercialSummaryRows(quote).map(row=>row.key),['total']);const rows=commercialSummaryRows({...quote,discount:'10',advancePercent:'20',includeIVA:true});assert.deepEqual(rows.map(row=>row.key),['subtotal','discount','net','tax','total','advance']);assert.equal(rows.find(row=>row.key==='total').value,6264);assert.equal(rows.find(row=>row.key==='advance').value,1252.8);});
