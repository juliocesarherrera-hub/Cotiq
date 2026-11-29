import React, { useRef } from 'react';
import { Camera, AlertTriangle, ShieldCheck, Trash2 } from 'lucide-react';

const DIAGNOSIS_PRESETS = [
  {
    id: 'grieta',
    label: 'Grieta activa',
    severity: 'urgente',
    finding: 'Grieta activa en losa con riesgo directo de filtración al interior.',
    solution: 'Apertura mecánica en "V", limpieza, sellado con poliuretano elastomérico y refuerzo con tela.',
  },
  {
    id: 'pretil',
    label: 'Pretil / chaflán',
    severity: 'urgente',
    finding: 'Desprendimiento o fisura en unión de pretil y chaflán perimetral.',
    solution: 'Resane de chaflán, sellado de junta perimetral y remate reforzado a 15 cm de altura.',
  },
  {
    id: 'encharcamiento',
    label: 'Encharcamiento',
    severity: 'preventivo',
    finding: 'Zona con acumulación recurrente de agua pluvial por pendiente deficiente.',
    solution: 'Refuerzo de doble capa impermeabilizante con malla de poliéster en área crítica.',
  },
  {
    id: 'bajante',
    label: 'Bajante pluvial',
    severity: 'urgente',
    finding: 'Boquilla o bajante pluvial con sello fatigado y obstrucción parcial.',
    solution: 'Limpieza de boquilla, sellado perimetral hermético y refuerzo de embudo pluvial.',
  },
  {
    id: 'cristalizado',
    label: 'Sistema cristalizado',
    severity: 'preventivo',
    finding: 'Impermeabilizante existente reseco, cuarteado y con pérdida de elasticidad.',
    solution: 'Retiro de material falso, aplicación de sellador primario y sistema nuevo completo.',
  },
];

function buildFormattedCaption(photo, index) {
  const severityTag = (photo.severity || 'urgente') === 'urgente' ? 'URGENTE' : 'PREVENTIVO';
  const tagText = photo.tag ? ` · ${photo.tag}` : '';
  const finding = (photo.finding || '').trim();
  const solution = (photo.solution || '').trim();

  if (!finding && !solution) {
    return `Fotografía ${index + 1}`;
  }

  const parts = [`[${severityTag}${tagText}]`];
  if (finding) parts.push(`Hallazgo: ${finding}`);
  if (solution) parts.push(`Solución incluida: ${solution}`);
  return parts.join(' ');
}

function normalizePhotoItem(photo, index) {
  const base = typeof photo === 'string' ? { dataUrl: photo } : { ...photo };
  const resolvedImage =
    base.dataUrl || base.url || base.src || base.image || base.previewUrl || base.preview || '';
  const caption = buildFormattedCaption(base, index);

  return {
    ...base,
    id: base.id || `evidencia-${Date.now()}-${index}`,
    url: resolvedImage,
    dataUrl: resolvedImage,
    src: resolvedImage,
    image: resolvedImage,
    previewUrl: resolvedImage,
    preview: resolvedImage,
    caption,
    note: caption,
    description: caption,
    label: caption,
  };
}

function fileToCompressedDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer la imagen.'));
    reader.onload = () => {
      const rawResult = String(reader.result || '');
      const img = new Image();
      img.onerror = () => resolve(rawResult);
      img.onload = () => {
        try {
          const maxWidth = 1200;
          const scale = img.width > maxWidth ? maxWidth / img.width : 1;
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(rawResult);
            return;
          }
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        } catch {
          resolve(rawResult);
        }
      };
      img.src = rawResult;
    };
    reader.readAsDataURL(file);
  });
}

