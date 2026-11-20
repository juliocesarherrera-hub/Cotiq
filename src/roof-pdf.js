export async function generateRoofPdf(element) {
  if (!element) throw new Error('No se encontró el documento.');
  const surface = document.createElement('div');
  surface.className = 'roof-app roof-pdf-surface';
  surface.append(element.cloneNode(true));
  const { default: html2pdf } = await import('html2pdf.js');
  const blob = await html2pdf().set({
    margin: [12, 12, 12, 12], image: { type: 'jpeg', quality: 0.95 },
    html2canvas: { scale: 2, useCORS: false, backgroundColor: '#ffffff', windowWidth: 1024, scrollX: 0, scrollY: 0 },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
    pagebreak: { mode: ['css', 'legacy'] }
  }).from(surface).toPdf().outputPdf('blob');
  if (!(blob instanceof Blob) || blob.size < 100) throw new Error('No se pudo generar el documento PDF.');
  return blob;
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
