import { commercialDocumentData, commercialSummaryRows } from './commercial-document.js';
import { documentLineAmount } from './quote-totals.js';
import {acceptanceStatus} from './quote-acceptance.js';

const currency = amount => Number(amount).toLocaleString('es-MX',{style:'currency',currency:'MXN',minimumFractionDigits:2});
const ink=[32,53,42],muted=[82,102,94],green=[23,60,43],line=[199,216,205];
const imageError=()=>Object.assign(new Error('No se pudo preparar una imagen. Revisa el logotipo o las fotografías; los originales siguen guardados.'),{code:'COTIQ_PDF_IMAGE'});
const qrError=()=>Object.assign(new Error('No se pudo obtener el QR externo. Desmarca el QR para exportar sin él; la CLABE se conserva.'),{code:'COTIQ_PDF_QR'});

async function compatibleImage(source) {
  if(!source || /^data:image\/(png|jpe?g);/i.test(source))return source;
  return await new Promise((resolve,reject)=>{
    const image=new Image();image.crossOrigin='anonymous';
    const timeout=setTimeout(()=>{image.src='';reject(imageError());},8000);
    image.onload=()=>{clearTimeout(timeout);try{const canvas=document.createElement('canvas');canvas.width=image.naturalWidth || 300;canvas.height=image.naturalHeight || 150;canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);resolve(canvas.toDataURL('image/png'));}catch{reject(imageError());}};
    image.onerror=()=>{clearTimeout(timeout);reject(imageError());};image.src=source;
  });
}

