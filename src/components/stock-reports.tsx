import { naira, type PosSale, type StockItem } from "@/lib/ledger";
import { buildStatementPdf, companyLines, downloadPdf, printReport, sendDocument, type ReportSection } from "@/lib/invoice-pdf";
import { useBooks } from "@/lib/store";
import { useState } from "react";

export const RETAIL_REPORTS = [
  { id: "stock-on-hand", title: "Stock on hand", detail: "Quantity still in stock and its cost value" },
  { id: "retail-value", title: "Retail value", detail: "What the stock on hand would sell for at current prices" },
  { id: "price-list", title: "Price list", detail: "Cost, selling price, VAT and warranty for every item" },
  { id: "reorder", title: "Reorder", detail: "Items at or below the reorder level" },
  { id: "receipts", title: "Stock receipts", detail: "Opening stock and goods received, as posted" },
  { id: "movement", title: "Stock movement", detail: "Quantity received, sold and still on hand" },
  { id: "unsold", title: "Unsold items", detail: "Items that have never been sold on the till" },
  { id: "takings", title: "Till takings", detail: "Every point-of-sale receipt" },
  { id: "by-day", title: "Sales by day", detail: "Takings, VAT, cost and margin for each day" },
  { id: "by-item", title: "Sales by item", detail: "Quantity sold, revenue, cost and margin" },
  { id: "by-customer", title: "Sales by customer", detail: "Till purchases for each customer, including walk-in" },
  { id: "by-payment", title: "Sales by payment", detail: "Cash, bank and credit takings" },
  { id: "margin", title: "Gross margin", detail: "Till revenue less the cost of the goods sold" },
  { id: "serials", title: "Serial numbers and warranty", detail: "Serial numbers and warranty terms written on receipts" },
  { id: "pos-vat", title: "Till VAT", detail: "VAT charged on the till, and sales marked VAT exclusive" },
] as const;

export type RetailReportId = (typeof RETAIL_REPORTS)[number]["id"];

function soldOf(item: StockItem, sales: PosSale[]) {
  return sales.flatMap((sale) => sale.lines).filter((line) => line.itemId === item.id).reduce((sum, line) => sum + line.quantity, 0);
}

