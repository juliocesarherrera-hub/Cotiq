import React, { useEffect, useRef, useState } from 'react';
import { acceptanceConsent } from '../src/quote-acceptance.js';

export default function DemoSignature({ quote, onConfirm, onCancel }) {
  const canvas = useRef(null);
  const paths = useRef([]);
  const stroke = useRef(null);
  const [ink, setInk] = useState(false);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const repaint = () => {
    const node = canvas.current;
    const rect = node.getBoundingClientRect();
    const ratio = Math.min(devicePixelRatio || 1, 3);
    node.width = Math.round(rect.width * ratio);
    node.height = Math.round(rect.height * ratio);
    const ctx = node.getContext('2d');
    ctx.scale(ratio, ratio);
    ctx.lineWidth = 2.3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#173c2b';
    paths.current.forEach(path => {
      ctx.beginPath();
      path.forEach(([x, y], index) => index ? ctx.lineTo(x * rect.width, y * rect.height) : ctx.moveTo(x * rect.width, y * rect.height));
      ctx.stroke();
    });
  };
  useEffect(() => {
    const observer = new ResizeObserver(repaint);
    observer.observe(canvas.current);
    return () => observer.disconnect();
  }, []);
  const point = event => {
    const rect = canvas.current.getBoundingClientRect();
    return [(event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height];
  };
  const start = event => {
    if (busy || !event.isPrimary || event.button > 0) return;
    event.preventDefault();
    canvas.current.setPointerCapture(event.pointerId);
    const path = [point(event)];
    paths.current.push(path);
    stroke.current = { id: event.pointerId, path };
    setConsent(false);
  };
  const move = event => {
    if (stroke.current?.id !== event.pointerId) return;
    event.preventDefault();
    stroke.current.path.push(point(event));
    if (stroke.current.path.length > 2) setInk(true);
    repaint();
  };
  const end = event => {
    if (stroke.current?.id !== event.pointerId) return;
    stroke.current = null;
    if (canvas.current.hasPointerCapture(event.pointerId)) canvas.current.releasePointerCapture(event.pointerId);
  };
  const clear = () => { paths.current = []; stroke.current = null; setInk(false); setConsent(false); setError(''); repaint(); };
  const confirm = async () => {
    if (!ink || !consent || busy || stroke.current) return;
    setBusy(true);
    try { await onConfirm(canvas.current.toDataURL('image/png'), acceptanceConsent(quote)); }
    catch (err) { setError(err.message || 'No se pudo completar la demostración. Conserva el trazo y vuelve a intentar.'); setBusy(false); }
  };
  return <section className="demo-signature" aria-labelledby="demo-signature-title">
    <header><div><h2 id="demo-signature-title">Prueba de firma del cliente</h2><p>{quote.clientName} · {quote.folio}</p></div><button className="secondary-button" type="button" disabled={busy} onClick={onCancel}>Cancelar firma</button></header>
    <p id="demo-signature-help">Dibuja un trazo de prueba con mouse, dedo o lápiz. No uses tu firma real. La prueba no valida identidad ni registra una aceptación comercial.</p>
    <canvas ref={canvas} aria-label="Superficie de firma de demostración" aria-describedby="demo-signature-help" onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={end} />
    <button className="text-button" type="button" disabled={busy} onClick={clear}>Borrar y volver a firmar</button>
    <label className="check-row"><input type="checkbox" disabled={!ink || busy} checked={consent} onChange={event => setConsent(event.target.checked)} /><span>{acceptanceConsent(quote)} <strong>Solo simulo este paso con datos de muestra.</strong></span></label>
    <p className="hint">El dibujo requiere puntero. Puedes revisar, cancelar y descargar el borrador sin dibujar; el resto del recorrido admite teclado.</p>
    {error && <p className="inline-error" role="alert">{error}</p>}
    <button className="primary-button" type="button" disabled={!ink || !consent || busy} onClick={confirm}>{busy ? 'Vinculando muestra…' : 'Confirmar firma de demostración'}</button>
  </section>;
}
