import { commercialDocumentData } from './commercial-document.js';
import { documentLineAmount } from './quote-totals.js';

const currency = amount => Number(amount).toLocaleString('es-MX',{style:'currency',currency:'MXN',minimumFractionDigits:2});
const ink=[32,53,42],muted=[82,102,94],green=[23,60,43],line=[199,216,205];

async function compatibleImage(source) {
  if(!source || /^data:image\/(png|jpe?g);/i.test(source))return source;
  return await new Promise((resolve,reject)=>{
    const image=new Image();image.crossOrigin='anonymous';
    const timeout=setTimeout(()=>{image.src='';reject(new Error('No se pudo preparar una imagen para el PDF.'));},8000);
    image.onload=()=>{clearTimeout(timeout);try{const canvas=document.createElement('canvas');canvas.width=image.naturalWidth || 300;canvas.height=image.naturalHeight || 150;canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);resolve(canvas.toDataURL('image/png'));}catch(error){reject(error);}};
    image.onerror=()=>{clearTimeout(timeout);reject(new Error('No se pudo leer una imagen del documento.'));};image.src=source;
  });
}

export async function createCommercialPdf(quote,company,quotes=[],qrData=null) {
  const {jsPDF}=await import('jspdf');
  const pdf=new jsPDF({unit:'mm',format:'a4',compress:true});
  const data=commercialDocumentData(quote,company,quotes);
  const {issuer,folio,ready,missing,preliminary,totals,conditions}=data;
  const left=14,right=196,width=right-left,bottom=276;
  let y=18;
  const font=(size=10.5,bold=false,color=ink)=>{pdf.setFont('helvetica',bold?'bold':'normal');pdf.setFontSize(size);pdf.setTextColor(...color);};
  const rule=()=>{pdf.setDrawColor(...line);pdf.setLineWidth(.25);pdf.line(left,y,right,y);};
  const nextPage=()=>{pdf.addPage();y=15;font(10,true);const nameLines=pdf.splitTextToSize(issuer.name || 'Emisor pendiente',130);pdf.text(nameLines,left,y);font(9,false,muted);pdf.text(folio || 'Borrador',right,y,{align:'right'});y+=Math.max(1,nameLines.length)*5+2;rule();y+=9;};
  const ensure=height=>{if(y+height>bottom)nextPage();};
  const paragraph=(value,{bold=false,size=10.5,color=ink,gap=3,maxWidth=width}={})=>{
    font(size,bold,color);
    const lines=pdf.splitTextToSize(String(value),maxWidth);
    for(const text of lines){ensure(5);font(size,bold,color);pdf.text(text,left,y);y+=5;}
    y+=gap;
  };
  const notice=(title,body)=>{ensure(20);paragraph(title,{bold:true,size:11,color:preliminary?[104,66,11]:muted,gap:1});paragraph(body,{size:10,color:muted,gap:2});y+=1;};
  if(!ready)notice('BORRADOR · NO LISTO PARA EMITIR',`Pendiente: ${missing.join('; ')}.`);
  if(preliminary)notice('ESTIMACIÓN PRELIMINAR · REQUIERE INSPECCIÓN','El importe no es definitivo. Revisa las condiciones pendientes antes de confirmar el trabajo.');
  ensure(48);
  pdf.setDrawColor(...green);pdf.setLineWidth(1.2);pdf.line(left,y,right,y);y+=10;
  if(issuer.logo){const properties=pdf.getImageProperties(issuer.logo);const w=Math.min(42,16*properties.width/properties.height);pdf.addImage(issuer.logo,left,y,w,16);y+=21;}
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
  ensure(totals.discountVal>0?52:40);y+=3;
  const totalRow=(label,amount,{large=false}={})=>{font(large?13:10.5,large);pdf.text(label,116,y);pdf.text(data.financialValid?currency(amount):'Pendiente',right,y,{align:'right'});y+=large?10:7;};
  totalRow('Subtotal',totals.grossSubtotal);
  if(totals.discountVal>0){totalRow(`Descuento (${quote.discount}%)`,-totals.discountVal);totalRow('Subtotal con descuento',totals.netSubtotal);}
  if(totals.taxPercent>0)totalRow(`Impuesto (${totals.taxPercent}%)`,totals.ivaVal);
  pdf.setDrawColor(...green);pdf.line(116,y-3,right,y-3);y+=4;totalRow('Total · MXN',totals.totalVal,{large:true});
  if(Number(quote.advancePercent)>0)totalRow(`Anticipo (${quote.advancePercent}%)`,totals.advanceVal);
  y+=3;
  if(data.inclusions)paragraph(data.inclusions,{size:10,color:muted,gap:1});
  let photoAside=null;
  const conditionHeight=(title,value)=>{font();return (pdf.splitTextToSize(String(title),112).length+pdf.splitTextToSize(String(value),112).length)*5+2;};
  if(quote.photos?.length===1 && conditions.length && y+55<bottom && y+conditionHeight(...conditions[0])<bottom){
    const properties=pdf.getImageProperties(quote.photos[0]);const imageWidth=Math.min(60,40*properties.width/properties.height),imageHeight=Math.min(40,60*properties.height/properties.width);
    font(9,true);pdf.text('Fotografía 1',136,y);pdf.addImage(quote.photos[0],136,y+4,imageWidth,imageHeight);photoAside={page:pdf.getNumberOfPages(),bottom:y+imageHeight+10};
  }
  for(const [title,value]of conditions){
    ensure(16);
    const besidePhoto=photoAside && photoAside.page===pdf.getNumberOfPages() && y<photoAside.bottom;
    if(besidePhoto && y+conditionHeight(title,value)>bottom)y=photoAside.bottom;
    const maxWidth=besidePhoto && y<photoAside.bottom?112:width;
    paragraph(title,{bold:true,gap:0,maxWidth});paragraph(value,{color:muted,gap:2,maxWidth});
  }
  if(photoAside && photoAside.page===pdf.getNumberOfPages())y=Math.max(y,photoAside.bottom);
  if(issuer.clabe){ensure(qrData?45:25);paragraph('Datos de pago confirmados',{bold:true,gap:0});for(const value of [issuer.bankHolder&&`Titular: ${issuer.bankHolder}`,issuer.bank&&`Banco: ${issuer.bank}`,`CLABE: ${issuer.clabe}`].filter(Boolean))paragraph(value,{color:muted,gap:0});if(qrData){ensure(36);pdf.addImage(qrData,left,y,28,28);y+=34;}y+=5;}
  if(quote.photos?.length && !photoAside){ensure(25);paragraph('Evidencia fotográfica',{bold:true});for(let index=0;index<quote.photos.length;index++){
    ensure(74);const properties=pdf.getImageProperties(quote.photos[index]);const imageWidth=Math.min(width,62*properties.width/properties.height);const imageHeight=Math.min(62,width*properties.height/properties.width);pdf.addImage(quote.photos[index],left,y,imageWidth,imageHeight);y+=imageHeight+5;font(9,false,muted);pdf.text(`Fotografía ${index+1}`,left,y);y+=10;
  }}
  if(quote.signatureIssuer||quote.signatureClient||quote.requestAcceptance){ensure(40);y+=4;for(const [index,signature,name,label]of [[0,quote.signatureIssuer,issuer.name,'Emisor'],[1,quote.signatureClient,quote.clientName,'Aceptación del cliente']]){
    if(!signature&&!quote.requestAcceptance)continue;const x=left+index*96;if(signature)pdf.addImage(signature,x,y,55,20);else{pdf.setDrawColor(...line);pdf.line(x,y+20,x+76,y+20);}font(9,true);pdf.text(String(name||''),x,y+25,{maxWidth:76});font(9,false,muted);pdf.text(label,x,y+31);
  }y+=38;}
  const pages=pdf.getNumberOfPages();for(let page=1;page<=pages;page++){pdf.setPage(page);pdf.setDrawColor(...line);pdf.line(left,282,right,282);font(9,false,muted);pdf.text(`${folio || 'Borrador sin folio'}${!ready?' · Borrador':preliminary?' · Sujeto a inspección':''}`,left,288);pdf.text(`${page} / ${pages}`,right,288,{align:'right'});}
  pdf.setProperties({title:`${preliminary?'Estimación preliminar':'Cotización'} ${folio}`,author:issuer.name || '',subject:ready?'Documento comercial':'Borrador incompleto'});
  return pdf;
}

