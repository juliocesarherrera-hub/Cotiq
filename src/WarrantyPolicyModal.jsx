import React, { useState, useMemo } from 'react';
import { Award, ShieldCheck, Calendar, FileText, Send, Check, AlertTriangle, X } from 'lucide-react';
import { documentFolio, documentIssuer } from './commercial-document.js';
import { detectQuoteAreaAndSystem } from './quote-differentiators-pro.js';
import {
  detectWarrantyYears,
  calculateExpirationDate,
  formatSpanishDate,
  buildWarrantyVerificationCode,
  generateWarrantyPdf
} from './warranty-pdf.js';

export default function WarrantyPolicyModal({ quote, company, onSaveWarranty, onNotify }) {
  const detected = useMemo(() => detectQuoteAreaAndSystem(quote), [quote]);
  const issuer = useMemo(() => documentIssuer(quote, company), [quote, company]);
  const quoteFolio = documentFolio(quote) || 'BORRADOR';
  const existing = quote?.warrantyPolicy || {};

  const [years, setYears] = useState(() => String(detectWarrantyYears(quote)));
  const [startDate, setStartDate] = useState(() => existing.startDate || new Date().toISOString().slice(0, 10));
  const [clientName, setClientName] = useState(() => existing.clientName || quote?.clientName || '');
  const [projectLocation, setProjectLocation] = useState(() => existing.projectLocation || quote?.projectLocation || '');
  const [systemLabel, setSystemLabel] = useState(() => existing.systemLabel || detected.systemLabel || '');
  const [area, setArea] = useState(() => String(existing.area || detected.area || ''));
  const [notes, setNotes] = useState(() => existing.notes || '');
  const [isGenerating, setIsGenerating] = useState(false);

  const endDate = useMemo(() => calculateExpirationDate(startDate, Number(years) || 1), [startDate, years]);
  const verificationCode = useMemo(
    () => buildWarrantyVerificationCode(quote, { startDate, years: Number(years) || 1, area: Number(area) || 0 }),
    [quote, startDate, years, area]
  );

  const buildPolicyPayload = (markApproved = false) => ({
    ...quote,
    status: markApproved ? 'Aprobado' : quote?.status,
    warrantyPolicy: {
      policyFolio: `POL-${quoteFolio}`,
      years: Math.max(1, Number(years) || 1),
      startDate,
      endDate,
      clientName: clientName.trim(),
      projectLocation: projectLocation.trim(),
      systemLabel: systemLabel.trim(),
      area: Number(area) || 0,
      notes: notes.trim(),
      verificationCode,
      issuedAt: existing.issuedAt || new Date().toISOString()
    }
  });

  const handleSaveOnly = (markApproved = false) => {
    const updated = buildPolicyPayload(markApproved);
    onSaveWarranty?.(updated);
    onNotify?.(
      markApproved
        ? `Cotización aprobada y Póliza POL-${quoteFolio} guardada.`
        : `Datos de Póliza POL-${quoteFolio} guardados en el expediente.`,
      'success'
    );
  };

  const handleDownloadPdf = async () => {
    if (isGenerating) return;
    setIsGenerating(true);
    try {
      const updated = buildPolicyPayload(false);
      onSaveWarranty?.(updated);
      const res = await generateWarrantyPdf(updated, company, updated.warrantyPolicy);
      onNotify?.(`Póliza ${res.policyFolio} descargada en PDF.`, 'success');
    } catch (error) {
      console.error('Error al generar poliza PDF:', error);
      onNotify?.('No se pudo generar el PDF de la póliza. Intenta de nuevo.', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleShareWhatsApp = async () => {
    if (isGenerating) return;
    setIsGenerating(true);
    try {
      const updated = buildPolicyPayload(false);
      onSaveWarranty?.(updated);
      const { blob, filename, policyFolio } = await generateWarrantyPdf(
        updated,
        company,
        updated.warrantyPolicy,
        { returnBlob: true }
      );

      const message =
        `Estimado(a) *${clientName || 'Cliente'}*,\n\n` +
        `Adjuntamos su *Póliza de Garantía Digital (${policyFolio})* emitida por *${issuer.name || 'nuestro equipo'}* correspondiente a los trabajos de impermeabilización realizados.\n\n` +
        `• *Sistema:* ${systemLabel}${Number(area) > 0 ? ` (${area} m²)` : ''}\n` +
        `• *Vigencia:* ${years} ${Number(years) === 1 ? 'año' : 'años'} (hasta el *${formatSpanishDate(endDate)}*)\n` +
        `• *Código de verificación:* ${verificationCode}\n\n` +
        `Le recomendamos realizar limpieza preventiva de bajantes pluviales cada 6 meses para conservar su cobertura activa.`;

      const file = new File([blob], filename, { type: 'application/pdf' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `Póliza de Garantía ${policyFolio}`,
          text: message,
          files: [file]
        });
        return;
      }

      const urlObj = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = urlObj;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(urlObj), 10000);

      const cleanPhone = (quote?.clientPhone || '').replace(/\D/g, '');
      const waUrl = cleanPhone
        ? `https://api.whatsapp.com/send?phone=52${cleanPhone}&text=${encodeURIComponent(message)}`
        : `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');
      onNotify?.(`Póliza "${filename}" descargada. Adjúntala en el chat de WhatsApp.`, 'success');
    } catch (error) {
      if (error?.name !== 'AbortError') {
        onNotify?.('No se pudo compartir la póliza automáticamente.', 'error');
      }
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div
      style={{
        backgroundColor: '#ffffff',
        color: '#20352a',
        borderRadius: '16px',
        padding: '18px',
        border: '1px solid #c7d8cd'
      }}
      className="space-y-4 text-xs cotiq-warranty-panel"
    >
      <style>{`
        .cotiq-warranty-panel input::placeholder,
        .cotiq-warranty-panel textarea::placeholder {
          color: #708879 !important;
          opacity: 1 !important;
          font-weight: 400 !important;
        }
      `}</style>

      <div
        style={{
          backgroundColor: '#edf6f0',
          border: '1px solid #b9d8c4',
          borderRadius: '12px',
          padding: '14px'
        }}
        className="flex flex-wrap items-center justify-between gap-3"
      >
        <div>
          <div className="flex items-center gap-2">
            <Award size={18} color="#087348" />
            <span style={{ color: '#087348', fontWeight: 800, fontSize: '14px' }}>
              Certificado POL-{quoteFolio}
            </span>
          </div>
          <p style={{ color: '#405349', marginTop: '4px', fontSize: '12px' }}>
            Respalda la entrega de tu obra con vigencia calculada, plan de mantenimiento semestral y código de verificación digital.
          </p>
        </div>

        <div style={{ textAlign: 'right' }}>
          <span style={{ display: 'block', fontSize: '10px', color: '#52665e', fontWeight: 700 }}>
            CÓDIGO DIGITAL
          </span>
          <span style={{ fontFamily: 'monospace', fontWeight: 800, fontSize: '12px', color: '#087348' }}>
            {verificationCode}
          </span>
        </div>
      </div>

      {quote?.status !== 'Aprobado' && (
        <div
          style={{
            backgroundColor: '#fff7e5',
            border: '1px solid #e4d2a6',
            borderRadius: '12px',
            padding: '12px',
            color: '#68420b'
          }}
          className="flex flex-wrap items-center justify-between gap-2"
        >
          <span className="flex items-center gap-1.5 font-semibold">
            <AlertTriangle size={15} /> Esta cotización aún figura como "{quote?.status || 'Borrador'}".
          </span>
          <button
            type="button"
            onClick={() => handleSaveOnly(true)}
            style={{
              backgroundColor: '#087348',
              color: '#ffffff',
              borderRadius: '8px',
              padding: '6px 12px',
              fontWeight: 700,
              fontSize: '11px',
              cursor: 'pointer'
            }}
          >
            Marcar como Aprobada y activar póliza
          </button>
        </div>
      )}

      <div>
        <span style={{ display: 'block', fontWeight: 700, color: '#173c2b', marginBottom: '6px' }}>
          Duración de la garantía
        </span>
        <div className="flex flex-wrap gap-2">
          {['2', '3', '5', '8', '10'].map((yr) => {
            const active = years === yr;
            return (
              <button
                key={yr}
                type="button"
                onClick={() => setYears(yr)}
                style={{
                  backgroundColor: active ? '#087348' : '#f3f6f4',
                  color: active ? '#ffffff' : '#20352a',
                  border: active ? '1px solid #087348' : '1px solid #c7d8cd',
                  borderRadius: '10px',
                  padding: '7px 14px',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                {yr} años
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label className="block">
          <span style={{ display: 'block', fontWeight: 700, color: '#173c2b', marginBottom: '4px' }}>
            Fecha de entrega / inicio
          </span>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            style={{
              width: '100%',
              backgroundColor: '#f3f6f4',
              color: '#20352a',
              border: '1px solid #708879',
              borderRadius: '10px',
              padding: '8px 10px',
              fontWeight: 600
            }}
          />
        </label>

        <div
          style={{
            backgroundColor: '#edf6f0',
            border: '1px solid #c7d8cd',
            borderRadius: '10px',
            padding: '8px 12px'
          }}
          className="flex flex-col justify-center"
        >
          <span style={{ fontSize: '11px', color: '#52665e', fontWeight: 600 }} className="flex items-center gap-1">
            <Calendar size={13} /> Vencimiento automático
          </span>
          <span style={{ fontSize: '13px', fontWeight: 800, color: '#087348', marginTop: '2px' }}>
            {formatSpanishDate(endDate)}
          </span>
        </div>

        <div className="block">
          <div className="flex items-center justify-between mb-1">
            <span style={{ fontWeight: 700, color: '#173c2b' }}>
              Propietario / Cliente
            </span>
            {clientName && (
              <button
                type="button"
                onClick={() => setClientName('')}
                style={{ color: '#52665e', fontSize: '11px', fontWeight: 600, cursor: 'pointer' }}
                className="inline-flex items-center gap-0.5 hover:text-slate-900"
              >
                <X size={12} /> Limpiar
              </button>
            )}
          </div>
          <input
            type="text"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            placeholder="Escribe el nombre completo del propietario"
            style={{
              width: '100%',
              backgroundColor: '#ffffff',
              color: '#20352a',
              border: '1px solid #708879',
              borderRadius: '10px',
              padding: '8px 10px'
            }}
          />
        </div>

        <label className="block">
          <span style={{ display: 'block', fontWeight: 700, color: '#173c2b', marginBottom: '4px' }}>
            Superficie impermeabilizada (m²)
          </span>
          <input
            type="number"
            min="0"
            step="0.5"
            value={area}
            onChange={(e) => setArea(e.target.value)}
            placeholder="Ej. 60"
            style={{
              width: '100%',
              backgroundColor: '#ffffff',
              color: '#20352a',
              border: '1px solid #708879',
              borderRadius: '10px',
              padding: '8px 10px'
            }}
          />
        </label>
      </div>

      <div className="block">
        <div className="flex items-center justify-between mb-1">
          <span style={{ fontWeight: 700, color: '#173c2b' }}>
            Ubicación exacta del inmueble protegido
          </span>
          {projectLocation && (
            <button
              type="button"
              onClick={() => setProjectLocation('')}
              style={{ color: '#52665e', fontSize: '11px', fontWeight: 600, cursor: 'pointer' }}
              className="inline-flex items-center gap-0.5 hover:text-slate-900"
            >
              <X size={12} /> Limpiar
            </button>
          )}
        </div>
        <input
          type="text"
          value={projectLocation}
          onChange={(e) => setProjectLocation(e.target.value)}
          placeholder="Escribe calle, número, colonia y municipio"
          style={{
            width: '100%',
            backgroundColor: '#ffffff',
            color: '#20352a',
            border: '1px solid #708879',
            borderRadius: '10px',
            padding: '8px 10px'
          }}
        />
      </div>

      <div className="block">
        <div className="flex items-center justify-between mb-1">
          <span style={{ fontWeight: 700, color: '#173c2b' }}>
            Sistema impermeabilizante aplicado
          </span>
          {systemLabel && (
            <button
              type="button"
              onClick={() => setSystemLabel('')}
              style={{ color: '#52665e', fontSize: '11px', fontWeight: 600, cursor: 'pointer' }}
              className="inline-flex items-center gap-0.5 hover:text-slate-900"
            >
              <X size={12} /> Limpiar
            </button>
          )}
        </div>
        <input
          type="text"
          value={systemLabel}
          onChange={(e) => setSystemLabel(e.target.value)}
          placeholder="Ej. Impermeabilización Prefabricada SBS 4.0 mm con Gravilla"
          style={{
            width: '100%',
            backgroundColor: '#ffffff',
            color: '#20352a',
            border: '1px solid #708879',
            borderRadius: '10px',
            padding: '8px 10px'
          }}
        />
      </div>

      <label className="block">
        <span style={{ display: 'block', fontWeight: 700, color: '#173c2b', marginBottom: '4px' }}>
          Notas particulares de entrega (opcional)
        </span>
        <textarea
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Ej. Se entrega losa libre de filtraciones con prueba de estanqueidad realizada y bajantes limpios."
          style={{
            width: '100%',
            backgroundColor: '#ffffff',
            color: '#20352a',
            border: '1px solid #708879',
            borderRadius: '10px',
            padding: '8px 10px'
          }}
        />
      </label>

      <div
        style={{
          backgroundColor: '#f3f6f4',
          border: '1px solid #c7d8cd',
          borderRadius: '10px',
          padding: '10px 12px',
          color: '#405349'
        }}
        className="flex items-start gap-2"
      >
        <ShieldCheck size={16} color="#087348" className="shrink-0 mt-0.5" />
        <span>
          El certificado PDF incluye automáticamente las cláusulas de <strong>cobertura hidráulica</strong>, <strong>mantenimiento preventivo semestral de bajantes</strong> y <strong>exclusiones por perforaciones posteriores</strong>.
        </span>
      </div>

      <div className="flex flex-wrap gap-2 pt-1">
        <button
          type="button"
          onClick={() => handleSaveOnly(false)}
          style={{
            backgroundColor: '#e5eee8',
            color: '#20352a',
            borderRadius: '10px',
            padding: '10px 14px',
            fontWeight: 700,
            cursor: 'pointer'
          }}
          className="inline-flex items-center gap-1.5"
        >
          <Check size={15} /> Guardar datos
        </button>

        <button
          type="button"
          disabled={isGenerating}
          onClick={handleDownloadPdf}
          style={{
            backgroundColor: '#20352a',
            color: '#ffffff',
            borderRadius: '10px',
            padding: '10px 16px',
            fontWeight: 700,
            cursor: 'pointer'
          }}
          className="inline-flex items-center gap-1.5"
        >
          <FileText size={15} /> {isGenerating ? 'Generando PDF…' : 'Descargar Póliza PDF'}
        </button>

        <button
          type="button"
          disabled={isGenerating}
          onClick={handleShareWhatsApp}
          style={{
            backgroundColor: '#087348',
            color: '#ffffff',
            borderRadius: '10px',
            padding: '10px 16px',
            fontWeight: 700,
            cursor: 'pointer'
          }}
          className="inline-flex items-center gap-1.5"
        >
          <Send size={15} /> Enviar por WhatsApp
        </button>
      </div>
    </div>
  );
}