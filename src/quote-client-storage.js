export function saveQuoteClient(storage, quote) {
  const name = String(quote.clientName || '').trim();
  if (!name) throw new Error('Escribe el nombre antes de guardar el cliente.');
  const raw = storage.getItem('cotiq_clients');
  const clients = raw === null ? [] : JSON.parse(raw);
  if (!Array.isArray(clients)) throw new Error('No se pudo leer la lista de clientes. Conserva un respaldo antes de continuar.');
  const client = {
    id: crypto.randomUUID(), name, contact: quote.clientContact || '', phone: quote.clientPhone || '',
    email: quote.clientEmail || '', rfc: quote.clientRfc || '', location: quote.projectLocation || ''
  };
  const next = [client, ...clients];
  const serialized = JSON.stringify(next);
  storage.setItem('cotiq_clients', serialized);
  if (storage.getItem('cotiq_clients') !== serialized) throw new Error('No se pudo verificar el guardado del cliente.');
  return { client, clients: next };
}
