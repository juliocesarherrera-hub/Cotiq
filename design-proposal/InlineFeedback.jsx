import React from 'react';
import { X } from 'lucide-react';

export default function InlineFeedback({ notice, dismiss }) {
  if (!notice) return null;
  return <div className={`inline-feedback ${notice.tone}`} role={notice.tone === 'error' ? 'alert' : 'status'}><p>{notice.text}</p><button className="icon-button" type="button" aria-label="Cerrar mensaje" onClick={dismiss}><X size={17} aria-hidden="true" /></button></div>;
}
