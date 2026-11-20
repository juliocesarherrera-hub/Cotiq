import React, { useState } from 'react';
import { blankService, validateService } from './roof-model.js';

export default function ServiceForm({ initial, onSave, onCancel, onDirty }) {
  const [service, setService] = useState(() => structuredClone(initial || blankService()));
  const [error, setError] = useState('');
  const update = (key, value) => { onDirty(); setService(s => ({ ...s, [key]: value, ...(key === 'confirmed' ? {} : { confirmed: false }) })); };
  const fields = [['name', 'Nombre del servicio'], ['system', 'Sistema de impermeabilización'], ['price', 'Tarifa por m² (MXN)'], ['scope', 'Alcance incluido'], ['preparation', 'Preparación de superficie'], ['materials', 'Materiales incluidos'], ['labor', 'Mano de obra incluida'], ['terms', 'Condiciones del negocio'], ['warranty', 'Garantía confirmada'], ['validityDays', 'Vigencia (días)'], ['taxPercent', 'Impuesto (%)']];
  return <form className="roof-form" onSubmit={e => { e.preventDefault(); try { validateService(service); onSave(service); } catch (err) { setError(err.message); } }}>
    <div className="roof-section-heading"><div><h1>{initial ? 'Editar servicio' : 'Configura tu servicio'}</h1><p>Define una vez lo que cotizas todos los días.</p></div></div>
    <p className="roof-note">Escribe las condiciones reales del negocio. Si un concepto no se incluye, indícalo. Usa 0 en impuesto únicamente cuando corresponda.</p>
    <div className="roof-fields">{fields.map(([key, label]) => <label key={key}>{label}{['scope', 'preparation', 'materials', 'labor', 'terms', 'warranty'].includes(key)
      ? <textarea required rows={2} value={service[key]} onChange={e => update(key, e.target.value)} />
      : <input required inputMode={['price', 'validityDays', 'taxPercent'].includes(key) ? 'decimal' : 'text'} value={service[key]} onChange={e => update(key, e.target.value)} />}</label>)}</div>
    <section><div className="roof-section-heading"><h2>Trabajos adicionales</h2><button type="button" className="roof-link" onClick={() => update('extras', [...service.extras, { id: crypto.randomUUID(), name: '', unit: 'unidad', price: '' }])}>Agregar adicional</button></div>
      {service.extras.length === 0 && <p className="roof-muted">Sin adicionales configurados.</p>}
      {service.extras.map((extra, index) => <div className="roof-extra-editor" key={extra.id}>
        <label>Trabajo<input required value={extra.name} onChange={e => update('extras', service.extras.map((x, i) => i === index ? { ...x, name: e.target.value } : x))} /></label>
        <label>Unidad<select value={extra.unit} onChange={e => update('extras', service.extras.map((x, i) => i === index ? { ...x, unit: e.target.value } : x))}><option>unidad</option><option>m²</option></select></label>
        <label>Tarifa MXN<input required inputMode="decimal" value={extra.price} onChange={e => update('extras', service.extras.map((x, i) => i === index ? { ...x, price: e.target.value } : x))} /></label>
        <button type="button" className="roof-link" onClick={() => update('extras', service.extras.filter((_, i) => i !== index))}>Quitar adicional</button>
      </div>)}
    </section>
    <label className="roof-check"><input type="checkbox" checked={service.frequent} onChange={e => update('frequent', e.target.checked)} />Mostrar este servicio primero</label>
    <label className="roof-check"><input type="checkbox" required checked={service.confirmed} onChange={e => update('confirmed', e.target.checked)} />Confirmo que las tarifas, impuestos y condiciones están autorizados por el negocio.</label>
    {error && <p role="alert" className="roof-error">{error}</p>}
    <div className="roof-actions"><button type="button" onClick={onCancel}>Cancelar</button><button className="roof-primary" type="submit">Guardar servicio</button></div>
  </form>;
}
