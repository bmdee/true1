import { useEffect, useState } from "react";
import { VAT_RATE, naira, uid, type InvoiceLine, type VatClass } from "@/lib/ledger";
import { buildInvoicePdf, downloadPdf, emailInvoice, invoiceLines } from "@/lib/invoice-pdf";
import { useBooks } from "@/lib/store";

const LINE_CATEGORIES = ["Sale", "Service", "Deposit"] as const;

function nextNumber(existing: { number: string }[]) {
  const next = existing.reduce((max, invoice) => {
    const match = /INV-(\d+)/.exec(invoice.number);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0) + 1;
  return `INV-${String(next).padStart(5, "0")}`;
}

function blankLine(): InvoiceLine {
  return { id: uid("line"), item: "", description: "", quantity: 1, price: 0, category: "Sale" };
}

async function readFile(file: File): Promise<{ name: string; data: string }> {
  if (file.type.startsWith("image/")) {
    const data = await new Promise<string>((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        const scale = Math.min(1, 900 / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL("image/jpeg", 0.72));
      };
      img.onerror = () => reject(new Error("Could not read that image."));
      img.src = url;
    });
    return { name: file.name, data };
  }
  if (file.type === "application/pdf" && file.size <= 700_000) {
    const buf = await file.arrayBuffer();
    let binary = "";
    for (const byte of new Uint8Array(buf)) binary += String.fromCharCode(byte);
    return { name: file.name, data: `data:application/pdf;base64,${btoa(binary)}` };
  }
  throw new Error("Use a photo, or a PDF under 700 KB.");
}

