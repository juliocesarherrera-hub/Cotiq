import React, { useEffect, useRef, useState } from 'react';
import { Camera, StickyNote, X } from 'lucide-react';

export default function QuoteAttachments({ quote, onChange, onPhotoUpload }) {
  const [editingNote, setEditingNote] = useState(false);
  const [uploading,setUploading]=useState(false);
  const photoInput = useRef(null);
  const photoButton = useRef(null);
  const noteButton = useRef(null);
  const noteInput = useRef(null);
  useEffect(() => { if (editingNote) noteInput.current?.focus(); }, [editingNote]);
  const closeNote = () => { setEditingNote(false); noteButton.current?.focus(); };

  return <section className="cotiq-document-attachments" aria-label="Detalles del documento">
    <div className="cotiq-attachment-actions">
      <button ref={noteButton} type="button" className="cotiq-inline-secondary" aria-expanded={editingNote} onClick={() => editingNote ? closeNote() : setEditingNote(true)}>
        <StickyNote size={16} aria-hidden="true" />{editingNote ? 'Cerrar nota' : quote.projectNote ? 'Editar nota' : 'Agregar nota'}
      </button>
      <button ref={photoButton} type="button" aria-label="Fotografía" aria-busy={uploading} disabled={uploading} className="cotiq-inline-secondary" onClick={() => photoInput.current?.click()}>
        <Camera size={18} aria-hidden="true" />{uploading?'Preparando…':'Fotografía'}{quote.photos?.length > 0 && <span> ({quote.photos.length})</span>}
      </button>
    </div>
    {editingNote && <label>Nota para el cliente
      <textarea ref={noteInput} aria-label="Nota para el cliente" rows={2} name="projectNote" autoComplete="off" value={quote.projectNote || ''}
        onChange={e => onChange({ ...quote, projectNote: e.target.value })}
        onKeyDown={e => { if (e.key === 'Escape') { e.stopPropagation(); closeNote(); } }}
        placeholder="Detalles particulares de este trabajo…" />
    </label>}
    <input ref={photoInput} type="file" accept="image/*" multiple
      onChange={async event => { const input=event.currentTarget;setUploading(true);try{await onPhotoUpload(event);}finally{input.value='';setUploading(false);} }}
      className="cotiq-file-input" tabIndex={-1} aria-label="Adjuntar fotografías del trabajo" />
    {quote.photos?.length > 0 && <div className="cotiq-photo-strip" aria-label="Fotografías adjuntas">
      {quote.photos.map((photo, index) => {
        const photoSrc = typeof photo === 'string' ? photo : (photo?.dataUrl || photo?.url || photo?.src || '');
        return <div key={photo?.id || index}>
          <img src={photoSrc} width="96" height="80" alt={`Evidencia ${index + 1}`} />
          <button type="button" aria-label={`Quitar fotografía ${index + 1}`} onClick={() => {
            onChange(current => ({ ...current, photos: current.photos.filter((_, i) => i !== index) }));
            photoButton.current?.focus();
          }}><X size={14} aria-hidden="true" /></button>
        </div>;
      })}
    </div>}
  </section>;
}
