import React, { useEffect, useRef, useState } from 'react';
import { Search, UserRound, Plus, Pencil, Check, ArrowLeft, X } from 'lucide-react';

const normalized = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export default function QuoteClientFields({ quote, clients = [], onChange, onSelect, onSave, searching, onSearchingChange }) {
  const [query, setQuery] = useState('');
  const [internalMode, setInternalMode] = useState(null); // 'edit' | 'create' | 'select' | null
  const [saveStatus, setSaveStatus] = useState('');
  const searchInputRef = useRef(null);
  const nameInputRef = useRef(null);

  const hasClient = Boolean(String(quote.clientName || '').trim());
  const mode = searching ? 'select' : (internalMode || (hasClient ? 'summary' : 'empty'));

  // Autofocus en el input según el modo
  useEffect(() => {
    if (mode === 'select') {
      searchInputRef.current?.focus();
    } else if (mode === 'edit' || mode === 'create') {
      nameInputRef.current?.focus();
    }
  }, [mode]);

  const matches = (clients || []).filter(c =>
    normalized(`${c.name} ${c.contact || ''} ${c.phone || ''} ${c.email || ''}`).includes(normalized(query))
  ).slice(0, 6);

  const updateField = (key, value) => {
    setSaveStatus('');
    onChange(current => ({ ...current, [key]: value }));
  };

  const handleSelectClient = client => {
    onSelect(client);
    setQuery('');
    setSaveStatus('');
    setInternalMode(null);
    onSearchingChange(false);
  };

  const handleStartCreate = (initialName = '') => {
    onChange(current => ({
      ...current,
      clientName: initialName,
      clientContact: '',
      clientPhone: '',
      clientEmail: '',
      clientRfc: '',
      projectLocation: ''
    }));
    setSaveStatus('');
    onSearchingChange(false);
    setInternalMode('create');
  };

  const handleSaveToDirectory = () => {
    try {
      onSave(quote);
      setSaveStatus('saved');
    } catch (error) {
      setSaveStatus(
        error.name === 'QuotaExceededError'
          ? 'Sin espacio para guardar en el directorio. Los datos se conservan en esta cotización.'
          : error.message || 'No se pudo guardar el cliente en el directorio.'
      );
    }
  };

  const handleCloseForm = () => {
    setInternalMode(null);
    setQuery('');
    onSearchingChange(false);
  };

  return (
    <section className="cotiq-client-inline" aria-labelledby="quote-client-heading">
      {/* 1. MODO HABITUAL CON CLIENTE: Tarjeta de resumen limpia */}
      {mode === 'summary' && (
        <div className="cotiq-client-card cotiq-client-summary-card">
          <div className="cotiq-client-card-header">
            <div className="cotiq-client-title-badge">
              <UserRound size={15} aria-hidden="true" />
              <span id="quote-client-heading">Cliente</span>
            </div>
            <div className="cotiq-client-card-actions">
              <button
                type="button"
                className="cotiq-btn-subtle"
                aria-label="Editar datos de este cliente para la cotización"
                title="Editar datos de la cotización"
                onClick={() => setInternalMode('edit')}
              >
                <Pencil size={13} aria-hidden="true" />
                <span>Editar</span>
              </button>
              <button
                type="button"
                className="cotiq-btn-subtle"
                aria-label="Cambiar cliente"
                onClick={() => {
                  onSearchingChange(true);
                  setInternalMode('select');
                }}
              >
                Cambiar
              </button>
            </div>
          </div>

          <div className="cotiq-client-summary-body">
            <strong className="cotiq-client-name">{quote.clientName}</strong>
            <div className="cotiq-client-meta-details">
              {quote.clientContact && <span>Contacto: {quote.clientContact}</span>}
              {quote.clientPhone && <span>Tel. {quote.clientPhone}</span>}
              {quote.clientEmail && <span>{quote.clientEmail}</span>}
              {quote.projectLocation && <span>Obra: {quote.projectLocation}</span>}
            </div>
          </div>
        </div>
      )}

      {/* 2. MODO HABITUAL SIN CLIENTE: Tarjeta vacía con llamado a la acción claro */}
      {mode === 'empty' && (
        <div className="cotiq-client-card cotiq-client-empty-card">
          <div className="cotiq-client-empty-lead">
            <div className="cotiq-client-empty-icon">
              <UserRound size={20} aria-hidden="true" />
            </div>
            <div>
              <strong id="quote-client-heading">Sin cliente asignado</strong>
              <p>Agrega el cliente para personalizar el documento comercial.</p>
            </div>
          </div>
          <button
            type="button"
            className="cotiq-btn-action"
            onClick={() => {
              onSearchingChange(true);
              setInternalMode('select');
            }}
          >
            <Plus size={16} aria-hidden="true" />
            <span>Agregar cliente</span>
          </button>
        </div>
      )}

      {/* 3. MODO BÚSQUEDA Y SELECCIÓN UNIFICADA: Sin opciones contradictorias */}
      {mode === 'select' && (
        <div className="cotiq-client-card cotiq-client-select-card" role="region" aria-label="Seleccionar o crear cliente">
          <div className="cotiq-client-card-header">
            <div className="cotiq-client-title-badge">
              <Search size={15} aria-hidden="true" />
              <span id="quote-client-heading">Seleccionar cliente</span>
            </div>
            <button
              type="button"
              className="cotiq-btn-icon"
              aria-label="Cerrar selección de cliente"
              onClick={handleCloseForm}
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>

          <div className="cotiq-client-search-field">
            <Search size={16} className="cotiq-client-search-icon" aria-hidden="true" />
            <input
              ref={searchInputRef}
              type="search"
              autoComplete="off"
              aria-label="Buscar cliente por nombre, teléfono o correo"
              placeholder="Buscar cliente guardado o escribir nombre..."
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  if (matches.length === 1) {
                    handleSelectClient(matches[0]);
                  } else if (query.trim()) {
                    handleStartCreate(query.trim());
                  }
                } else if (e.key === 'Escape') {
                  handleCloseForm();
                }
              }}
            />
            {query && (
              <button
                type="button"
                className="cotiq-btn-clear"
                aria-label="Limpiar búsqueda"
                onClick={() => setQuery('')}
              >
                <X size={14} aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Resultados filtrados o lista rápida */}
          <div className="cotiq-client-picker-list" role="listbox" aria-label="Clientes disponibles">
            {matches.length > 0 && (
              <div className="cotiq-client-results-group">
                <span className="cotiq-client-group-label">Clientes en directorio</span>
                {matches.map(client => (
                  <button
                    type="button"
                    key={client.id}
                    className="cotiq-client-picker-item"
                    onClick={() => handleSelectClient(client)}
                  >
                    <div className="cotiq-client-picker-info">
                      <strong>{client.name}</strong>
                      <small>
                        {[client.contact, client.phone, client.email].filter(Boolean).join(' · ') || 'Guardado'}
                      </small>
                    </div>
                    <span className="cotiq-client-picker-action">Seleccionar</span>
                  </button>
                ))}
              </div>
            )}

            {query.trim() && (
              <button
                type="button"
                className="cotiq-client-create-option"
                onClick={() => handleStartCreate(query.trim())}
              >
                <Plus size={16} aria-hidden="true" />
                <span>Usar <strong>«{query.trim()}»</strong> como cliente nuevo</span>
              </button>
            )}

            {!query.trim() && matches.length === 0 && (
              <div className="cotiq-client-empty-picker">
                <p>No hay clientes guardados en este navegador.</p>
                <button
                  type="button"
                  className="cotiq-btn-subtle"
                  onClick={() => handleStartCreate('')}
                >
                  <Plus size={14} aria-hidden="true" />
                  <span>Crear cliente nuevo</span>
                </button>
              </div>
            )}

            {!query.trim() && matches.length > 0 && (
              <button
                type="button"
                className="cotiq-client-create-option cotiq-client-create-option--alt"
                onClick={() => handleStartCreate('')}
              >
                <Plus size={15} aria-hidden="true" />
                <span>Registrar un cliente nuevo</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* 4. MODO EDICIÓN O CREACIÓN: Formulario ordenado y equilibrado */}
      {(mode === 'edit' || mode === 'create') && (
        <div className="cotiq-client-card cotiq-client-form-card" role="region" aria-label="Formulario de cliente">
          <div className="cotiq-client-card-header">
            <div className="cotiq-client-title-badge">
              <UserRound size={15} aria-hidden="true" />
              <span id="quote-client-heading">{mode === 'create' ? 'Nuevo cliente' : 'Datos del cliente'}</span>
            </div>
            <button
              type="button"
              className="cotiq-btn-subtle"
              onClick={handleCloseForm}
            >
              <ArrowLeft size={13} aria-hidden="true" />
              <span>Volver</span>
            </button>
          </div>

          <p className="cotiq-client-form-help">
            Los datos se aplican directamente a esta cotización.
          </p>

          <div className="cotiq-client-fields-grid">
            <div className="cotiq-field cotiq-field--full">
              <label htmlFor="cq-client-name">Nombre o Razón Social *</label>
              <input
                ref={nameInputRef}
                id="cq-client-name"
                name="clientName"
                autoComplete="name"
                placeholder="Ej. Arq. Patricia Mendoza o Constructora Norte"
                value={quote.clientName || ''}
                onChange={e => updateField('clientName', e.target.value)}
              />
            </div>

            <div className="cotiq-field">
              <label htmlFor="cq-client-phone">Teléfono de contacto</label>
              <input
                id="cq-client-phone"
                name="clientPhone"
                type="tel"
                autoComplete="tel"
                placeholder="Ej. 55 1234 5678"
                value={quote.clientPhone || ''}
                onChange={e => updateField('clientPhone', e.target.value)}
              />
            </div>

            <div className="cotiq-field">
              <label htmlFor="cq-client-contact">Persona de atención</label>
              <input
                id="cq-client-contact"
                name="clientContact"
                autoComplete="off"
                placeholder="Ej. Lic. Roberto Gómez"
                value={quote.clientContact || ''}
                onChange={e => updateField('clientContact', e.target.value)}
              />
            </div>

            <div className="cotiq-field">
              <label htmlFor="cq-client-email">Correo electrónico</label>
              <input
                id="cq-client-email"
                name="clientEmail"
                type="email"
                autoComplete="email"
                placeholder="cliente@ejemplo.com"
                value={quote.clientEmail || ''}
                onChange={e => updateField('clientEmail', e.target.value)}
              />
            </div>

            <div className="cotiq-field">
              <label htmlFor="cq-client-rfc">RFC (opcional)</label>
              <input
                id="cq-client-rfc"
                name="clientRfc"
                autoComplete="off"
                placeholder="XAXX010101000"
                value={quote.clientRfc || ''}
                onChange={e => updateField('clientRfc', e.target.value)}
              />
            </div>

            <div className="cotiq-field cotiq-field--full">
              <label htmlFor="cq-project-location">Ubicación / Dirección de la obra</label>
              <input
                id="cq-project-location"
                name="projectLocation"
                autoComplete="street-address"
                placeholder="Ej. Av. Universidad 120, Col. del Valle"
                value={quote.projectLocation || ''}
                onChange={e => updateField('projectLocation', e.target.value)}
              />
            </div>
          </div>

          <div className="cotiq-client-form-footer">
            <button
              type="button"
              className="cotiq-btn-action"
              onClick={handleCloseForm}
            >
              <Check size={15} aria-hidden="true" />
              <span>Listo</span>
            </button>

            {hasClient && (
              <button
                type="button"
                className="cotiq-btn-subtle"
                disabled={saveStatus === 'saved'}
                onClick={handleSaveToDirectory}
                title="Guarda una copia en tu directorio para reutilizarlo en futuras cotizaciones"
              >
                {saveStatus === 'saved' ? (
                  <>
                    <Check size={13} aria-hidden="true" />
                    <span>Guardado en directorio</span>
                  </>
                ) : (
                  <span>Guardar en directorio</span>
                )}
              </button>
            )}
          </div>

          {saveStatus && saveStatus !== 'saved' && (
            <p role="alert" className="cotiq-client-status-msg cotiq-client-status-msg--error">
              {saveStatus}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
