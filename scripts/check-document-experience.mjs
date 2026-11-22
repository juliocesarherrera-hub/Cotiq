import assert from 'node:assert/strict';
import {writeFile,copyFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {company,client,template,quote,historical} from './product-fixtures.mjs';
import {applyWaterproofTemplate} from '../src/waterproofing.js';

const {chromium}=await import(pathToFileURL(process.env.COTIQ_PLAYWRIGHT_MODULE).href);
const browser=await chromium.launch({headless:true}),results=[];
try{for(const width of [320,390,768,1440]){
 const context=await browser.newContext({viewport:{width,height:950},isMobile:width<600,hasTouch:width<600,acceptDownloads:true});
 const page=await context.newPage();page.setDefaultTimeout(12000);const errors=[],forbidden=[];
 page.on('pageerror',error=>errors.push(error.message));
 page.on('request',request=>{if(/\/api\/(generate|credits\/consume|payments)/.test(request.url()))forbidden.push(request.url());});
 const button=name=>page.getByRole('button',{name,exact:true});
 await page.goto('http://127.0.0.1:5173/');
 const draft=applyWaterproofTemplate({...structuredClone(quote),clientName:'',clientPhone:'',clientEmail:''},template,'60',{},false);
 await page.evaluate(({draft,company,client,template,historical})=>{
  for(const[key,value]of Object.entries({company,clients:[client],catalog:[{id:template.id,concept:template.name,price:100,unit:'m²',waterproofTemplate:template}],quotes:[draft,historical]}))localStorage.setItem('cotiq_'+key,JSON.stringify(value));
 },{draft,company,client,template,historical});await page.reload();
 await page.getByRole('navigation').getByRole('button',{name:'Cotizaciones',exact:true}).click();
 await page.locator('main div.rounded-2xl').filter({has:page.getByText(quote.id,{exact:true})}).last().getByRole('button',{name:'Editar',exact:true}).click();
 assert.notEqual(await page.evaluate(()=>document.activeElement?.getAttribute('name')),'clientName');
 assert.equal(await page.evaluate(()=>visualViewport.scale),1);
 let actions=0,scrollChanges=0;const trace=[];
 const act=async(label,operation)=>{const before=await page.evaluate(()=>scrollY);await operation();const after=await page.evaluate(()=>scrollY);actions++;if(Math.abs(after-before)>5)scrollChanges++;trace.push({label,before,after});};
 const start=performance.now();
 await act('Servicio',()=>page.getByLabel('Servicio habitual',{exact:true}).selectOption(template.id));
 await act('Superficie',()=>page.getByLabel('Superficie (m²)',{exact:true}).fill('60'));
 await act('Buscar cliente guardado',()=>button('Buscar cliente guardado').click());
 await act('Buscar nombre',()=>page.getByRole('searchbox',{name:'Buscar cliente',exact:true}).fill('María'));
 await act('Seleccionar cliente',()=>button('Seleccionar '+client.name).click());
 assert.ok((await page.locator('.cotiq-client-selected').innerText()).includes(client.name));
 await act('Indicar condiciones',()=>button('Editar estado de la azotea').click());
 await act('Filtraciones',()=>page.getByLabel('Filtraciones importantes',{exact:true}).check());
 await act('Conservar condiciones',()=>button('Listo, conservar condiciones').click());
 await act('Adicional configurado',()=>page.getByLabel('Agregar trabajo adicional',{exact:true}).selectOption('linear'));
 await act('Cantidad adicional',()=>page.getByLabel('Cantidad de Trabajo en pretiles · prueba',{exact:true}).fill('10'));
 const image=await page.evaluate(()=>{const canvas=document.createElement('canvas');canvas.width=300;canvas.height=160;const ctx=canvas.getContext('2d');ctx.fillStyle='#e5eee8';ctx.fillRect(0,0,300,160);ctx.fillStyle='#173c2b';ctx.fillText('IMAGEN SINTETICA',30,70);return canvas.toDataURL().split(',')[1];});
 await act('Adjuntar fotografía',()=>button('Fotografía').click());
 await act('Elegir fotografía',()=>page.getByLabel('Adjuntar fotografías del trabajo',{exact:true}).setInputFiles({name:'evidencia-sintetica.png',mimeType:'image/png',buffer:Buffer.from(image,'base64')}));
 await page.locator('.cotiq-live-preview').getByText('$6,781.25',{exact:true}).waitFor();
 await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:'test-results/document-editor-'+width+'.png',fullPage:width>=1000});
 await act('Revisar',()=>button('Revisar cotización').click());
 const review=page.getByRole('dialog',{name:'Revisar cotización',exact:true});await review.waitFor();
 assert.equal(await review.locator('input:visible:not([type=checkbox])').count(),0);
 assert.equal(await review.locator('.commercial-document input,.commercial-document button').count(),0);
 await page.screenshot({path:'test-results/document-review-'+width+'.png'});
 const checkbox=review.getByRole('checkbox',{name:'Incluir espacios para firmas manuscritas',exact:true});
 assert.equal(await checkbox.isVisible(),true);await checkbox.focus();assert.equal(await checkbox.evaluate(element=>element===document.activeElement),true);
 await page.keyboard.press('Space');assert.equal(await checkbox.isChecked(),true);await page.keyboard.press('Space');assert.equal(await checkbox.isChecked(),false);
 await act('Guardar',()=>review.getByRole('button',{name:'Guardar',exact:true}).click());
 await review.getByText('Documento guardado en este dispositivo.',{exact:true}).waitFor();
 await review.locator('.cotiq-review-finish').scrollIntoViewIfNeeded();await page.screenshot({path:'test-results/document-delivery-'+width+'.png'});
 await review.getByRole('button',{name:'Ver PDF',exact:true}).click();assert.ok((await page.locator('#pdf-content').innerText()).includes(client.name));
 const download=page.waitForEvent('download');await button('Guardar PDF').click();await(await download).saveAs('test-results/document-browser-'+width+'.pdf');
 await button('Volver al Editor').click();await button('Revisar cotización').click();await review.getByRole('button',{name:'Abrir vista para firma del cliente',exact:true}).click();
 await button('El cliente desea revisar y firmar').click();
 const signature=page.getByRole('dialog',{name:'Firma y aceptación del cliente',exact:true});await signature.waitFor();
 assert.equal(await signature.getByRole('button',{name:'Confirmar firma y aceptación',exact:true}).isDisabled(),true);
 await page.screenshot({path:'test-results/document-signature-'+width+'.png'});await signature.getByRole('button',{name:'Cancelar',exact:true}).click();
 assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('cotiq_clients'))),[client]);
 assert.deepEqual(await page.evaluate(id=>JSON.parse(localStorage.getItem('cotiq_quotes')).find(item=>item.id===id),historical.id),historical);
 assert.deepEqual(errors,[]);assert.deepEqual(forbidden,[]);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 results.push({width,actionsToSavedReview:actions,documentScrollChanges:scrollChanges,automatedTotalMs:Math.round(performance.now()-start),trace,zoom:1,initialNameFocus:false,historicalIntact:true,globalClientUnchanged:true,financialRequests:0});
 if(width===390){
  const external=[];page.on('request',request=>{if(request.url().includes('api.qrserver.com'))external.push(request.url());});
  await page.evaluate(()=>{const documents=JSON.parse(localStorage.getItem('cotiq_quotes'));documents[0].issuerSnapshot.clabe='000000000000000000';localStorage.setItem('cotiq_quotes',JSON.stringify(documents));});
  await page.reload();await page.locator('main div.rounded-2xl').filter({has:page.getByText(quote.id,{exact:true})}).last().getByRole('button',{name:'Editar',exact:true}).click();await button('Revisar cotización').click();await review.waitFor();
  await review.getByText('QR de pago opcional',{exact:true}).click();
  const qr=review.locator('input[name=paymentQr]');await qr.check();assert.equal(await qr.isChecked(),true);await qr.uncheck();assert.deepEqual(external,[]);
 }
 await context.close();
}}
finally{await browser.close();}
for(const width of [390,1440])for(const kind of ['editor','review'])await copyFile('test-results/integrated-'+kind+'-'+width+'.png','test-results/document-before-'+kind+'-'+width+'.png');
await writeFile('test-results/document-experience-validation.json',JSON.stringify(results,null,2));
console.log(JSON.stringify({status:'PASS',results:results.map(({trace:_trace,...result})=>result),timing:'Automated browser, not a worker usability measurement. Scroll changes include automation scrollIntoView.'}));