export async function downloadCommercialPdf(quote,company,quotes,filename,qrUrl=null) {
  const prepared=structuredClone(quote);
  prepared.issuerSnapshot=structuredClone(quote.issuerSnapshot || company || {});
  prepared.issuerSnapshot.logo=await compatibleImage(prepared.issuerSnapshot.logo);
  prepared.photos=await Promise.all((prepared.photos || []).map(compatibleImage));
  prepared.signatureIssuer=await compatibleImage(prepared.signatureIssuer);
  prepared.signatureClient=await compatibleImage(prepared.signatureClient);
  let qrData=null;
  if(qrUrl){
    qrData=await new Promise((resolve,reject)=>{
      const image=new Image();image.crossOrigin='anonymous';
      const timeout=setTimeout(()=>{image.src='';reject(new Error('El servicio externo de QR no respondió.'));},8000);
      image.onload=()=>{clearTimeout(timeout);try{const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;canvas.getContext('2d').drawImage(image,0,0);resolve(canvas.toDataURL('image/png'));}catch(error){reject(error);}};
      image.onerror=()=>{clearTimeout(timeout);reject(new Error('No se pudo obtener el QR externo. Puedes exportar sin QR, conservando la CLABE.'));};image.src=qrUrl;
    });
  }
  const pdf=await createCommercialPdf(prepared,company,quotes,qrData);
  await pdf.save(filename,{returnPromise:true});
}
