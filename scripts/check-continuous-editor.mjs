import assert from 'node:assert/strict';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { newWaterproofTemplate } from '../src/waterproofing.js';

const before = process.env.COTIQ_EDITOR_VERSION === 'before';
const workflowViewport={width:Number(process.env.COTIQ_WORKFLOW_WIDTH||1440),height:1000};
if (!process.env.COTIQ_PLAYWRIGHT_MODULE) throw new Error('Define COTIQ_PLAYWRIGHT_MODULE con Playwright instalado.');
const { chromium } = await import(pathToFileURL(process.env.COTIQ_PLAYWRIGHT_MODULE).href);
const browser=await chromium.launch({headless:true});
const context=await browser.newContext({viewport:workflowViewport,acceptDownloads:true});
const page=await context.newPage();page.setDefaultTimeout(12000);page.on('dialog',dialog=>dialog.accept());
const errors=[], forbidden=[], counts={};let task='abrir';
page.on('pageerror',error=>errors.push(error.message));
page.on('request',r=>{if(/\/api\/(generate|payments|credits\/consume)/.test(r.url()))forbidden.push(new URL(r.url()).pathname);});
await page.addInitScript(()=>{const original=HTMLDialogElement.prototype.showModal;const seen=new WeakSet();window.dialogCount=0;HTMLDialogElement.prototype.showModal=function(){if(!seen.has(this)){window.dialogCount++;seen.add(this);}return original.call(this);};});
const action=async fn=>{counts[task]=(counts[task]||0)+1;return await fn();};
const template={...newWaterproofTemplate(),id:'acrylic',price:'100',includes:'materials-labor',taxPercent:'8.5',validityDays:'10',scope:'Alcance sintético confirmado',confirmedAt:'2026-11-20T12:00:00Z',extras:[{id:'linear',name:'Pretiles de prueba',unit:'ml',price:'25',component:'work',separate:true}]};
const work={id:'COT-CONTINUA-PRUEBA',residentialDraft:true,type:'Cotización',status:'Borrador',date:'20 nov 2026',clientName:'',items:[{id:'empty',quantity:1,unit:'Servicio',description:'',unitPrice:''}],photos:[],scope:'',warrantyInfo:'',paymentMilestones:'',exclusions:'',discount:'0',advancePercent:'',validityDays:'',includeIVA:false};
const historical={...work,id:'COT-HISTORICA',residentialDraft:undefined,clientName:'Cliente histórico',items:[{id:'old',description:'Partida histórica intacta',quantity:1.14,unit:'m²',unitPrice:100.25}],warrantyInfo:'Condición histórica intacta'};
const clients=[{id:'client-1',name:'Cliente sintético Querétaro',phone:'4420000000',email:'cliente@example.invalid',rfc:'RFC-SINTETICO',location:'Dirección sintética'}];
const card=id=>page.locator('main div.rounded-2xl').filter({has:page.getByText(id,{exact:true})}).last();
const tool=()=>page.locator('dialog.cotiq-tool-dialog[open]');
const preview=page.locator('.cotiq-live-preview');
const review=page.getByRole('dialog',{name:'Revisar cotización',exact:true});
await mkdir('test-results',{recursive:true});
try{
  await page.goto('http://127.0.0.1:5173/');await page.getByRole('heading',{name:'Cotizaciones',exact:true}).waitFor();
  if(!before){await page.getByRole('button',{name:'Nueva Cotización',exact:true}).click();await page.getByRole('button',{name:'Cerrar inicio de sesión',exact:true}).click();}
  await page.evaluate(({work,historical,template,clients})=>{localStorage.setItem('cotiq_quotes',JSON.stringify([work,historical]));localStorage.setItem('cotiq_clients',JSON.stringify(clients));localStorage.setItem('cotiq_catalog',JSON.stringify([{id:template.id,concept:template.name,price:100,unit:'m²',waterproofTemplate:template}]));localStorage.setItem('cotiq_company',JSON.stringify({name:'Negocio sintético de prueba',defaultTerms:'Condiciones generales sintéticas'}));},{work,historical,template,clients});
  await page.reload();await action(()=>card(work.id).getByRole('button',{name:'Editar',exact:true}).click());
  if(!before)await page.getByText('Sin evaluación registrada',{exact:true}).waitFor();
  task='servicio';await action(()=>page.getByLabel('Servicio habitual',{exact:true}).selectOption(template.id));
  task='superficie';await action(()=>page.getByLabel('Superficie (m²)',{exact:true}).fill('60'));await preview.getByText('$6,510.00',{exact:true}).waitFor();
  for(const width of [1440,390]){await page.setViewportSize({width,height:1000});await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:`test-results/continuous-${before?'before':'after'}-${width}.png`,fullPage:true});}
  await page.setViewportSize(workflowViewport);
  task='cliente_guardado';
  if(before){await action(()=>page.getByRole('button',{name:'Cliente',exact:true}).click());await action(()=>page.getByLabel('Cliente guardado',{exact:true}).selectOption(clients[0].id));}
  else{await action(()=>page.getByLabel('Buscar cliente',{exact:true}).fill('Querétaro'));await action(()=>page.getByRole('button',{name:'Seleccionar Cliente sintético Querétaro',exact:true}).click());}
  await preview.getByText(clients[0].name,{exact:true}).waitFor();
  task='cliente_nuevo';
  if(before)await action(()=>page.locator('.cotiq-context-actions').getByRole('button',{name:clients[0].name,exact:false}).click());
  else await action(()=>page.getByRole('button',{name:'Nuevo cliente',exact:true}).click());
  await action(()=>page.getByLabel('Nombre del cliente',{exact:true}).fill('Cliente nuevo sintético'));
  await action(()=>page.getByLabel('Teléfono, si lo tienes',{exact:true}).fill('4420000001'));
  if(before)await action(()=>tool().getByRole('button',{name:'Listo',exact:true}).click());
  task='alcance';await action(()=>page.getByRole('button',{name:before?'Alcance y condiciones':'Editar alcance',exact:true}).click());
  await action(()=>page.getByLabel('Alcance del documento',{exact:true}).fill('Alcance ajustado para esta azotea sintética.'));
  if(before)await action(()=>tool().getByRole('button',{name:'Listo',exact:true}).click());
  task='inspeccion';
  if(before)await action(()=>page.getByRole('button',{name:'Indicar daños o dudas',exact:true}).click());
  await action(()=>page.getByLabel('Filtraciones importantes',{exact:true}).check());
  if(before)await action(()=>tool().getByRole('button',{name:'Listo',exact:true}).click());
  task='adicional';
  if(before){await action(()=>page.getByRole('button',{name:'Trabajo adicional',exact:true}).click());await action(()=>tool().getByLabel('Pretiles de prueba',{exact:false}).first().check());}
  else await action(()=>page.getByLabel('Agregar trabajo adicional',{exact:true}).selectOption('linear'));
  await action(()=>page.getByLabel('Cantidad de Pretiles de prueba',{exact:true}).fill('10'));
  if(before)await action(()=>tool().getByRole('button',{name:'Listo',exact:true}).click());
  await preview.getByText('$6,781.25',{exact:true}).waitFor();
  task='fotografia';const data=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=200;c.height=120;const x=c.getContext('2d');x.fillStyle='#7b9184';x.fillRect(0,0,200,120);x.fillStyle='#fff';x.font='12px sans-serif';x.fillText('IMAGEN SINTÉTICA',12,30);return c.toDataURL('image/png').split(',')[1];});
  await action(()=>page.getByRole('button',{name:'Fotografía',exact:true}).click());
  await action(()=>page.getByLabel('Adjuntar fotografías del trabajo',{exact:true}).setInputFiles({name:'prueba.png',mimeType:'image/png',buffer:Buffer.from(data,'base64')}));
  await page.getByRole('img',{name:'Evidencia 1',exact:true}).waitFor();
  task='revision';await action(()=>preview.getByRole('button',{name:'Revisar cotización',exact:true}).click());await review.getByText('Estimación preliminar.',{exact:false}).waitFor();
  const measured={version:before?'a81ca2f':'continuous',viewportWidth:workflowViewport.width,definition:'Acción semántica: click, selección, campo completado o archivo elegido; no pulsaciones de caracteres ni desplazamientos.',counts,total:Object.values(counts).reduce((a,b)=>a+b,0),modalOpenings:await page.evaluate(()=>window.dialogCount)};
  await writeFile(`test-results/continuous-${before?'before':workflowViewport.width<720?'after-mobile':'after'}-interactions.json`,JSON.stringify(measured,null,2));
  if(!before){await review.getByRole('button',{name:'Vista de cliente',exact:true}).focus();await page.keyboard.press('Tab');assert.equal(await review.getByRole('button',{name:'Volver al editor',exact:true}).evaluate(el=>document.activeElement===el),true);await page.keyboard.press('Shift+Tab');assert.equal(await review.getByRole('button',{name:'Vista de cliente',exact:true}).evaluate(el=>document.activeElement===el),true);}
  await review.getByRole('button',{name:'Guardar',exact:true}).click();await review.getByRole('status').waitFor();await review.getByRole('button',{name:'Volver al editor',exact:true}).click();
  if(!before){
    const originalClients=await page.evaluate(()=>localStorage.getItem('cotiq_clients'));
    await page.evaluate(()=>{window.originalClientSet=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){if(key==='cotiq_clients')throw new DOMException('Full','QuotaExceededError');return window.originalClientSet.call(this,key,value);};});
    await page.getByRole('button',{name:'Guardar en clientes',exact:true}).click();await page.getByRole('alert').filter({hasText:'No hay espacio para guardar el cliente'}).waitFor();
    assert.equal(await page.evaluate(()=>localStorage.getItem('cotiq_clients')),originalClients);assert.equal(await page.getByLabel('Nombre del cliente',{exact:true}).inputValue(),'Cliente nuevo sintético');
    await page.evaluate(()=>{Storage.prototype.setItem=window.originalClientSet;});
    await page.getByRole('button',{name:'Guardar en clientes',exact:true}).click();await page.getByText('Cliente guardado para reutilizar.',{exact:true}).waitFor();
    assert.ok(await page.evaluate(()=>JSON.parse(localStorage.getItem('cotiq_clients')).some(c=>c.name==='Cliente nuevo sintético')));
    await page.locator('.cotiq-document-client').click();await page.keyboard.press('Escape');assert.equal(await page.getByLabel('Nombre del cliente',{exact:true}).evaluate(el=>document.activeElement===el),true);
    for(const width of [1440,1024,768,390,320]){await page.setViewportSize({width,height:1000});await page.evaluate(()=>window.scrollTo(0,0));assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.screenshot({path:`test-results/continuous-final-${width}.png`,fullPage:true});}
    await page.setViewportSize(workflowViewport);
    await preview.getByRole('button',{name:'Revisar cotización',exact:true}).click();await review.getByRole('button',{name:'Ver PDF',exact:true}).click();assert.ok((await page.locator('#pdf-content').innerText()).includes('6,781.25'));
    const d=page.waitForEvent('download');await page.getByRole('button',{name:'Guardar PDF',exact:true}).click();const pdf=await d;const bytes=await readFile(await pdf.path());assert.equal(bytes.subarray(0,5).toString(),'%PDF-');await pdf.saveAs('test-results/continuous-quote.pdf');
    await page.getByRole('button',{name:'Volver al Editor',exact:true}).click();
    await page.getByRole('button',{name:'Herramientas',exact:true}).click();await tool().getByRole('button',{name:'Anticipo y descuento',exact:true}).click();assert.equal(await page.locator('dialog[open]').count(),1);
    await page.screenshot({path:`test-results/continuous-panel-${workflowViewport.width<720?'mobile':'desktop'}.png`});
    await tool().getByLabel('Anticipo del documento (%)',{exact:true}).fill('20');await tool().getByRole('button',{name:'Listo',exact:true}).focus();await page.keyboard.press('Tab');assert.equal(await tool().getByRole('button',{name:'Cerrar panel',exact:true}).evaluate(el=>document.activeElement===el),true);
    await page.keyboard.press('Escape');assert.equal(await tool().count(),0);
    assert.equal(await page.getByRole('button',{name:'Herramientas',exact:true}).evaluate(el=>document.activeElement===el),true);
    await page.getByRole('button',{name:'Herramientas',exact:true}).click();await tool().getByRole('button',{name:'Anticipo y descuento',exact:true}).click();assert.equal(await tool().getByLabel('Anticipo del documento (%)',{exact:true}).inputValue(),'20');await tool().getByLabel('Anticipo del documento (%)',{exact:true}).fill('');await tool().getByRole('button',{name:'Listo',exact:true}).click();
    await page.getByRole('button',{name:'Cambiar cliente',exact:true}).click();await page.keyboard.press('Escape');assert.equal(await page.locator('.cotiq-client-selected').evaluate(el=>document.activeElement===el),true);
    await page.getByRole('button',{name:'Cambiar cliente',exact:true}).click();await page.getByLabel('Buscar cliente',{exact:true}).fill('Querétaro');await page.keyboard.press('Enter');assert.equal(await page.locator('.cotiq-client-selected').evaluate(el=>document.activeElement===el),true);
    await page.getByRole('button',{name:'Editar datos',exact:true}).click();await page.getByRole('button',{name:'Guardar como cliente nuevo',exact:true}).waitFor();
    await page.getByRole('button',{name:'Quitar adicional Pretiles de prueba',exact:true}).focus();await page.keyboard.press('Enter');assert.equal(await page.getByLabel('Agregar trabajo adicional',{exact:true}).evaluate(el=>document.activeElement===el),true);
    await page.getByLabel('Agregar trabajo adicional',{exact:true}).selectOption('linear');assert.equal(await page.getByLabel('Cantidad de Pretiles de prueba',{exact:true}).evaluate(el=>document.activeElement===el),true);
    await page.getByLabel('Cantidad de Pretiles de prueba',{exact:true}).fill('10');
    await page.getByRole('button',{name:'Editar alcance',exact:true}).click();await page.getByLabel('Alcance del documento',{exact:true}).focus();await page.keyboard.press('Escape');assert.equal(await page.getByRole('button',{name:'Editar alcance',exact:true}).evaluate(el=>document.activeElement===el),true);
    await page.getByRole('button',{name:'Quitar fotografía 1',exact:true}).click();assert.equal(await page.getByRole('img',{name:'Evidencia 1',exact:true}).count(),0);
    await page.getByLabel('Adjuntar fotografías del trabajo',{exact:true}).setInputFiles({name:'prueba.png',mimeType:'image/png',buffer:Buffer.from(data,'base64')});await page.getByRole('img',{name:'Evidencia 1',exact:true}).waitFor();
    await page.getByRole('button',{name:'Texto o voz',exact:true}).click();await page.getByLabel('Instrucción para cotizar',{exact:true}).fill('Cotiza 50 metros cuadrados de impermeabilización acrílica');await page.getByRole('button',{name:'Interpretar',exact:true}).click();assert.equal(await page.getByLabel('Superficie (m²)',{exact:true}).inputValue(),'60');await page.getByRole('button',{name:'Descartar',exact:true}).click();
    await page.reload();await card(work.id).getByRole('button',{name:'Editar',exact:true}).click();await preview.getByText('$6,781.25',{exact:true}).waitFor();
    assert.equal(await page.getByLabel('Filtraciones importantes',{exact:true}).isChecked(),true);
    assert.equal(await page.getByRole('img',{name:'Evidencia 1',exact:true}).count(),1);
    const saved=await page.evaluate(id=>JSON.parse(localStorage.getItem('cotiq_quotes')).find(q=>q.id===id),work.id);assert.equal(saved.items.length,2);assert.equal(saved.scope,'Alcance ajustado para esta azotea sintética.');
    const fourTemplate={...template,id:'four-units',extras:[...template.extras,{id:'area',name:'Retiro sintético',unit:'m²',price:'5',component:'work',separate:true},{id:'piece',name:'Sellado sintético',unit:'pieza',price:'80',component:'work',separate:true},{id:'fixed',name:'Trabajo fijo sintético',unit:'fijo',price:'100',component:'work',separate:true}]};
    const unitDoc={...work,id:'COT-UNIDADES-PRUEBA'};
    await page.evaluate(({fourTemplate,unitDoc})=>{const quotes=JSON.parse(localStorage.getItem('cotiq_quotes'));localStorage.setItem('cotiq_quotes',JSON.stringify([unitDoc,...quotes]));const catalog=JSON.parse(localStorage.getItem('cotiq_catalog'));localStorage.setItem('cotiq_catalog',JSON.stringify([{id:fourTemplate.id,concept:fourTemplate.name,unit:'m²',price:100,waterproofTemplate:fourTemplate},...catalog]));},{fourTemplate,unitDoc});
    await page.reload();await card(unitDoc.id).getByRole('button',{name:'Editar',exact:true}).click();await page.getByLabel('Servicio habitual',{exact:true}).selectOption(fourTemplate.id);await page.getByLabel('Superficie (m²)',{exact:true}).fill('60');
    await page.getByLabel('Agregar trabajo adicional',{exact:true}).selectOption('linear');await page.getByLabel('Cantidad de Pretiles de prueba',{exact:true}).fill('10');
    await page.getByLabel('Agregar trabajo adicional',{exact:true}).selectOption('area');await preview.getByText('$7,106.75',{exact:true}).waitFor();
    await page.getByLabel('Agregar trabajo adicional',{exact:true}).selectOption('piece');await page.getByLabel('Cantidad de Sellado sintético',{exact:true}).fill('0');await preview.getByRole('button',{name:'Revisar cotización',exact:true}).click();assert.equal(await review.count(),0);
    await page.getByLabel('Cantidad de Sellado sintético',{exact:true}).fill('2');await preview.getByText('$7,280.35',{exact:true}).waitFor();await page.getByLabel('Agregar trabajo adicional',{exact:true}).selectOption('fixed');await preview.getByText('$7,388.85',{exact:true}).waitFor();
    await page.getByLabel('Superficie (m²)',{exact:true}).fill('61');await preview.getByText('$7,502.78',{exact:true}).waitFor();assert.equal(await page.locator('.cotiq-extra-inline-row').count(),4);
    await preview.getByRole('button',{name:'Revisar cotización',exact:true}).click();await review.getByRole('button',{name:'Guardar',exact:true}).click();await review.getByRole('status').waitFor();assert.equal(await page.evaluate(id=>JSON.parse(localStorage.getItem('cotiq_quotes')).find(q=>q.id===id).items.length,unitDoc.id),5);await review.getByRole('button',{name:'Volver al editor',exact:true}).click();
  }
  assert.equal(JSON.stringify(await page.evaluate(id=>JSON.parse(localStorage.getItem('cotiq_quotes')).find(q=>q.id===id),historical.id)),JSON.stringify(historical));assert.deepEqual(errors,[]);assert.deepEqual(forbidden,[]);console.log(JSON.stringify({status:'PASS',...measured}));
}catch(error){await page.screenshot({path:`test-results/continuous-${before?'before':'after'}-failure.png`,fullPage:true});console.log((await page.locator('body').innerText()).slice(-1800));throw error;}
finally{await context.close();await browser.close();}
