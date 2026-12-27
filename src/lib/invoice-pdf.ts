import type { CompanyProfile, InvoiceDoc, PosSale } from "@/lib/ledger";
import { naira } from "@/lib/ledger";

function pdfEscape(value: string) {
  return value.replace(/₦/g, "NGN ").replace(/[^\x20-\x7E]/g, " ").replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function wrapLine(value: string, width: number): string[] {
  if (!value) return [""];
  const words = value.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > width && current) {
      lines.push(current);
      current = word;
    } else current = next;
  }
  if (current) lines.push(current);
  return lines.length ? lines : [""];
}

export function buildTextPdf(
  lines: string[],
  spec: { width: number; height: number; fontSize?: number; margin?: number; fit?: boolean } = { width: 595, height: 842 },
): Blob {
  const fontSize = spec.fontSize ?? (spec.width < 300 ? 8 : 11);
  const margin = spec.margin ?? (spec.width < 300 ? 12 : 48);
  const leading = fontSize + 4;
  const chars = Math.max(16, Math.floor((spec.width - margin * 2) / (fontSize * 0.52)));
  const wrapped = lines.flatMap((line) => wrapLine(line, chars));
  const height = spec.fit ? Math.max(240, margin * 2 + wrapped.length * leading + 16) : spec.height;
  const perPage = spec.fit ? Math.max(1, wrapped.length) : Math.max(1, Math.floor((height - margin * 2) / leading));
  const chunks: string[][] = [];
  for (let i = 0; i < wrapped.length; i += perPage) chunks.push(wrapped.slice(i, i + perPage));
  if (!chunks.length) chunks.push([""]);

  const fontId = 3;
  const objects: string[] = [
    "",
    "",
    `${fontId} 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n`,
  ];
  const kids: string[] = [];
  chunks.forEach((chunk, index) => {
    const pageId = 4 + index * 2;
    const contentId = pageId + 1;
    kids.push(`${pageId} 0 R`);
    const commands = ["BT", `/F1 ${fontSize} Tf`, `${leading} TL`, `${margin} ${height - margin - fontSize} Td`];
    for (const line of chunk) commands.push(`(${pdfEscape(line)}) Tj`, "T*");
    commands.push("ET");
    const stream = commands.join("\n");
    objects.push(
      `${pageId} 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 ${spec.width} ${height}] /Contents ${contentId} 0 R /Resources << /Font << /F1 ${fontId} 0 R >> >> >> endobj\n`,
      `${contentId} 0 obj << /Length ${stream.length} >> stream\n${stream}\nendstream endobj\n`,
    );
  });
  objects[0] = `1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n`;
  objects[1] = `2 0 obj << /Type /Pages /Kids [${kids.join(" ")}] /Count ${chunks.length} >> endobj\n`;

  let body = "%PDF-1.4\n";
  const offsets = [0];
  for (const object of objects) {
    offsets.push(body.length);
    body += object;
  }
  const xref = body.length;
  body += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i++) body += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  body += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return new Blob([body], { type: "application/pdf" });
}

export function buildInvoicePdf(lines: string[]): Blob {
  return buildTextPdf(lines);
}

export const PAPER = {
  a4: { width: 595, height: 842, fontSize: 11, margin: 48 },
  roll: { width: 227, height: 800, fontSize: 8, margin: 12, fit: true },
} as const;

function htmlEscape(value: string) {
  return value.replace(/&/g, "&").replace(/</g, "<").replace(/>/g, ">");
}

