import React, { useEffect, useRef, useState } from 'react';
import { calculate, createRoofQuote, money, scaledDecimal } from './roof-model.js';
import { readRoof, writeRoof } from './roof-storage.js';
import { downloadBlob, generateRoofPdf } from './roof-pdf.js';
import ServiceForm from './ServiceForm.jsx';
import RoofDocument from './RoofDocument.jsx';
import BackupPanel from './BackupPanel.jsx';
import './roof.css';

export default function RoofApp() {
  const [loaded] = useState(() => { try { return { data: readRoof(localStorage), error: '' }; } catch { return { data: { version: 1, services: [], quotes: [] }, error: 'No se pudieron leer los datos locales. No se sobrescribirán. Exporta un respaldo y revisa el almacenamiento.' }; } });
  const [data, setData] = useState(loaded.data);
  const [page, setPage] = useState('quote');
  const [step, setStep] = useState(1);
  const [service, setService] = useState(null);
  const [editing, setEditing] = useState(null);
  const [formDirty, setFormDirty] = useState(false);
  const [area, setArea] = useState('');
  const [extras, setExtras] = useState({});
  const [details, setDetails] = useState({ client: '', location: '', notes: '', preliminary: false, issuer: { name: '', phone: '' } });
  const [quote, setQuote] = useState(null);
  const [savedId, setSavedId] = useState(null);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [pdf, setPdf] = useState(null);
  const documentRef = useRef(null);
  const headingRef = useRef(null);
  const dirty = formDirty || Boolean(service && !savedId);
  useEffect(() => {
    const warn = e => { if (dirty || busy) { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty, busy]);
  useEffect(() => { headingRef.current?.focus(); }, [page, step]);
  let calculation = null, calculationError = '';
  if (service) { try { calculation = calculate(service, area, extras); } catch (err) { calculationError = err.message; } }
  const persist = next => {
    if (loaded.error) { setError(loaded.error); return false; }
    try { writeRoof(localStorage, next, data); setData(next); setError(''); return true; }
    catch (err) { setError(`No se pudo guardar. ${err.message} Comprueba si el almacenamiento está lleno o bloqueado, o si los datos cambiaron en otra pestaña. Exporta un respaldo antes de recargar.`); return false; }
  };
  const navigate = next => {
    if (busy || next === page) return;
    if (dirty && !window.confirm('Hay cambios sin guardar. ¿Salir de este flujo?')) return;
    if (dirty) { setService(null); setQuote(null); setStep(1); }
    setFormDirty(false);
    setPage(next); setError(''); setStatus('');
  };
  const selectService = selected => {
    setDetails(current => ({ client: '', location: '', notes: '', preliminary: false, issuer: current.issuer }));
    setService(structuredClone(selected)); setArea(''); setExtras({}); setQuote(null); setSavedId(null); setPdf(null); setError(''); setStatus(''); setStep(2);
  };
  const review = e => {
    e.preventDefault();
    try { setQuote(createRoofQuote(service, area, extras, details)); setPdf(null); setSavedId(null); setStep(3); setError(''); }
    catch (err) { setError(err.message); }
  };
  const save = () => {
    if (persist({ ...data, quotes: [quote, ...data.quotes.filter(q => q.id !== quote.id)] })) { setSavedId(quote.id); setStatus('Cotización guardada y verificada en este navegador.'); }
  };
  const makePdf = async () => {
    setBusy(true); setError(''); setStatus('Preparando PDF…');
    try {
      const blob = await generateRoofPdf(documentRef.current);
      const file = new File([blob], `Cotia-${quote.id.slice(0, 8)}.pdf`, { type: 'application/pdf' });
      setPdf(file); downloadBlob(file, file.name); setStatus('PDF generado. Ya puedes compartirlo o adjuntarlo manualmente.');
    } catch { setError('No se pudo generar el PDF. Tu cotización sigue disponible; vuelve a intentar.'); setStatus(''); }
    finally { setBusy(false); }
  };
  const share = async () => {
    setError('');
    try {
      if (navigator.canShare?.({ files: [pdf] })) { await navigator.share({ files: [pdf], title: 'Cotización Cotia' }); setStatus('Documento entregado al menú de compartir. La entrega al cliente depende de la aplicación elegida.'); }
      else { downloadBlob(pdf, pdf.name); setStatus('Adjuntar archivos no está disponible en este navegador. Descargamos el PDF: abre WhatsApp y adjúntalo manualmente.'); }
    } catch (err) { if (err.name !== 'AbortError') setError('No se pudo compartir. Descarga el PDF y adjúntalo manualmente.'); }
  };
  const whatsappText = quote ? `${quote.preliminary ? 'Estimación preliminar; requiere inspección. ' : ''}${quote.service.name}\nSuperficie: ${quote.calculation.area} m²\nTotal: ${money(quote.calculation.totalCents)} MXN\nVigencia: ${quote.service.validityDays} días.\nConsulta el PDF adjunto para ver alcance y condiciones.` : '';
  return <div className="roof-app"><a className="roof-skip" href="#roof-main">Ir al contenido</a>
    <header className="roof-header"><a href="/" className="roof-brand" aria-label="Cotia, inicio" onClick={e => { e.preventDefault(); navigate('quote'); }}>cotiq<span>Impermeabilización residencial</span></a><a className="roof-legacy" href="?classic=1" onClick={e => { if (busy || (dirty && !window.confirm('Hay cambios sin guardar. ¿Abrir el editor anterior?'))) e.preventDefault(); }}>Editor anterior</a></header>
    <nav className="roof-nav" aria-label="Principal">{[['quote', 'Cotizar'], ['history', 'Guardadas'], ['services', 'Mis servicios'], ['backup', 'Respaldo']].map(([id, title]) => <button key={id} disabled={busy} onClick={() => navigate(id)} aria-current={page === id ? 'page' : undefined}>{title}</button>)}</nav>
    <main id="roof-main" className="roof-main"><div ref={headingRef} tabIndex={-1} className="roof-focus-anchor" />
      {loaded.error && <p className="roof-error" role="alert">{loaded.error}</p>}
      {error && <p className="roof-error" role="alert">{error}</p>}
      <p className="roof-status" role="status" aria-live="polite">{status}</p>
      {page === 'backup' && <BackupPanel />}
      {page === 'service-form' && <ServiceForm initial={editing} onDirty={() => setFormDirty(true)} onCancel={() => navigate('services')} onSave={item => {
        if (persist({ ...data, services: [...data.services.filter(s => s.id !== item.id), item] })) { setFormDirty(false); setPage('services'); setStatus('Servicio guardado. Las cotizaciones anteriores conservan sus tarifas.'); }
      }} />}
      {page === 'services' && <section><div className="roof-section-heading"><div><h1>Mis servicios</h1><p>Tus tarifas. Tus condiciones. Siempre a mano.</p></div><button className="roof-primary" onClick={() => { setEditing(null); setPage('service-form'); }}>Agregar servicio</button></div>
        {data.services.length === 0 && <div className="roof-empty"><h2>Empieza con lo que ya haces</h2><p>Configura tu primer servicio de impermeabilización. No agregamos precios ni garantías de ejemplo.</p></div>}
        <div className="roof-service-list">{data.services.map(s => <div className="roof-service-row" key={s.id}><div><h2>{s.name}</h2><p>{s.system}</p><strong>{money(scaledDecimal(s.price))} / m²</strong></div><button onClick={() => { setEditing(s); setPage('service-form'); }}>Editar servicio</button></div>)}</div>
      </section>}
      {page === 'history' && <section><h1>Cotizaciones guardadas</h1><p>Documentos de este navegador. Las tarifas quedan conservadas en cada cotización.</p>
        {data.quotes.length === 0 && <div className="roof-empty"><h2>Aquí estará tu próxima cotización</h2><p>Los documentos anteriores siguen en el editor anterior.</p><button onClick={() => { setPage('quote'); setStep(1); }}>Crear cotización</button></div>}
        {data.quotes.map(q => <button className="roof-history-row" key={q.id} onClick={() => { setQuote(q); setService(null); setSavedId(q.id); setPdf(null); setPage('quote'); setStep(3); }}><span><strong>{q.client || q.service.name}</strong><small>{new Date(q.createdAt).toLocaleDateString('es-MX')} · {q.calculation.area} m²{q.preliminary ? ' · Preliminar' : ''}</small></span><strong>{money(q.calculation.totalCents)}</strong></button>)}
        <p className="roof-note"><a href="?classic=1">Consultar cotizaciones del editor anterior</a>. No hemos cambiado sus datos ni asignado propietarios.</p>
      </section>}
      {page === 'quote' && <>
        <ol className="roof-steps" aria-label="Progreso">{['Servicio', 'Superficie', 'Revisión'].map((title, i) => <li key={title} aria-current={step === i + 1 ? 'step' : undefined}><span>{i + 1}</span>{title}</li>)}</ol>
        {step === 1 && <section className="roof-start"><div className="roof-intro"><p className="roof-context">Azoteas residenciales · Querétaro</p><h1>Una buena cotización<br />empieza por lo esencial.</h1><p>Elige tu servicio, indica los metros y prepara el documento.</p></div>
          {data.services.length === 0 ? <div className="roof-onboarding"><h2>Primero, tus tarifas.</h2><p>Configura un servicio con los precios y condiciones reales de tu negocio. Después solo tendrás que indicar la superficie.</p><button className="roof-primary" onClick={() => { setEditing(null); setPage('service-form'); }}>Configurar mi primer servicio</button><button className="roof-link" onClick={() => setPage('backup')}>Respaldar datos anteriores</button></div> : <div className="roof-service-list">{[...data.services].sort((a, b) => Number(b.frequent) - Number(a.frequent)).map(s => <button className="roof-service-choice" key={s.id} onClick={() => selectService(s)}><span><strong>{s.name}</strong><small>{s.system}</small></span><span>{money(scaledDecimal(s.price))}<small>por m²</small></span></button>)}</div>}
          <p className="roof-local-note">Tu trabajo se guarda en este navegador. <button className="roof-link" onClick={() => setPage('backup')}>Exportar respaldo</button></p>
        </section>}
        {step === 2 && service && <form onSubmit={review} className="roof-measure"><button className="roof-link" type="button" onClick={() => setStep(1)}>Cambiar servicio</button><p className="roof-context">{service.name}</p><h1>¿Cuántos metros vamos a cubrir?</h1>
          <label className="roof-area-label" htmlFor="roof-area">Superficie de la azotea<div className="roof-area"><input id="roof-area" autoFocus required inputMode="decimal" autoComplete="off" placeholder="0" value={area} onChange={e => setArea(e.target.value)} aria-describedby="area-help" /><span>m²</span></div></label>
          <p id="area-help" className="roof-muted">{money(scaledDecimal(service.price))} por m² · Usa la superficie medida.</p>
          {service.extras.length > 0 && <details><summary>Agregar trabajos adicionales</summary>{service.extras.map(extra => <div className="roof-extra" key={extra.id}><label className="roof-check"><input type="checkbox" checked={Object.hasOwn(extras, extra.id)} onChange={e => setExtras(current => { const next = { ...current }; if (e.target.checked) next[extra.id] = '1'; else delete next[extra.id]; return next; })} />{extra.name} · {money(scaledDecimal(extra.price))} / {extra.unit}</label>{extra.unit === 'unidad' && Object.hasOwn(extras, extra.id) && <label>Cantidad<input inputMode="decimal" required value={extras[extra.id]} onChange={e => setExtras({ ...extras, [extra.id]: e.target.value })} /></label>}</div>)}</details>}
          <details><summary>Cliente y datos del negocio</summary><div className="roof-fields">{[['client', 'Cliente'], ['location', 'Ubicación del trabajo']].map(([key, title]) => <label key={key}>{title}<input value={details[key]} onChange={e => setDetails({ ...details, [key]: e.target.value })} /></label>)}<label>Nombre del negocio<input value={details.issuer.name} onChange={e => setDetails({ ...details, issuer: { ...details.issuer, name: e.target.value } })} /></label><label>Teléfono del negocio<input type="tel" autoComplete="tel" value={details.issuer.phone} onChange={e => setDetails({ ...details, issuer: { ...details.issuer, phone: e.target.value } })} /></label></div></details>
          <label className="roof-check"><input type="checkbox" checked={details.preliminary} onChange={e => setDetails({ ...details, preliminary: e.target.checked })} />Hay daños o condiciones por revisar. Requiere inspección.</label>
          {details.preliminary && <p className="roof-warning">El documento se identificará como estimación preliminar.</p>}
          <label>Observaciones opcionales<textarea rows={2} value={details.notes} onChange={e => setDetails({ ...details, notes: e.target.value })} /></label>
          <div className="roof-bottom"><div><span>Total estimado MXN</span><strong aria-live="polite">{calculation ? money(calculation.totalCents) : 'Sin calcular'}</strong>{area && calculationError && <small className="roof-error">{calculationError}</small>}</div><button type="submit" className="roof-primary" disabled={!calculation}>Revisar cotización</button></div>
        </form>}
        {step === 3 && quote && <section className="roof-review"><div className="roof-section-heading"><div><h1>Lista para revisar.</h1><p>Comprueba alcance y condiciones antes de enviarla.</p></div>{service && <button disabled={busy} onClick={() => { setStep(2); setSavedId(null); setPdf(null); }}>Modificar</button>}</div>
          <div ref={documentRef}><RoofDocument quote={quote} /></div>
          <div className="roof-actions roof-review-actions"><button className="roof-primary" onClick={save} disabled={busy || savedId === quote.id || Boolean(loaded.error)}>{savedId === quote.id ? 'Guardada en este navegador' : 'Guardar cotización'}</button><button disabled={busy} onClick={makePdf}>{busy ? 'Generando PDF…' : 'Descargar PDF'}</button>{pdf && <button onClick={share}>Compartir PDF</button>}<a className="roof-button" target="_blank" rel="noopener noreferrer" href={`https://wa.me/?text=${encodeURIComponent(whatsappText)}`}>Abrir mensaje en WhatsApp</a></div>
          <p className="roof-note">WhatsApp abre un mensaje. Adjunta el PDF descargado para incluir todas las condiciones. No se crea ningún enlace público.</p>
          <button className="roof-link" disabled={busy} onClick={() => { if (dirty && !window.confirm('La cotización no está guardada. ¿Comenzar otra?')) return; setDetails(current => ({ client: '', location: '', notes: '', preliminary: false, issuer: current.issuer })); setStep(1); setService(null); setQuote(null); setSavedId(null); setStatus(''); }}>Crear otra cotización</button>
        </section>}
      </>}
    </main><footer className="roof-footer">Cotia · Trabajo claro, desde el primer metro.<a href="/legal">Privacidad y términos</a></footer>
  </div>;
}
