import { quoteTotals } from './quote-totals.js';
import { waterproofIssue } from './waterproofing.js';

export const documentIssuer = quote => quote.issuerSnapshot || {};

export function prepareNewCommercialData(quote, company, quotes = []) {
  if (quotes.some(saved => saved.id === quote.id)) return quote;
  return {
    ...quote,
    issuerSnapshot: quote.issuerSnapshot ?? structuredClone(company || {}),
    folio: quote.folio ?? nextDocumentFolio(quotes),
    date: quote.date ?? new Date().toLocaleDateString('es-MX', {year:'numeric',month:'short',day:'numeric'})
  };
}
export const documentFolio = quote => String(quote.folio || (String(quote.id || '').length <= 24 ? quote.id : '') || '').trim();
const normalized = value => String(value || '').trim().toLocaleUpperCase('es-MX');
const placeholder = value => /^(nombre de tu empresa|cliente no especificado|cliente sin nombre|en sitio)$/i.test(String(value || '').trim());
function validIssueDate(value) {
  const text=String(value || '').trim().toLowerCase().replace(/[.,]/g,'');
  const months={ene:1,enero:1,feb:2,febrero:2,mar:3,marzo:3,abr:4,abril:4,may:5,mayo:5,jun:6,junio:6,jul:7,julio:7,ago:8,agosto:8,sep:9,sept:9,septiembre:9,oct:10,octubre:10,nov:11,noviembre:11,dic:12,diciembre:12};
  const iso=text.match(/^(\d{4})-(\d{2})-(\d{2})$/),local=text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/),spanish=text.match(/^(\d{1,2})\s+(?:de\s+)?([a-z]+)\s+(?:de\s+)?(\d{4})$/);
  const [year,month,day]=iso?[+iso[1],+iso[2],+iso[3]]:local?[+local[3],+local[2],+local[1]]:spanish?[+spanish[3],months[spanish[2]],+spanish[1]]:[];
  return year>=1000 && year<=9999 && month>=1 && month<=12 && day>=1 && day<=new Date(Date.UTC(year,month,0)).getUTCDate();
}

export function nextDocumentFolio(quotes, year = new Date().getFullYear()) {
  const prefix = `COT-${year}-`;
  const used = new Set(quotes.map(q => normalized(documentFolio(q))));
  let sequence = 1;
  while (used.has(`${prefix}${String(sequence).padStart(4, '0')}`)) sequence++;
  return `${prefix}${String(sequence).padStart(4, '0')}`;
}

export function documentReadiness(quote, company, quotes = []) {
  const issuer = documentIssuer(quote, company);
  const missing = [];
  const metadataFields=[];
  const need=(field,message)=>{metadataFields.push(field);missing.push(message);};
  if (!String(issuer.name || '').trim() || placeholder(issuer.name)) need('issuerName','Nombre del negocio emisor');
  if (![issuer.phone,issuer.email].some(value=>String(value || '').trim())) need('issuerContact','Teléfono o correo del negocio');
  if (!String(quote.clientName || '').trim() || placeholder(quote.clientName)) need('clientName','Nombre del cliente');
  const folio = documentFolio(quote);
  if (!folio || folio.length > 32 || !/^[\p{L}\p{N} ._/-]+$/u.test(folio)) need('folio','Folio comercial legible (hasta 32 caracteres)');
  const duplicateFolio=Boolean(folio && quotes.some(q => q.id !== quote.id && normalized(documentFolio(q)) === normalized(folio)));
  if (duplicateFolio) need('folio','Folio distinto al de otras cotizaciones de este dispositivo');
  const folioReserved=Boolean(folio && quotes.some(q=>q.id===quote.id && normalized(documentFolio(q))===normalized(folio)));
  if (!validIssueDate(quote.date)) need('date','Fecha de emisión válida (por ejemplo, 21 nov 2026)');
  if (!/^\d+$/.test(String(quote.validityDays || '')) || Number(quote.validityDays) < 1 || Number(quote.validityDays) > 3650) need('validityDays','Vigencia confirmada en días');
  const metadataComplete=missing.length===0;
  if(!folioReserved) missing.push('Guarda el documento con este folio antes de emitir');
  const present=value=>value!==null && value!==undefined && String(value).trim()!=='';
  const validPrices=Boolean(quote.items?.length && quote.items.every(item=>present(item.quantity) && Number.isFinite(Number(item.quantity)) && Number(item.quantity)>0 && present(item.unitPrice) && Number.isFinite(Number(item.unitPrice)) && Number(item.unitPrice)>=0));
  if (!validPrices || quote.items.some(item=>!String(item.description || '').trim())) missing.push('Conceptos, cantidades y precios válidos');
  const totals=quoteTotals(quote);
  const legacyAdjustmentsValid=quote.waterproof || [quote.discount,quote.advancePercent].every(value=>!present(value) || (Number.isFinite(Number(value)) && Number(value)>=0 && Number(value)<=100));
  const financialValid=validPrices && Boolean(legacyAdjustmentsValid) && !totals.invalid && ['grossSubtotal','discountVal','netSubtotal','ivaVal','totalVal','advanceVal'].every(key=>Number.isFinite(totals[key]) && Number.isSafeInteger(Math.round(totals[key]*100)));
  const financialIssue = waterproofIssue(quote) || totals.invalid || (!financialValid?'Importes pendientes o fuera de rango':'');
  if (financialIssue) missing.push(financialIssue);
  return { ready: missing.length === 0, missing, metadataFields:[...new Set(metadataFields)], preliminary: Boolean(quote.waterproof?.preliminary), folio, issuer, duplicateFolio, folioReserved, financialValid, metadataComplete };
}

