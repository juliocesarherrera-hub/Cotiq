import React, { useState } from 'react';
import { backupDigest, compareBackup, createBackup, validateBackup } from './roof-storage.js';
import { downloadBlob } from './roof-pdf.js';

export default function BackupPanel() {
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const exportData = async () => {
    setBusy(true); setError(''); setMessage('');
    try {
      const backup = createBackup(localStorage);
      const digest = await backupDigest(backup);
      downloadBlob(new Blob([JSON.stringify({ ...backup, sha256: digest }, null, 2)], { type: 'application/json' }), `cotia-respaldo-${new Date().toISOString().slice(0, 10)}.json`);
      setMessage(`Respaldo exportado: ${Object.keys(backup.entries).length} entradas. Selecciona el archivo descargado para verificar su integridad y compararlo con este navegador.`);
    } catch { setError('No se pudo exportar el respaldo. Comprueba el acceso al almacenamiento y las descargas.'); }
    finally { setBusy(false); }
  };
  const verify = async e => {
    const file = e.target.files?.[0]; if (!file) return;
    setError(''); setMessage(''); setBusy(true);
    try {
      if (file.size > 50 * 1024 * 1024) throw new Error('El respaldo supera el límite de verificación de 50 MB.');
      const backup = validateBackup(JSON.parse(await file.text()));
      const digest = await backupDigest(backup);
      if (backup.sha256 !== digest) throw new Error('La huella del respaldo no coincide. Conserva el original y vuelve a exportar.');
      const comparison = compareBackup(localStorage, backup);
      const matches = comparison.filter(x => x.matches).length;
      setMessage(`Integridad SHA-256 correcta. ${matches} de ${comparison.length} entradas coinciden exactamente con este navegador. ${comparison.length - matches} cambiaron o no están presentes. Verificar no restaura ni sobrescribe datos.`);
    } catch (err) { setError(err.message || 'Archivo inválido.'); }
    finally { setBusy(false); e.target.value = ''; }
  };
  return <section className="roof-backup"><h1>Respalda tu trabajo</h1><p>Exporta cotizaciones, clientes, catálogo y configuración de este navegador, incluidos los datos del editor anterior.</p>
    <p className="roof-note">El archivo contiene información del negocio y de clientes. Guárdalo en un lugar privado. Solo incluye los datos de este origen y perfil del navegador.</p>
    <div className="roof-actions"><button className="roof-primary" disabled={busy} onClick={exportData}>{busy ? 'Procesando…' : 'Exportar respaldo'}</button><label className="roof-file-button">Verificar un respaldo<input type="file" accept="application/json,.json" disabled={busy} onChange={verify} /></label></div>
    <p role="status">{message}</p>{error && <p role="alert" className="roof-error">{error}</p>}
    <p>Los documentos anteriores siguen disponibles en el <a href="?classic=1">editor anterior</a>. No se migran ni se asignan a ninguna cuenta desde este flujo.</p>
  </section>;
}
