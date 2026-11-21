import React from 'react';
import { Check } from 'lucide-react';
import DemoSignature from './DemoSignature.jsx';

export default function ClientPreview({ quote, data, paper, acceptance, calculationError, savedExact, validityPending, signatureOpen, setSignatureOpen, saveDemo, confirmDemoSignature, pdfBusy, pdf, back, feedback }) {
  const incomplete = !data.metadataComplete || Boolean(calculationError) || validityPending;
  const labels = {clientName: 'nombre del cliente', issuerName: 'nombre del negocio', issuerContact: 'contacto del negocio', folio: 'folio comercial', date: 'fecha de emisión', validityDays: 'vigencia confirmada'};
  const previousSignatures = (quote.acceptanceHistory || []).length + (acceptance.kind === 'changed' ? 1 : 0);
  return <>
    <div className="page-heading"><div><h1>Revisión del cliente</h1><p>Demostración de aceptación · no uses una firma real.</p></div>{back}</div>
    <div className="client-document">
      {paper()}
      <section className="acceptance-demo">
        <h2>Revisa el presupuesto y sus condiciones</h2>
        <p>{quote.waterproof?.preliminary
          ? 'Esta estimación requiere inspección. Firmarla no convierte su importe en definitivo.'
          : 'Comprueba conceptos, alcance, exclusiones e importe antes de probar la firma.'}</p>
        {feedback}
        {!data.metadataComplete && <p className="inline-warning">Faltan datos: {data.metadataFields.map(field => labels[field] || field).join(', ')}. Puedes volver al editor y completar la muestra.</p>}
        {calculationError && <p className="inline-error">{calculationError}</p>}
        {acceptance.kind === 'changed' && <p className="inline-warning" role="status">El documento cambió. La firma anterior se conserva como evidencia de muestra, pero ya no acepta esta versión.</p>}
        {acceptance.kind === 'accepted'
          ? <div className="demo-accepted" role="status"><Check size={22} aria-hidden="true" /><div><strong>Recorrido de firma completado</strong><p>Solo en esta pestaña. No se registró una aceptación real.</p></div></div>
          : !savedExact
            ? <><p>Conserva primero esta versión en la memoria de la demostración para vincular el trazo al contenido exacto.</p><button className="primary-button" type="button" disabled={incomplete} onClick={saveDemo}>Guardar muestra para probar la firma</button></>
            : !signatureOpen
              ? <><p>La versión de muestra está lista para que pruebes la interacción.</p><button className="primary-button" type="button" disabled={incomplete} onClick={() => setSignatureOpen(true)}>Probar firma del cliente</button></>
              : null}
        {signatureOpen && savedExact && <DemoSignature quote={quote} onConfirm={confirmDemoSignature} onCancel={() => setSignatureOpen(false)} />}
        {previousSignatures > 0 && <p className="hint">Firmas de prueba anteriores conservadas en memoria: {previousSignatures}.</p>}
        <button className="secondary-button" type="button" disabled={pdfBusy || Boolean(calculationError) || validityPending} onClick={pdf}>{pdfBusy ? 'Preparando PDF…' : 'Descargar PDF de muestra'}</button>
        <small>Sin portal público, verificación de identidad ni aceptación jurídica. Recargar elimina los datos de la demostración.</small>
      </section>
    </div>
  </>;
}