export default function RoofPhotoDiagnosisPanel({
  quote,
  photos,
  onChange,
  onPhotosChange,
}) {
  const fileInputRef = useRef(null);
  const currentPhotos = Array.isArray(quote?.photos)
    ? quote.photos
    : Array.isArray(photos)
      ? photos
      : [];

  const emitChange = (nextList) => {
    const normalized = nextList.map((item, idx) => normalizePhotoItem(item, idx));
    if (quote && typeof quote === 'object' && typeof onChange === 'function') {
      onChange({ ...quote, photos: normalized });
      return;
    }
    if (typeof onPhotosChange === 'function') {
      onPhotosChange(normalized);
    } else if (typeof onChange === 'function') {
      onChange(normalized);
    }
  };

  const handleFilesSelected = async (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (!files.length) return;

    const uploaded = await Promise.all(
      files.map(async (file, idx) => {
        const dataUrl = await fileToCompressedDataUrl(file);
        return normalizePhotoItem(
          {
            id: `evidencia-${Date.now()}-${idx}`,
            name: file.name,
            dataUrl,
            url: dataUrl,
            src: dataUrl,
            image: dataUrl,
            severity: 'urgente',
            tag: '',
            finding: '',
            solution: '',
          },
          currentPhotos.length + idx
        );
      })
    );

    emitChange([...currentPhotos, ...uploaded]);
  };

  const updatePhoto = (index, patch) => {
    const updated = currentPhotos.map((item, idx) =>
      idx === index ? { ...(typeof item === 'string' ? { dataUrl: item } : item), ...patch } : item
    );
    emitChange(updated);
  };

  const applyPreset = (index, preset) => {
    updatePhoto(index, {
      tag: preset.label,
      severity: preset.severity,
      finding: preset.finding,
      solution: preset.solution,
    });
  };

  const removePhoto = (index) => {
    const filtered = currentPhotos.filter((_, idx) => idx !== index);
    emitChange(filtered);
  };

  return (
    <section
      id="roof-photo-diagnosis"
      style={{
        backgroundColor: '#ffffff',
        color: '#0f172a',
        border: '1px solid #cbd5e1',
        borderRadius: '16px',
        padding: '20px',
        marginTop: '20px',
        boxShadow: '0 4px 14px rgba(15, 23, 42, 0.06)',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          marginBottom: '16px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <Camera size={18} color="#14532d" />
            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#0f172a' }}>
              Diagnóstico Fotográfico Guiado de Azotea
            </h3>
            <span
              style={{
                backgroundColor: '#dcfce7',
                color: '#14532d',
                fontSize: '12px',
                fontWeight: 700,
                padding: '2px 10px',
                borderRadius: '999px',
              }}
            >
              {currentPhotos.length} {currentPhotos.length === 1 ? 'evidencia' : 'evidencias'}
            </span>
          </div>
          <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#475569' }}>
            Etiqueta las fotos de tu inspección en 1 toque. El hallazgo y la solución incluida se insertan debajo de cada imagen en el PDF final.
          </p>
        </div>

        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleFilesSelected}
            style={{ display: 'none' }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            style={{
              backgroundColor: '#14532d',
              color: '#ffffff',
              border: 'none',
              borderRadius: '10px',
              padding: '10px 16px',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <Camera size={16} />
            Subir fotos de inspección
          </button>
        </div>
      </div>

      {currentPhotos.length === 0 ? (
        <div
          style={{
            backgroundColor: '#f8fafc',
            border: '1px dashed #94a3b8',
            borderRadius: '12px',
            padding: '24px',
            textAlign: 'center',
            color: '#475569',
            fontSize: '13px',
          }}
        >
          Aún no hay fotografías adjuntas. Sube fotos de grietas, pretiles, bajantes o estado actual de la losa para incluir su dictamen técnico en la cotización.
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '16px',
          }}
        >
          {currentPhotos.map((photo, index) => {
            const item = typeof photo === 'string' ? { dataUrl: photo } : photo;
            const thumbSrc =
              item.dataUrl || item.url || item.src || item.image || item.previewUrl || item.preview || '';
            const isUrgent = (item.severity || 'urgente') === 'urgente';

            return (
              <div
                key={item.id || index}
                style={{
                  backgroundColor: '#f8fafc',
                  color: '#0f172a',
                  border: '1px solid #cbd5e1',
                  borderRadius: '14px',
                  padding: '16px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                }}
              >
                <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                  <div
                    style={{
                      width: '84px',
                      height: '84px',
                      borderRadius: '10px',
                      overflow: 'hidden',
                      border: '1px solid #cbd5e1',
                      backgroundColor: '#e2e8f0',
                      flexShrink: 0,
                    }}
                  >
                    {thumbSrc ? (
                      <img
                        src={thumbSrc}
                        alt={`Evidencia ${index + 1}`}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                      />
                    ) : null}
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px',
                        marginBottom: '8px',
                      }}
                    >
                      <span style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a' }}>
                        Evidencia #{index + 1}
                      </span>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <button
                          type="button"
                          onClick={() => updatePhoto(index, { severity: 'urgente' })}
                          style={{
                            backgroundColor: isUrgent ? '#dc2626' : '#ffffff',
                            color: isUrgent ? '#ffffff' : '#991b1b',
                            border: '1px solid #fca5a5',
                            borderRadius: '8px',
                            padding: '4px 10px',
                            fontSize: '12px',
                            fontWeight: 600,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                          }}
                        >
                          <AlertTriangle size={13} />
                          Urgente
                        </button>

                        <button
                          type="button"
                          onClick={() => updatePhoto(index, { severity: 'preventivo' })}
                          style={{
                            backgroundColor: !isUrgent ? '#14532d' : '#ffffff',
                            color: !isUrgent ? '#ffffff' : '#14532d',
                            border: '1px solid #86efac',
                            borderRadius: '8px',
                            padding: '4px 10px',
                            fontSize: '12px',
                            fontWeight: 600,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                          }}
                        >
                          <ShieldCheck size={13} />
                          Preventivo
                        </button>

                        <button
                          type="button"
                          onClick={() => removePhoto(index)}
                          title="Eliminar evidencia"
                          style={{
                            backgroundColor: '#ffffff',
                            color: '#b91c1c',
                            border: '1px solid #fecaca',
                            borderRadius: '8px',
                            padding: '5px 7px',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                          }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {DIAGNOSIS_PRESETS.map((preset) => {
                        const selected = item.tag === preset.label;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => applyPreset(index, preset)}
                            style={{
                              backgroundColor: selected ? '#14532d' : '#ffffff',
                              color: selected ? '#ffffff' : '#1e293b',
                              border: selected ? '1px solid #14532d' : '1px solid #cbd5e1',
                              borderRadius: '8px',
                              padding: '5px 10px',
                              fontSize: '12px',
                              fontWeight: 600,
                              cursor: 'pointer',
                            }}
                          >
                            {preset.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '12px',
                      fontWeight: 700,
                      color: '#1e293b',
                      marginBottom: '4px',
                    }}
                  >
                    Hallazgo técnico observado
                  </label>
                  <input
                    type="text"
                    value={item.finding || ''}
                    onChange={(e) => updatePhoto(index, { finding: e.target.value })}
                    placeholder="Ej. Fisura longitudinal en losa con filtración activa"
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      backgroundColor: '#ffffff',
                      color: '#0f172a',
                      border: '1px solid #94a3b8',
                      borderRadius: '8px',
                      padding: '8px 12px',
                      fontSize: '13px',
                    }}
                  />
                </div>

                <div>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '12px',
                      fontWeight: 700,
                      color: '#1e293b',
                      marginBottom: '4px',
                    }}
                  >
                    Solución incluida en esta cotización
                  </label>
                  <input
                    type="text"
                    value={item.solution || ''}
                    onChange={(e) => updatePhoto(index, { solution: e.target.value })}
                    placeholder="Ej. Apertura de grieta, sellado con poliuretano y refuerzo de tela"
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      backgroundColor: '#ffffff',
                      color: '#0f172a',
                      border: '1px solid #94a3b8',
                      borderRadius: '8px',
                      padding: '8px 12px',
                      fontSize: '13px',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}