import React, { useRef } from 'react';
import { Image as ImageIcon, Upload, Trash2, AlertTriangle, ShieldCheck } from 'lucide-react';
import { ROOF_DEFECT_PRESETS, syncPhotoDiagnosisMetadata } from './quote-differentiators-pro.js';

export default function RoofPhotoDiagnosisPanel({ quote, onChange, onPhotoUpload }) {
  const fileInputRef = useRef(null);
  const photos = Array.isArray(quote?.photos) ? quote.photos : [];

  const updatePhotoAt = (index, updates) => {
    const nextPhotos = photos.map((photo, idx) =>
      idx === index ? syncPhotoDiagnosisMetadata(photo, updates) : photo
    );
    onChange({ ...quote, photos: nextPhotos });
  };

  const applyPresetToPhoto = (index, preset) => {
    updatePhotoAt(index, {
      defectId: preset.id,
      defectLabel: preset.label,
      priority: preset.priority,
      finding: preset.finding,
      solution: preset.solution
    });
  };

  const removePhotoAt = (index) => {
    const nextPhotos = photos.filter((_, idx) => idx !== index);
    onChange({ ...quote, photos: nextPhotos });
  };

  return (
    <section
      id="roof-photo-diagnosis"
      aria-labelledby="roof-diagnosis-title"
      className="mt-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            <h2 id="roof-diagnosis-title" className="text-sm font-bold text-slate-100">
              Diagnóstico Fotográfico Guiado de Azotea
            </h2>
            {photos.length > 0 && (
              <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[11px] font-bold text-emerald-300">
                {photos.length} evidencia{photos.length > 1 ? 's' : ''}
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Etiqueta las fotos de tu inspección en 1 toque. El hallazgo y la solución incluida se insertan debajo de cada imagen en el PDF final.
          </p>
        </div>

        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => {
              onPhotoUpload(e);
              e.target.value = '';
            }}
            className="hidden"
            aria-label="Subir fotografías de diagnóstico de azotea"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold px-3.5 py-2 rounded-xl text-xs inline-flex items-center gap-1.5 shadow-lg shadow-emerald-500/15"
          >
            <Upload className="w-3.5 h-3.5" /> Subir fotos de inspección
          </button>
        </div>
      </div>

      {photos.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-700 bg-slate-950/50 p-4 text-xs text-slate-400 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span>
            Agrega fotos de grietas, chaflanes, encharcamientos o bajantes para justificar técnicamente el presupuesto ante tu cliente.
          </span>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {photos.map((photo, index) => {
            const imgSrc = photo?.dataUrl || photo?.url || photo?.src || (typeof photo === 'string' ? photo : '');
            const priority = photo?.priority || 'Urgente';
            const activeDefectId = photo?.defectId || '';

            return (
              <article
                key={photo?.id || `diag-photo-${index}`}
                className="rounded-2xl border border-slate-800 bg-slate-950/80 p-3.5 space-y-3"
              >
                <div className="flex gap-3 items-start">
                  {imgSrc && (
                    <img
                      src={imgSrc}
                      alt={photo?.defectLabel || `Evidencia en azotea ${index + 1}`}
                      className="w-24 h-24 rounded-xl object-cover border border-slate-800 shrink-0 bg-slate-900"
                    />
                  )}
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-slate-300">
                        Evidencia #{index + 1}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => updatePhotoAt(index, { priority: 'Urgente' })}
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold inline-flex items-center gap-1 border transition-colors ${
                            priority === 'Urgente'
                              ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                              : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                          }`}
                        >
                          <AlertTriangle className="w-3 h-3" /> Urgente
                        </button>
                        <button
                          type="button"
                          onClick={() => updatePhotoAt(index, { priority: 'Preventivo' })}
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold inline-flex items-center gap-1 border transition-colors ${
                            priority === 'Preventivo'
                              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                              : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                          }`}
                        >
                          <ShieldCheck className="w-3 h-3" /> Preventivo
                        </button>
                        <button
                          type="button"
                          aria-label={`Eliminar fotografía ${index + 1}`}
                          onClick={() => removePhotoAt(index)}
                          className="p-1 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-950/40"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {ROOF_DEFECT_PRESETS.map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => applyPresetToPhoto(index, preset)}
                          className={`px-2 py-1 rounded-lg text-[11px] font-medium border transition-colors ${
                            activeDefectId === preset.id
                              ? 'bg-emerald-500 text-emerald-950 border-emerald-400 font-bold'
                              : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-600'
                          }`}
                        >
                          {preset.shortLabel}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">
                      Hallazgo técnico observado
                    </label>
                    <input
                      type="text"
                      placeholder="Ej. Grieta longitudinal en losa con filtración activa..."
                      value={photo?.finding || ''}
                      onChange={(e) =>
                        updatePhotoAt(index, {
                          defectLabel: photo?.defectLabel || 'Punto crítico detectado en inspección',
                          priority,
                          finding: e.target.value
                        })
                      }
                      className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs text-slate-100 focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">
                      Solución incluida en esta cotización
                    </label>
                    <input
                      type="text"
                      placeholder="Ej. Apertura en V, sellador de poliuretano y doble membrana..."
                      value={photo?.solution || ''}
                      onChange={(e) =>
                        updatePhotoAt(index, {
                          defectLabel: photo?.defectLabel || 'Punto crítico detectado en inspección',
                          priority,
                          solution: e.target.value
                        })
                      }
                      className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs text-slate-100 focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}