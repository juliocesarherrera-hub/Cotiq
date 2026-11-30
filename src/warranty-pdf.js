import { jsPDF } from 'jspdf';
import { documentFolio, documentIssuer } from './commercial-document.js';
import { detectQuoteAreaAndSystem } from './quote-differentiators-pro.js';

export function detectWarrantyYears(quote) {
  const savedYears = Number(quote?.warrantyPolicy?.years);
  if (savedYears > 0) return savedYears;

  const wpYears = Number(quote?.waterproof?.warrantyYears);
  if (wpYears > 0) return wpYears;

  const text = `${quote?.warrantyInfo || ''} ${quote?.waterproof?.templateName || ''} ${quote?.scope || ''}`;
  const match = text.match(/(\d+)\s*a(?:ñ|n)os?/i);
  if (match) {
    const parsed = Number(match[1]);
    if (parsed > 0 && parsed <= 30) return parsed;
  }
  return 5;
}

export function calculateExpirationDate(startDateIso, years) {
  const base = startDateIso ? new Date(`${startDateIso}T12:00:00`) : new Date();
  if (Number.isNaN(base.getTime())) return '';
  const end = new Date(base);
  end.setFullYear(end.getFullYear() + Math.max(1, Number(years) || 1));
  return end.toISOString().slice(0, 10);
}

