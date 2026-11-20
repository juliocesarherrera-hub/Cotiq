import { validateService } from './roof-model.js';

export const ROOF_KEY = 'cotiq_roof_v1';

export function readRoof(storage) {
  const raw = storage.getItem(ROOF_KEY);
  if (raw === null) return { version: 1, services: [], quotes: [] };
  const data = JSON.parse(raw);
  if (data.version !== 1 || !Array.isArray(data.services) || !Array.isArray(data.quotes)) {
    throw new Error('Los datos locales no tienen un formato compatible. Exporta un respaldo antes de continuar.');
  }
  for (const service of data.services) {
    if (!service || typeof service.id !== 'string' || !Array.isArray(service.extras)) throw new Error('Servicio local inválido.');
    validateService(service);
  }
  for (const quote of data.quotes) {
    if (!quote || quote.version !== 1 || typeof quote.id !== 'string' || !Number.isFinite(Date.parse(quote.createdAt)) || !quote.service || !quote.calculation) throw new Error('Cotización local inválida.');
    validateService(quote.service);
    const c = quote.calculation;
    if (!Array.isArray(c.lines) || !c.lines.length || !Number.isFinite(c.area) || c.area <= 0 || !Number.isFinite(c.taxPercent)) throw new Error('Desglose local inválido.');
    for (const value of [c.subtotalCents, c.taxCents, c.totalCents]) if (!Number.isSafeInteger(value) || value < 0) throw new Error('Importe local inválido.');
    for (const line of c.lines) if (!line || typeof line.name !== 'string' || typeof line.unit !== 'string' || !Number.isFinite(line.quantity) || line.quantity <= 0 || !Number.isSafeInteger(line.rateCents) || !Number.isSafeInteger(line.amountCents)) throw new Error('Partida local inválida.');
    for (const value of [quote.client, quote.location, quote.notes]) if (typeof value !== 'string') throw new Error('Datos locales inválidos.');
    if (quote.issuer && (typeof quote.issuer.name !== 'string' || typeof quote.issuer.phone !== 'string')) throw new Error('Datos del negocio inválidos.');
  }
  return data;
}

export function writeRoof(storage, data, previous) {
  if (previous && JSON.stringify(readRoof(storage)) !== JSON.stringify(previous)) {
    throw new Error('Los datos cambiaron en otra pestaña. Recarga antes de guardar.');
  }
  const raw = JSON.stringify(data);
  storage.setItem(ROOF_KEY, raw);
  if (storage.getItem(ROOF_KEY) !== raw) throw new Error('No se pudo verificar el guardado.');
}

export function createBackup(storage) {
  const entries = {};
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (/^(cotiq_|pf_)/.test(key)) entries[key] = storage.getItem(key);
  }
  return { format: 'cotiq-backup', version: 1, createdAt: new Date().toISOString(), entries };
}

export function validateBackup(value) {
  if (value?.format !== 'cotiq-backup' || value.version !== 1 || !value.entries || Array.isArray(value.entries) || typeof value.entries !== 'object') {
    throw new Error('El archivo no es un respaldo compatible de Cotiq.');
  }
  for (const [key, raw] of Object.entries(value.entries)) {
    if (!/^(cotiq_|pf_)/.test(key) || typeof raw !== 'string') throw new Error('El respaldo contiene una entrada inválida.');
  }
  return value;
}

export async function backupDigest(backup) {
  const canonical = JSON.stringify(Object.entries(validateBackup(backup).entries).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0));
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(canonical));
  return Array.from(new Uint8Array(bytes), n => n.toString(16).padStart(2, '0')).join('');
}

export function compareBackup(storage, backup) {
  validateBackup(backup);
  return Object.entries(backup.entries).map(([key, raw]) => ({ key, matches: storage.getItem(key) === raw }));
}

