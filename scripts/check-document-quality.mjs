import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {createCanvas,DOMMatrix,ImageData,Path2D} from '@napi-rs/canvas';
import {createCommercialPdf} from '../src/commercial-pdf.js';
import {commercialDocumentData} from '../src/commercial-document.js';
import {applyWaterproofTemplate} from '../src/waterproofing.js';
import {acceptanceStatus,acceptanceConsent,recordAcceptance,applyAcceptance} from '../src/quote-acceptance.js';
import {quote,company,template} from './product-fixtures.mjs';

Object.assign(globalThis,{DOMMatrix,ImageData,Path2D});
const {getDocument}=await import('pdfjs-dist/legacy/build/pdf.mjs');
await mkdir('test-results',{recursive:true});await mkdir('output/pdf',{recursive:true});
const canvas=createCanvas(600,150),context=canvas.getContext('2d');
context.fillStyle='#e5eee8';context.fillRect(0,0,600,150);context.fillStyle='#173c2b';
context.font='24px sans-serif';context.fillText('IMAGEN SINTÉTICA DE PRUEBA',24,70);
const photo=canvas.toDataURL('image/png');
context.clearRect(0,0,600,150);context.strokeStyle='#173c2b';context.lineWidth=4;context.beginPath();context.moveTo(30,80);context.lineTo(90,30);context.lineTo(120,90);context.lineTo(220,50);context.stroke();
const signature=canvas.toDataURL('image/png');
const base=structuredClone(quote);
const fromTemplate=patch=>applyWaterproofTemplate({...structuredClone(base),waterproof:undefined,items:[]},{...template,...patch},'60',{},false,company.defaultTerms);
const signed=async document=>applyAcceptance(document,signature,await recordAcceptance(document,signature,acceptanceConsent(document)));
const preliminary={...structuredClone(base),waterproof:{...base.waterproof,preliminary:true,inspectionReasons:['leaks']},photos:[photo]};
const samples=[
 ['una-partida',fromTemplate({taxPercent:'0'})],
 ['materiales',fromTemplate({includes:'materials',scope:'Suministro conforme al alcance sintético confirmado.'})],
 ['mano-obra',fromTemplate({includes:'labor',scope:'Aplicación conforme al alcance sintético confirmado.'})],
 ['varias-fotos',{...base,photos:[photo,photo,photo]}],
 ['descripcion-extensa',{...base,items:[...base.items,{id:'manual-long',description:Array.from({length:85},(_,n)=>`Descripción sintética ${n+1}, sin especificaciones comerciales reales. FIN-${n+1}.`).join('\n'),quantity:1,unit:'pieza',unitPrice:12.55}]}],
 ['condiciones-extensas',{...base,paymentMilestones:Array.from({length:35},(_,n)=>`Condición sintética ${n+1} para comprobar que se conserva el contenido y la paginación del documento. FIN-CONDICION-${n+1}.`).join('\n'),exclusions:'FIN DE CONDICIONES EXTENSAS'}],
 ['firmada',await signed({...base,photos:[photo]})],
 ['preliminar-firmada',await signed(preliminary)],
 ['firma-historica',{...base,signatureClient:signature}],
 ['espacios-papel',{...base,requestAcceptance:true}],
 ['borrador-incompleto',{...base,clientName:'',validityDays:'',issuerSnapshot:{}}],
 ['encabezado-extenso',{...base,issuerSnapshot:{...company,name:('Nombre comercial sintético extenso ').repeat(14),address:('Domicilio sintético, Querétaro. ').repeat(12)},clientName:('Cliente sintético de nombre extenso ').repeat(8)}],
 ['importes-grandes',{...base,waterproof:undefined,items:[{id:'large',description:'Importe sintético para comprobar columnas',quantity:99999,unit:'m²',unitPrice:999999.99}],discount:'12.5',includeIVA:true}],
 ['panoramicas',{...base,scope:('Alcance sintético para comprobar fotografías panorámicas. ').repeat(15),photos:[photo,photo]}],
 ['logotipo',{...base,issuerSnapshot:{...company,logo:photo}}],
 ['parrafo-cerca-del-salto',{...base,items:[...base.items,...Array.from({length:8},(_,n)=>({id:'short-'+n,description:'Partida sintética '+n,quantity:1,unit:'pieza',unitPrice:1}))],scope:('PRIMER-PARRAFO sintético para comprobar que el encabezado permanece junto a su primer párrafo. ').repeat(7)}]
];
const results=[];
for(const [name,document]of samples){
 const original=JSON.stringify(document),data=commercialDocumentData(document,company,[document]);
 const pdf=await createCommercialPdf(document,company,[document]);
 const bytes=new Uint8Array(pdf.output('arraybuffer'));
 await writeFile(`test-results/document-${name}.pdf`,bytes);
 const loaded=await getDocument({data:bytes,useSystemFonts:false,standardFontDataUrl:resolve('node_modules/pdfjs-dist/standard_fonts')+'/'}).promise;
 let text='';const pageTexts=[];
 for(let pageNumber=1;pageNumber<=loaded.numPages;pageNumber++){
  const page=await loaded.getPage(pageNumber),items=(await page.getTextContent()).items.filter(item=>item.str.trim());
  const pageText=items.map(item=>item.str).join(' ');pageTexts.push(pageText);text+=pageText+'\n';
  for(const [title,value]of data.conditions){
   const position=pageText.indexOf(title);
   if(position<0)continue;
   const after=pageText.slice(position+title.length).trim();
   assert.ok(after.startsWith(String(value).trim().slice(0,18)),`${name}: encabezado huérfano ${title} en página ${pageNumber}`);
  }
  assert.ok(Math.abs(page.view[2]-595.28)<1&&Math.abs(page.view[3]-841.89)<1);
  for(const item of items){
   assert.ok(item.transform[4]>=20&&item.transform[4]+item.width<page.view[2]-15,`${name}: ancho ${item.str}`);
   assert.ok(item.transform[5]>=15&&item.transform[5]<page.view[3]-15,`${name}: alto ${item.str}`);
  }
  for(let a=0;a<items.length;a++)for(let b=a+1;b<items.length;b++){
   const first=items[a],second=items[b];
   if(Math.abs(first.transform[5]-second.transform[5])>2)continue;
   const overlap=Math.min(first.transform[4]+first.width,second.transform[4]+second.width)-Math.max(first.transform[4],second.transform[4]);
   assert.ok(overlap<1.5,`${name} página ${pageNumber}: textos superpuestos: ${first.str} / ${second.str}`);
  }
  const viewport=page.getViewport({scale:1.4}),raster=createCanvas(Math.ceil(viewport.width),Math.ceil(viewport.height));
  await page.render({canvasContext:raster.getContext('2d'),viewport}).promise;
  await writeFile(`test-results/document-${name}-${pageNumber}.png`,raster.toBuffer('image/png'));
 }
 assert.equal(JSON.stringify(document),original);
 assert.ok(text.includes(data.totals.totalVal.toLocaleString('es-MX',{minimumFractionDigits:2})));
 if(name==='materiales')assert.ok(text.includes('Suministro de materiales')&&text.includes('No incluye instalación'));
 if(name==='mano-obra')assert.ok(text.includes('Solo mano de obra')&&text.includes('No incluye materiales'));
 if(name==='descripcion-extensa')assert.ok(text.includes('FIN-85'));
 if(name==='condiciones-extensas')assert.ok(text.includes('FIN-CONDICION-35')&&text.includes('FIN DE CONDICIONES EXTENSAS'));
 if(name==='firmada'||name==='preliminar-firmada')assert.ok(text.includes(document.clientAcceptance.sha256)&&text.includes('Aceptación del cliente'));
 if(name==='preliminar-firmada'){assert.equal(acceptanceStatus(document).kind,'accepted');assert.notEqual(document.status,'Aprobado');assert.ok(text.includes('no es definitivo'));}
 if(name==='borrador-incompleto')assert.ok(text.includes('BORRADOR')&&text.includes('Nombre del cliente'));
 if(name==='una-partida'){assert.equal(loaded.numPages,1);assert.ok(!text.includes('Subtotal'));assert.ok(!text.includes('Aceptación del cliente'));}
 if(name==='espacios-papel'){assert.equal(loaded.numPages,1);assert.ok(text.includes('Firma del cliente en papel'));assert.ok(!text.includes('Aceptación registrada'));}
 if(!['firmada','preliminar-firmada','firma-historica','espacios-papel'].includes(name))assert.ok(!text.includes('Aceptación del cliente'));
 results.push({name,pages:loaded.numPages,total:data.totals.totalVal,immutable:true,selectableText:true,A4:true,bounds:true,noTextOverlap:true,pageTexts});
 await loaded.destroy();
}
await writeFile('test-results/document-quality-validation.json',JSON.stringify(results,null,2));
console.log(JSON.stringify({status:'PASS',results:results.map(({pageTexts:_pageTexts,...result})=>result)}));
