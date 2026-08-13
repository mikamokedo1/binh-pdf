import { PDFDocument } from 'pdf-lib';
async function test() {
  const pdfDoc = await PDFDocument.create();
  pdfDoc.addPage();
  console.log('encrypt method exists?', typeof pdfDoc.encrypt);
}
test().catch(console.error);