export function formatSpanishDate(isoDate) {
  if (!isoDate) return 'Por definir';
  const parsed = new Date(`${isoDate}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('es-MX', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

export function buildWarrantyVerificationCode(quote, policyData) {
  const raw = [
    documentFolio(quote) || quote?.id || 'COTIQ',
    quote?.clientName || '',
    policyData?.startDate || '',
    policyData?.years || 5,
    policyData?.area || 0
  ].join('|');

  let hash = 2166136261;
  for (let i = 0; i < raw.length; i += 1) {
    hash ^= raw.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const hex = (hash >>> 0).toString(16).toUpperCase().padStart(8, '0');
  return `CTQ-${hex.slice(0, 4)}-${hex.slice(4, 8)}`;
}

async function toPdfSafeImage(source) {
  if (!source || typeof source !== 'string') return null;
  if (/^data:image\/(png|jpe?g);/i.test(source)) return source;
  return await new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const timer = setTimeout(() => resolve(null), 5000);
    img.onload = () => {
      clearTimeout(timer);
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || img.width || 240;
        canvas.height = img.naturalHeight || img.height || 120;
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(null);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/png'));
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => {
      clearTimeout(timer);
      resolve(null);
    };
    img.src = source;
  });
}

export async function generateWarrantyPdf(quote, company, policyData, { returnBlob = false } = {}) {
  const issuer = documentIssuer(quote, company);
  const detected = detectQuoteAreaAndSystem(quote);
  const quoteFolio = documentFolio(quote) || 'SIN-FOLIO';
  const policyFolio = `POL-${quoteFolio}`;
  const years = Math.max(1, Number(policyData?.years) || detectWarrantyYears(quote));
  const area = Number(policyData?.area) > 0 ? Number(policyData.area) : detected.area;
  const systemLabel = (policyData?.systemLabel || detected.systemLabel || 'Sistema Impermeabilizante Profesional').trim();
  const startDate = policyData?.startDate || new Date().toISOString().slice(0, 10);
  const endDate = calculateExpirationDate(startDate, years);
  const location = (policyData?.projectLocation || quote?.projectLocation || 'Domicilio registrado del cliente').trim();
  const clientName = (policyData?.clientName || quote?.clientName || 'Propietario / Cliente').trim();
  const customNotes = (policyData?.notes || '').trim();
  const verificationCode = buildWarrantyVerificationCode(quote, { startDate, years, area });

  const safeLogo = await toPdfSafeImage(issuer.logo || company?.logo);
  const safeIssuerSig = await toPdfSafeImage(quote?.signatureIssuer || company?.signatureIssuer);
  const safeClientSig = await toPdfSafeImage(quote?.signatureClient);

  const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
  const left = 16;
  const right = 194;
  const width = right - left;

  const dark = [15, 23, 42];
  const muted = [71, 85, 105];
  const emeraldDark = [20, 83, 45];
  const emeraldLight = [236, 253, 245];
  const border = [203, 213, 225];

  pdf.setFillColor(...emeraldDark);
  pdf.rect(0, 0, 210, 36, 'F');

  let textStartX = left;
  if (safeLogo) {
    try {
      const fmt = safeLogo.startsWith('data:image/jpeg') ? 'JPEG' : 'PNG';
      pdf.setFillColor(255, 255, 255);
      pdf.roundedRect(left, 7, 22, 22, 2, 2, 'F');
      pdf.addImage(safeLogo, fmt, left + 1.5, 8.5, 19, 19);
      textStartX = left + 26;
    } catch {
      textStartX = left;
    }
  }

  const badgeW = 64;
  const badgeX = right - badgeW;
  const badgeY = 6.5;
  const badgeH = 23;

  const maxHeaderLeftW = Math.max(58, badgeX - textStartX - 6);
  const fitHeaderLine = (txt) => pdf.splitTextToSize(String(txt), maxHeaderLeftW)[0] || '';

  pdf.setTextColor(255, 255, 255);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(13);
  pdf.text(fitHeaderLine(issuer.name || 'Contratista Especializado'), textStartX, 12.5);

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8.5);
  let headerY = 18;

  const phoneAndRfc = [issuer.phone ? `Tel: ${issuer.phone}` : '', issuer.rfc ? `RFC: ${issuer.rfc}` : '']
    .filter(Boolean)
    .join(' \u00b7 ');
  if (phoneAndRfc) {
    pdf.text(fitHeaderLine(phoneAndRfc), textStartX, headerY);
    headerY += 4.8;
  }

  if (issuer.email) {
    pdf.text(fitHeaderLine(issuer.email), textStartX, headerY);
    headerY += 4.8;
  }

  if (issuer.address) {
    pdf.setFontSize(8);
    pdf.text(fitHeaderLine(issuer.address), textStartX, headerY);
  }

  pdf.setFillColor(14, 62, 34);
  pdf.setDrawColor(134, 239, 172);
  pdf.setLineWidth(0.3);
  pdf.roundedRect(badgeX, badgeY, badgeW, badgeH, 2, 2, 'FD');

  const badgeTextX = badgeX + 4;
  pdf.setTextColor(255, 255, 255);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(9.5);
  pdf.text('P\u00d3LIZA DE GARANT\u00cdA', badgeTextX, 12.5);

  pdf.setTextColor(187, 247, 208);
  pdf.setFontSize(8.8);
  pdf.text(`Folio: ${policyFolio}`, badgeTextX, 18);

  pdf.setTextColor(255, 255, 255);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8.2);
  pdf.text(`Vigencia: ${years} ${years === 1 ? 'a\u00f1o' : 'a\u00f1os'}`, badgeTextX, 23.2);

  let y = 43;

  pdf.setFillColor(...emeraldLight);
  pdf.setDrawColor(134, 239, 172);
  pdf.roundedRect(left, y, width, 46, 2.5, 2.5, 'FD');

  pdf.setTextColor(...emeraldDark);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(10);
  pdf.text('CERTIFICADO DE ENTREGA Y GARANTÍA DE IMPERMEABILIZACIÓN', left + 4, y + 6.5);

  const col1X = left + 4;
  const col2X = left + width / 2 + 2;
  const halfW = width / 2 - 6;

  const drawField = (label, val, x, posY) => {
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(7.8);
    pdf.setTextColor(...muted);
    pdf.text(label.toUpperCase(), x, posY);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(9.2);
    pdf.setTextColor(...dark);
    const lines = pdf.splitTextToSize(String(val || '—'), halfW);
    pdf.text(lines.slice(0, 2), x, posY + 4.2);
  };

  drawField('Propietario / Cliente', clientName, col1X, y + 13);
  drawField('Cotización de referencia', quoteFolio, col2X, y + 13);

  drawField('Inmueble protegido', location, col1X, y + 24.5);
  drawField('Sistema y superficie', `${systemLabel}${area > 0 ? ` (${area} m²)` : ''}`, col2X, y + 24.5);

  drawField('Inicio de garantía (Entrega)', formatSpanishDate(startDate), col1X, y + 36);
  drawField('Vencimiento de garantía', formatSpanishDate(endDate), col2X, y + 36);

  y += 53;

  const drawSection = (title, bullets) => {
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(9.8);
    pdf.setTextColor(...emeraldDark);
    pdf.text(title, left, y);
    y += 2;
    pdf.setDrawColor(...border);
    pdf.setLineWidth(0.3);
    pdf.line(left, y, right, y);
    y += 4.5;

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8.7);
    pdf.setTextColor(...dark);

    for (const item of bullets) {
      const lines = pdf.splitTextToSize(`• ${item}`, width);
      pdf.text(lines, left, y);
      y += lines.length * 4.1 + 1.4;
    }
    y += 2.5;
  };

  drawSection('1. ALCANCE DE LA COBERTURA', [
    `Se garantiza por un periodo de ${years} ${years === 1 ? 'año' : 'años'} (del ${formatSpanishDate(startDate)} al ${formatSpanishDate(endDate)}) la hermeticidad hidráulica y correcta adherencia del sistema "${systemLabel}" aplicado en el área contratada.`,
    'Cubre mano de obra y reposición puntual de material impermeabilizante en caso de filtraciones pluviales originadas por defectos de aplicación o falla prematura del recubrimiento instalado.',
    'Para hacer válida esta póliza, el propietario deberá reportar cualquier incidencia por escrito o vía WhatsApp dentro de las 72 horas siguientes a su detección, presentando este folio.'
  ]);

  drawSection('2. MANTENIMIENTO PREVENTIVO OBLIGATORIO DEL PROPIETARIO', [
    'Realizar limpieza y desazolve de bajantes pluviales, coladeras y chaflanes al menos cada 6 meses (antes y después de cada temporada de lluvias) para evitar acumulación de hojas, tierra o basura.',
    'Mantener la superficie libre de objetos punzocortantes, macetas directas sin base o arrastre de mobiliario pesado que puedan rasgar la membrana impermeabilizante.'
  ]);

  drawSection('3. EXCLUSIONES Y CAUSAS DE INVALIDACIÓN', [
    'Perforaciones, anclajes o instalaciones posteriores sobre la losa (antenas, calentadores solares, bases de tinacos, equipos de aire acondicionado) realizados sin sellado técnico autorizado.',
    'Fisuras o grietas nuevas derivadas de movimientos estructurales, asentamientos del inmueble, sismos o dilatación térmica extrema de la losa.',
    'Encharcamientos prolongados causados por falta de pendiente hidráulica en la losa cuando la renivelación no fue incluida en el presupuesto aprobado, así como aplicación de solventes o químicos abrasivos.'
  ]);

  if (customNotes) {
    drawSection('4. OBSERVACIONES PARTICULARES DE ENTREGA', [customNotes]);
  }

  const sigY = Math.max(y + 4, 240);
  const sigW = (width - 18) / 2;

  if (safeIssuerSig) {
    try {
      const fmt = safeIssuerSig.startsWith('data:image/jpeg') ? 'JPEG' : 'PNG';
      pdf.addImage(safeIssuerSig, fmt, left + 12, sigY, 45, 16);
    } catch {}
  }
  if (safeClientSig) {
    try {
      const fmt = safeClientSig.startsWith('data:image/jpeg') ? 'JPEG' : 'PNG';
      pdf.addImage(safeClientSig, fmt, left + sigW + 30, sigY, 45, 16);
    } catch {}
  }

  pdf.setDrawColor(100, 116, 139);
  pdf.setLineWidth(0.35);
  pdf.line(left, sigY + 18, left + sigW, sigY + 18);
  pdf.line(left + sigW + 18, sigY + 18, right, sigY + 18);

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(8.8);
  pdf.setTextColor(...dark);
  pdf.text(issuer.name || 'Emisor / Contratista', left + sigW / 2, sigY + 22.5, { align: 'center' });
  pdf.text(clientName, left + sigW + 18 + sigW / 2, sigY + 22.5, { align: 'center' });

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(7.8);
  pdf.setTextColor(...muted);
  pdf.text('Responsable Técnico / Empresa Emisora', left + sigW / 2, sigY + 26.5, { align: 'center' });
  pdf.text('Propietario / Recibe Obra de Conformidad', left + sigW + 18 + sigW / 2, sigY + 26.5, { align: 'center' });

  pdf.setDrawColor(...border);
  pdf.setLineWidth(0.25);
  pdf.line(left, 282, right, 282);
  pdf.setFontSize(7.8);
  pdf.setTextColor(...muted);
  pdf.text(`Certificado digital emitido con COTIQ · Código de verificación: ${verificationCode}`, left, 287.5);
  pdf.text('Página 1 / 1', right, 287.5, { align: 'right' });

  const safeFilename = `${policyFolio}_${clientName.replace(/[^a-zA-Z0-9_-]+/g, '_')}.pdf`;

  if (returnBlob) {
    return {
      blob: pdf.output('blob'),
      filename: safeFilename,
      policyFolio,
      verificationCode,
      endDate
    };
  }

  pdf.save(safeFilename);
  return { filename: safeFilename, policyFolio, verificationCode, endDate };
}