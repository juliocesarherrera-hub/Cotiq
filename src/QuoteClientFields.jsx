import React, { useEffect, useRef, useState } from 'react';
import { Search, UserRound, Plus, Pencil } from 'lucide-react';

const normalized = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export default function QuoteClientFields({ quote, clients, onChange, onSelect, onSave, searching, onSearchingChange }) {
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(!quote.clientName);
  const [optional, setOptional] = useState(false);
  const [status, setStatus] = useState('');
  const [isNewClient, setIsNewClient] = useState(false);
  const input = useRef(null);
  const nameInput = useRef(null);
  const focusName = useRef(false);
  const selectedSummary = useRef(null);
  const returnToSummary = useRef(false);
  useEffect(() => { if (searching) input.current?.focus(); }, [searching]);
  useEffect(() => { if (editing && focusName.current) { nameInput.current?.focus(); focusName.current=false; } }, [editing]);
  const showSearch = searching || (!quote.clientName && !editing);
  useEffect(()=>{if(returnToSummary.current && !showSearch){(editing?nameInput.current:selectedSummary.current)?.focus();returnToSummary.current=false;}},[showSearch,editing,quote.clientName]);
  const matches = clients.filter(c => normalized(`${c.name} ${c.phone || ''} ${c.email || ''}`).includes(normalized(query))).slice(0, 6);
  const change = (key, value) => { setStatus(''); onChange(current=>({ ...current, [key]: value })); };
  const startNew = (name='') => {
    focusName.current=true;
    onChange(current=>({ ...current, clientName:name,clientContact:'',clientPhone:'',clientEmail:'',clientRfc:'',projectLocation:'' }));
    onSearchingChange(false); setEditing(true); setIsNewClient(true); setOptional(false); setStatus('');
  };
  const chooseClient = client => { returnToSummary.current=true; onSelect(client); onSearchingChange(false); setEditing(false); setIsNewClient(false); setQuery(''); setStatus(''); };
  return <section className="cotiq-client-inline" aria-labelledby="quote-client-title">
    <header><h3 id="quote-client-title"><UserRound size={16} aria-hidden="true" />Cliente</h3>{showSearch ? <button type="button" onClick={()=>startNew()}><Plus size={14} aria-hidden="true" />Nuevo cliente</button> : editing && <button type="button" onClick={()=>{setEditing(false);onSearchingChange(true);}}><Search size={14} aria-hidden="true" />Buscar cliente guardado</button>}</header>
    {showSearch ? <div className="cotiq-client-search"><label htmlFor="quote-client-search"><Search size={16} aria-hidden="true" /><input ref={input} id="quote-client-search" name="clientSearch" type="search" autoComplete="off" placeholder="Nombre, teléfono o correo…" aria-label="Buscar cliente" value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => { if(e.key==='Enter'&&matches.length===1){e.preventDefault();chooseClient(matches[0]);} if (e.key === 'Escape') { e.stopPropagation(); if(quote.clientName){returnToSummary.current=true;onSearchingChange(false);} } }} /></label>
      {(query || searching) && <div className="cotiq-client-results" aria-label="Clientes encontrados">{matches.map(client => <button type="button" key={client.id} aria-label={`Seleccionar ${client.name}`} onClick={() => chooseClient(client)}><strong>{client.name}</strong><span>{client.phone || client.email || 'Seleccionar cliente'}</span></button>)}{matches.length === 0 && <p role="status">{clients.length ? 'No encontramos ese cliente. Puedes agregar uno nuevo.' : 'Todavía no hay clientes guardados. Puedes agregar el primero.'}</p>}{query.trim() && <button type="button" onClick={()=>{startNew(query.trim());setQuery('');}}>Usar «{query.trim()}» como cliente nuevo</button>}<p>La búsqueda no cambia el cliente. Selecciona un resultado o usa el nombre para esta cotización.</p></div>}
    </div> : !editing && <div ref={selectedSummary} tabIndex={-1} className="cotiq-client-selected"><div><small>Cliente</small><strong>{quote.clientName || 'Cliente nuevo'}</strong>{quote.clientPhone && <span>{quote.clientPhone}</span>}</div><button type="button" aria-label="Cambiar cliente" onClick={() => { setEditing(false); onSearchingChange(true); }}>Cambiar</button><button type="button" aria-label="Editar datos" title="Editar datos del cliente" aria-expanded={editing} onClick={() => { focusName.current=true; setEditing(!editing); setOptional(true); }}><Pencil size={16} aria-hidden="true" /></button></div>}
    {editing && <div className="cotiq-client-edit">
      <button type="button" onClick={()=>{setEditing(false);onSearchingChange(false);returnToSummary.current=true;}}>Listo, conservar cliente</button>
      <div className="cotiq-quick-client-grid"><label>Nombre del cliente<input ref={nameInput} name="clientName" autoComplete="name" value={quote.clientName || ''} onChange={e => change('clientName', e.target.value)} /></label><label>Teléfono, si lo tienes<input name="clientPhone" type="tel" autoComplete="tel" value={quote.clientPhone || ''} onChange={e => change('clientPhone', e.target.value)} /></label></div>
      {!optional && <button className="cotiq-inline-secondary" type="button" onClick={() => setOptional(true)}>Añadir datos opcionales</button>}
      {optional && <div className="cotiq-quick-client-grid">{[['clientContact','Persona de contacto','text','off'],['clientEmail','Correo electrónico','email','email'],['clientRfc','RFC, si se requiere','text','off'],['projectLocation','Dirección del trabajo','text','street-address']].map(([key,label,type,autocomplete]) => <label key={key}>{label}<input name={key} type={type} autoComplete={autocomplete} value={quote[key] || ''} onChange={e => change(key,e.target.value)} /></label>)}</div>}
      <button className="cotiq-inline-secondary" type="button" disabled={status === 'saved'} onClick={() => { try { onSave(quote); setIsNewClient(false); setStatus('saved'); } catch (error) { setStatus(error.name === 'QuotaExceededError' ? 'No hay espacio para guardar el cliente. Los datos siguen en esta cotización.' : error.message); } }}>{status==='saved'?'Guardado en clientes':isNewClient?'Guardar en clientes':'Guardar como cliente nuevo'}</button>
      {status && <p role={status === 'saved' ? 'status' : 'alert'}>{status === 'saved' ? 'Cliente guardado para reutilizar.' : status}</p>}
    </div>}
  </section>;
}
