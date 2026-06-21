import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export function exportToExcel<T extends Record<string, any>>(rows: T[], filename: string) {
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
  XLSX.writeFile(wb, filename.endsWith(".xlsx") ? filename : `${filename}.xlsx`);
}

export function exportToPdf(title: string, columns: string[], rows: (string | number)[][], filename: string) {
  const doc = new jsPDF({ orientation: "landscape" });
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text(title, 14, 16);
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text("Generated: " + new Date().toLocaleString(), 14, 22);
  autoTable(doc, {
    head: [columns],
    body: rows,
    startY: 28,
    headStyles: { fillColor: [11, 93, 59] },
    styles: { fontSize: 9 },
  });
  doc.save(filename.endsWith(".pdf") ? filename : `${filename}.pdf`);
}

export function printTable(title: string, columns: string[], rows: (string | number)[][]) {
  const w = window.open("", "_blank", "width=900,height=700");
  if (!w) return;
  w.document.write(`<!doctype html><html><head><title>${title}</title>
    <style>
      body{font-family:Inter,system-ui,sans-serif;padding:24px;color:#0B5D3B}
      h1{font-family:Outfit,system-ui,sans-serif;color:#0B5D3B;border-bottom:2px solid #D4AF37;padding-bottom:8px}
      table{width:100%;border-collapse:collapse;margin-top:16px;font-size:12px}
      th{background:#0B5D3B;color:#fff;text-align:left;padding:8px}
      td{border-bottom:1px solid #eee;padding:6px 8px;color:#222}
      tr:nth-child(even) td{background:#fafaf5}
      .meta{color:#666;font-size:11px}
    </style></head><body>
    <h1>${title}</h1>
    <p class="meta">Al Sadiq Welfare Trust — generated ${new Date().toLocaleString()}</p>
    <table><thead><tr>${columns.map((c) => `<th>${c}</th>`).join("")}</tr></thead>
    <tbody>${rows.map((r) => `<tr>${r.map((v) => `<td>${v ?? ""}</td>`).join("")}</tr>`).join("")}</tbody>
    </table>
    <script>setTimeout(()=>{window.print();},250);</script>
    </body></html>`);
  w.document.close();
}
