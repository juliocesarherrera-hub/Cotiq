import React, { useRef, useState } from 'react';
import { readRoof } from './roof-storage.js';
import { money } from './roof-model.js';
import RoofDocument from './RoofDocument.jsx';
import { downloadBlob, generateRoofPdf } from './roof-pdf.js';
import './roof.css';

function PreservedDocument({ quote }) {
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  return <details className="cotiq-preserved-document"><summary>{quote.client || quote.service.name} · {money(quote.calculation.totalCents)}</summary>
    <div className="roof-app cotiq-preserved-paper"><div ref={ref}><RoofDocument quote={quote} /></div></div>
    <button className="cotiq-preserved-download" disabled={busy} onClick={async () => { setBusy(true); setError(''); try { downloadBlob(await generateRoofPdf(ref.current), `Cotiq-${quote.id.slice(0, 8)}.pdf`); } catch { setError('No se pudo generar el PDF. El documento sigue conservado.'); } finally { setBusy(false); } }}>{busy ? 'Preparando PDF…' : 'Descargar PDF conservado'}</button>
    {error && <p role="alert">{error}</p>}
  </details>;
}

export default function PreservedRoofDocuments() {
  const [loaded] = useState(() => { try { return { quotes: readRoof(localStorage).quotes }; } catch { return { quotes: [], error: 'Los documentos especializados no se pudieron leer. Sus datos no se han modificado.' }; } });
  if (!loaded.error && !loaded.quotes.length) return null;
  return <details className="cotiq-preserved"><summary>Documentos de la versión especializada ({loaded.quotes.length})</summary><p>Consulta y descarga sin migrar ni modificar los originales.</p>{loaded.error ? <p role="alert">{loaded.error}</p> : loaded.quotes.map(quote => <PreservedDocument key={quote.id} quote={quote} />)}</details>;
}
