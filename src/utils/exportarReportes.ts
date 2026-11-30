import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface ExportarOpciones {
    titulo: string;
    nombreArchivo: string;
    columnas: string[];
    filas: (string | number)[][];
}

export const exportarExcel = ({ nombreArchivo, columnas, filas }: ExportarOpciones) => {
    const data = [columnas, ...filas];
    const worksheet = XLSX.utils.aoa_to_sheet(data);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, 'Reporte');
    XLSX.writeFile(workbook, `${nombreArchivo}.xlsx`);
};

export const exportarPDF = ({ titulo, nombreArchivo, columnas, filas }: ExportarOpciones) => {
    const doc = new jsPDF();

    doc.setFontSize(16);
    doc.setTextColor(15, 23, 42);
    doc.text(titulo, 14, 18);

    doc.setFontSize(10);
    doc.setTextColor(71, 85, 105);
    doc.text(`Generado el: ${new Date().toLocaleDateString('es-AR')}`, 14, 25);


    autoTable(doc, {
    startY: 32,
    head: [columnas],
    body: filas,
    styles: { fontSize: 9, textColor: [15, 23, 42] },
    headStyles: { fillColor: [30, 58, 95], textColor: [255, 255, 255] },
    alternateRowStyles: { fillColor: [248, 250, 252] }, // --code-bg: #f8fafc
    });

    doc.save(`${nombreArchivo}.pdf`);
};