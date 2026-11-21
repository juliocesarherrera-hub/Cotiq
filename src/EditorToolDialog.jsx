import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { trapDialogTab } from './dialog-focus.js';

export default function EditorToolDialog({ title, description, onClose, children }) {
  const dialog = useRef(null);
  useEffect(() => {
    const previous = document.activeElement;
    const element = dialog.current;
    element.showModal();
    return () => { element.close(); if (previous?.isConnected) previous.focus(); };
  }, []);
  return <dialog ref={dialog} tabIndex={-1} className="cotiq-tool-dialog" aria-labelledby="editor-tool-title" onKeyDown={trapDialogTab} onCancel={event => { event.preventDefault(); onClose(); }}>
    <header className="cotiq-tool-heading"><div><h2 id="editor-tool-title">{title}</h2>{description && <p>{description}</p>}</div><button type="button" aria-label="Cerrar panel" onClick={onClose}><X size={18} aria-hidden="true" /></button></header>
    <div className="cotiq-tool-body">{children}</div>
    <footer className="cotiq-tool-footer"><button type="button" onClick={onClose}>Listo</button></footer>
  </dialog>;
}
