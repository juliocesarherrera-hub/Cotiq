import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {company,client,template,quote,historical} from './product-fixtures.mjs';
const {chromium}=await import(pathToFileURL(process.env.COTIQ_PLAYWRIGHT_MODULE).href);
const {getDocument}=await import('pdfjs-dist/legacy/build/pdf.mjs');
const browser=await chromium.launch({headless:true});
try { for(const width of [390,1440]) {
 const context=await browser.newContext({viewport:{width,height:950},acceptDownloads:true});
 const page=await context.newPage();page.setDefaultTimeout(12000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:5173/');
 async function seed(document,emitter=company){await page.evaluate(({document,emitter,client,template,historical})=>{
  localStorage.setItem('cotiq_company',JSON.stringify(emitter));localStorage.setItem('cotiq_clients',JSON.stringify([client]));
  localStorage.setItem('cotiq_catalog',JSON.stringify([{id:template.id,concept:template.name,price:100,unit:'m²',waterproofTemplate:template}]));
  localStorage.setItem('cotiq_quotes',JSON.stringify([document,historical]));
 },{document,emitter,client,template,historical});await page.reload();
 await page.getByRole('navigation').getByRole('button',{name:'Cotizaciones',exact:true}).click();
 await page.locator('main div.rounded-2xl').filter({has:page.getByText(document.id,{exact:true})}).last().getByRole('button',{name:'Editar',exact:true}).click();}
 const review=()=>page.getByRole('dialog',{name:'Revisar cotización',exact:true});
 async function openReview(){await page.getByRole('button',{name:'Revisar cotización',exact:true}).last().click();await review().waitFor();}
 await seed(quote,{...company,name:'Empresa actual distinta',phone:'4429999999'});
 await page.getByRole('button',{name:'Editar alcance',exact:true}).click();await page.getByRole('textbox',{name:'Alcance del documento',exact:true}).fill('Alcance particular confirmado para esta azotea.');
 await page.keyboard.press('Escape');await page.getByRole('button',{name:'Condiciones comerciales',exact:true}).click();
 assert.equal(await page.getByRole('textbox',{name:'Alcance del documento',exact:true}).count(),0);
 assert.equal(await page.getByRole('textbox',{name:'Exclusiones del documento',exact:true}).inputValue(),quote.exclusions);
 assert.equal(await page.getByRole('textbox',{name:'Condiciones de pago del documento',exact:true}).inputValue(),quote.paymentMilestones);
 await page.keyboard.press('Escape');await openReview();
 assert.equal(await review().locator('input:visible').count(),0);
 assert.ok((await review().innerText()).includes(company.name));assert.ok(!(await review().innerText()).includes('Empresa actual distinta'));
 assert.ok((await review().innerText()).includes('Alcance particular confirmado'));
 await page.screenshot({path:`test-results/commercial-review-complete-${width}.png`});
 await review().getByRole('button',{name:'Guardar',exact:true}).click();await review().getByText('Documento guardado en este dispositivo.',{exact:true}).waitFor();
 const saved=await page.evaluate(id=>JSON.parse(localStorage.getItem('cotiq_quotes')).find(q=>q.id===id),quote.id);
 assert.deepEqual(saved.issuerSnapshot,quote.issuerSnapshot);assert.equal(saved.folio,quote.folio);assert.equal(saved.validityDays,quote.validityDays);
 assert.deepEqual(saved.waterproof.template,quote.waterproof.template);
 assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('cotiq_quotes'))[1]),historical);
 await review().getByRole('button',{name:'Ver PDF',exact:true}).click();const downloadEvent=page.waitForEvent('download');await page.getByRole('button',{name:'Guardar PDF',exact:true}).click();
 const download=await downloadEvent;const path=`test-results/commercial-review-${width}.pdf`;await download.saveAs(path);
 const pdf=await getDocument({url:path,useSystemFonts:true}).promise;let text='';for(let n=1;n<=pdf.numPages;n++)text+=(await(await pdf.getPage(n)).getTextContent()).items.map(i=>i.str).join(' ');await pdf.destroy();
 assert.ok(text.includes(company.name));assert.ok(text.includes('Alcance particular confirmado'));assert.ok(text.includes('6,781.25'));assert.ok(!text.includes('Empresa actual distinta'));
 await seed({...quote,issuerSnapshot:{...company,phone:'',email:''}});await openReview();
 assert.equal(await review().getByRole('textbox',{name:'Nombre del negocio emisor',exact:true}).count(),0);
 assert.equal(await review().getByRole('textbox',{name:'Nombre del cliente',exact:true}).count(),0);
 assert.equal(await review().getByRole('textbox',{name:'Teléfono del negocio',exact:true}).count(),1);
 await page.screenshot({path:`test-results/commercial-review-partial-${width}.png`});
 await seed({...quote,clientName:'',clientPhone:'',clientEmail:''});await openReview();
 assert.equal(await review().getByRole('textbox',{name:'Nombre del cliente',exact:true}).count(),1);
 assert.equal(await review().getByRole('textbox',{name:'Nombre del negocio emisor',exact:true}).count(),0);
 assert.ok((await review().innerText()).includes('Borrador'));
 await review().getByRole('button',{name:'Guardar',exact:true}).click();await review().getByText('Documento guardado en este dispositivo.',{exact:true}).waitFor();
 await page.screenshot({path:`test-results/commercial-review-draft-${width}.png`});
 await review().getByRole('button',{name:'Editar datos particulares',exact:true}).click();await review().getByRole('textbox',{name:'Nombre del negocio emisor',exact:true}).fill('Emisor particular del documento');
 await review().getByRole('button',{name:'Listo, volver a la revisión',exact:true}).click();
 assert.ok((await review().innerText()).includes('Emisor particular del documento'));
 await page.keyboard.press('Escape');assert.equal(await review().count(),0);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.deepEqual(errors,[]);
 await context.close();console.log(JSON.stringify({width,status:'PASS',scopeSingleControl:true,templatePreserved:true,partialFieldsOnly:true,historicalIntact:true,pdfMatches:true,authMocked:false}));
 }} finally {await browser.close();}
