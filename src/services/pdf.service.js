import PDFDocument from 'pdfkit';

const toBuffer = (doc) =>
  new Promise((resolve, reject) => {
    const chunks = [];
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
  });

// pdf super simple, sin filigranas. metemos lo basico del albaran
export const buildDeliveryNotePdf = async (dn) => {
  const doc = new PDFDocument({ margin: 40 });
  const out = toBuffer(doc);

  doc.fontSize(18).text('Albaran', { align: 'center' });
  doc.moveDown();

  if (dn.user) doc.fontSize(10).text(`Usuario: ${dn.user.email || dn.user._id}`);
  if (dn.client) doc.text(`Cliente: ${dn.client.name || dn.client._id} (${dn.client.cif || ''})`);
  if (dn.project) doc.text(`Proyecto: ${dn.project.name || dn.project._id}`);
  doc.text(`Fecha: ${new Date(dn.workDate).toLocaleDateString()}`);
  doc.text(`Formato: ${dn.format}`);
  if (dn.description) doc.text(`Descripcion: ${dn.description}`);

  doc.moveDown();
  if (dn.format === 'material') {
    doc.text(`Material: ${dn.material} - ${dn.quantity} ${dn.unit || ''}`);
  } else {
    if (dn.hours) doc.text(`Horas: ${dn.hours}`);
    if (dn.workers?.length) {
      doc.text('Trabajadores:');
      dn.workers.forEach((w) => doc.text(` - ${w.name}: ${w.hours}h`));
    }
  }

  if (dn.signed) {
    doc.moveDown();
    doc.text(`Firmado el ${new Date(dn.signedAt).toLocaleString()}`);
    if (dn.signatureUrl) doc.text(`Firma: ${dn.signatureUrl}`);
  } else {
    doc.moveDown();
    doc.opacity(0.4).fontSize(40).text('PENDIENTE', { align: 'center' });
  }

  doc.end();
  return out;
};
