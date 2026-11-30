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
  const {issuer,folio,ready,missing,preliminary,totals,conditions,lines}=data;
  const left=16,right=194,width=right-left,bottom=276,leading=4.9;
  let y=19;
  const font=(size=10.5,bold=false,color=ink)=>{
    pdf.setFont('helvetica',bold?'bold':'normal');pdf.setFontSize(size);pdf.setTextColor(...color);pdf.setLineHeightFactor(leading*72/25.4/size);
  };
  const wrapped=(value,maxWidth=width,size=10.5,bold=false)=>{
    font(size,bold);
    return String(value??'').split(/\r?\n/).flatMap(part=>pdf.splitTextToSize(part,maxWidth));
  };
  const rule=(x=left,end=right)=>{
    pdf.setDrawColor(...line);pdf.setLineWidth(.25);pdf.line(x,y,end,y);
  };
  const nextPage=()=>{
    pdf.addPage();y=15;font(9,true);
    const fullName=wrapped(issuer.name||'Emisor pendiente',120,9,true),name=fullName.slice(0,2);
    if(fullName.length>2)name[1]=name[1].slice(0,-3)+'…';
    pdf.text(name,left,y);font(9,false,muted);
    pdf.text(folio.length<=32?folio||'Borrador':'Folio pendiente',right,y,{align:'right'});
    y+=name.length*leading+3;rule();y+=9;
  };
  const ensure=height=>{if(y+height>bottom)nextPage();};
  const paragraph=(value,{size=10.5,bold=false,color=ink,maxWidth=width,gap=3}={})=>{
    const parts=String(value??'').split(/\r?\n/);
    const paragraphLeading=Math.max(leading,size*25.4/72*1.25);
    for(const part of parts){
      const text=wrapped(part,maxWidth,size,bold);
      if(text.length<=8)ensure(text.length*paragraphLeading);
      for(const row of text){ensure(paragraphLeading);font(size,bold,color);pdf.text(row,left,y);y+=paragraphLeading;}
    }
    y+=gap;
  };
  const section=(title,value)=>{
    const first=wrapped(String(value).split(/\r?\n/)[0]);
    ensure(8+(first.length<=8?first.length:3)*leading);
    paragraph(title,{bold:true,gap:1});
    paragraph(value,{color:muted,gap:5});
  };
  const imageSize=(source,maxWidth,maxHeight)=>{
    const properties=pdf.getImageProperties(source),scale=Math.min(maxWidth/properties.width,maxHeight/properties.height);
    return {width:properties.width*scale,height:properties.height*scale};
  };
  const image=(source,x,top,maxWidth,maxHeight)=>{
    const size=imageSize(source,maxWidth,maxHeight);
    pdf.addImage(source,x,top,size.width,size.height);return size;
  };

  pdf.setDrawColor(...green);pdf.setLineWidth(1.1);pdf.line(left,y,right,y);y+=10;
  const headingTop=y;
  const nameLines=wrapped(issuer.name||'Emisor pendiente de confirmar',103,18,true);
  const identityDetails=[issuer.tagline,issuer.phone&&'Tel. '+issuer.phone,issuer.email,issuer.address,issuer.rfc&&'RFC: '+issuer.rfc].filter(Boolean);
  const identityHeight=(issuer.logo?21:0)+nameLines.length*7+3+identityDetails.reduce((sum,text)=>sum+wrapped(text,103,10).length*leading,0);
  const title=wrapped(preliminary?'Estimación preliminar':quote.type||'Cotización',65,15,true);
  const references=[['Folio',folio||'Pendiente'],['Emisión',quote.date||'Pendiente'],['Vigencia',quote.validityDays?quote.validityDays+' días naturales':'Pendiente de confirmar']];
  const compactReferences=title.length*6+6+references.reduce((sum,[,value])=>sum+wrapped(value,48,10.5,true).length*leading+3,0)<=80;
  let refY=headingTop;
  font(15,true);pdf.text(title,129,refY);refY+=title.length*6+6;
  for(const [label,value]of compactReferences?references:[]){
    font(9,false,muted);pdf.text(label,129,refY);
    const values=wrapped(value,48,10.5,true);font(10.5,true);pdf.text(values,right,refY,{align:'right'});refY+=values.length*leading+3;
  }
  if(identityHeight>bottom-headingTop){
    y=Math.max(headingTop,refY)+3;
    if(issuer.logo){ensure(25);y+=image(issuer.logo,left,y,40,14).height+7;}
    paragraph(issuer.name||'Emisor pendiente de confirmar',{size:18,bold:true});
    for(const detail of identityDetails)paragraph(detail,{size:10,color:muted,gap:0});
  }else{
    y=headingTop;
    if(issuer.logo)y+=image(issuer.logo,left,y,40,14).height+7;
    font(18,true);pdf.text(nameLines,left,y,{lineHeightFactor:7*72/25.4/18});y+=nameLines.length*7+3;
    for(const detail of identityDetails){
      const text=wrapped(detail,103,10);font(10,false,muted);pdf.text(text,left,y);y+=text.length*leading;
    }
    y=Math.max(y,refY)+3;
  }
  rule();y+=9;
  if(!compactReferences)section('Identificación de la cotización',references.map(([label,value])=>label+': '+value).join('\n'));
  if(!ready)section('BORRADOR · NO LISTO PARA EMITIR','Pendiente: '+missing.join('; ')+'.');
  if(preliminary)paragraph('ESTIMACIÓN PRELIMINAR · REQUIERE INSPECCIÓN',{bold:true,color:[104,66,11],gap:5});

  paragraph('Preparada para',{size:9.5,color:muted,gap:0});
  paragraph(quote.clientName||'Cliente pendiente de confirmar',{size:12,bold:true,gap:1});
  for(const detail of [quote.clientContact&&'Contacto: '+quote.clientContact,[quote.clientPhone,quote.clientEmail].filter(Boolean).join(' · '),quote.clientRfc&&'RFC: '+quote.clientRfc,quote.projectLocation&&'Ubicación del trabajo: '+quote.projectLocation].filter(Boolean)){
    paragraph(detail,{size:10,color:muted,gap:0});
  }
  y+=5;
  if(data.inclusions && !lines.some(item=>item.offering))paragraph(data.inclusions,{size:10,bold:true,gap:4});

  font(9.5);
  const amountWidth=Math.max(28,...lines.map(item=>pdf.getTextWidth(data.financialValid?currency(documentLineAmount(quote,item)):'Pendiente')+2));
  const priceWidth=Math.max(25,...lines.map(item=>pdf.getTextWidth(data.financialValid?currency(item.unitPrice):'Pendiente')+2));
  const quantityWidth=20;
  const amountRight=right-2,priceRight=amountRight-amountWidth-6;
  const quantityX=priceRight-priceWidth-quantityWidth;
  const descriptionWidth=quantityX-left-6;
  const tableHeader=(continuation=false)=>{
    ensure(18);pdf.setFillColor(229,238,232);pdf.rect(left,y-4.5,width,9,'F');
    font(9.5,true);pdf.text(continuation?'Concepto (continuación)':'Concepto',left+2,y);pdf.text('Cantidad',quantityX,y);
    pdf.text('P. unitario',priceRight,y,{align:'right'});pdf.text('Importe',amountRight,y,{align:'right'});y+=10;
  };
  tableHeader();
  for(const item of lines){
    const descRows = wrapped(item.description||'Concepto pendiente',descriptionWidth,10.5,true).map(text=>({text,bold:true,size:10.5,color:ink}));
    const offeringRows = item.offering ? wrapped(item.offering,descriptionWidth,9,false).map(text=>({text,bold:false,size:9,color:muted})) : [];
    const noteRows = item.offeringNote ? wrapped(item.offeringNote,descriptionWidth,8.5,false).map(text=>({text,bold:false,size:8.5,color:muted})) : [];
    const rows=[...descRows, ...offeringRows, ...noteRows];
    const quantity=wrapped(String(item.quantity)+' '+(item.unit||''),quantityWidth,9.5);
    const unitPrice=data.financialValid?currency(item.unitPrice):'Pendiente';
    const amount=data.financialValid?currency(documentLineAmount(quote,item)):'Pendiente';
    const numericHeight=quantity.length*leading;
    const rowHeight=Math.max(rows.length*leading,numericHeight)+7;
    if(rowHeight<=180 && y+rowHeight>bottom){nextPage();tableHeader();}
    let offset=0;
    while(offset<rows.length){
      if(y+Math.max(12,offset===0?numericHeight+4:0)>bottom){nextPage();tableHeader();}
      const count=Math.min(rows.length-offset,Math.max(1,Math.floor((bottom-y-5)/leading)));
      const startY=y;
      for(const row of rows.slice(offset,offset+count)){font(row.size||10.5,row.bold,row.color||ink);pdf.text(row.text,left+2,y);y+=leading;}
      if(offset===0){
        font(9.5);pdf.text(quantity,quantityX,startY);pdf.text(unitPrice,priceRight,startY,{align:'right'});
        font(9.5,true);pdf.text(amount,amountRight,startY,{align:'right'});
        y=Math.max(y,startY+numericHeight);
      }
      offset+=count;y+=3;rule();y+=4;
      if(offset<rows.length){nextPage();tableHeader(true);}
    }
  }

  const summaryRows=commercialSummaryRows(quote,totals);
  ensure(summaryRows.length*8+18);y+=4;
  for(const row of summaryRows){
    const total=row.key==='total';
    if(total){pdf.setFillColor(229,238,232);pdf.rect(108,y-5,86,12,'F');y+=2;}
    font(total?12:10.5,total);
    const label=wrapped(row.label,43,total?12:10.5,total);
    pdf.text(label,111,y);pdf.text(data.financialValid?currency(row.value):'Pendiente',right-3,y,{align:'right'});
    y+=Math.max(total?13:8,label.length*leading+3);
  }
  y+=6;
  const compactWidth=(width-12)/2;
  const conditionBlock=([title,value])=>({
    title:wrapped(title,compactWidth,10.5,true),
    text:wrapped(value,compactWidth),
    height:(wrapped(title,compactWidth,10.5,true).length+wrapped(value,compactWidth).length)*leading+8
  });
  for(let index=0;index<conditions.length;index++){
    const entry=conditions[index],next=conditions[index+1];
    const block=conditionBlock(entry),other=next&&conditionBlock(next);
    if(entry[0]!=='Alcance del trabajo' && other && Math.max(block.height,other.height)<=70){
      const height=Math.max(block.height,other.height);ensure(height);
      for(const [column,content]of [block,other].entries()){
        const x=left+column*(compactWidth+12);
        font(10.5,true);pdf.text(content.title,x,y);
        font(10.5,false,muted);pdf.text(content.text,x,y+content.title.length*leading+1);
      }
      y+=height;index++;
    }else section(...entry);
  }
  if(issuer.clabe){
    section('Datos de pago confirmados',[issuer.bankHolder&&'Titular: '+issuer.bankHolder,issuer.bank&&'Banco: '+issuer.bank,'CLABE: '+issuer.clabe].filter(Boolean).join('\n'));
    if(qrData){ensure(36);image(qrData,left,y,28,28);y+=34;}
  }

  if(quote.photos?.length){
    const photoHeight=48;
    const getPhotoSrc=(item)=>typeof item==='string'?item:(item?.dataUrl||item?.url||item?.src||'');
    const getPhotoCaption=(item,idx)=>(typeof item==='object'&&item?.caption)?item.caption:('Fotografía '+(idx+1));
    const firstRowHeight=Math.max(...quote.photos.slice(0,2).map(item=>imageSize(getPhotoSrc(item),(width-10)/2,photoHeight).height));
    ensure(firstRowHeight+24);paragraph('Evidencia fotogrífica',{bold:true,gap:3});
    for(let index=0;index<quote.photos.length;index+=2){
      const photos=quote.photos.slice(index,index+2),cellWidth=(width-10)/2;
      const rowHeight=Math.max(...photos.map(item=>imageSize(getPhotoSrc(item),cellWidth,photoHeight).height));
      const captionBlocks=photos.map((item,col)=>wrapped(getPhotoCaption(item,index+col),cellWidth,8.5));
      const maxCaptionLines=Math.max(...captionBlocks.map(lines=>lines.length),1);
      const captionHeight=maxCaptionLines*4.2+6;
      ensure(rowHeight+captionHeight+4);
      for(let column=0;column<photos.length;column++){
        const x=left+column*(cellWidth+10);
        const src=getPhotoSrc(photos[column]);
        if(src)image(src,x,y,cellWidth,photoHeight);
        font(8.5,false,muted);
        captionBlocks[column].forEach((line,lineIdx)=>{
          pdf.text(line,x,y+rowHeight+5+(lineIdx*4.2));
        });
      }
      y+=rowHeight+captionHeight+4;
    }
  }
  const acceptance=acceptanceStatus(acceptanceSource);
  if(acceptance.kind!=='unsigned'){
    const evidence=[acceptance.message,...(acceptance.kind==='accepted'?[quote.clientAcceptance.consentText,'Referencia SHA-256: '+quote.clientAcceptance.sha256,'Registro local, sin verificación de identidad ni certificación jurídica.']:[])];
    const evidenceHeight=8+evidence.reduce((sum,value)=>sum+wrapped(value,width,9.5).length*leading+2,0);
    if(evidenceHeight<100)ensure(evidenceHeight+30);
    paragraph('Aceptación',{bold:true,gap:2});
    for(const value of evidence)paragraph(value,{size:9.5,color:muted,gap:2});
  }
  const signatures=[
    {source:quote.signatureIssuer,name:issuer.name,label:'Emisor'},
    {source:acceptance.signature?quote.signatureClient:'',name:quote.clientName,label:acceptance.kind==='legacy'?'Firma histórica, sin versión verificada':acceptance.signature?'Aceptación del cliente':'Firma del cliente en papel'}
  ].filter(entry=>entry.source||quote.requestAcceptance);
  if(signatures.length){
    const cellWidth=(width-16)/2;
    const signatureHeight=signatures.some(entry=>entry.source)?20:16;
    const nameHeight=Math.max(...signatures.map(entry=>wrapped(entry.name||'',cellWidth,9.5,true).length*leading));
    const labelHeight=Math.max(...signatures.map(entry=>wrapped(entry.label,cellWidth,9).length*leading));
    ensure(signatureHeight+8+nameHeight+labelHeight);y+=3;
    for(const [index,entry]of signatures.entries()){
      const x=left+index*(cellWidth+16);
      if(entry.source)image(entry.source,x,y,cellWidth,signatureHeight);
      else{pdf.setDrawColor(...line);pdf.line(x,y+signatureHeight,x+cellWidth,y+signatureHeight);}
      const names=wrapped(entry.name||'',cellWidth,9.5,true),labels=wrapped(entry.label,cellWidth,9);
      font(9.5,true);pdf.text(names,x,y+signatureHeight+5);
      font(9,false,muted);pdf.text(labels,x,y+signatureHeight+5+nameHeight);
    }
    y+=signatureHeight+11+nameHeight+labelHeight;
  }

  const pages=pdf.getNumberOfPages();
  for(let page=1;page<=pages;page++){
    pdf.setPage(page);pdf.setDrawColor(...line);pdf.setLineWidth(.25);pdf.line(left,282,right,282);font(9,false,muted);
    pdf.text((folio.length>32?'Folio pendiente de corregir':folio||'Borrador sin folio')+(!ready?' · Borrador':preliminary?' · Sujeto a inspección':''),left,288);
    pdf.text(page+' / '+pages,right,288,{align:'right'});
  }
  pdf.setProperties({title:(preliminary?'Estimación preliminar':'Cotización')+' '+folio,author:issuer.name||'',subject:ready?'Documento comercial':'Borrador incompleto'});
  return pdf;
}

export async function downloadCommercialPdf(quote,company,quotes,filename,qrUrl=null,{returnBlob=false}={}) {
  const prepared=structuredClone(quote);
  prepared.issuerSnapshot=structuredClone(quote.issuerSnapshot || {});
  prepared.issuerSnapshot.logo=await compatibleImage(prepared.issuerSnapshot.logo);
  prepared.photos=await Promise.all((prepared.photos || []).map(async (item) => {
    if (item && typeof item === 'object') {
      const raw = item.dataUrl || item.url || item.src || '';
      const cleanSrc = await compatibleImage(raw);
      return { ...item, dataUrl: cleanSrc, url: cleanSrc, src: cleanSrc };
    }
    return await compatibleImage(item);
  }));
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
  if (returnBlob) {
    return pdf.output('blob');
  }
  await pdf.save(filename,{returnPromise:true});
}