function build(id: RetailReportId, items: StockItem[], sales: PosSale[], receipts: { date: string; ref: string; narration: string; amount: number }[]) {
  const rows: { title: string; detail: string; amount: string }[] = [];
  const lines: string[] = [];
  if (id === "stock-on-hand") {
    const total = items.reduce((sum, item) => sum + Math.round(item.quantity * item.cost), 0);
    lines.push(`Cost value on hand ${naira(total)}`);
    for (const item of items) {
      const value = Math.round(item.quantity * item.cost);
      rows.push({ title: item.name, detail: `${item.quantity} ${item.unit}${item.sku ? ` · ${item.sku}` : ""}`, amount: naira(value) });
      lines.push(`${item.name}  ${item.quantity} ${item.unit}  ${naira(value)}`);
    }
    if (!items.length) lines.push("No stock items yet.");
  }
  if (id === "retail-value") {
    const total = items.reduce((sum, item) => sum + Math.round(item.quantity * item.price), 0);
    lines.push(`Retail value ${naira(total)}`);
    for (const item of items) {
      const value = Math.round(item.quantity * item.price);
      rows.push({ title: item.name, detail: `${item.quantity} ${item.unit} at ${naira(item.price)}`, amount: naira(value) });
      lines.push(`${item.name}  ${item.quantity} x ${naira(item.price)}  ${naira(value)}`);
    }
    if (!items.length) lines.push("No stock items yet.");
  }
  if (id === "price-list") {
    for (const item of items) {
      const detail = `Cost ${naira(item.cost)} · VAT ${item.vatClass}${item.warranty ? ` · ${item.warranty}` : ""}`;
      rows.push({ title: `${item.name}${item.sku ? ` · ${item.sku}` : ""}`, detail, amount: naira(item.price) });
      lines.push(`${item.name}  sell ${naira(item.price)}  cost ${naira(item.cost)}  ${item.vatClass}${item.warranty ? `  ${item.warranty}` : ""}`);
    }
    if (!items.length) lines.push("No stock items yet.");
  }
  if (id === "reorder") {
    const low = items.filter((item) => item.quantity <= item.reorder);
    lines.push(low.length ? `${low.length} item${low.length === 1 ? "" : "s"} to reorder` : "No item is at its reorder level.");
    for (const item of low) {
      rows.push({ title: item.name, detail: `${item.quantity} ${item.unit} on hand · reorder at ${item.reorder}`, amount: naira(item.cost) });
      lines.push(`${item.name}  on hand ${item.quantity}  reorder ${item.reorder}`);
    }
  }
  if (id === "receipts") {
    const total = receipts.reduce((sum, row) => sum + row.amount, 0);
    lines.push(`Posted to inventory ${naira(total)}`);
    for (const row of receipts) {
      rows.push({ title: `${row.date} · ${row.ref}`, detail: row.narration, amount: naira(row.amount) });
      lines.push(`${row.date}  ${row.ref}  ${row.narration}  ${naira(row.amount)}`);
    }
    if (!receipts.length) lines.push("No stock receipts yet.");
  }
  if (id === "movement") {
    for (const item of items) {
      const sold = soldOf(item, sales);
      const inward = item.quantity + sold;
      rows.push({ title: item.name, detail: `In ${inward} · sold ${sold} · on hand ${item.quantity} ${item.unit}`, amount: naira(Math.round(item.quantity * item.cost)) });
      lines.push(`${item.name}  in ${inward}  sold ${sold}  on hand ${item.quantity}`);
    }
    if (!items.length) lines.push("No stock items yet.");
  }
  if (id === "unsold") {
    const quiet = items.filter((item) => soldOf(item, sales) === 0);
    lines.push(quiet.length ? `${quiet.length} unsold` : "Every item has been sold at least once.");
    for (const item of quiet) {
      rows.push({ title: item.name, detail: `${item.quantity} ${item.unit} still on hand`, amount: naira(Math.round(item.quantity * item.cost)) });
      lines.push(`${item.name}  ${item.quantity} ${item.unit}  ${naira(Math.round(item.quantity * item.cost))}`);
    }
  }
  if (id === "takings") {
    const total = sales.reduce((sum, sale) => sum + sale.net + sale.vat, 0);
    lines.push(`Takings ${naira(total)}`, `${sales.length} receipts`);
    for (const sale of sales) {
      const detail = `${sale.date} · ${sale.payName} · ${sale.lines.map((line) => `${line.name} × ${line.quantity}`).join(", ")}`;
      rows.push({ title: `${sale.number} · ${sale.customer || "Walk-in"}`, detail, amount: naira(sale.net + sale.vat) });
      lines.push(`${sale.number}  ${sale.date}  ${sale.customer || "Walk-in"}  ${sale.payName}  ${naira(sale.net + sale.vat)}`);
    }
    if (!sales.length) lines.push("No till sales yet.");
  }
  if (id === "by-day") {
    const days = new Map<string, { net: number; vat: number; cost: number; count: number }>();
    for (const sale of sales) {
      const day = days.get(sale.date) ?? { net: 0, vat: 0, cost: 0, count: 0 };
      day.net += sale.net;
      day.vat += sale.vat;
      day.cost += sale.cost;
      day.count += 1;
      days.set(sale.date, day);
    }
    for (const [date, day] of [...days.entries()].sort((a, b) => b[0].localeCompare(a[0]))) {
      rows.push({ title: date, detail: `${day.count} receipts · VAT ${naira(day.vat)} · cost ${naira(day.cost)}`, amount: naira(day.net + day.vat) });
      lines.push(`${date}  receipts ${day.count}  takings ${naira(day.net + day.vat)}  margin ${naira(day.net - day.cost)}`);
    }
    if (!sales.length) lines.push("No till sales yet.");
  }
  if (id === "by-item") {
    const map = new Map<string, { name: string; qty: number; revenue: number; cost: number }>();
    for (const sale of sales) {
      for (const line of sale.lines) {
        const row = map.get(line.itemId) ?? { name: line.name, qty: 0, revenue: 0, cost: 0 };
        row.qty += line.quantity;
        row.revenue += Math.round(line.quantity * line.price);
        row.cost += Math.round(line.quantity * line.cost);
        map.set(line.itemId, row);
      }
    }
    const ranked = [...map.values()].sort((a, b) => b.revenue - a.revenue);
    for (const row of ranked) {
      rows.push({ title: row.name, detail: `${row.qty} sold · cost ${naira(row.cost)} · margin ${naira(row.revenue - row.cost)}`, amount: naira(row.revenue) });
      lines.push(`${row.name}  qty ${row.qty}  revenue ${naira(row.revenue)}  cost ${naira(row.cost)}  margin ${naira(row.revenue - row.cost)}`);
    }
    if (!ranked.length) lines.push("No till sales yet.");
  }
  if (id === "by-customer") {
    const map = new Map<string, { name: string; count: number; total: number }>();
    for (const sale of sales) {
      const key = sale.customerId || sale.customer || "walk-in";
      const row = map.get(key) ?? { name: sale.customer || "Walk-in", count: 0, total: 0 };
      row.count += 1;
      row.total += sale.net + sale.vat;
      map.set(key, row);
    }
    const ranked = [...map.values()].sort((a, b) => b.total - a.total);
    for (const row of ranked) {
      rows.push({ title: row.name, detail: `${row.count} purchases`, amount: naira(row.total) });
      lines.push(`${row.name}  ${row.count}  ${naira(row.total)}`);
    }
    if (!ranked.length) lines.push("No till sales yet.");
  }
  if (id === "by-payment") {
    const map = new Map<string, { count: number; total: number }>();
    for (const sale of sales) {
      const row = map.get(sale.payName) ?? { count: 0, total: 0 };
      row.count += 1;
      row.total += sale.net + sale.vat;
      map.set(sale.payName, row);
    }
    for (const [name, row] of map) {
      rows.push({ title: name, detail: `${row.count} receipts`, amount: naira(row.total) });
      lines.push(`${name}  ${row.count}  ${naira(row.total)}`);
    }
    if (!sales.length) lines.push("No till sales yet.");
  }
  if (id === "margin") {
    const net = sales.reduce((sum, sale) => sum + sale.net, 0);
    const vat = sales.reduce((sum, sale) => sum + sale.vat, 0);
    const cost = sales.reduce((sum, sale) => sum + sale.cost, 0);
    const margin = net - cost;
    const rate = net ? Math.round((margin / net) * 100) : 0;
    rows.push({ title: "Revenue before VAT", detail: "Goods sold on the till", amount: naira(net) });
    rows.push({ title: "VAT", detail: "Charged on standard-rated till sales", amount: naira(vat) });
    rows.push({ title: "Cost of goods", detail: "Cost at the time of each sale", amount: naira(cost) });
    rows.push({ title: "Gross margin", detail: `${rate}% of revenue`, amount: naira(margin) });
    lines.push(`Revenue ${naira(net)}`, `VAT ${naira(vat)}`, `Cost ${naira(cost)}`, `Gross margin ${naira(margin)} (${rate}%)`);
  }
  if (id === "serials") {
    for (const sale of sales) {
      for (const line of sale.lines) {
        if (!line.serial && !line.warranty) continue;
        const detail = [line.serial && `Serial ${line.serial}`, line.warranty && `Warranty ${line.warranty}`].filter(Boolean).join(" · ");
        rows.push({ title: `${sale.date} · ${line.name}`, detail: `${sale.number} · ${sale.customer || "Walk-in"} · ${detail}`, amount: naira(Math.round(line.quantity * line.price)) });
        lines.push(`${sale.date}  ${sale.number}  ${line.name}  ${detail}`);
      }
    }
    if (!rows.length) lines.push("No serial numbers or warranty terms have been recorded.");
  }
  if (id === "pos-vat") {
    const vat = sales.reduce((sum, sale) => sum + sale.vat, 0);
    const exclusive = sales.filter((sale) => sale.vatExclusive);
    const standard = sales.filter((sale) => !sale.vatExclusive);
    rows.push({ title: "VAT charged", detail: `${standard.length} sales with VAT rules applied`, amount: naira(vat) });
    rows.push({ title: "VAT exclusive", detail: `${exclusive.length} sales marked VAT exclusive`, amount: naira(exclusive.reduce((sum, sale) => sum + sale.net, 0)) });
    lines.push(`VAT charged ${naira(vat)}`, `VAT exclusive sales ${exclusive.length}  ${naira(exclusive.reduce((sum, sale) => sum + sale.net, 0))}`);
    for (const sale of sales) {
      lines.push(`${sale.number}  ${sale.date}  ${sale.vatExclusive ? "VAT exclusive" : `VAT ${naira(sale.vat)}`}  ${naira(sale.net + sale.vat)}`);
    }
  }
  return { lines, rows };
}

