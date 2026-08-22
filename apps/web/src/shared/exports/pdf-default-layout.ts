import { jsPDF } from 'jspdf'
export const PAGE_WIDTH = 210
export const MARGIN = 14

export function pdfHeader(doc: jsPDF, title: string, subtitle?: string): void {
  doc.setFontSize(16)
  doc.setFont('helvetica', 'bold')
  doc.text(title, MARGIN, 18)
  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(110)
  if (subtitle) {
    doc.text(subtitle, MARGIN, 25)
  }
  doc.setTextColor(0)
}

export function pdfFooter(doc: jsPDF): void {
  const pageCount = doc.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setFontSize(9)
    doc.setTextColor(150)
    doc.text(`Página ${i} de ${pageCount}`, PAGE_WIDTH - MARGIN, 290, { align: 'right' })
    doc.text('TimeFlow', MARGIN, 290)
    doc.setTextColor(0)
  }
}