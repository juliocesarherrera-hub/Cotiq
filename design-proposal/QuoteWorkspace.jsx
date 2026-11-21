import React, { useRef, useState } from 'react';
import { Camera, Check, Mic, PenLine, Plus, Users, X } from 'lucide-react';

const money = value => Number(value).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });

export default function QuoteWorkspace({ quote, area, activeTemplate, total, calculationError, selectService, people, change, chooseClient, calculate, selections, fileInput, photoBusy, uploadPhoto, paper, review, showNotice, inclusionLabel, clientInitiallyOpen, feedback }) {
  const [inspector, setInspector] = useState(clientInitiallyOpen || !quote.clientName ? 'client' : '');
  const [search, setSearch] = useState('');
  const trigger = useRef(null);
  const customerButton = useRef(null);
  const open = (name, event) => {
    trigger.current = event.currentTarget;
    if (name === 'client') setSearch('');
    setInspector(current => current === name ? '' : name);
  };
  const close = () => { setInspector(''); (trigger.current || customerButton.current)?.focus(); };
  const matches = people.filter(person => `${person.name} ${person.phone}`.toLowerCase().includes(search.toLowerCase()));
  return <div className="quote-workspace">
    <section className="quote-command" aria-label="Servicio, superficie e importe">
      {selectService}
      <div className="area-control"><label htmlFor="demo-area">Superficie de la azotea</label><div><input id="demo-area" name="demoArea" inputMode="decimal" autoComplete="off" value={area} onChange={e => calculate(e.target.value)} aria-invalid={Boolean(calculationError)} aria-describedby="demo-area-help" /><span>m²</span></div><p id="demo-area-help">{money(activeTemplate.price)} / m² · tarifa sintética</p></div>
      <div className="command-total"><span>Importe estimado · MXN</span><strong aria-live="polite">{total}</strong><p>Impuesto de muestra: {activeTemplate.taxPercent}%</p><button className="primary-button workspace-review" type="button" disabled={Boolean(calculationError)} onClick={review}>Revisar cotización</button></div>
    </section>
    {calculationError && <p className={area.trim() ? 'inline-error' : 'hint'} role={area.trim() ? 'alert' : 'status'}>{calculationError}</p>}
    <div className="workbench-layout">
      <section className="workbench-controls" aria-label="Ajustes de la cotización" onKeyDown={event => { if (event.key === 'Escape' && inspector) { event.preventDefault(); close(); } }}>
        <div className="workbench-title"><h2>Detalles del trabajo</h2><button className="icon-button" type="button" aria-label="Estado de voz" onClick={() => showNotice('El dictado no se activa en esta propuesta. Puedes completar la demostración manualmente.')}><Mic size={19} aria-hidden="true" /></button></div>
        <button ref={customerButton} className="customer-control" type="button" aria-expanded={inspector === 'client'} aria-controls="workbench-inspector" onClick={event => open('client', event)}><Users size={19} aria-hidden="true" /><span><small>Cliente</small><strong>{quote.clientName || 'Seleccionar cliente'}</strong></span><PenLine size={16} aria-hidden="true" /></button>
        <p className="inclusion-summary"><Check size={16} aria-hidden="true" />{inclusionLabel}</p>
        <div className="workbench-actions">
          <button type="button" aria-expanded={inspector === 'extra'} aria-controls="workbench-inspector" onClick={event => open('extra', event)}><Plus size={18} aria-hidden="true" /><span>{selections.pretiles ? 'Editar adicional' : 'Agregar trabajo'}</span>{selections.pretiles && <span className="action-count">1</span>}</button>
          <button type="button" disabled={photoBusy} aria-busy={photoBusy} onClick={() => fileInput.current.click()}><Camera size={18} aria-hidden="true" /><span>{photoBusy ? 'Preparando foto…' : 'Adjuntar fotografía'}</span>{quote.photos.length > 0 && <span className="action-count">{quote.photos.length}</span>}</button>
          <button type="button" aria-expanded={inspector === 'scope'} aria-controls="workbench-inspector" onClick={event => open('scope', event)}><PenLine size={18} aria-hidden="true" /><span>Alcance y condiciones</span></button>
          <button type="button" aria-expanded={inspector === 'site'} aria-controls="workbench-inspector" onClick={event => open('site', event)}><span className={`status-dot ${quote.waterproof?.preliminary ? 'warning' : ''}`} aria-hidden="true" /><span>{quote.waterproof?.preliminary ? 'Pendiente de inspección' : 'Azotea sin evaluar'}</span><PenLine size={16} aria-hidden="true" /></button>
        </div>
        <input hidden ref={fileInput} type="file" accept="image/*" aria-label="Adjuntar fotografía de muestra" onChange={uploadPhoto} />
        {quote.photos.length > 0 && <div className="photo-strip workbench-photos">{quote.photos.map((photo, index) => <figure key={index}><img src={photo} alt={`Evidencia de muestra ${index + 1}`} width="120" height="90" /><button type="button" aria-label={`Quitar fotografía ${index + 1}`} onClick={() => change({photos: quote.photos.filter((_, i) => i !== index)})}><X size={15} aria-hidden="true" /></button></figure>)}</div>}
        {inspector && <section id="workbench-inspector" className="workbench-inspector" aria-label="Edición contextual">
          <div className="inspector-title"><h3>{{client: 'Cliente de esta cotización', extra: 'Trabajo adicional', scope: 'Alcance y condiciones', site: 'Estado de la azotea'}[inspector]}</h3><button className="icon-button" type="button" aria-label="Cerrar edición contextual" onClick={close}><X size={18} aria-hidden="true" /></button></div>
          {inspector === 'client' && <><label>Buscar cliente guardado<input name="demoClientSearch" type="search" autoComplete="off" placeholder="Nombre o teléfono…" value={search} onChange={event => setSearch(event.target.value)} /></label><div className="people-results">{matches.map(person => <button key={person.name} type="button" onClick={() => { chooseClient(person); close(); }}><strong>{person.name}</strong><span>{person.phone}</span></button>)}</div>{!matches.length && <p className="hint">Sin coincidencias.</p>}{search.trim() && <button className="secondary-button" type="button" onClick={() => { chooseClient({name: search.trim()}); close(); }}>Usar «{search.trim()}» como cliente nuevo</button>}<p className="hint">Los cambios pertenecen a esta cotización, no al directorio.</p></>}
          {inspector === 'extra' && <><label htmlFor="demo-extra">Trabajo configurado</label><select id="demo-extra" name="demoExtra" value={selections.pretiles ? 'pretiles' : ''} onChange={event => calculate(area, event.target.value ? {pretiles: '1'} : {})}><option value="">Sin trabajo adicional</option><option value="pretiles">Trabajo en pretiles · muestra</option></select>{selections.pretiles && <><p className="hint">{money(activeTemplate.extras[0].price)} por metro lineal · sintético</p><label>Cantidad de pretiles (ml)<input name="demoExtraQuantity" inputMode="decimal" autoComplete="off" value={selections.pretiles} onChange={event => calculate(area, {pretiles: event.target.value})} /></label></>}<p className="hint">El concepto y el total se actualizan directamente en el documento.</p></>}
          {inspector === 'scope' && <><label htmlFor="demo-scope">Alcance de esta cotización</label><textarea id="demo-scope" name="demoScope" rows={5} value={quote.scope || ''} onChange={event => change({scope: event.target.value})} /><label htmlFor="demo-exclusions">Exclusiones</label><textarea id="demo-exclusions" name="demoExclusions" rows={3} value={quote.exclusions || ''} onChange={event => change({exclusions: event.target.value})} /><label htmlFor="demo-terms">Condiciones comerciales</label><textarea id="demo-terms" name="demoTerms" rows={3} value={quote.paymentMilestones || ''} onChange={event => change({paymentMilestones: event.target.value})} /><p className="hint">Se conserva la plantilla. Esta edición modifica únicamente el documento actual.</p></>}
          {inspector === 'site' && <><p className="hint">Sin evaluación no equivale a buen estado. Marca las condiciones pendientes cuando existan.</p><label className="check-row"><input type="checkbox" checked={Boolean(quote.waterproof?.preliminary)} onChange={event => change({waterproof: {...quote.waterproof, preliminary: event.target.checked}})} />Hay daños o condiciones desconocidas. Requiere inspección y estimación preliminar.</label><label htmlFor="demo-site-note">Nota del trabajo, si corresponde</label><textarea id="demo-site-note" name="demoSiteNote" rows={3} value={quote.projectNote || ''} onChange={event => change({projectNote: event.target.value})} /></>}
          <button className="secondary-button inspector-done" type="button" onClick={close}>Listo</button>
        </section>}
        {feedback}
        <p className="hint workspace-footnote">La muestra vive en esta pestaña. Al recargar se reinicia.</p>
      </section>
      <section className="document-stage" aria-label="Vista previa de solo lectura"><div className="document-stage-title"><h2>Así la verá tu cliente</h2><span>Vista previa · sin controles</span></div>{paper()}</section>
    </div>
  </div>;
}
