import React from 'react';

export default function QuoteClientFields({ quote, clients, onChange, onSelect }) {
  const hasDetails = Boolean(quote.clientContact || quote.clientEmail || quote.clientRfc || quote.projectLocation);
  return <details className="cotiq-editor-section cotiq-client-section">
    <summary>Cliente <span>{quote.clientName || 'Opcional · agregar o elegir'}</span></summary>
    {clients.length > 0 && <label>Cliente guardado<select aria-label="Cliente guardado" value="" onChange={event => {
      const client = clients.find(c => String(c.id) === event.target.value);
      if (client) onSelect(client);
    }}><option value="">Selecciona para autocompletar</option>{clients.map(c => <option key={c.id} value={String(c.id)}>{c.name}</option>)}</select></label>}
    <div className="cotiq-quick-client-grid">
      <label>Nombre del cliente<input name="clientName" autoComplete="name" value={quote.clientName || ''} onChange={e => onChange({ ...quote, clientName: e.target.value })} /></label>
      <label>Teléfono, si lo tienes<input type="tel" name="clientPhone" autoComplete="tel" value={quote.clientPhone || ''} onChange={e => onChange({ ...quote, clientPhone: e.target.value })} /></label>
    </div>
    <details><summary>Más datos del cliente{hasDetails ? ' · con información guardada' : ''}</summary><div className="cotiq-quick-client-grid">
      {[
        ['clientContact', 'Persona de contacto', 'text', 'off'],
        ['clientEmail', 'Correo electrónico', 'email', 'email'],
        ['clientRfc', 'RFC, si se requiere', 'text', 'off'],
        ['projectLocation', 'Dirección del trabajo', 'text', 'street-address']
      ].map(([key, label, type, autocomplete]) => <label key={key}>{label}<input name={key} type={type} autoComplete={autocomplete} value={quote[key] || ''} onChange={e => onChange({ ...quote, [key]: e.target.value })} /></label>)}
    </div></details>
  </details>;
}
