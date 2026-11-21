import React,{useEffect,useRef,useState} from 'react';
import ModalSurface from './ModalSurface.jsx';
import {acceptanceConsent} from './quote-acceptance.js';
import './quote-signature.css';

export default function QuoteSignature({quote,target,onCancel,onConfirm}) {
  const canvas=useRef(null),stroke=useRef(null),paths=useRef([]);
  const [ink,setInk]=useState(false),[consent,setConsent]=useState(false),[saving,setSaving]=useState(false),[error,setError]=useState('');
  const client=target==='client';
  const repaint=()=>{
    const node=canvas.current,rect=node.getBoundingClientRect(),ratio=Math.min(window.devicePixelRatio||1,3);
    node.width=Math.round(rect.width*ratio);node.height=Math.round(rect.height*ratio);
    const ctx=node.getContext('2d');ctx.scale(ratio,ratio);ctx.lineWidth=2.3;ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#173c2b';
    for(const path of paths.current){ctx.beginPath();path.forEach(([x,y],index)=>index?ctx.lineTo(x*rect.width,y*rect.height):ctx.moveTo(x*rect.width,y*rect.height));ctx.stroke();}
  };
  useEffect(()=>{const observer=new ResizeObserver(repaint);observer.observe(canvas.current);repaint();return()=>observer.disconnect();},[]);
  const point=e=>{const rect=canvas.current.getBoundingClientRect();return [(e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height];};
  const start=e=>{if(saving||!e.isPrimary||e.button>0)return;e.preventDefault();canvas.current.setPointerCapture(e.pointerId);const p=point(e);stroke.current={id:e.pointerId,path:[p]};paths.current.push(stroke.current.path);setConsent(false);};
  const move=e=>{if(stroke.current?.id!==e.pointerId)return;e.preventDefault();for(const sample of e.nativeEvent.getCoalescedEvents?.() || [e])stroke.current.path.push(point(sample));if(stroke.current.path.length>2)setInk(true);repaint();};
  const end=e=>{if(stroke.current?.id!==e.pointerId)return;stroke.current=null;if(canvas.current.hasPointerCapture(e.pointerId))canvas.current.releasePointerCapture(e.pointerId);};
  const clear=()=>{paths.current=[];stroke.current=null;setInk(false);setConsent(false);setError('');repaint();};
  const signatureImage=()=>{
    const node=canvas.current,points=paths.current.filter(path=>path.length>=2).flat(),padding=16;
    const bounds=points.reduce((box,[x,y])=>[Math.min(box[0],x),Math.min(box[1],y),Math.max(box[2],x),Math.max(box[3],y)],[1,1,0,0]);
    const left=Math.max(0,Math.floor(bounds[0]*node.width)-padding),top=Math.max(0,Math.floor(bounds[1]*node.height)-padding);
    const right=Math.min(node.width,Math.ceil(bounds[2]*node.width)+padding),bottom=Math.min(node.height,Math.ceil(bounds[3]*node.height)+padding);
    const image=document.createElement('canvas');image.width=right-left;image.height=bottom-top;
    image.getContext('2d').drawImage(node,left,top,image.width,image.height,0,0,image.width,image.height);
    return image.toDataURL('image/png');
  };
  const confirm=async()=>{if(!ink || (client&&!consent)||saving)return;setSaving(true);setError('');try{await onConfirm(signatureImage(),client?acceptanceConsent(quote):'');}catch(err){setError(err.message||'No se pudo registrar. Mantén la firma y vuelve a intentar.');setSaving(false);}};
  return <div className="cotiq-signature-backdrop"><ModalSurface labelledBy="signature-title" onClose={()=>{if(!saving)onCancel();}} className="cotiq-signature-panel">
    <header><div><h2 id="signature-title">{client?'Firma y aceptación del cliente':'Firma del emisor'}</h2><p>{quote.clientName && client?quote.clientName:'Firma del negocio'} · {quote.folio || quote.id}</p></div><button type="button" disabled={saving} onClick={onCancel}>Cancelar</button></header>
    <p>{client?'El cliente debe firmar personalmente después de revisar el documento.':'Esta firma identifica al emisor; no representa la aceptación del cliente.'}</p>
    <canvas ref={canvas} aria-label={client?'Superficie de firma del cliente':'Superficie de firma del emisor'} onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={end} />
    <p className="cotiq-signature-hint">Firma con dedo, mouse o lápiz. Puedes borrar y repetir.</p>
    {client && <label className="cotiq-signature-consent"><input type="checkbox" checked={consent} disabled={!ink||saving} onChange={e=>setConsent(e.target.checked)} />{acceptanceConsent(quote)}</label>}
    {client && <p className="cotiq-signature-hint">Registro local con hora de este dispositivo. No verifica identidad ni garantiza validez jurídica.</p>}
    {error && <p role="alert">{error}</p>}
    <footer><button type="button" disabled={saving} onClick={clear}>Borrar y volver a firmar</button><button className="cotiq-primary" type="button" disabled={!ink||(client&&!consent)||saving} onClick={confirm}>{saving?'Registrando…':client?'Confirmar firma y aceptación':'Guardar Firma'}</button></footer>
  </ModalSurface></div>;
}
