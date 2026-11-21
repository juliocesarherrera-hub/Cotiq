import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {company,template,client,quote,historical} from './product-fixtures.mjs';
const before=process.env.COTIQ_PRODUCT_VERSION==='before';
const version=before?'before':'after';
const {chromium}=await import(pathToFileURL(process.env.COTIQ_PLAYWRIGHT_MODULE).href);
const browser=await chromium.launch({headless:true});await mkdir('test-results',{recursive:true});
try{for(const width of [320,390,768,1440]){
 const context=await browser.newContext({viewport:{width,height:950},isMobile:width<720,hasTouch:width<720,acceptDownloads:true});const page=await context.newPage();page.setDefaultTimeout(15000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
 await page.goto('http://127.0.0.1:5173/');await page.getByRole('heading',{name:'Cotizaciones',exact:true}).waitFor();
 await page.screenshot({path:`test-results/product-${version}-first-${width}.png`,fullPage:true});
 await page.getByRole('button',{name:'Nueva Cotización',exact:true}).click();await page.getByRole('dialog').waitFor();
 await page.screenshot({path:`test-results/product-${version}-auth-${width}.png`,fullPage:true});
 if(!before){await page.getByRole('button',{name:'¿Aún no tienes cuenta? Regístrate',exact:true}).click();await page.getByRole('heading',{name:'Crea tu cuenta para cotizar',exact:true}).waitFor();await page.screenshot({path:`test-results/product-${version}-register-${width}.png`,fullPage:true});}
 await page.getByRole('button',{name:'Cerrar inicio de sesión',exact:true}).click();
 await page.evaluate(({company,template,client,quote,historical})=>{for(const [key,val]of Object.entries({company,catalog:[{id:template.id,concept:template.name,price:100,unit:'m²',waterproofTemplate:template}],clients:[client],quotes:[quote,historical]}))localStorage.setItem(`cotiq_${key}`,JSON.stringify(val));},{company,template,client,quote,historical});await page.reload();
 for(const [name,key]of [['Cotizaciones','quotes'],['Clientes','clients'],['Catálogo','catalog'],['Mi Empresa','company'],['Licencia','license']]){await page.getByRole('navigation',{name:'Secciones principales'}).getByRole('button',{name,exact:true}).click();await page.evaluate(()=>scrollTo(0,0));assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.screenshot({path:`test-results/product-${version}-${key}-${width}.png`,fullPage:true});}
 await page.getByRole('navigation').getByRole('button',{name:'Cotizaciones',exact:true}).click();
 const card=page.locator('main div.rounded-2xl').filter({has:page.getByText(quote.id,{exact:true})}).last();await card.getByRole('button',{name:'Editar',exact:true}).click();
 await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:`test-results/product-${version}-editor-${width}.png`,fullPage:true});
 const reviewButtons=page.getByRole('button',{name:'Revisar cotización',exact:true});await reviewButtons.last().click();await page.getByRole('dialog',{name:'Revisar cotización',exact:true}).waitFor();
 await page.screenshot({path:`test-results/product-${version}-review-${width}.png`,fullPage:true});
 await page.getByRole('button',{name:'Ver PDF',exact:true}).click();await page.locator('#pdf-content').waitFor();assert.ok((await page.locator('#pdf-content').innerText()).includes('6,781.25'));
 await page.screenshot({path:`test-results/product-${version}-document-${width}.png`,fullPage:true});
 if(width===390||width===1440){const event=page.waitForEvent('download');await page.getByRole('button',{name:'Guardar PDF',exact:true}).click();await(await event).saveAs(`test-results/product-${version}-${width}.pdf`);}
 assert.deepEqual(errors,[]);await context.close();console.log(JSON.stringify({version,width,status:'PASS',synthetic:true}));
}}finally{await browser.close();}
