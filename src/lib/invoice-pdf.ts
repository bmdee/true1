import type { CompanyProfile, InvoiceDoc, PosSale } from "@/lib/ledger";
import { naira } from "@/lib/ledger";

function pdfEscape(value: string) {
  return pdfPlain(value).replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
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
      .company { margin: 0 0 12px; color: #6b6b6b; line-height: 1.4; }
      h2 { font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: #457a00; margin: 18px 0 6px; border-bottom: 1px solid #457a00; padding-bottom: 4px; break-after: avoid; }
      .row { display: grid; grid-template-columns: minmax(0, 1fr) ${narrow ? "28mm" : "42mm"}; column-gap: 12px; align-items: start; border-bottom: 1px solid #dfdfdf; padding: 6px 0; break-inside: avoid; }
      .strong { font-weight: 600; }
      .label { min-width: 0; }
      .detail { display: block; color: #6b6b6b; font-size: 11px; font-weight: 400; margin-top: 2px; }
      .num { font-variant-numeric: tabular-nums; text-align: right; white-space: nowrap; }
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

function pdfPlain(value: string) {
  return value.replace(/₦/g, "NGN ").replace(/[—–]/g, "-").replace(/·/g, " - ").replace(/[^\x20-\x7E]/g, " ");
}

function pdfText(value: string) {
  return pdfPlain(value);
}

function textWidth(text: string, size: number) {
  let width = 0;
  for (const ch of text) {
    if (ch === " ") width += 0.28;
    else if (ch >= "0" && ch <= "9") width += 0.56;
    else if (ch === ch.toUpperCase() && /[A-Z]/.test(ch)) width += 0.66;
    else width += 0.5;
  }
  return width * size;
}

function wrapToWidth(value: string, size: number, width: number): string[] {
  const clean = pdfText(value).trim();
  if (!clean) return [];
  const lines: string[] = [];
  let current = "";
  for (const word of clean.split(/\s+/)) {
    const next = current ? `${current} ${word}` : word;
    if (current && textWidth(next, size) > width) {
      lines.push(current);
      current = word;
    } else current = next;
  }
  if (current) lines.push(current);
  return lines.flatMap((line) => {
    if (textWidth(line, size) <= width) return [line];
    const parts: string[] = [];
    let buf = "";
    for (const ch of line) {
      if (buf && textWidth(buf + ch, size) > width) {
        parts.push(buf);
        buf = ch;
      } else buf += ch;
    }
    if (buf) parts.push(buf);
    return parts;
  });
}

export function buildStatementPdf(header: string[], title: string, sections: ReportSection[]): Blob {
  const pageWidth = 595;
  const pageHeight = 842;
  const margin = 40;
  const contentWidth = pageWidth - margin * 2;
  const valueColumn = 128;
  const pages: string[][] = [];
  let page: string[] = [];
  let y = 0;
  let contentTop = 0;

  const paint = (text: string, x: number, baseline: number, size: number, font: "F1" | "F2", color: string) => {
    const clean = pdfText(text);
    if (!clean) return;
    page.push("BT", `/${font} ${size} Tf`, `${color} rg`, `1 0 0 1 ${x.toFixed(1)} ${baseline.toFixed(1)} Tm`, `(${pdfEscape(clean)}) Tj`, "ET");
  };
  const rule = (at: number, color: string, weight: number) => {
    page.push(`${color} RG`, `${weight} w`, `${margin} ${at.toFixed(1)} m`, `${(pageWidth - margin).toFixed(1)} ${at.toFixed(1)} l`, "S");
  };
  const startPage = (continued: boolean) => {
    page = [];
    pages.push(page);
    y = pageHeight - margin;
    paint(continued ? `${title} (continued)` : title, margin, y - 14, continued ? 11 : 16, "F2", "0 0 0");
    y -= continued ? 20 : 24;
    rule(y, "0.27 0.48 0", continued ? 0.8 : 1.4);
    y -= 16;
    if (!continued) {
      for (const line of header) {
        paint(line, margin, y - 8, 9, "F1", "0.4 0.4 0.4");
        y -= 12;
      }
      if (header.length) y -= 6;
    }
    contentTop = y;
  };
  const need = (height: number) => {
    if (y !== contentTop && y - height < margin + 28) startPage(true);
  };

  startPage(false);
  for (const section of sections) {
    if (section.heading) {
      need(26);
      y -= 8;
      paint(section.heading.toUpperCase(), margin, y - 8, 8, "F2", "0.27 0.48 0");
      y -= 12;
      rule(y, "0.27 0.48 0", 0.6);
      y -= 4;
    }
    for (const row of section.rows) {
      const size = row.strong ? 10 : 9;
      const value = pdfText(row.value || "");
      const labelWidth = Math.max(80, contentWidth - (value ? valueColumn + 12 : 0));
      const labelLines = wrapToWidth(row.label, size, labelWidth);
      const detailLines = row.detail ? wrapToWidth(row.detail, 8, labelWidth) : [];
      const height = 8 + Math.max(1, labelLines.length) * 12 + detailLines.length * 10 + 4;
      need(height);
      const firstBaseline = y - 12;
      (labelLines.length ? labelLines : [""]).forEach((line, index) => {
        paint(line, margin, firstBaseline - index * 12, size, row.strong ? "F2" : "F1", "0 0 0");
      });
      if (value) {
        const valueWidth = textWidth(value, size);
        paint(value, pageWidth - margin - valueWidth, firstBaseline, size, row.strong ? "F2" : "F1", "0 0 0");
      }
      detailLines.forEach((line, index) => {
        paint(line, margin, firstBaseline - labelLines.length * 12 - index * 10, 8, "F1", "0.4 0.4 0.4");
      });
      y -= height;
      rule(y + 2, "0.87 0.87 0.87", 0.4);
    }
  }
  if (!pages.length) startPage(false);
  pages.forEach((commands, index) => {
    const stamp = `Page ${index + 1} of ${pages.length}`;
    commands.push("BT", "/F1 8 Tf", "0.45 0.45 0.45 rg", `1 0 0 1 ${margin} 26 Tm`, `(${pdfEscape(stamp)}) Tj`, "ET");
  });

  const fontRegular = 3;
  const fontBold = 4;
  const objects: string[] = [
    "",
    "",
    `${fontRegular} 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n`,
    `${fontBold} 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >> endobj\n`,
  ];
  const kids: string[] = [];
  pages.forEach((commands, index) => {
    const pageId = 5 + index * 2;
    const contentId = pageId + 1;
    kids.push(`${pageId} 0 R`);
    const stream = commands.join("\n");
    objects.push(
      `${pageId} 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Contents ${contentId} 0 R /Resources << /Font << /F1 ${fontRegular} 0 R /F2 ${fontBold} 0 R >> >> >> endobj\n`,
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