function ReportActions({ title, filename, sections }: { title: string; filename: string; sections: ReportSection[] }) {
  const company = useBooks((s) => s.company);
  const [to, setTo] = useState("");
  const [note, setNote] = useState<string | null>(null);
  const header = companyLines(company);
  const file = () => buildStatementPdf(header, title, sections);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <button className="btn-ghost" type="button" onClick={() => setNote(printReport(title, header, sections) ?? "Opening the print dialog.")}>Print</button>
        <button className="btn-ghost" type="button" onClick={() => downloadPdf(file(), filename)}>Download</button>
        <input className="field w-56" type="email" placeholder="Send to" value={to} onChange={(e) => setTo(e.target.value)} />
        <button className="btn-primary" type="button" onClick={() => {
          void sendDocument(file(), filename, { to, subject: `${title} from ${company.name}`, body: title }).then(setNote).catch(() => setNote("Could not open sharing. Download the PDF instead."));
        }}>Send</button>
      </div>
      {note && <p className="text-sm">{note}</p>}
    </div>
  );
}

export function RetailReport({ id, onBack }: { id: RetailReportId; onBack: () => void }) {
  const items = useBooks((s) => s.items);
  const sales = useBooks((s) => s.posSales);
  const journals = useBooks((s) => s.journals);
  const spec = RETAIL_REPORTS.find((report) => report.id === id) ?? RETAIL_REPORTS[0];
  const receipts = journals.filter((journal) => journal.source === "stock").map((journal) => ({
    date: journal.date,
    ref: journal.ref,
    narration: journal.narration,
    amount: journal.lines.find((line) => line.account === "1200")?.debit ?? 0,
  }));
  const report = build(spec.id, items, sales, receipts);
  const sections: ReportSection[] = [{
    heading: spec.detail,
    rows: report.rows.length
      ? report.rows.map((row) => ({ label: row.title, detail: row.detail, value: row.amount }))
      : [{ label: report.lines.find((line) => line.trim()) || "Nothing to show yet.", value: "" }],
  }];
  return (
    <section className="space-y-4">
      <button className="btn-ghost" onClick={onBack}>All reports</button>
      <h2 className="font-display text-3xl">{spec.title}</h2>
      <p className="text-sm text-muted">{spec.detail}</p>
      <ReportActions title={spec.title} filename={`${spec.id}.pdf`} sections={sections} />
      {report.rows.length === 0 && <p className="text-sm text-muted">{report.lines.find((line) => line.trim())}</p>}
      {report.rows.map((row) => (
        <article key={`${row.title}-${row.detail}`} className="card flex justify-between gap-3 text-sm">
          <span>{row.title}<span className="block text-xs text-muted">{row.detail}</span></span>
          <span className="num">{row.amount}</span>
        </article>
      ))}
    </section>
  );
}