export function commercialDocumentData(quote, company, quotes = []) {
  const status=documentReadiness(quote,company,quotes);
  const terms=quote.waterproof ? quote.waterproof.generalTerms : status.issuer.defaultTerms;
  const conditions=[['Alcance del trabajo',quote.scope],['Condiciones comerciales',quote.paymentMilestones],['Exclusiones',quote.exclusions],['Garantía confirmada',quote.warrantyInfo],['Plazo del trabajo',quote.executionDays],['Estado de la azotea',quote.waterproof ? status.preliminary?'Pendiente de inspección. El importe no es definitivo.':'Sin evaluación registrada. Este documento no confirma el estado de la azotea.' : ''],['Nota del trabajo',quote.projectNote],['Términos confirmados',terms]].filter(([,value])=>String(value||'').trim());
  const inclusions=({'materials-labor':'Materiales y mano de obra incluidos.',materials:'Solo materiales. No incluye instalación.',labor:'Solo mano de obra. No incluye materiales.',scope:'Únicamente el alcance definido por el negocio.'})[quote.waterproof?.template?.includes] || '';
  const offering=({'materials-labor':'Materiales y mano de obra',materials:'Suministro de materiales',labor:'Aplicación · Solo mano de obra',scope:'Trabajo según alcance confirmado'})[quote.waterproof?.template?.includes] || '';
  const lines=(quote.items||[]).map(item=>{
    const base=item.waterproofManaged && item.id===`${quote.waterproof?.groupId}:base`;
    return {...item,offering:base?offering:'',offeringNote:base && ['materials','labor'].includes(quote.waterproof?.template?.includes)?inclusions:''};
  });
  return {...status,totals:quoteTotals(quote),conditions,inclusions,lines};
}

export function commercialSummaryRows(quote, totals=quoteTotals(quote)) {
  const rows=[];
  if(totals.taxPercent>0 || totals.discountVal>0)rows.push({key:'subtotal',label:'Subtotal',value:totals.grossSubtotal});
  if(totals.discountVal>0){rows.push({key:'discount',label:`Descuento (${quote.discount}%)`,value:-totals.discountVal});if(totals.taxPercent>0)rows.push({key:'net',label:'Base después del descuento',value:totals.netSubtotal});}
  if(totals.taxPercent>0)rows.push({key:'tax',label:`Impuesto (${totals.taxPercent}%)`,value:totals.ivaVal});
  rows.push({key:'total',label:'Total · MXN',value:totals.totalVal});
  if(Number(String(quote.advancePercent || '').replace(',','.'))>0)rows.push({key:'advance',label:`Anticipo (${quote.advancePercent}%)`,value:totals.advanceVal});
  return rows;
}
