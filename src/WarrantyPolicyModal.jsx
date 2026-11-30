import React, { useState, useMemo } from 'react';
import { Award, ShieldCheck, Calendar, FileText, Send, Check, AlertTriangle } from 'lucide-react';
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
        ? `Cotizaci\u00f3n aprobada y P\u00f3liza POL-${quoteFolio} guardada.`
        : `Datos de P\u00f3liza POL-${quoteFolio} guardados en el expediente.`,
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
      onNotify?.(`P\u00f3liza ${res.policyFolio} descargada en PDF.`, 'success');
    } catch (error) {
      console.error('Error al generar poliza PDF:', error);
      onNotify?.('No se pudo generar el PDF de la p\u00f3liza. Intenta de nuevo.', 'error');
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
        `Adjuntamos su *P\u00f3liza de Garant\u00eda Digital (${policyFolio})* emitida por *${issuer.name || 'nuestro equipo'}* correspondiente a los trabajos de impermeabilizaci\u00f3n realizados.\n\n` +
        `\u2022 *Sistema:* ${systemLabel}${Number(area) > 0 ? ` (${area} m\u00b2)` : ''}\n` +
        `\u2022 *Vigencia:* ${years} ${Number(years) === 1 ? 'a\u00f1o' : 'a\u00f1os'} (hasta el *${formatSpanishDate(endDate)}*)\n` +
        `\u2022 *C\u00f3digo de verificaci\u00f3n:* ${verificationCode}\n\n` +
        `Le recomendamos realizar limpieza preventiva de bajantes pluviales cada 6 meses para conservar su cobertura activa.`;

      const file = new File([blob], filename, { type: 'application/pdf' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `P\u00f3liza de Garant\u00eda ${policyFolio}`,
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
      onNotify?.(`P\u00f3liza "${filename}" descargada. Adj\u00fantala en el chat de WhatsApp.`, 'success');
    } catch (error) {
      if (error?.name !== 'AbortError') {
        onNotify?.('No se pudo compartir la p\u00f3liza autom\u00e1ticamente.', 'error');
      }
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div
      style={{
        backgroundColor: '#ffffff',
        color: '#0f172a',
        borderRadius: '16px',
        padding: '18px',
        border: '1px solid #cbd5e1'
      }}
      className="space-y-4 text-xs"
    >
      <div
        style={{
          backgroundColor: '#ecfdf5',
          border: '1px solid #86efac',
          borderRadius: '12px',
          padding: '14px'
        }}
        className="flex flex-wrap items-center justify-between gap-3"
      >
        <div>
          <div className="flex items-center gap-2">
            <Award size={18} color="#14532d" />
            <span style={{ color: '#14532d', fontWeight: 800, fontSize: '14px' }}>
              Certificado POL-{quoteFolio}
            </span>
          </div>
          <p style={{ color: '#334155', marginTop: '4px', fontSize: '12px' }}>
            Respalda la entrega de tu obra con vigencia calculada, plan de mantenimiento semestral y c\u00f3digo de verificaci\u00f3n digital.
          </p>
        </div>

        <div style={{ textAlign: 'right' }}>
          <span style={{ display: 'block', fontSize: '10px', color: '#475569', fontWeight: 700 }}>
            C\u00d3DIGO DIGITAL
          </span>
          <span style={{ fontFamily: 'monospace', fontWeight: 800, fontSize: '12px', color: '#14532d' }}>
            {verificationCode}
          </span>
        </div>
      </div>

      {quote?.status !== 'Aprobado' && (
        <div
          style={{
            backgroundColor: '#fffbeb',
            border: '1px solid #fcd34d',
            borderRadius: '12px',
            padding: '12px',
            color: '#92400e'
          }}
          className="flex flex-wrap items-center justify-between gap-2"
        >
          <span className="flex items-center gap-1.5 font-semibold">
            <AlertTriangle size={15} /> Esta cotizaci\u00f3n a\u00fan figura como "{quote?.status || 'Borrador'}".
          </span>
          <button
            type="button"
            onClick={() => handleSaveOnly(true)}
            style={{
              backgroundColor: '#14532d',
              color: '#ffffff',
              borderRadius: '8px',
              padding: '6px 12px',
              fontWeight: 700,
              fontSize: '11px',
              cursor: 'pointer'
            }}
          >
            Marcar como Aprobada y activar p\u00f3liza
          </button>
        </div>
      )}

      <div>
        <span style={{ display: 'block', fontWeight: 700, color: '#1e293b', marginBottom: '6px' }}>
          Duraci\u00f3n de la garant\u00eda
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
                  backgroundColor: active ? '#14532d' : '#f8fafc',
                  color: active ? '#ffffff' : '#0f172a',
                  border: active ? '1px solid #14532d' : '1px solid #cbd5e1',
                  borderRadius: '10px',
                  padding: '7px 14px',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                {yr} a\u00f1os
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label className="block">
          <span style={{ display: 'block', fontWeight: 700, color: '#1e293b', marginBottom: '4px' }}>
            Fecha de entrega / inicio
          </span>
          <div className="relative">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              style={{
                width: '100%',
                backgroundColor: '#f8fafc',
                color: '#0f172a',
                border: '1px solid #94a3b8',
                borderRadius: '10px',
                padding: '8px 10px',
                fontWeight: 600
              }}
            />
          </div>
        </label>

        <div
          style={{
            backgroundColor: '#f1f5f9',
            border: '1px solid #cbd5e1',
            borderRadius: '10px',
            padding: '8px 12px'
          }}
          className="flex flex-col justify-center"
        >
          <span style={{ fontSize: '11px', color: '#475569', fontWeight: 600 }} className="flex items-center gap-1">
            <Calendar size={13} /> Vencimiento autom\u00e1tico
          </span>
          <span style={{ fontSize: '13px', fontWeight: 800, color: '#14532d', marginTop: '2px' }}>
            {formatSpanishDate(endDate)}
          </span>
        </div>

        <label className="block">
          <span style={{ display: 'block', fontWeight: 700, color: '#1e293b', marginBottom: '4px' }}>
            Propietario / Cliente
          </span>
          <input
            type="text"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            placeholder="Nombre completo del propietario"
            style={{
              width: '100%',
              backgroundColor: '#ffffff',
              color: '#0f172a',
              border: '1px solid #94a3b8',
              borderRadius: '10px',
              padding: '8px 10px'
            }}
          />
        </label>

        <label className="block">
          <span style={{ display: 'block', fontWeight: 700, color: '#1e293b', marginBottom: '4px' }}>
            Superficie impermeabilizada (m\u00b2)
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
              color: '#0f172a',
              border: '1px solid #94a3b8',
              borderRadius: '10px',
              padding: '8px 10px'
            }}
          />
        </label>
      </div>

      <label className="block">
        <span style={{ display: 'block', fontWeight: 700, color: '#1e293b', marginBottom: '4px' }}>
          Ubicaci\u00f3n exacta del inmueble protegido
        </span>
        <input
          type="text"
          value={projectLocation}
          onChange={(e) => setProjectLocation(e.target.value)}
          placeholder="Calle, n\u00famero, colonia y municipio"
          style={{
            width: '100%',
            backgroundColor: '#ffffff',
            color: '#0f172a',
            border: '1px solid #94a3b8',
            borderRadius: '10px',
            padding: '8px 10px'
          }}
        />
      </label>

      <label className="block">
        <span style={{ display: 'block', fontWeight: 700, color: '#1e293b', marginBottom: '4px' }}>
          Sistema impermeabilizante aplicado
        </span>
        <input
          type="text"
          value={systemLabel}
          onChange={(e) => setSystemLabel(e.target.value)}
          placeholder="Ej. Impermeabilizaci\u00f3n Prefabricada SBS 4.0 mm con Gravilla"
          style={{
            width: '100%',
            backgroundColor: '#ffffff',
            color: '#0f172a',
            border: '1px solid #94a3b8',
            borderRadius: '10px',
            padding: '8px 10px'
          }}
        />
      </label>

      <label className="block">
        <span style={{ display: 'block', fontWeight: 700, color: '#1e293b', marginBottom: '4px' }}>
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
            color: '#0f172a',
            border: '1px solid #94a3b8',
            borderRadius: '10px',
            padding: '8px 10px'
          }}
        />
      </label>

      <div
        style={{
          backgroundColor: '#f8fafc',
          border: '1px solid #cbd5e1',
          borderRadius: '10px',
          padding: '10px 12px',
          color: '#334155'
        }}
        className="flex items-start gap-2"
      >
        <ShieldCheck size={16} color="#14532d" className="shrink-0 mt-0.5" />
        <span>
          El certificado PDF incluye autom\u00e1ticamente las cl\u00e1usulas de <strong>cobertura hidr\u00e1ulica</strong>, <strong>mantenimiento preventivo semestral de bajantes</strong> y <strong>exclusiones por perforaciones posteriores</strong>.
        </span>
      </div>

      <div className="flex flex-wrap gap-2 pt-1">
        <button
          type="button"
          onClick={() => handleSaveOnly(false)}
          style={{
            backgroundColor: '#e2e8f0',
            color: '#0f172a',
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
            backgroundColor: '#0f172a',
            color: '#ffffff',
            borderRadius: '10px',
            padding: '10px 16px',
            fontWeight: 700,
            cursor: 'pointer'
          }}
          className="inline-flex items-center gap-1.5"
        >
          <FileText size={15} /> {isGenerating ? 'Generando PDF\u2026' : 'Descargar P\u00f3liza PDF'}
        </button>

        <button
          type="button"
          disabled={isGenerating}
          onClick={handleShareWhatsApp}
          style={{
            backgroundColor: '#14532d',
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