import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {performance} from 'node:perf_hooks';
import {readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';

const {chromium}=await import(pathToFileURL(process.env.COTIQ_PLAYWRIGHT_MODULE).href);
const {getDocument}=await import('pdfjs-dist/legacy/build/pdf.mjs');
const browser=await chromium.launch({headless:true});
const url='http://127.0.0.1:5173/design-proposal/';
const fixture={name:'evidencia-sintetica.svg',mimeType:'image/svg+xml',buffer:Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="120" height="80"><rect width="120" height="80" fill="#173c2b"/></svg>')};
const reports=[];
const fit=page=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);
const snap=async(page,name,width)=>page.screenshot({path:'test-results/proposal-workspace-'+name+'-'+width+'.png',fullPage:width>800});
const draw=async page=>{
  const node=page.getByLabel('Superficie de firma de demostración',{exact:true});
  await node.scrollIntoViewIfNeeded();
  const box=await node.boundingBox();
  await page.mouse.move(box.x+30,box.y+110);
  await page.mouse.down();
  await page.mouse.move(box.x+80,box.y+60,{steps:8});
  await page.mouse.move(box.x+130,box.y+120,{steps:8});
  await page.mouse.move(box.x+190,box.y+85,{steps:8});
  await page.mouse.up();
};
const sign=async page=>{
  await page.getByRole('button',{name:'Probar firma del cliente',exact:true}).click();
  await draw(page);
  await page.locator('.demo-signature input[type=checkbox]').check();
  await page.getByRole('button',{name:'Confirmar firma de demostración',exact:true}).click();
  await page.getByText('Recorrido de firma completado',{exact:true}).waitFor();
};

try{
  for(const width of [320,390,768,1440]){
    const context=await browser.newContext({viewport:{width,height:844},acceptDownloads:true});
    const page=await context.newPage();
    page.setDefaultTimeout(12000);
    const errors=[],api=[];
    page.on('pageerror',error=>errors.push(error.message));
    page.on('request',request=>{if(/\/api\//.test(request.url()))api.push(request.url());});
    await page.goto(url+'?view=editor');
    await page.locator('.quote-paper').waitFor();
    await page.evaluate(()=>localStorage.setItem('cotiq_quotes','["SENTINEL-PROTECTED"]'));
    assert.equal(await page.locator('.quote-paper').locator('input,select,textarea,button,a').count(),0);
    assert.ok((await page.locator('.quote-paper').innerText()).includes('$6,781.25'));
    assert.ok((await page.locator('.quote-paper').innerText()).includes('10 ml'));
    assert.ok((await page.locator('.quote-paper').innerText()).includes('Elena'));
    assert.equal(await page.getByRole('button',{name:'Revisar cotización',exact:true}).count(),1);
    const button=await page.getByRole('button',{name:'Revisar cotización',exact:true}).boundingBox();
    const nav=await page.getByRole('navigation').boundingBox();
    if(width<801)assert.ok(button.y+button.height<=nav.y,'Review CTA visible above mobile navigation');
    const initialGeometry=await page.evaluate(()=>({viewportHeight:innerHeight,pageHeight:document.documentElement.scrollHeight,previewTop:document.querySelector('.document-stage').getBoundingClientRect().top,reviewTop:document.querySelector('.workspace-review').getBoundingClientRect().top}));
    await snap(page,'editor',width);
    await page.locator('.document-stage').evaluate(node=>node.scrollIntoView({block:'start',behavior:'instant'}));
    await snap(page,'document',width);

    await page.getByRole('button',{name:'Alcance y condiciones',exact:true}).click();
    await page.getByLabel('Alcance de esta cotización',{exact:true}).fill('Alcance particular sintético de esta cotización. Materiales y mano de obra incluidos.');
    assert.ok((await page.locator('.quote-paper').innerText()).includes('Alcance particular'));
    await page.getByLabel('Alcance de esta cotización',{exact:true}).press('Escape');
    assert.equal(await page.locator('.workbench-inspector').count(),0);
    assert.equal(await page.getByRole('button',{name:'Alcance y condiciones',exact:true}).evaluate(node=>node===document.activeElement),true);
    await page.keyboard.press('Tab');
    assert.equal(await page.getByRole('button',{name:'Azotea sin evaluar',exact:true}).evaluate(node=>node===document.activeElement),true);
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('.workbench-inspector').count(),1);
    await page.getByRole('button',{name:'Cerrar edición contextual',exact:true}).click();
    await page.getByRole('button').filter({hasText:'Elena · CLIENTE DE MUESTRA'}).click();
    await page.getByLabel('Buscar cliente guardado',{exact:true}).fill('Daniel');
    await page.locator('.people-results button').click();
    assert.ok((await page.locator('.quote-paper').innerText()).includes('Daniel'));
    await page.getByRole('button',{name:/^Editar adicional/}).click();
    await page.getByLabel('Cantidad de pretiles (ml)',{exact:true}).fill('12');
    assert.ok((await page.locator('.command-total').innerText()).includes('$6,835.50'));
    await page.getByLabel('Cantidad de pretiles (ml)',{exact:true}).fill('10');
    await page.getByRole('button',{name:'Listo',exact:true}).click();
    await page.getByLabel('Adjuntar fotografía de muestra',{exact:true}).setInputFiles(fixture);
    await page.getByRole('img',{name:'Evidencia de muestra 1',exact:true}).waitFor();
    assert.equal(await page.getByRole('img',{name:'Evidencia del documento 1',exact:true}).count(),1);
    await page.getByRole('button',{name:'Quitar fotografía 1',exact:true}).click();
    assert.equal(await page.locator('.quote-paper img').count(),0);

    for(const view of ['quotes','review','clients','catalog','company','license','access','components','empty','client']){
      await page.goto(url+'?view='+view);
      await page.locator('h1').waitFor();
      assert.ok(await fit(page),view+' overflow '+width);
      assert.equal(await page.evaluate(()=>visualViewport.scale),1);
      await snap(page,view,width);
      if(view==='review'&&width<=800){
        await page.locator('.finish-panel').scrollIntoViewIfNeeded();
        await snap(page,'review-actions',width);
      }
      if(view==='access'){
        await page.getByRole('button',{name:'Ver formulario de registro',exact:true}).click();
        await snap(page,'register',width);
        await page.getByLabel('Correo electrónico',{exact:true}).fill('muestra@example.invalid');
        await page.getByLabel('Contraseña',{exact:true}).fill('SyntheticPass!2026');
        await page.getByRole('checkbox').check();
        await page.getByRole('button',{name:'Ver estado de registro',exact:true}).click();
        await page.getByRole('status').filter({hasText:'No se enviaron ni guardaron'}).waitFor();
      }
    }

    await page.goto(url);
    let actions=0,scrollAdjustments=0,scrollDistance=0;
    const operation=async task=>{
      const before=await page.evaluate(()=>({page:scrollY,rail:document.querySelector('.workbench-controls')?.scrollTop||0}));
      actions++;
      await task();
      const after=await page.evaluate(()=>({page:scrollY,rail:document.querySelector('.workbench-controls')?.scrollTop||0}));
      const distance=Math.abs(after.page-before.page)+Math.abs(after.rail-before.rail);
      if(distance>2){scrollAdjustments++;scrollDistance+=distance;}
    };
    const begin=performance.now();
    await operation(()=>page.getByRole('button',{name:'Nueva cotización',exact:true}).click());
    await operation(()=>page.getByLabel('Servicio habitual',{exact:true}).selectOption('acrylic'));
    await operation(()=>page.getByLabel('Superficie de la azotea',{exact:true}).fill('60'));
    await page.getByText('$6,510.00',{exact:true}).first().waitFor();
    await operation(()=>page.getByLabel('Buscar cliente guardado',{exact:true}).fill('Elena'));
    await operation(()=>page.locator('.people-results button').click());
    await operation(()=>page.getByRole('button',{name:'Agregar trabajo',exact:true}).click());
    await operation(()=>page.getByLabel('Trabajo configurado',{exact:true}).selectOption('pretiles'));
    await operation(()=>page.getByLabel('Cantidad de pretiles (ml)',{exact:true}).fill('10'));
    await operation(()=>page.getByRole('button',{name:'Revisar cotización',exact:true}).click());
    const preparation={actions,automatedMs:Math.round(performance.now()-begin),scrollAdjustments,scrollDistance:Math.round(scrollDistance)};
    assert.ok((await page.locator('.quote-paper').innerText()).includes('$6,781.25'));
    await operation(()=>page.getByRole('button',{name:'Guardar borrador de muestra',exact:true}).click());
    await operation(()=>page.getByRole('button',{name:'Abrir vista para firma del cliente',exact:true}).click());
    await operation(()=>page.getByRole('button',{name:'Probar firma del cliente',exact:true}).click());
    assert.equal(await page.getByRole('button',{name:'Confirmar firma de demostración',exact:true}).isDisabled(),true);
    await operation(()=>draw(page));
    await snap(page,'signature',width);
    await operation(()=>page.locator('.demo-signature input[type=checkbox]').check());
    await operation(()=>page.getByRole('button',{name:'Confirmar firma de demostración',exact:true}).click());
    await page.getByText('Recorrido de firma completado',{exact:true}).waitFor();
    await snap(page,'accepted',width);
    await page.locator('.acceptance-demo').scrollIntoViewIfNeeded();
    await snap(page,'acceptance-result',width);
    assert.equal(await page.getByRole('img',{name:'Trazo de demostración del cliente',exact:true}).count(),1);
    const download=page.waitForEvent('download');
    await operation(()=>page.getByRole('button',{name:'Descargar PDF de muestra',exact:true}).click());
    const file='test-results/proposal-workspace-signed-'+width+'.pdf';
    await(await download).saveAs(file);
    const pdf=await getDocument({data:new Uint8Array(await readFile(file)),standardFontDataUrl:resolve('node_modules/pdfjs-dist/standard_fonts')+'/'}).promise;
    const texts=await Promise.all(Array.from({length:pdf.numPages},async(_,index)=>(await(await pdf.getPage(index+1)).getTextContent()).items.map(item=>item.str).join(' ')));
    const pdfText=texts.join(' ');
    assert.ok(pdfText.includes('Elena'));
    assert.ok(pdfText.includes('6,781.25'));
    assert.ok(pdfText.includes('BORRADOR'));
    await pdf.destroy();
    const complete={actions,automatedMs:Math.round(performance.now()-begin),scrollAdjustments,scrollDistance:Math.round(scrollDistance)};

    await page.getByRole('link',{name:'Volver a revisión',exact:true}).click();
    await page.getByRole('link',{name:'Volver al editor',exact:true}).click();
    await page.getByLabel('Superficie de la azotea',{exact:true}).fill('61');
    await page.getByRole('button',{name:'Revisar cotización',exact:true}).click();
    await page.getByRole('button',{name:'Abrir vista para firma del cliente',exact:true}).click();
    await page.getByText('El documento cambió. La firma anterior',{exact:false}).waitFor();
    assert.equal(await page.getByRole('img',{name:'Trazo de demostración del cliente',exact:true}).count(),0);
    await page.getByRole('button',{name:'Guardar muestra para probar la firma',exact:true}).click();
    await page.getByRole('button',{name:'Probar firma del cliente',exact:true}).click();
    await draw(page);
    await page.getByRole('button',{name:'Borrar y volver a firmar',exact:true}).click();
    assert.equal(await page.getByRole('button',{name:'Confirmar firma de demostración',exact:true}).isDisabled(),true);
    await draw(page);
    await page.getByRole('button',{name:'Cancelar firma',exact:true}).click();
    assert.equal(await page.locator('.demo-signature').count(),0);
    assert.equal(await page.getByRole('img',{name:'Trazo de demostración del cliente',exact:true}).count(),0);
    await sign(page);
    await page.getByText('Firmas de prueba anteriores conservadas en memoria: 1.',{exact:true}).waitFor();

    await page.getByRole('link',{name:'Volver a revisión',exact:true}).click();
    await page.getByRole('button',{name:'Cambiar',exact:true}).click();
    await page.getByLabel('Días de vigencia',{exact:true}).fill('0');
    await page.getByRole('button',{name:'Confirmar vigencia',exact:true}).click();
    await page.getByRole('alert').waitFor();
    assert.equal(await page.getByRole('button',{name:'Descargar PDF de muestra',exact:true}).isDisabled(),true);
    await page.getByLabel('Días de vigencia',{exact:true}).fill('12');
    await page.getByRole('button',{name:'Confirmar vigencia',exact:true}).click();
    assert.ok((await page.locator('.document-dates').innerText()).includes('12 días naturales'));
    await page.getByRole('link',{name:'Volver al editor',exact:true}).click();
    await page.getByRole('button',{name:'Azotea sin evaluar',exact:true}).click();
    await page.getByRole('checkbox').check();
    await page.getByRole('button',{name:'Listo',exact:true}).click();
    await page.getByRole('button',{name:'Revisar cotización',exact:true}).click();
    await page.getByRole('button',{name:'Guardar borrador de muestra',exact:true}).click();
    await page.getByRole('button',{name:'Abrir vista para firma del cliente',exact:true}).click();
    await sign(page);
    assert.ok((await page.locator('.quote-paper').innerText()).includes('Estimación preliminar'));
    assert.ok((await page.locator('.acceptance-demo').innerText()).includes('no convierte su importe en definitivo'));

    await page.getByRole('link',{name:'Volver a revisión',exact:true}).click();
    await page.getByRole('link',{name:'Volver al editor',exact:true}).click();
    await page.getByLabel('Superficie de la azotea',{exact:true}).fill('0');
    assert.equal(await page.getByRole('button',{name:'Revisar cotización',exact:true}).isDisabled(),true);
    await page.getByLabel('Superficie de la azotea',{exact:true}).fill('60');
    await page.getByLabel('Adjuntar fotografía de muestra',{exact:true}).setInputFiles(fixture);
    await page.getByRole('img',{name:'Evidencia de muestra 1',exact:true}).waitFor();
    await page.evaluate(()=>{const original=FileReader.prototype.readAsDataURL;FileReader.prototype.readAsDataURL=function(file){window.releaseProposalPhoto=()=>{FileReader.prototype.readAsDataURL=original;original.call(this,file);};};});
    await page.getByLabel('Adjuntar fotografía de muestra',{exact:true}).setInputFiles(fixture);
    await page.getByRole('navigation').getByRole('link',{name:'Cotizaciones',exact:true}).click();
    await page.getByRole('button',{name:'Nueva cotización',exact:true}).click();
    await page.evaluate(()=>window.releaseProposalPhoto());
    await page.getByRole('status').filter({hasText:'La cotización cambió'}).waitFor();
    assert.equal(await page.getByRole('img',{name:'Evidencia de muestra 1',exact:true}).count(),0);

    await page.getByRole('navigation').getByRole('link',{name:'Catálogo',exact:true}).click();
    await page.getByLabel('Tarifa por m² · solo muestra',{exact:true}).fill('125');
    await page.getByLabel('La tarifa incluye',{exact:true}).selectOption('labor');
    await page.getByLabel('Impuesto confirmado · solo muestra',{exact:true}).fill('16');
    await page.getByRole('button',{name:'Aplicar a la demostración',exact:true}).click();
    await page.getByLabel('Superficie de la azotea',{exact:true}).fill('60');
    assert.ok((await page.locator('.command-total').innerText()).includes('$8,700.00'));
    assert.ok((await page.locator('.inclusion-summary').innerText()).includes('Solo mano de obra'));
    assert.ok((await page.locator('.quote-paper').innerText()).includes('no incluye materiales'));
    assert.ok(!(await page.locator('.quote-paper').innerText()).includes('incluye materiales y mano de obra'));
    await page.getByRole('navigation').getByRole('link',{name:'Catálogo',exact:true}).click();
    await page.getByLabel('La tarifa incluye',{exact:true}).selectOption('materials');
    await page.getByRole('button',{name:'Aplicar a la demostración',exact:true}).click();
    assert.ok((await page.locator('.quote-paper').innerText()).includes('no incluye mano de obra'));
    assert.ok(!(await page.locator('.quote-paper').innerText()).includes('incluye materiales y mano de obra'));
    await page.getByRole('navigation').getByRole('link',{name:'Cotizaciones',exact:true}).click();
    await page.getByRole('link').filter({hasText:'Elena · CLIENTE DE MUESTRA'}).click();
    await page.locator('.customer-control').click();
    await page.getByLabel('Buscar cliente guardado',{exact:true}).fill('María · CLIENTE NUEVO DE MUESTRA');
    await page.getByRole('button',{name:'Usar «María · CLIENTE NUEVO DE MUESTRA» como cliente nuevo',exact:true}).click();
    assert.ok((await page.locator('.quote-paper').innerText()).includes('María · CLIENTE NUEVO DE MUESTRA'));
    assert.equal(await page.locator('.customer-control').evaluate(node=>node===document.activeElement),true);
    await page.getByRole('button',{name:'Revisar cotización',exact:true}).click();
    assert.ok((await page.locator('.quote-paper').innerText()).includes('María · CLIENTE NUEVO DE MUESTRA'));
    await page.getByRole('link',{name:'Volver al editor',exact:true}).click();
    assert.ok((await page.locator('.area-control').innerText()).includes('$100.00'));
    assert.ok((await page.locator('.command-total').innerText()).includes('8.5%'));
    await page.getByLabel('Servicio habitual',{exact:true}).selectOption('membrane');
    await page.getByRole('status').filter({hasText:'Esta muestra solo tiene tarifa acrílica'}).waitFor();
    await page.getByRole('navigation').getByRole('link',{name:'Cotizaciones',exact:true}).click();
    await page.getByRole('link').filter({hasText:'Elena · CLIENTE DE MUESTRA'}).click();
    if(width<800){
      await page.getByLabel('Superficie de la azotea',{exact:true}).focus();
      await page.setViewportSize({width,height:430});
      await page.waitForFunction(()=>document.querySelector('.proposal').classList.contains('keyboard-open'));
      await page.getByLabel('Superficie de la azotea',{exact:true}).scrollIntoViewIfNeeded();
      const box=await page.getByLabel('Superficie de la azotea',{exact:true}).boundingBox();
      assert.ok(box.y>=0&&box.y+box.height<=430);
      await page.setViewportSize({width,height:844});
    }
    assert.equal(await page.evaluate(()=>localStorage.getItem('cotiq_quotes')),'["SENTINEL-PROTECTED"]');
    assert.deepEqual(api,[]);
    assert.deepEqual(errors,[]);
    reports.push({width,status:'PASS',documentControls:0,apiRequests:0,localDataUnchanged:true,preparation,complete,initialGeometry,notHumanTiming:true});
    console.log(JSON.stringify(reports.at(-1)));
    await context.close();
  }
  await writeFile('test-results/proposal-workspace-metrics.json',JSON.stringify(reports,null,2));
}finally{await browser.close();}
