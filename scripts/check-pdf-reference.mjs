import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { newWaterproofTemplate, applyWaterproofTemplate } from '../src/waterproofing.js';

if (!process.env.COTIQ_PLAYWRIGHT_MODULE) throw new Error('Define COTIQ_PLAYWRIGHT_MODULE.');
const {chromium}=await import(pathToFileURL(process.env.COTIQ_PLAYWRIGHT_MODULE).href);
const browser=await chromium.launch({headless:true});
const t={...newWaterproofTemplate(),id:'reference',price:'100',includes:'materials-labor',taxPercent:'8.5',validityDays:'10',scope:'Alcance sintético confirmado',confirmedAt:'2026-11-20T12:00:00Z',extras:[{id:'linear',name:'Pretiles de prueba',unit:'ml',price:'25',component:'work',separate:true}]};
const q=applyWaterproofTemplate({id:'PDF-REFERENCE-PRUEBA',type:'Cotización',status:'Borrador',date:'20 nov 2026',clientName:'Cliente nuevo sintético',clientPhone:'4420000001',items:[],photos:[],discount:'0',executionDays:''},t,'60',{linear:'10'},true,'Condiciones generales sintéticas');
q.scope='Alcance ajustado para esta azotea sintética.';
try{
  for(const [version,url] of [['a81ca2f','http://127.0.0.1:5175/'],['continuous','http://127.0.0.1:5173/']]){
    const context=await browser.newContext({viewport:{width:390,height:900},acceptDownloads:true});
    const page=await context.newPage();page.on('dialog',d=>d.accept());
    await page.goto(url);await page.getByRole('heading',{name:'Cotizaciones',exact:true}).waitFor();
    await page.evaluate(q=>{localStorage.setItem('cotiq_quotes',JSON.stringify([q]));localStorage.setItem('cotiq_catalog','[]');localStorage.setItem('cotiq_clients','[]');localStorage.setItem('cotiq_company',JSON.stringify({name:'Negocio sintético de prueba',defaultTerms:'Condiciones generales sintéticas'}));},q);
    await page.reload();await page.getByRole('button',{name:'Editar',exact:true}).click();await page.locator('.cotiq-live-preview').getByRole('button',{name:'Revisar cotización',exact:true}).click();
    await page.getByRole('dialog',{name:'Revisar cotización',exact:true}).getByRole('button',{name:'Ver PDF',exact:true}).click();
    assert.ok((await page.locator('#pdf-content').innerText()).includes('6,781.25'));
    for(const width of [390,1440]){
      await page.setViewportSize({width,height:900});
      const download=page.waitForEvent('download');await page.getByRole('button',{name:'Guardar PDF',exact:true}).click();const file=await download;
      await file.saveAs(`test-results/pdf-reference-${version}-${width}.pdf`);
    }
    await context.close();
  }
  console.log(JSON.stringify({status:'PASS',versions:['a81ca2f','continuous'],widths:[390,1440],syntheticData:true,authMocks:false}));
}finally{await browser.close();}
