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
  return value
    .replace(/&/g, "&" + "amp;")
    .replace(/</g, "&" + "lt;")
    .replace(/>/g, "&" + "gt;")
    .replace(/"/g, "&" + "quot;");
}

export type ReportRow = { label: string; detail?: string; value: string; strong?: boolean };
export type ReportSection = { heading: string; rows: ReportRow[] };

function reportMarkup(title: string, company: string[], sections: ReportSection[], paper: "a4" | "80mm") {
  const narrow = paper === "80mm";
  const rows = sections
    .map((section) => {
      const heading = section.heading ? `<h2>${htmlEscape(section.heading)}</h2>` : "";
      const body = section.rows
        .map((row) => {
          const detail = row.detail ? `<span class="detail">${htmlEscape(row.detail)}</span>` : "";
          return `<div class="row${row.strong ? " strong" : ""}"><span class="label">${htmlEscape(row.label)}${detail}</span><span class="num">${htmlEscape(row.value)}</span></div>`;
        })
        .join("");
      return heading + body;
    })
    .join("");
  return `<!doctype html><html><head><meta charset="utf-8"><title>${htmlEscape(title)}</title>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Montserrat:wght@400;600&display=swap">
    <style>
      @page { size: ${narrow ? "80mm auto" : "A4"}; margin: ${narrow ? "4mm" : "14mm"}; }
      body { font-family: Montserrat, sans-serif; color: #2a2a2a; margin: 0 auto; width: ${narrow ? "72mm" : "180mm"}; font-size: ${narrow ? "11px" : "13px"}; }
      h1 { font-family: "Bebas Neue", sans-serif; font-weight: 400; letter-spacing: 0.04em; font-size: ${narrow ? "18px" : "28px"}; margin: 0 0 4px; }
      .company { margin: 0 0 12px; color: #6b6b6b; }
      h2 { font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: #6b6b6b; margin: 16px 0 4px; }
      .row { display: flex; justify-content: space-between; gap: 16px; border-bottom: 1px solid #dfdfdf; padding: 6px 0; }
      .strong { font-weight: 600; }
      .label { min-width: 0; }
      .detail { display: block; color: #6b6b6b; font-size: 11px; font-weight: 400; }
      .num { font-variant-numeric: tabular-nums; white-space: nowrap; }
    </style></head><body>
      <h1>${htmlEscape(title)}</h1>
      <p class="company">${company.map(htmlEscape).join("<br>")}</p>
      ${rows}
      <script>window.addEventListener("load",function(){setTimeout(function(){window.focus();window.print();},200);});</script>
    </body></html>`;
}

export function printReport(title: string, company: string[], sections: ReportSection[], paper: "a4" | "80mm" = "a4") {
  const html = reportMarkup(title, company, sections, paper);
  const popup = window.open("", "_blank", "width=840,height=900");
  if (popup && !popup.closed) {
    try {
      popup.document.open();
      popup.document.write(html);
      popup.document.close();
      return null;
    } catch {
      popup.close();
    }
  }
  const frame = document.createElement("iframe");
  frame.setAttribute("title", title);
  frame.style.cssText = "position:fixed;left:-10000px;top:0;width:800px;height:1100px;border:0;";
  document.body.appendChild(frame);
  frame.srcdoc = html;
  window.setTimeout(() => frame.remove(), 60_000);
  return popup ? null : "Pop-ups are blocked, so the printout is opening inside the page. If no dialog appears, download the PDF.";
}

export function printDocument(title: string, lines: string[], paper: "a4" | "80mm") {
  const rows = lines.filter((line) => line !== "").map((line) => ({ label: line, value: "" }));
  return printReport(title, [], [{ heading: "", rows }], paper);
}

function pdfText(value: string) {
  return value.replace(/₦/g, "NGN ").replace(/[^\x20-\x7E]/g, " ");
}

