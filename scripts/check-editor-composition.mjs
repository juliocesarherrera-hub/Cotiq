import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {newWaterproofTemplate} from '../src/waterproofing.js';

const version=process.env.COTIQ_COMPOSITION_VERSION||'after';
const before=version==='before';
const {chromium}=await import(pathToFileURL(process.env.COTIQ_PLAYWRIGHT_MODULE).href);
const browser=await chromium.launch({headless:true});
await mkdir('test-results',{recursive:true});
for(const width of [1440,390]){
  const context=await browser.newContext({viewport:{width,height:900}});
  const page=await context.newPage();page.setDefaultTimeout(12000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const template={...newWaterproofTemplate(),id:'composition',price:'100',includes:'materials-labor',taxPercent:'8.5',validityDays:'10',scope:'Preparación y aplicación conforme al alcance confirmado por el negocio.',confirmedAt:'2026-11-20T12:00:00Z',extras:[{id:'linear',name:'Pretiles de prueba',unit:'ml',price:'25',component:'work',separate:true}]};
  const quote={id:'COT-COMPOSICION-PRUEBA',residentialDraft:true,type:'Cotización',status:'Borrador',date:'20 nov 2026',clientName:'',items:[],photos:[],discount:'0',advancePercent:'',includeIVA:false};
  const historical={id:'HISTORICO-PRUEBA',type:'Cotización',clientName:'Histórico sintético',items:[{id:'old',quantity:3,unitPrice:79.55,description:'Original'}],scope:'No modificar'};
  await page.goto(process.env.COTIQ_COMPOSITION_URL||'http://127.0.0.1:5173/');
  await page.getByRole('heading',{name:'Cotizaciones',exact:true}).waitFor();
  await page.evaluate(({quote,historical,template})=>{localStorage.setItem('cotiq_quotes',JSON.stringify([quote,historical]));localStorage.setItem('cotiq_catalog',JSON.stringify([{id:template.id,concept:template.name,unit:'m²',price:100,waterproofTemplate:template}]));localStorage.setItem('cotiq_clients',JSON.stringify([{id:'client',name:'Cliente sintético Querétaro',phone:'4420000000'}]));localStorage.setItem('cotiq_company',JSON.stringify({name:'Negocio sintético de prueba'}));},{quote,historical,template});
  await page.reload();
  const record=page.locator('main div.rounded-2xl').filter({has:page.getByText(quote.id,{exact:true})}).last();
  await record.getByRole('button',{name:'Editar',exact:true}).click();
  await page.evaluate(()=>window.scrollTo(0,0));
  const actions=[];let scrolls=0,pixels=0;
  // Deterministic minimal reveal policy: scroll only when the next control is outside the viewport.
  const act=async(name,locator,fn)=>{
    if(await locator.isVisible()){
      const result=await locator.evaluate(el=>{const r=el.getBoundingClientRect();const prior=window.scrollY;if(r.top<0||r.bottom>innerHeight)el.scrollIntoView({block:'nearest',behavior:'instant'});return Math.abs(window.scrollY-prior);});
      if(result>1){scrolls++;pixels+=result;}
    }
    actions.push(name);await fn(locator);
  };
  const button=name=>page.getByRole('button',{name,exact:true});
  const field=name=>page.getByLabel(name,{exact:true});
  const preview=page.locator('.cotiq-live-preview');
  await act('servicio',field('Servicio habitual'),el=>el.selectOption(template.id));
  await act('superficie',field('Superficie (m²)'),el=>el.fill('60'));
  await preview.getByText('$6,510.00',{exact:true}).waitFor();
  if(!before){assert.equal(await page.locator('.cotiq-mobile-summary span').evaluate(el=>getComputedStyle(el).fontSize),'14px');assert.equal(await page.locator('.cotiq-document-lines>div').first().evaluate(el=>getComputedStyle(el).fontSize),'14px');}
  const initialScroll=await page.evaluate(()=>scrollY);await page.evaluate(()=>scrollTo(0,0));
  await page.screenshot({path:`test-results/composition-${version}-initial-${width}.png`,fullPage:true});
  await page.evaluate(y=>scrollTo(0,y),initialScroll);
  await act('buscar cliente',field('Buscar cliente'),el=>el.fill('Querétaro'));
  await act('seleccionar cliente',button('Seleccionar Cliente sintético Querétaro'),el=>el.click());
  if(!before)assert.equal(await field('Buscar cliente').count(),0);
  if(!before)await act('editar estado',button('Editar estado de la azotea'),el=>el.click());
  await act('filtraciones',field('Filtraciones importantes'),el=>el.check());
  if(!before)await act('terminar estado',button('Listo, conservar condiciones'),el=>el.click());
  await act('adicional',field('Agregar trabajo adicional'),el=>el.selectOption('linear'));
  await act('cantidad adicional',field('Cantidad de Pretiles de prueba'),el=>el.fill('10'));
  await preview.getByText('$6,781.25',{exact:true}).waitFor();
  const png=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=160;c.height=100;const x=c.getContext('2d');x.fillStyle='#52665e';x.fillRect(0,0,160,100);x.fillStyle='white';x.fillText('PRUEBA SINTÉTICA',10,30);return c.toDataURL().split(',')[1];});
  await act('fotografía',button('Fotografía'),el=>el.click());
  await act('elegir archivo',field('Adjuntar fotografías del trabajo'),el=>el.setInputFiles({name:'prueba.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')}));
  await page.getByRole('img',{name:'Evidencia 1',exact:true}).waitFor();
  await page.getByText('Foto(s) de obra optimizadas y adjuntadas',{exact:true}).waitFor({state:'hidden'});
  const documentHeight=await page.evaluate(()=>document.documentElement.scrollHeight);
  const priorScroll=await page.evaluate(()=>scrollY);await page.evaluate(()=>scrollTo(0,0));
  await page.screenshot({path:`test-results/composition-${version}-complete-${width}.png`,fullPage:true});
  await page.evaluate(y=>scrollTo(0,y),priorScroll);
  await act('revisión',preview.getByRole('button',{name:'Revisar cotización',exact:true}),el=>el.click());
  const review=page.getByRole('dialog',{name:'Revisar cotización',exact:true});
  await review.getByText('Estimación preliminar.',{exact:false}).waitFor();
  await review.getByRole('button',{name:'Guardar',exact:true}).click();await review.getByRole('status').waitFor();
  await review.getByRole('button',{name:'Volver al editor',exact:true}).click();
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('cotiq_quotes')));
  assert.deepEqual(saved.find(q=>q.id===historical.id),historical);
  const updated=saved.find(q=>q.id===quote.id);assert.equal(updated.items.length,2);assert.equal(updated.photos.length,1);assert.equal(updated.clientName,'Cliente sintético Querétaro');assert.equal(updated.waterproof.preliminary,true);
  if(!before){
    await button('Editar estado de la azotea').click();await field('Filtraciones importantes').focus();await page.keyboard.press('Escape');assert.equal(await button('Editar estado de la azotea').evaluate(el=>el===document.activeElement),true);
    await button('Editar alcance').click();await field('Alcance del documento').fill('Alcance contextual conservado');await page.keyboard.press('Escape');assert.equal(await button('Editar alcance').evaluate(el=>el===document.activeElement),true);
    await button('Editar datos').click();await field('Teléfono, si lo tienes').fill('4420000001');await button('Listo, conservar cliente').click();assert.equal(await field('Nombre del cliente').count(),0);
    await button('Cambiar cliente').click();await button('Nuevo cliente').click();await field('Nombre del cliente').fill('Nuevo sintético');await button('Listo, conservar cliente').click();await page.locator('.cotiq-client-selected').getByText('Nuevo sintético',{exact:true}).waitFor();
    await button('Agregar nota').click();await field('Nota para el cliente').fill('Nota sintética conservada');await button('Cerrar nota').click();await button('Editar nota').click();assert.equal(await field('Nota para el cliente').inputValue(),'Nota sintética conservada');await button('Cerrar nota').click();
    await button('Condiciones comerciales').click();const panel=page.locator('dialog.cotiq-tool-dialog[open]');assert.equal(await panel.count(),1);await page.keyboard.press('Escape');assert.equal(await button('Condiciones comerciales').evaluate(el=>el===document.activeElement),true);
    await button('Quitar fotografía 1').click();assert.equal(await page.getByRole('img',{name:'Evidencia 1',exact:true}).count(),0);assert.equal(await button('Fotografía').evaluate(el=>el===document.activeElement),true);
    await button('Quitar adicional Pretiles de prueba').click();assert.equal(await page.locator('.cotiq-extra-inline-row').count(),0);await preview.getByText('$6,510.00',{exact:true}).waitFor();
  }
  for(const w of [320,390,768,1024,1440]){await page.setViewportSize({width:w,height:900});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);}
  if(!before){
    await page.setViewportSize({width:1440,height:1200});await page.waitForFunction(()=>document.querySelector('.cotiq-preview-pinned'));assert.equal(await preview.evaluate(el=>getComputedStyle(el).position),'sticky');
    await page.setViewportSize({width:390,height:900});assert.equal(await preview.evaluate(el=>getComputedStyle(el).position),'static');
  }
  assert.deepEqual(errors,[]);
  const result={version,width,actions:actions.length,sequence:actions,scrolls,scrollPixels:Math.round(pixels),documentHeight,policy:'Minimal reveal before each action, viewport 900px; excludes automatic focus/dialog movement and browser file picker. Not a human gesture count.'};
  await writeFile(`test-results/composition-${version}-${width}.json`,JSON.stringify(result,null,2));console.log(JSON.stringify(result));
  await context.close();
}
await browser.close();
