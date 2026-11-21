import React, { useState } from 'react';
import { configuredTemplates, templateDraft, WATERPROOF_PRESETS } from './waterproofing.js';
import { money, scaledDecimal } from './roof-model.js';
import WaterproofTemplateForm from './WaterproofTemplateForm.jsx';

export default function WaterproofLibrary({ catalog, onSave }) {
  const [editing, setEditing] = useState(null);
  const templates = configuredTemplates(catalog);
  return <section className="cotiq-template-library"><h2>Servicios de impermeabilización</h2><p>Configura una vez las tarifas que usarás en el editor.</p>
    <div className="cotiq-template-presets">{WATERPROOF_PRESETS.map(preset => <button key={preset.id} type="button" onClick={() => setEditing(templateDraft(preset, catalog))}>{preset.name}<span>{templates.some(t => t.presetId === preset.id) ? 'Editar tarifa' : 'Configurar'}</span></button>)}</div>
    {templates.length > 0 && <details><summary>Tarifas confirmadas ({templates.length})</summary>{templates.map(t => <p key={t.id}>{t.name}: <strong>{money(scaledDecimal(t.price))} / m²</strong> · Confirmada {new Date(t.confirmedAt).toLocaleDateString('es-MX')}</p>)}</details>}
    {editing && <WaterproofTemplateForm initial={editing} onClose={() => setEditing(null)} onSave={(template, previous) => { onSave(template, previous); setEditing(null); }} />}
  </section>;
}