export function buildStatementPdf(header: string[], title: string, sections: ReportSection[]): Blob {
  const pageWidth = 595;
  const pageHeight = 842;
  const margin = 48;
  const contentWidth = pageWidth - margin * 2;
  type Glyph = { text: string; x: number; y: number; size: number };
  const pages: Glyph[][] = [[]];
  let y = pageHeight - margin;
  const widthOf = (text: string, size: number) => pdfText(text).length * size * 0.52;
  const draw = (text: string, x: number, size: number) => {
    const clean = pdfText(text);
    if (!clean) return;
    pages[pages.length - 1].push({ text: clean, x, y, size });
  };
  const gap = (amount: number) => {
    y -= amount;
    if (y < margin) {
      pages.push([]);
      y = pageHeight - margin;
    }
  };

  draw(title, margin, 18);
  gap(26);
  for (const line of header) {
    draw(line, margin, 10);
    gap(14);
  }
  gap(6);
  for (const section of sections) {
    if (section.heading) {
      draw(section.heading.toUpperCase(), margin, 9);
      gap(16);
    }
    for (const row of section.rows) {
      const size = row.strong ? 11 : 10;
      const value = row.value || "";
      const valueWidth = value ? widthOf(value, size) : 0;
      const labelBudget = Math.max(18, Math.floor((contentWidth - valueWidth - 18) / (size * 0.52)));
      const labelLines = wrapLine(pdfText(row.label), labelBudget);
      draw(labelLines[0] || "", margin, size);
      if (value) draw(value, pageWidth - margin - valueWidth, size);
      gap(size + 6);
      for (const extra of labelLines.slice(1)) {
        draw(extra, margin, size);
        gap(size + 4);
      }
      if (row.detail) {
        for (const line of wrapLine(pdfText(row.detail), Math.floor(contentWidth / (9 * 0.52)))) {
          draw(line, margin, 9);
          gap(12);
        }
      }
    }
    gap(8);
  }
  if (!pages[pages.length - 1].length && pages.length > 1) pages.pop();

  const fontId = 3;
  const objects: string[] = ["", "", `${fontId} 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n`];
  const kids: string[] = [];
  pages.forEach((items, index) => {
    const pageId = 4 + index * 2;
    const contentId = pageId + 1;
    kids.push(`${pageId} 0 R`);
    const commands = ["BT"];
    for (const item of items) {
      commands.push(`/F1 ${item.size} Tf`, `1 0 0 1 ${item.x.toFixed(1)} ${item.y.toFixed(1)} Tm`, `(${pdfEscape(item.text)}) Tj`);
    }
    commands.push("ET");
    const stream = commands.join("\n");
    objects.push(
      `${pageId} 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Contents ${contentId} 0 R /Resources << /Font << /F1 ${fontId} 0 R >> >> >> endobj\n`,
      `${contentId} 0 obj << /Length ${stream.length} >> stream\n${stream}\nendstream endobj\n`,
    );
  });
  objects[0] = `1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n`;
  objects[1] = `2 0 obj << /Type /Pages /Kids [${kids.join(" ")}] /Count ${pages.length} >> endobj\n`;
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

export function downloadPdf(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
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
    `Net ${naira(sale.net)}`,
    sale.vatExclusive ? "This amount is VAT exclusive." : `VAT ${naira(sale.vat)}`,
    `Total ${naira(sale.net + sale.vat)}`,
  ];
}

export function invoiceLines(company: CompanyProfile, invoice: InvoiceDoc, bankLine: string): string[] {
  const subtotal = invoice.lines.reduce((sum, line) => sum + Math.round(line.quantity * line.price), 0);
  return [
    invoice.title || "Invoice",
    invoice.subheading,
    "",
    ...companyLines(company),
    "",
    invoice.number,
    `Date ${invoice.date}`,
    invoice.dueDate ? `Due ${invoice.dueDate}` : "",
    invoice.orderNumber ? `Order ${invoice.orderNumber}` : "",
    "",
    "Bill to",
    invoice.customer,
    invoice.customerAddress,
    invoice.customerPhone ? `Phone ${invoice.customerPhone}` : "",
    invoice.customerEmail,
    invoice.customerTin ? `TIN ${invoice.customerTin}` : "",
    "",
    ...invoice.lines.flatMap((line) => {
      const row = `${line.item}  ${line.category}  x${line.quantity}  ${naira(line.price)}  ${naira(Math.round(line.quantity * line.price))}`;
      return line.description ? [row, line.description] : [row];
    }),
    "",
    `Subtotal ${naira(subtotal)}`,
    invoice.discount ? `Discount ${naira(invoice.discount)}` : "",
    invoice.vatClass === "exclusive" ? "This invoice amount is VAT exclusive." : `VAT ${naira(invoice.vat)}`,
    `Total ${naira((invoice.net || 0) + (invoice.vat || 0))}`,
    "",
    invoice.notes,
    invoice.footer,
    bankLine,
  ];
}