export function NewInvoice({ onCancel, onPosted }: { onCancel: () => void; onPosted: (message: string) => void }) {
  const company = useBooks((s) => s.company);
  const updateCompany = useBooks((s) => s.updateCompany);
  const invoices = useBooks((s) => s.invoices);
  const parties = useBooks((s) => s.parties);
  const banks = useBooks((s) => s.banks);
  const postInvoice = useBooks((s) => s.postInvoice);
  const addParty = useBooks((s) => s.addParty);
  const updateParty = useBooks((s) => s.updateParty);
  const customers = parties.filter((party) => party.kind === "customer");
  const today = new Date().toISOString().slice(0, 10);
  const [title, setTitle] = useState("Invoice");
  const [subheading, setSubheading] = useState("");
  const [customer, setCustomer] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [tin, setTin] = useState("");
  const [addingCustomer, setAddingCustomer] = useState(false);
  const [date, setDate] = useState(today);
  const [due, setDue] = useState(today);
  const [number, setNumber] = useState(nextNumber(invoices));
  const [orderNumber, setOrderNumber] = useState("");
  const [lines, setLines] = useState<InvoiceLine[]>([blankLine()]);
  const [discount, setDiscount] = useState(0);
  const [vatClass, setVatClass] = useState<VatClass>("standard");
  const [notes, setNotes] = useState("");
  const [footer, setFooter] = useState("");
  const [logo, setLogo] = useState(company.logoDataUrl);
  useEffect(() => {
    if (company.logoDataUrl) setLogo((current) => current || company.logoDataUrl);
  }, [company.logoDataUrl]);
  const [attachment, setAttachment] = useState<{ name: string; data: string } | null>(null);
  const [editCompany, setEditCompany] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const subtotal = lines.reduce((sum, line) => sum + Math.round((Number(line.quantity) || 0) * (Number(line.price) || 0)), 0);
  const discountUsed = Math.min(subtotal, Math.max(0, Math.round(discount) || 0));
  const net = Math.max(0, subtotal - discountUsed);
  const vat = vatClass === "standard" ? Math.round(net * VAT_RATE) : 0;
  const bank = banks.find((item) => item.kind === "bank") ?? banks[0];
  const bankLine = bank
    ? `Pay into ${bank.name}${bank.bankName ? `, ${bank.bankName}` : ""}${bank.number ? ` ${bank.number}` : ""}.`
    : "";

  function chooseCustomer(name: string) {
    setCustomer(name);
    const known = customers.find((item) => item.name === name);
    if (known) {
      setTin(known.tin);
      setPhone(known.phone ?? "");
      setEmail(known.email ?? "");
      setAddress(known.address ?? "");
    }
    setAddingCustomer(false);
  }

  function payload() {
    return {
      number,
      date,
      dueDate: due,
      orderNumber,
      title,
      subheading,
      customer,
      customerEmail: email,
      customerPhone: phone,
      customerAddress: address,
      customerTin: tin,
      notes,
      footer,
      discount: discountUsed,
      lines,
      vatClass,
      attachmentName: attachment?.name ?? "",
      attachmentData: attachment?.data ?? "",
    };
  }

  function save(thenSend: boolean) {
    const err = postInvoice(payload());
    if (err) {
      setMsg(err);
      return;
    }
    if (!thenSend) {
      onPosted(vatClass === "exclusive" ? "Invoice saved. The amount is VAT exclusive." : "Invoice saved and posted to receivables.");
      return;
    }
    const posted = {
      id: "pending",
      ...payload(),
      description: lines.map((line) => line.item).filter(Boolean).join(", "),
      category: [...new Set(lines.map((line) => line.category))].join(", "),
      net,
      vat,
    };
    const blob = buildInvoicePdf(invoiceLines(company, posted, bankLine));
    void emailInvoice(blob, `${number}.pdf`, {
      to: email,
      subject: `${title} ${number} from ${company.name}`,
      body: `Please find ${number} for ${naira(net + vat).replace("₦", "NGN ")}.${vatClass === "exclusive" ? " This invoice amount is VAT exclusive." : ""} It is due on ${due}.`,
    })
      .then((note) => onPosted(`Invoice saved. ${note}`))
      .catch(() => onPosted("Invoice saved. Download the PDF from the list to attach it."));
  }

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        save(false);
      }}
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-3xl">New invoice</h2>
        <button type="button" className="btn-ghost" onClick={onCancel}>Back</button>
      </div>

      <section className="card space-y-4">
        <div>
          <h3 className="text-base font-medium">Company</h3>
          <p className="text-xs text-muted">Title, logo and the address printed on this invoice.</p>
        </div>
        <div className="grid gap-4 lg:grid-cols-[1fr_180px_1fr]">
          <div className="space-y-3">
            <label className="text-sm">Title<input className="field mt-1" value={title} onChange={(e) => setTitle(e.target.value)} /></label>
            <label className="text-sm">Subheading<input className="field mt-1" value={subheading} placeholder="Enter subheading" onChange={(e) => setSubheading(e.target.value)} /></label>
          </div>
          <label className="flex min-h-28 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-line px-2 text-center text-xs text-muted">
            {logo ? <img src={logo} alt="Company logo" className="max-h-20 max-w-[140px] object-contain" /> : "No company logo yet"}
            <span className="mt-1">{logo ? "Company logo. Choose a file to replace it." : "Add a logo in Settings, or drop one here."}</span>
            <input
              className="sr-only"
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                void readFile(file)
                  .then((fileLogo) => {
                    setLogo(fileLogo.data);
                    updateCompany({ ...company, logoDataUrl: fileLogo.data });
                  })
                  .catch((error: Error) => setMsg(error.message));
              }}
            />
          </label>
          <div className="text-sm">
            <div className="flex justify-end">
              <button type="button" className="text-xs text-muted" onClick={() => setEditCompany((open) => !open)}>{editCompany ? "Done" : "Edit"}</button>
            </div>
            {editCompany ? (
              <div className="grid gap-2">
                <input className="field" value={company.name} onChange={(e) => updateCompany({ ...company, name: e.target.value })} />
                <input className="field" value={company.address} onChange={(e) => updateCompany({ ...company, address: e.target.value })} />
                <input className="field" value={company.city} onChange={(e) => updateCompany({ ...company, city: e.target.value })} />
                <input className="field" value={company.state} onChange={(e) => updateCompany({ ...company, state: e.target.value })} />
                <input className="field" value={company.tin} onChange={(e) => updateCompany({ ...company, tin: e.target.value })} placeholder="Tax number" />
                <input className="field" value={company.email} onChange={(e) => updateCompany({ ...company, email: e.target.value })} />
              </div>
            ) : (
              <div className="leading-6">
                <p className="font-medium">{company.name}</p>
                <p>{company.address}</p>
                <p>{[company.city, company.state].filter(Boolean).join(", ")}</p>
                <p>{company.country}</p>
                {company.tin && <p>Tax number: {company.tin}</p>}
                {company.email && <p>{company.email}</p>}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="card space-y-4">
        <div>
          <h3 className="text-base font-medium">Billing</h3>
          <p className="text-xs text-muted">These details print on the invoice. The due date is when you expect to be paid.</p>
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          <div>
            <p className="text-sm">Customer</p>
            {customer && !addingCustomer ? (
              <button type="button" className="mt-1 w-full rounded-lg border border-line px-3 py-4 text-left" onClick={() => setAddingCustomer(true)}>
                <span className="font-medium">{customer}</span>
                {address && <span className="mt-1 block text-xs text-muted">{address}</span>}
                {phone && <span className="block text-xs text-muted">{phone}</span>}
                {email && <span className="block text-xs text-muted">{email}</span>}
                {tin && <span className="block text-xs text-muted">TIN {tin}</span>}
              </button>
            ) : (
              <div className="mt-1 space-y-2 rounded-lg border border-dashed border-line p-3">
                {customers.length > 0 && (
                  <select className="field" value="" onChange={(e) => chooseCustomer(e.target.value)}>
                    <option value="">Choose a saved customer</option>
                    {customers.map((item) => <option key={item.id} value={item.name}>{item.name}</option>)}
                  </select>
                )}
                <input className="field" placeholder="Customer name" value={customer} onChange={(e) => setCustomer(e.target.value)} />
                <input className="field" placeholder="Address" value={address} onChange={(e) => setAddress(e.target.value)} />
                <input className="field" placeholder="Phone number" value={phone} onChange={(e) => setPhone(e.target.value)} />
                <input className="field" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
                <input className="field" placeholder="TIN" value={tin} onChange={(e) => setTin(e.target.value)} />
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => {
                    if (!customer.trim()) return;
                    const known = customers.find((item) => item.name.toLowerCase() === customer.trim().toLowerCase());
                    if (known) updateParty(known.id, { tin, phone, email, address });
                    else addParty({ name: customer.trim(), kind: "customer", tin, phone, email, address, smallCompany: false });
                    setAddingCustomer(false);
                  }}
                >
                  Use this customer
                </button>
              </div>
            )}
          </div>
          <label className="text-sm">Invoice date<input className="field mt-1" type="date" value={date} onChange={(e) => setDate(e.target.value)} required /></label>
          <label className="text-sm">Invoice number<input className="field mt-1" value={number} onChange={(e) => setNumber(e.target.value)} required /></label>
          <label className="text-sm">Due date<input className="field mt-1" type="date" value={due} onChange={(e) => setDue(e.target.value)} required /></label>
          <label className="text-sm">Order number<input className="field mt-1" value={orderNumber} placeholder="Enter order number" onChange={(e) => setOrderNumber(e.target.value)} /></label>
        </div>
      </section>

      <section className="card space-y-3">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="text-left text-muted">
                <th className="py-2">Item</th><th>Category</th><th>Description</th><th className="w-24">Quantity</th><th className="w-32">Price</th><th className="w-32 text-right">Amount</th><th className="w-8"></th>
              </tr>
            </thead>
            <tbody>
              {lines.map((line) => (
                <tr key={line.id} className="border-t border-line">
                  <td className="py-2 pr-2"><input className="field" value={line.item} onChange={(e) => setLines(lines.map((row) => row.id === line.id ? { ...row, item: e.target.value } : row))} /></td>
                  <td className="pr-2">
                    <select className="field" value={line.category} onChange={(e) => setLines(lines.map((row) => row.id === line.id ? { ...row, category: e.target.value as InvoiceLine["category"] } : row))}>
                      {LINE_CATEGORIES.map((item) => <option key={item}>{item}</option>)}
                    </select>
                  </td>
                  <td className="pr-2"><input className="field" value={line.description} onChange={(e) => setLines(lines.map((row) => row.id === line.id ? { ...row, description: e.target.value } : row))} /></td>
                  <td className="pr-2"><input className="field" type="number" min={1} value={line.quantity || ""} onChange={(e) => setLines(lines.map((row) => row.id === line.id ? { ...row, quantity: Number(e.target.value) } : row))} /></td>
                  <td className="pr-2"><input className="field" type="number" min={0} value={line.price || ""} onChange={(e) => setLines(lines.map((row) => row.id === line.id ? { ...row, price: Number(e.target.value) } : row))} /></td>
                  <td className="num text-right">{naira(Math.round((Number(line.quantity) || 0) * (Number(line.price) || 0)))}</td>
                  <td className="text-right">{lines.length > 1 && <button type="button" className="text-danger" onClick={() => setLines(lines.filter((row) => row.id !== line.id))}>×</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button type="button" className="text-sm" onClick={() => setLines([...lines, blankLine()])}>+ Add an item</button>
        <div className="ml-auto grid w-full max-w-md gap-2 text-sm">
          <div className="flex justify-between"><span>Subtotal</span><span className="num">{naira(subtotal)}</span></div>
          <label className="flex items-center justify-between gap-3">Discount<input className="field w-32 text-right" type="number" min={0} value={discount || ""} onChange={(e) => setDiscount(Number(e.target.value))} /></label>
          <label className="flex items-center justify-between gap-3">
            VAT
            <select className="field w-52" value={vatClass} onChange={(e) => setVatClass(e.target.value as VatClass)}>
              <option value="standard">Include VAT at 7.5%</option>
              <option value="zero">Zero-rated</option>
              <option value="exempt">Exempt</option>
              <option value="exclusive">Do not include VAT</option>
            </select>
          </label>
          {vatClass !== "exclusive" && <div className="flex justify-between"><span>VAT</span><span className="num">{naira(vat)}</span></div>}
          <div className="flex items-center justify-between font-medium"><span>Total · Nigerian Naira</span><span className="num">{naira(net + vat)}</span></div>
          {vatClass === "exclusive" && <p className="rounded-lg border border-line bg-bg px-3 py-2 font-medium">This invoice amount is VAT exclusive.</p>}
        </div>
        <label className="text-sm">Notes<textarea className="field mt-1 min-h-20" value={notes} placeholder="Enter notes" onChange={(e) => setNotes(e.target.value)} /></label>
      </section>

      <section className="card space-y-4">
        <div>
          <h3 className="text-base font-medium">Advanced</h3>
          <p className="text-xs text-muted">Footer and a file to keep with this invoice. Sale and service are chosen on each line, so one invoice can contain both.</p>
        </div>
        <label className="text-sm">Footer<textarea className="field mt-1 min-h-28" value={footer} placeholder="Enter footer" onChange={(e) => setFooter(e.target.value)} /></label>
        <label className="flex min-h-20 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-line text-xs text-muted">
          {attachment ? attachment.name : "Drop a file here to attach"}
          <input className="sr-only" type="file" accept="image/*,application/pdf" onChange={(e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            void readFile(file).then(setAttachment).catch((error: Error) => setMsg(error.message));
          }} />
        </label>
      </section>

      {msg && <p className="text-sm">{msg}</p>}
      <div className="flex flex-wrap justify-end gap-2">
        <button type="button" className="btn-ghost" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn-primary">Save</button>
        <button type="button" className="btn-ghost" onClick={() => save(true)}>Send to</button>
      </div>
    </form>
  );
}
