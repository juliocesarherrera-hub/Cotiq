import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {createCanvas,DOMMatrix,ImageData,Path2D} from '@napi-rs/canvas';
import {createCommercialPdf} from '../src/commercial-pdf.js';
import {quote,company} from './product-fixtures.mjs';
import {quoteTotals} from '../src/quote-totals.js';
Object.assign(globalThis,{DOMMatrix,ImageData,Path2D});
const {getDocument}=await import('pdfjs-dist/legacy/build/pdf.mjs');
await mkdir('output/pdf',{recursive:true});await mkdir('test-results',{recursive:true});
const canvas=createCanvas(600,340),ctx=canvas.getContext('2d');ctx.fillStyle='#e5eee8';ctx.fillRect(0,0,600,340);ctx.fillStyle='#173c2b';ctx.font='22px sans-serif';ctx.fillText('EVIDENCIA SINTÉTICA DE PRUEBA',40,100);ctx.font='18px sans-serif';ctx.fillText('No es una fotografía de un trabajo real.',40,150);const photo=canvas.toDataURL('image/png');
const sampleIssuer={...company,tagline:'Ejemplo de prueba · Tarifas e impuesto sintéticos'};
const standard={...structuredClone(quote),folio:'COT-2026-0001',date:'21 nov 2026',issuerSnapshot:sampleIssuer,photos:[photo]};
const preliminary={...structuredClone(standard),folio:'COT-2026-0002',waterproof:{...quote.waterproof,preliminary:true,inspectionReasons:['leaks']},scope:`${quote.scope}\nFiltraciones pendientes de revisión.`};
const long={...structuredClone(quote),folio:'COT-2026-0003',scope:Array.from({length:28},(_,i)=>`Detalle sintético ${i+1}: preparación y alcance confirmados exclusivamente para comprobar la paginación y la conservación del texto.`).join('\n'),items:[...quote.items,...Array.from({length:48},(_,i)=>({id:`manual-${i}`,description:`Trabajo adicional sintético ${i+1}. Descripción suficientemente larga para comprobar el ajuste de línea sin cortar conceptos.`,quantity:i+1,unit:'pieza',unitPrice:12.55}))],exclusions:'FIN DEL ALCANCE EXTENSO. Exclusión sintética de prueba.',photos:[photo,photo],requestAcceptance:true};
const results=[];
for(const [name,document]of [['terminada',standard],['preliminar',preliminary],['extensa',long]]){
 const original=JSON.stringify(document);const pdf=await createCommercialPdf(document,company,[document]);const bytes=new Uint8Array(pdf.output('arraybuffer'));assert.equal(JSON.stringify(document),original);
 await writeFile(`output/pdf/cotiq-${name}.pdf`,bytes);
 const byteLength=bytes.length;
 const loaded=await getDocument({data:bytes,useSystemFonts:false,standardFontDataUrl:resolve('node_modules/pdfjs-dist/standard_fonts')+'/'}).promise;let text='';
 for(let index=1;index<=loaded.numPages;index++){
  const page=await loaded.getPage(index);assert.ok(Math.abs(page.view[2]-595.28)<1);assert.ok(Math.abs(page.view[3]-841.89)<1);
  const items=(await page.getTextContent()).items;text+=items.map(item=>item.str).join(' ')+'\n';
  for(const item of items){if(!item.str.trim())continue;assert.ok(item.transform[4]>=20 && item.transform[4]+item.width<page.view[2]-15,`Texto fuera del ancho: ${item.str}`);assert.ok(item.transform[5]>=15 && item.transform[5]<page.view[3]-15,`Texto fuera de página: ${item.str}`);}
  const view=page.getViewport({scale:1.4}),raster=createCanvas(Math.ceil(view.width),Math.ceil(view.height));await page.render({canvasContext:raster.getContext('2d'),viewport:view}).promise;await writeFile(`test-results/commercial-${name}-${index}.png`,raster.toBuffer('image/png'));
 }
 assert.ok(text.includes('COT-2026-00'));assert.ok(text.includes(quoteTotals(document).totalVal.toLocaleString('es-MX',{minimumFractionDigits:2})));
 assert.ok(!text.includes('NOMBRE DE TU EMPRESA'));assert.ok(!text.includes('Cliente no especificado'));assert.ok(!text.includes('En sitio'));assert.ok(!text.includes('Subtotal Neto'));assert.ok(!text.includes('BORRADOR'));
 if(name==='preliminar')assert.ok(text.includes('ESTIMACIÓN PRELIMINAR'));
 if(name==='extensa'){assert.ok(loaded.numPages>=3);assert.ok(text.includes('FIN DEL ALCANCE EXTENSO'));assert.ok(text.includes('Trabajo adicional sintético 48'));}
 results.push({name,pages:loaded.numPages,selectableText:true,A4:true,total:quoteTotals(document).totalVal,bytes:byteLength});
}
await writeFile('test-results/commercial-pdf-validation.json',JSON.stringify(results,null,2));console.log(JSON.stringify({status:'PASS',results}));
const onePhoto={...long,photos:[photo],issuerSnapshot:{...company,name:'Empresa sintética de impermeabilización residencial con nombre comercial extenso para verificar encabezados de continuación y paginación sin colisiones'}};
const onePhotoPdf=await createCommercialPdf(onePhoto,company,[onePhoto]);assert.ok(onePhotoPdf.getNumberOfPages()<=results.find(r=>r.name==='extensa').pages+1);
await writeFile('test-results/commercial-long-one-photo.pdf',new Uint8Array(onePhotoPdf.output('arraybuffer')));console.log(JSON.stringify({onePhotoLong:onePhotoPdf.getNumberOfPages(),continuationHeader:'measured'}));