export async function createCommercialPdf(quote,company,quotes=[],qrData=null,acceptanceSource=quote) {
  const {jsPDF}=await import('jspdf');
  const pdf=new jsPDF({unit:'mm',format:'a4',compress:true});
  const data=commercialDocumentData(quote,company,quotes);
  const {issuer,folio,ready,missing,preliminary,totals,conditions}=data;
  const left=14,right=196,width=right-left,bottom=276;
  let y=18;
  const imageSize=(source,maxWidth,maxHeight)=>{const properties=pdf.getImageProperties(source);const scale=Math.min(maxWidth/properties.width,maxHeight/properties.height);return {width:properties.width*scale,height:properties.height*scale};};
  const image=(source,x,top,maxWidth,maxHeight)=>{const size=imageSize(source,maxWidth,maxHeight);pdf.addImage(source,x,top,size.width,size.height);return size.height;};
  const font=(size=10.5,bold=false,color=ink)=>{pdf.setFont('helvetica',bold?'bold':'normal');pdf.setFontSize(size);pdf.setTextColor(...color);};
  const rule=()=>{pdf.setDrawColor(...line);pdf.setLineWidth(.25);pdf.line(left,y,right,y);};
  const nextPage=()=>{pdf.addPage();y=15;font(10,true);const nameLines=pdf.splitTextToSize(issuer.name || 'Emisor pendiente',130);pdf.text(nameLines,left,y);font(9,false,muted);pdf.text(folio || 'Borrador',right,y,{align:'right'});y+=Math.max(1,nameLines.length)*5+2;rule();y+=9;};
  const ensure=height=>{if(y+height>bottom)nextPage();};
  const paragraph=(value,{bold=false,size=10.5,color=ink,gap=3,maxWidth=width}={})=>{
    font(size,bold,color);
    const groups=String(value).split(/\r?\n/).map(part=>pdf.splitTextToSize(part,maxWidth));
    for(const lines of groups){if(lines.length<=12)ensure(lines.length*5);for(const text of lines){ensure(5);font(size,bold,color);pdf.text(text,left,y);y+=5;}}
    y+=gap;
  };
  const notice=(title,body)=>{ensure(20);paragraph(title,{bold:true,size:11,color:preliminary?[104,66,11]:muted,gap:1});paragraph(body,{size:10,color:muted,gap:2});y+=1;};
  if(!ready)notice('BORRADOR · NO LISTO PARA EMITIR',`Pendiente: ${missing.join('; ')}.`);
  if(preliminary)notice('ESTIMACIÓN PRELIMINAR · REQUIERE INSPECCIÓN','El importe no es definitivo. Revisa las condiciones pendientes antes de confirmar el trabajo.');
  ensure(48);
  pdf.setDrawColor(...green);pdf.setLineWidth(1.2);pdf.line(left,y,right,y);y+=10;
  if(issuer.logo)y+=image(issuer.logo,left,y,42,16)+5;
  const headerY=y;
  font(17,true);const issuerLines=pdf.splitTextToSize(issuer.name || 'Emisor pendiente de confirmar',96);pdf.text(issuerLines,left,y);y+=issuerLines.length*7+3;
  for(const detail of [issuer.tagline,issuer.phone&&`Tel. ${issuer.phone}`,issuer.email,issuer.address,issuer.rfc&&`RFC: ${issuer.rfc}`].filter(Boolean)){
    font(10,false,muted);const lines=pdf.splitTextToSize(String(detail),96);pdf.text(lines,left,y);y+=lines.length*4.8;
  }
  font(15,true);const title=pdf.splitTextToSize(preliminary?'Estimación preliminar':quote.type || 'Cotización',73);pdf.text(title,123,headerY);let refY=headerY+title.length*6.5+4;
  for(const [label,value]of [['Folio',folio || 'Pendiente'],['Fecha',quote.date || 'Pendiente'],['Vigencia',quote.validityDays?`${quote.validityDays} días naturales`:'']].filter(([,v])=>v)){
    font(9,false,muted);pdf.text(label,123,refY);font(10,true);const wrapped=pdf.splitTextToSize(String(value),48);pdf.text(wrapped,right,refY,{align:'right'});refY+=wrapped.length*4.5+2;
  }
  y=Math.max(y,refY)+5;rule();y+=9;
  paragraph('Preparada para',{size:10,color:muted,gap:0});paragraph(quote.clientName || 'Cliente pendiente de confirmar',{bold:true,gap:1});
  for(const detail of [quote.clientContact&&`Contacto: ${quote.clientContact}`,quote.clientPhone,quote.clientEmail,quote.clientRfc&&`RFC: ${quote.clientRfc}`,quote.projectLocation&&`Trabajo: ${quote.projectLocation}`].filter(Boolean))paragraph(detail,{size:10,color:muted,gap:0});
  y+=6;
  const columns=[left,110,134,165,right];
  const tableHeader=()=>{ensure(14);pdf.setFillColor(229,238,232);pdf.rect(left,y-5,width,9,'F');font(10,true);pdf.text('Concepto',left+2,y);pdf.text('Cantidad',columns[1]+1,y);pdf.text('Precio unitario',columns[3]-2,y,{align:'right'});pdf.text('Importe',right-2,y,{align:'right'});y+=10;};
  tableHeader();
  for(const item of quote.items || []){
    font();let description=pdf.splitTextToSize(item.description || 'Concepto pendiente',91);
    const rowHeight=Math.max(description.length*5,6)+7;
    if(rowHeight<=200 && y+rowHeight>bottom){nextPage();tableHeader();}
    let first=true;
    while(description.length){
      if(y+12>bottom){nextPage();tableHeader();}
      const count=Math.min(description.length,Math.max(1,Math.floor((bottom-y-4)/5)));
      const chunk=description.splice(0,count);font();pdf.text(chunk,left+2,y);
      if(first){font(10);pdf.text(`${item.quantity} ${item.unit || ''}`,columns[1]+1,y,{maxWidth:21});pdf.text(data.financialValid?currency(item.unitPrice):'Pendiente',columns[3]-2,y,{align:'right'});pdf.text(data.financialValid?currency(documentLineAmount(quote,item)):'Pendiente',right-2,y,{align:'right'});}
      y+=Math.max(chunk.length*5,6)+3;rule();y+=4;first=false;
      if(description.length){nextPage();tableHeader();}
    }
  }
  const summaryRows=commercialSummaryRows(quote,totals);
  ensure(summaryRows.length*7+10);y+=3;
  const totalRow=(label,amount,{large=false}={})=>{font(large?13:10.5,large);pdf.text(label,116,y);pdf.text(data.financialValid?currency(amount):'Pendiente',right,y,{align:'right'});y+=large?10:7;};
  for(const row of summaryRows){if(row.key==='total'){pdf.setDrawColor(...green);pdf.line(116,y-3,right,y-3);y+=4;}totalRow(row.label,row.value,{large:row.key==='total'});}
  y+=3;
  if(data.inclusions)paragraph(data.inclusions,{size:10,color:muted,gap:1});
  let photoAside=null;
  const conditionHeight=(title,value)=>{font();return (pdf.splitTextToSize(String(title),112).length+pdf.splitTextToSize(String(value),112).length)*5+2;};
  if(quote.photos?.length===1 && conditions.length && y+55<bottom && y+conditionHeight(...conditions[0])<bottom){
    font(9,true);pdf.text('Fotografía 1',136,y);const imageHeight=image(quote.photos[0],136,y+4,60,40);photoAside={page:pdf.getNumberOfPages(),bottom:y+imageHeight+10};
  }
  for(const [title,value]of conditions){
    ensure(16);
    const besidePhoto=photoAside && photoAside.page===pdf.getNumberOfPages() && y<photoAside.bottom;
    if(besidePhoto && y+conditionHeight(title,value)>bottom)y=photoAside.bottom;
    const maxWidth=besidePhoto && y<photoAside.bottom?112:width;
    font();const firstLines=pdf.splitTextToSize(String(value).split(/\r?\n/)[0],maxWidth).length;ensure(((firstLines<=12?firstLines:3)+1)*5+2);
    paragraph(title,{bold:true,gap:0,maxWidth});paragraph(value,{color:muted,gap:2,maxWidth});
  }
  if(photoAside && photoAside.page===pdf.getNumberOfPages())y=Math.max(y,photoAside.bottom);
  if(issuer.clabe){ensure(qrData?45:25);paragraph('Datos de pago confirmados',{bold:true,gap:0});for(const value of [issuer.bankHolder&&`Titular: ${issuer.bankHolder}`,issuer.bank&&`Banco: ${issuer.bank}`,`CLABE: ${issuer.clabe}`].filter(Boolean))paragraph(value,{color:muted,gap:0});if(qrData){ensure(36);pdf.addImage(qrData,left,y,28,28);y+=34;}y+=5;}
  if(quote.photos?.length && !photoAside){for(let index=0;index<quote.photos.length;index+=2){
    const count=Math.min(2,quote.photos.length-index),cellWidth=count===1?width:(width-12)/2;
    const rowHeight=Math.max(...quote.photos.slice(index,index+count).map(source=>imageSize(source,cellWidth,62).height));
    ensure(rowHeight+14+(index===0?8:0));if(index===0)paragraph('Evidencia fotográfica',{bold:true});
    for(let column=0;column<count;column++){const x=left+column*(cellWidth+12);image(quote.photos[index+column],x,y,cellWidth,62);font(9,false,muted);pdf.text(`Fotografía ${index+column+1}`,x,y+rowHeight+5);}
    y+=rowHeight+14;
  }}
  const acceptance={...acceptanceStatus(acceptanceSource)};
  if(acceptance.signature)acceptance.signature=quote.signatureClient;
  if(acceptance.kind!=='unsigned'){
    font();
    const acceptanceText=[acceptance.message,...(acceptance.kind==='accepted'?[quote.clientAcceptance.consentText,'Referencia SHA-256: '+quote.clientAcceptance.sha256,'Registro local, sin verificación de identidad ni certificación jurídica.']:[])];
    const acceptanceHeight=8+acceptanceText.reduce((height,text)=>height+pdf.splitTextToSize(text,width).length*5+3,0);
    ensure(acceptanceHeight+(quote.signatureIssuer||acceptance.signature||quote.requestAcceptance?44:0));
    paragraph('Aceptación',{bold:true});
    paragraph(acceptance.message);
    if(acceptance.kind==='accepted'){
      paragraph(quote.clientAcceptance.consentText);
      paragraph('Referencia SHA-256: '+quote.clientAcceptance.sha256);
      paragraph('Registro local, sin verificación de identidad ni certificación jurídica.');
    }
  }
  if(quote.signatureIssuer||acceptance.signature||quote.requestAcceptance){ensure(44);y+=4;for(const [index,signature,name,label]of [[0,quote.signatureIssuer,issuer.name,'Emisor'],[1,acceptance.signature,quote.clientName,acceptance.kind==='legacy'?'Firma histórica, sin versión verificada':'Aceptación del cliente']]){
    if(!signature&&!quote.requestAcceptance)continue;const x=left+index*96;if(signature)image(signature,x,y,76,24);else{pdf.setDrawColor(...line);pdf.line(x,y+24,x+76,y+24);}font(9,true);pdf.text(String(name||''),x,y+29,{maxWidth:76});font(9,false,muted);pdf.text(label,x,y+35,{maxWidth:76});
  }y+=44;}
  const pages=pdf.getNumberOfPages();for(let page=1;page<=pages;page++){pdf.setPage(page);pdf.setDrawColor(...line);pdf.line(left,282,right,282);font(9,false,muted);pdf.text(`${folio || 'Borrador sin folio'}${!ready?' · Borrador':preliminary?' · Sujeto a inspección':''}`,left,288);pdf.text(`${page} / ${pages}`,right,288,{align:'right'});}
  pdf.setProperties({title:`${preliminary?'Estimación preliminar':'Cotización'} ${folio}`,author:issuer.name || '',subject:ready?'Documento comercial':'Borrador incompleto'});
  return pdf;
}

export async function downloadCommercialPdf(quote,company,quotes,filename,qrUrl=null) {
  const prepared=structuredClone(quote);
  prepared.issuerSnapshot=structuredClone(quote.issuerSnapshot || {});
  prepared.issuerSnapshot.logo=await compatibleImage(prepared.issuerSnapshot.logo);
  prepared.photos=await Promise.all((prepared.photos || []).map(compatibleImage));
  prepared.signatureIssuer=await compatibleImage(prepared.signatureIssuer);
  prepared.signatureClient=await compatibleImage(prepared.signatureClient);
  let qrData=null;
  if(qrUrl){
    qrData=await new Promise((resolve,reject)=>{
      const image=new Image();image.crossOrigin='anonymous';
      const timeout=setTimeout(()=>{image.src='';reject(qrError());},8000);
      image.onload=()=>{clearTimeout(timeout);try{const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;canvas.getContext('2d').drawImage(image,0,0);resolve(canvas.toDataURL('image/png'));}catch{reject(qrError());}};
      image.onerror=()=>{clearTimeout(timeout);reject(qrError());};image.src=qrUrl;
    });
  }
  const pdf=await createCommercialPdf(prepared,company,quotes,qrData,quote);
  await pdf.save(filename,{returnPromise:true});
}
