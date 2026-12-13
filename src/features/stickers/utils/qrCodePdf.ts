/** PDF A4 com os QR Codes de resgate em grade, pronto para imprimir. */
import jsPDF from 'jspdf';
import QRCode from 'qrcode';
import { slugify } from '@/shared/utils/slugify';

// Medidas em mm
const MARGIN = 10;
const QR_SIZE = 30;
const TEXT_GAP = 5;
const COLS = 5;
const ROWS = 7;

const PER_FILE = 500;
const BATCH = 5;

const toQRCode = (code: string) =>
  QRCode.toDataURL(`${window.location.origin}/figurinhas/resgatar/${code}`, {
    errorCorrectionLevel: 'M',
    margin: 1,
    width: 300,
  });

/** Acima de 500 códigos, gera um arquivo para cada 500. `onProgress` vai de 0 a 100. */
export async function generateQRCodesPDF(codes: string[], stickerName: string, onProgress: (value: number) => void) {
  const date = new Date().toISOString().split('T')[0];
  const files = Math.ceil(codes.length / PER_FILE);
  let done = 0;

  for (let file = 0; file < files; file++) {
    const part = codes.slice(file * PER_FILE, (file + 1) * PER_FILE);
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const cellWidth = (doc.internal.pageSize.getWidth() - MARGIN * 2) / COLS;
    const cellHeight = (doc.internal.pageSize.getHeight() - MARGIN * 2) / ROWS;
    const offset = (cellWidth - QR_SIZE) / 2;
    doc.setFontSize(8);

    for (let start = 0; start < part.length; start += BATCH) {
      const batch = part.slice(start, start + BATCH);
      const images = await Promise.all(batch.map(toQRCode));

      batch.forEach((code, i) => {
        const position = (start + i) % (COLS * ROWS);
        if (position === 0 && start + i > 0) doc.addPage();

        const left = MARGIN + (position % COLS) * cellWidth;
        const top = MARGIN + Math.floor(position / COLS) * cellHeight + offset;
        doc.addImage(images[i], 'PNG', left + offset, top, QR_SIZE, QR_SIZE);
        doc.text(code, left + cellWidth / 2, top + QR_SIZE + TEXT_GAP, { align: 'center' });
      });

      done += batch.length;
      onProgress(Math.round((done / codes.length) * 100));
      // Devolve o controle ao navegador para a barra de progresso andar
      await new Promise((resolve) => setTimeout(resolve, 0));
    }

    const suffix = files > 1 ? `_parte_${file + 1}_de_${files}` : '';
    doc.save(`qrcodes_${slugify(stickerName) || 'figurinha'}${suffix}_${date}.pdf`);
  }
}