export function printDocument(title: string, lines: string[], paper: "a4" | "80mm") {
  const narrow = paper === "80mm";
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>${htmlEscape(title)}</title><style>
    @page { size: ${narrow ? "80mm auto" : "A4"}; margin: ${narrow ? "3mm" : "16mm"}; }
    body { font-family: ${narrow ? "ui-monospace, monospace" : "Montserrat, sans-serif"}; font-size: ${narrow ? "12px" : "13px"}; width: ${narrow ? "72mm" : "180mm"}; margin: 0 auto; color: #222; }
    h1 { font-size: ${narrow ? "14px" : "20px"}; margin: 0 0 8px; }
    p { margin: 0 0 3px; white-space: pre-wrap; }
  </style></head><body><h1>${htmlEscape(title)}</h1>${lines.map((line) => `<p>${line ? htmlEscape(line) : "&nbsp;"}</p>`).join("")}</body></html>`;
  const popup = window.open("", "_blank", "noopener,width=760,height=900");
  if (!popup) return "Allow pop-ups to print, or download the PDF instead.";
  popup.document.write(html);
  popup.document.close();
  popup.focus();
  popup.print();
  return null;
}

export function downloadPdf(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

async function shareFile(blob: Blob, filename: string, mail: { to: string; subject: string; body: string }, ready: string) {
  const file = new File([blob], filename, { type: "application/pdf" });
  if (navigator.canShare?.({ files: [file] })) {
    await navigator.share({ files: [file], title: mail.subject, text: mail.body });
    return ready;
  }
  downloadPdf(blob, filename);
  const href = `mailto:${encodeURIComponent(mail.to)}?subject=${encodeURIComponent(mail.subject)}&body=${encodeURIComponent(`${mail.body}\n\nThe PDF has been downloaded. Attach ${filename} before you send.`)}`;
  window.location.href = href;
  return "Your email app is opening. Attach the downloaded PDF.";
}

export function emailInvoice(blob: Blob, filename: string, mail: { to: string; subject: string; body: string }) {
  return shareFile(blob, filename, mail, "The invoice PDF is ready to send from your email or messaging app.");
}

export function sendDocument(blob: Blob, filename: string, mail: { to: string; subject: string; body: string }) {
  return shareFile(blob, filename, mail, "The PDF is ready to send from your email or messaging app.");
}

export function companyLines(company: CompanyProfile): string[] {
  const place = [company.address, company.city, company.state, company.country].filter(Boolean).join(", ");
  return [company.name, place, company.phone ? `Phone ${company.phone}` : "", company.email || "", company.tin ? `TIN ${company.tin}` : ""].filter((line) => line !== "");
}

export function receiptLines(company: CompanyProfile, sale: PosSale): string[] {
  return [
    ...companyLines(company),
    "",
    sale.number,
    sale.date,
    sale.customer || "Walk-in",
    sale.customerPhone ? `Phone ${sale.customerPhone}` : "",
    sale.customerAddress || "",
    sale.customerEmail || "",
    `Paid ${sale.payName}`,
    "",
    ...sale.lines.flatMap((line) => [
      `${line.name}  x${line.quantity}  ${naira(Math.round(line.quantity * line.price))}`,
      line.serial ? `Serial ${line.serial}` : "",
      line.warranty ? `Warranty ${line.warranty}` : "",
    ]),
    "",
    sale.vat ? `VAT ${naira(sale.vat)}` : "",
    sale.vatExclusive ? "This amount is VAT exclusive." : "",
    `Total ${naira(sale.net + sale.vat)}`,
  ].filter((line) => line !== undefined);
}

export function invoiceLines(company: CompanyProfile, invoice: InvoiceDoc, bankLine: string): string[] {
  const place = [company.address, company.city, company.state].filter(Boolean).join(", ");
  const rows = invoice.lines ?? [];
  const itemLines = rows.length
    ? rows.flatMap((line) => [
        `${line.category ? `${line.category}: ` : ""}${line.item}  x${line.quantity}  ${naira(line.price).replace("₦", "NGN ")}  = ${naira(Math.round(line.quantity * line.price)).replace("₦", "NGN ")}`,
        line.description,
      ])
    : [invoice.description];
  return [
    invoice.title || "Invoice",
    invoice.subheading,
    company.name || "Invoice",
    place,
    company.country,
    company.phone ? `Phone ${company.phone}` : "",
    company.email ? company.email : "",
    company.tin ? `TIN ${company.tin}` : "",
    "",
    `${invoice.number}`,
    `Date ${invoice.date}`,
    invoice.dueDate ? `Due ${invoice.dueDate}` : "",
    invoice.orderNumber ? `Order ${invoice.orderNumber}` : "",
    invoice.category ? `Category ${invoice.category}` : "",
    "",
    "Bill to",
    invoice.customer,
    invoice.customerAddress,
    invoice.customerPhone ? `Phone ${invoice.customerPhone}` : "",
    invoice.customerEmail,
    invoice.customerTin ? `TIN ${invoice.customerTin}` : "",
    "",
    ...itemLines,
    invoice.discount ? `Discount ${naira(invoice.discount).replace("₦", "NGN ")}` : "",
    `Net ${naira(invoice.net).replace("₦", "NGN ")}`,
    invoice.vatClass === "exclusive" ? "This invoice amount is VAT exclusive." : `VAT ${invoice.vatClass} ${naira(invoice.vat).replace("₦", "NGN ")}`,
    `Total ${naira(invoice.net + invoice.vat).replace("₦", "NGN ")}`,
    "",
    invoice.notes,
    invoice.footer,
    bankLine,
  ].filter((line) => line !== undefined && line !== "");
}
