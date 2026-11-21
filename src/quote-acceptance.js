import {commercialDocumentData} from './commercial-document.js';

function stable(value) {
  if (Array.isArray(value)) return value.map(stable);
  if (value && typeof value === 'object') return Object.fromEntries(Object.keys(value).sort().filter(key=>value[key]!==undefined).map(key=>[key,stable(value[key])]));
  return value;
}

export function acceptanceContent(quote) {
  const copy=structuredClone(quote);
  for (const key of ['clientAcceptance','acceptanceHistory','signatureClient','status','requestAcceptance']) delete copy[key];
  if(copy.waterproof)delete copy.waterproof.appliedAt;
  return JSON.stringify(stable(copy));
}

export function acceptanceStatus(quote) {
  const evidence=quote.clientAcceptance;
  if(!evidence)return {kind:quote.signatureClient?'legacy':'unsigned',signature:quote.signatureClient||'',message:quote.signatureClient?'Firma histórica sin evidencia de aceptación vinculada.':'Sin aceptación registrada.'};
  const date=new Date(evidence.acceptedAt);
  const validTime=Number.isFinite(date.getTime()) && date.toISOString()===evidence.acceptedAt;
  const current=evidence.version===1 && evidence.content===acceptanceContent(quote) && evidence.signature===quote.signatureClient && Boolean(evidence.signature) && evidence.consentText===acceptanceConsent(quote) && evidence.preliminary===Boolean(quote.waterproof?.preliminary) && validTime && /^[a-f0-9]{64}$/.test(evidence.sha256||'');
  return current ? {kind:'accepted',signature:quote.signatureClient,message:`Aceptación registrada el ${new Date(evidence.acceptedAt).toLocaleString('es-MX')}.`} : {kind:'changed',signature:'',message:'El documento cambió después de la aceptación. Requiere una nueva revisión y aceptación del cliente.'};
}

export const acceptanceConsent = quote => quote.waterproof?.preliminary
  ? 'He revisado esta estimación preliminar y sus condiciones. Entiendo que requiere inspección y que el importe no es definitivo. Registro mi conformidad únicamente con este documento preliminar.'
  : 'He revisado esta cotización, sus importes, alcance, exclusiones y condiciones. Acepto este documento y confirmo que esta firma es mía.';

export const documentWorkflowStatus = quote => acceptanceStatus(quote).kind==='changed' && quote.status==='Aprobado' ? 'Borrador' : quote.status||'Borrador';

export async function recordAcceptance(quote,signature,consent) {
  if(consent!==acceptanceConsent(quote) || !signature?.startsWith('data:image/png;base64,'))throw new Error('Firma y consentimiento explícito requeridos.');
  const content=acceptanceContent(quote);
  const digest=await globalThis.crypto.subtle.digest('SHA-256',new TextEncoder().encode(content));
  return {version:1,content,sha256:Array.from(new Uint8Array(digest),byte=>byte.toString(16).padStart(2,'0')).join(''),acceptedAt:new Date().toISOString(),consentText:consent,signature,preliminary:Boolean(quote.waterproof?.preliminary)};
}

export function applyAcceptance(quote,signature,evidence) {
  const history=[...(quote.acceptanceHistory||[])];
  if(quote.clientAcceptance && !history.some(record=>record.acceptedAt===quote.clientAcceptance.acceptedAt && record.sha256===quote.clientAcceptance.sha256 && record.signature===quote.clientAcceptance.signature))history.push(structuredClone(quote.clientAcceptance));
  return {...quote,signatureClient:signature,clientAcceptance:evidence,acceptanceHistory:history,status:quote.waterproof?.preliminary?quote.status:'Aprobado'};
}

export function canAcceptDocument(quote,quotes) {
  const saved=quotes.filter(document=>document.id===quote.id);
  return saved.length===1 && commercialDocumentData(quote,{},quotes).ready && acceptanceContent(saved[0])===acceptanceContent(quote);
}
