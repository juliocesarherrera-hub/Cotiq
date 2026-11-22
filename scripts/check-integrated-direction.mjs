import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {company,client,template,quote,historical} from './product-fixtures.mjs';

const {chromium}=await import(pathToFileURL(process.env.COTIQ_PLAYWRIGHT_MODULE).href);
const browser=await chromium.launch({headless:true});
const reports=[];
try {
  for(const width of [320,390,768,1440]) {
    const context=await browser.newContext({viewport:{width,height:844}});
    const page=await context.newPage();
    page.setDefaultTimeout(12000);
    const errors=[],forbidden=[];
    page.on('pageerror',error=>errors.push(error.message));
    page.on('request',request=>{if(/\/api\/(generate|credits\/consume|payments)/.test(request.url()))forbidden.push(request.url());});
    await page.goto('http://127.0.0.1:5173/');
    await page.getByRole('button',{name:'Configurar mis servicios',exact:true}).click();
    await page.getByRole('heading',{name:'Servicios de impermeabilización',exact:true}).waitFor();
    await page.getByRole('navigation').getByRole('button',{name:'Cotizaciones',exact:true}).click();
    await page.evaluate(({company,client,template,quote,historical})=>{
      for(const [key,value] of Object.entries({company,clients:[client],catalog:[{id:template.id,concept:template.name,price:100,unit:'m²',waterproofTemplate:template}],quotes:[quote,historical]}))localStorage.setItem('cotiq_'+key,JSON.stringify(value));
    },{company,client,template,quote,historical});
    await page.reload();
    const skip=page.getByRole('link',{name:'Ir al contenido',exact:true});
    await skip.focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(()=>document.activeElement.id),'cotiq-main');
    await page.locator('[data-quote-id="'+quote.id+'"]').getByRole('button',{name:'Presentar',exact:true}).click();
    await page.getByRole('heading',{name:'Aceptación del cliente',exact:true}).waitFor();
    assert.ok((await page.locator('#pdf-content').innerText()).includes(client.name));
    await page.getByRole('navigation').getByRole('button',{name:'Cotizaciones',exact:true}).click();
    await page.locator('[data-quote-id="'+quote.id+'"]').getByRole('button',{name:'Editar',exact:true}).click();
    assert.equal(await page.locator('#live-quote-document').locator('button,input,select,textarea,a').count(),0);
    assert.equal(await page.getByRole('button',{name:'Revisar cotización',exact:true}).count(),1);
    assert.equal(await page.locator('.cotiq-credit-badge').isVisible(),true);
    const nav=page.getByRole('navigation');
    assert.equal(await nav.getByRole('button').count(),5);
    for(const button of await nav.getByRole('button').all()) {
      const text=(await button.innerText()).trim();
      const name=await button.getAttribute('aria-label');
      if(name)assert.ok(name.toLowerCase().includes(text.toLowerCase()),'Visible navigation label is in accessible name');
    }
    const review=page.getByRole('button',{name:'Revisar cotización',exact:true});
    const reviewBox=await review.boundingBox();
    if(width<=800)assert.ok(reviewBox.y+reviewBox.height<=(await nav.boundingBox()).y,'Review visible in first viewport');
    else assert.equal(await review.isVisible(),true);
    const area=page.getByLabel('Superficie (m²)',{exact:true});
    const start=await page.evaluate(()=>performance.now());
    await area.fill('61');
    await page.locator('.cq-amount-block').getByText('$6,889.75',{exact:true}).waitFor();
    const updateMs=await page.evaluate(start=>performance.now()-start,start);
    assert.equal(await page.locator('#live-quote-document tbody tr').count(),2);
    await area.fill('0');
    assert.equal(await page.locator('#live-quote-document').count(),0);
    await area.fill('60');
    assert.ok((await page.locator('#live-quote-document').innerText()).includes('$6,781.25'));
    await page.getByRole('button',{name:'Editar alcance',exact:true}).click();
    const scope=page.getByLabel('Alcance del documento',{exact:true});
    await scope.fill('Alcance particular sintético conservado en documento y revisión.');
    await scope.press('Escape');
    assert.equal(await page.getByRole('button',{name:'Editar alcance',exact:true}).evaluate(node=>node===document.activeElement),true);
    await page.keyboard.press('Enter');
    assert.equal(await scope.isVisible(),true);
    await scope.press('Escape');
    await review.click();
    const dialog=page.getByRole('dialog',{name:'Revisar cotización',exact:true});
    assert.ok((await dialog.locator('#review-quote-document').innerText()).includes('Alcance particular sintético'));
    assert.equal(await dialog.locator('input:visible').count(),0);
    assert.equal(await dialog.locator('#review-quote-document').locator('button,input,select,textarea,a').count(),0);
    await page.screenshot({path:'test-results/integrated-review-'+width+'.png'});
    if(width<=800){
      await dialog.locator('.cq-review-actions').evaluate(node=>node.scrollIntoView({block:'start'}));
      await page.screenshot({path:'test-results/integrated-review-actions-'+width+'.png'});
    }
    await page.keyboard.press('Escape');
    await page.getByRole('button',{name:'Texto o voz',exact:true}).click();
    await page.getByLabel('Instrucción para cotizar',{exact:true}).fill('Cotiza 60 metros cuadrados de impermeabilización acrílica');
    await page.getByRole('button',{name:'Interpretar',exact:true}).click();
    await page.keyboard.press('Escape');
    await page.getByRole('button',{name:'Usar interpretación',exact:true}).click();
    assert.equal(await area.inputValue(),'60');
    assert.equal(await page.locator('#live-quote-document tbody tr').count(),2);
    await page.evaluate(()=>scrollTo(0,0));
    await page.screenshot({path:'test-results/integrated-editor-'+width+'.png',fullPage:width>800});
    if(width<=800){
      await page.locator('.cq-document-stage').evaluate(node=>node.scrollIntoView({block:'start'}));
      await page.screenshot({path:'test-results/integrated-document-'+width+'.png'});
      const amount=await page.locator('#live-quote-document tbody tr').first().locator('td').last().boundingBox();
      assert.ok(amount.x>=0&&amount.x+amount.width<=width);
      await area.focus();
      await page.setViewportSize({width,height:430});
      await area.evaluate(node=>node.scrollIntoView({block:'center'}));
      const box=await area.boundingBox(),header=await page.locator('.cotiq-header').boundingBox();
      assert.ok(box.y>=header.y+header.height&&box.y+box.height<=430);
      assert.equal(await nav.isVisible(),false);
    }
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    assert.deepEqual(await page.evaluate(id=>JSON.parse(localStorage.getItem('cotiq_quotes')).find(item=>item.id===id),historical.id),historical);
    assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('cotiq_clients'))),[client]);
    assert.deepEqual(errors,[]);assert.deepEqual(forbidden,[]);
    reports.push({width,status:'PASS',documentControls:0,reviewButtons:1,creditVisible:true,labelInName:true,updateMs:Math.round(updateMs),localTextInterpretation:true,keyboardViewportEmulated:width<=800,historicalIntact:true,apiCreditsOrPayments:0});
    console.log(JSON.stringify(reports.at(-1)));
    await context.close();
  }
  await writeFile('test-results/integrated-direction-validation.json',JSON.stringify(reports,null,2));
} finally { await browser.close(); }
