import React, { useEffect, useRef, useState } from 'react';
import { EXTRA_NAMES, EXTRA_UNITS, validateWaterproofTemplate } from './waterproofing.js';

export default function WaterproofTemplateForm({ initial, onSave, onClose }) {
  const [template, setTemplate] = useState(() => structuredClone(initial));
  const [confirmed, setConfirmed] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState('');
  const dialog = useRef(null);
  const change = (key, value) => { setTemplate(t => ({ ...t, [key]: value })); setConfirmed(false); setDirty(true); };
  const changeExtra = (index, key, value) => change('extras', template.extras.map((extra, i) => i === index ? { ...extra, [key]: value } : extra));
  const close = () => { if (!dirty || window.confirm('Hay cambios sin guardar en la plantilla. ¿Cerrar?')) onClose(); };
  useEffect(() => {
    const previous = document.activeElement;
    dialog.current.querySelector('#waterproof-price')?.focus();
    return () => { if (previous?.isConnected) previous.focus(); };
  }, []);
  useEffect(() => {
    const warn = e => { if (dirty) { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);
  return <div className="cotiq-template-overlay"><section ref={dialog} className="cotiq-template-dialog" role="dialog" aria-modal="true" aria-labelledby="waterproof-config-title" onKeyDown={e => {
    if (e.key === 'Escape') { e.stopPropagation(); close(); }
    if (e.key === 'Tab') {
      const controls = [...e.currentTarget.querySelectorAll('button,input,select,textarea,summary')].filter(el => !el.disabled && el.getClientRects().length);
      if (e.shiftKey && document.activeElement === controls[0]) { e.preventDefault(); controls.at(-1)?.focus(); }
      else if (!e.shiftKey && document.activeElement === controls.at(-1)) { e.preventDefault(); controls[0]?.focus(); }
    }
  }}>
    <header><div><h2 id="waterproof-config-title">Configurar servicio</h2><p>{template.name}</p></div><button type="button" onClick={close} aria-label="Cerrar configuración de servicio">Cerrar</button></header>
    <form onSubmit={e => { e.preventDefault(); try {
      if (!confirmed) throw new Error('Confirma la tarifa y las condiciones antes de guardar.');
      const saved = { ...template, confirmedAt: new Date().toISOString() };
      validateWaterproofTemplate(saved); onSave(saved, initial.confirmedAt); setDirty(false);
    } catch (err) { setError(err.name === 'QuotaExceededError' ? 'El almacenamiento está lleno. No se guardó la plantilla. Conserva tus datos y libera espacio.' : err.message); } }}>
      <div className="cotiq-template-grid">
        <label htmlFor="waterproof-price">Tarifa por m² (MXN)<input id="waterproof-price" name="price" inputMode="decimal" required value={template.price} onChange={e => change('price', e.target.value)} /></label>
        <div><label htmlFor="waterproof-includes">La tarifa incluye</label><select id="waterproof-includes" required value={template.includes} onChange={e => change('includes', e.target.value)}><option value="">Selecciona</option><option value="materials-labor">Materiales y mano de obra</option><option value="labor">Solo mano de obra</option><option value="materials">Solo materiales</option><option value="scope">Lo descrito en el alcance</option></select></div>
        <div><label htmlFor="waterproof-tax">Impuesto (%)</label><input id="waterproof-tax" name="taxPercent" inputMode="decimal" aria-describedby="waterproof-tax-hint" required value={template.taxPercent} onChange={e => change('taxPercent', e.target.value)} /><small id="waterproof-tax-hint">Escribe 0 solo si corresponde.</small></div>
      </div>
      <details className="cotiq-template-more"><summary>Más opciones</summary>
        <label htmlFor="waterproof-validity">Vigencia (días), si se define<input id="waterproof-validity" name="validityDays" inputMode="numeric" value={template.validityDays} onChange={e => change('validityDays', e.target.value)} /></label>
        <label>Nombre del servicio<input value={template.name} onChange={e => change('name', e.target.value)} /></label>
        {[['scope', 'Alcance incluido'], ['terms', 'Condiciones de pago y del servicio'], ['warranty', 'Garantía confirmada, si se ofrece'], ['exclusions', 'Exclusiones']].map(([key, title]) => <div key={key}><label htmlFor={`waterproof-${key}`}>{title}</label><textarea id={`waterproof-${key}`} name={key} autoComplete="off" rows={2} value={template[key]} onChange={e => change(key, e.target.value)} /></div>)}
        <label>Anticipo (%), si se solicita<input inputMode="decimal" value={template.advancePercent} onChange={e => change('advancePercent', e.target.value)} /></label>
        <p>No se agregarán garantías ni anticipos que dejes sin definir.</p>
      <details><summary>Trabajos adicionales ({template.extras.length})</summary><p>Configura solo trabajos que ofreces y que no estén incluidos en la tarifa.</p>
        <datalist id="waterproof-extra-names">{EXTRA_NAMES.map(name => <option value={name} key={name} />)}</datalist>
        {template.extras.map((extra, index) => <fieldset key={extra.id}><legend>Adicional {index + 1}</legend>
          <label>Trabajo adicional<input list="waterproof-extra-names" value={extra.name} onChange={e => changeExtra(index, 'name', e.target.value)} /></label>
          <div className="cotiq-template-grid"><div><label htmlFor={`extra-unit-${index}`}>Unidad del adicional</label><select id={`extra-unit-${index}`} value={extra.unit} onChange={e => changeExtra(index, 'unit', e.target.value)}>{EXTRA_UNITS.map(unit => <option value={unit} key={unit}>{unit === 'fijo' ? 'Importe fijo' : unit === 'ml' ? 'Metro lineal' : unit}</option>)}</select></div>
          <label>Tarifa del adicional (MXN)<input inputMode="decimal" value={extra.price} onChange={e => changeExtra(index, 'price', e.target.value)} /></label></div>
          <div><label htmlFor={`extra-component-${index}`}>Tipo de cargo</label><select id={`extra-component-${index}`} value={extra.component} onChange={e => changeExtra(index, 'component', e.target.value)}><option value="work">Trabajo adicional separado</option><option value="materials">Materiales principales</option><option value="labor">Mano de obra principal</option></select></div>
          <label className="cotiq-template-check"><input type="checkbox" checked={extra.separate} onChange={e => changeExtra(index, 'separate', e.target.checked)} />Este cargo no está incluido en la tarifa por m².</label>
          <button type="button" className="cotiq-template-link" onClick={() => change('extras', template.extras.filter((_, i) => i !== index))}>Quitar adicional {index + 1}</button>
        </fieldset>)}
        <button type="button" onClick={() => change('extras', [...template.extras, { id: crypto.randomUUID(), name: '', unit: 'm²', price: '', component: 'work', separate: false }])}>Agregar adicional</button>
      </details>
      </details>
      <label className="cotiq-template-check"><input type="checkbox" checked={confirmed} onChange={e => setConfirmed(e.target.checked)} />Confirmo las tarifas, inclusiones, impuestos y condiciones de mi negocio.</label>
      {error && <p role="alert" className="cotiq-template-error">{error}</p>}
      <footer><button type="button" onClick={close}>Cancelar</button><button type="submit" className="cotiq-template-primary">Guardar plantilla</button></footer>
    </form>
  </section></div>;
}
