import { useState } from "react";
import { VAT_RATE, can, naira, uid, type InvoiceDoc, type Party, type PosSale, type Role, type StockItem, type VatClass } from "@/lib/ledger";
import { PAPER, buildTextPdf, companyLines, downloadPdf, printDocument, receiptLines, sendDocument } from "@/lib/invoice-pdf";
import { useBooks } from "@/lib/store";

function Locked() {
  return <p className="text-sm text-muted">Your role cannot change this. Ask an administrator.</p>;
}

export function Inventory({ role }: { role: Role }) {
  const items = useBooks((s) => s.items);
  const banks = useBooks((s) => s.banks);
  const accounts = useBooks((s) => s.accounts);
  const addStockItem = useBooks((s) => s.addStockItem);
  const updateStockItem = useBooks((s) => s.updateStockItem);
  const removeStockItem = useBooks((s) => s.removeStockItem);
  const receiveStock = useBooks((s) => s.receiveStock);
  const allowed = can(role, "inventory");
  const today = new Date().toISOString().slice(0, 10);
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [unit, setUnit] = useState("each");
  const [cost, setCost] = useState("");
  const [price, setPrice] = useState("");
  const [quantity, setQuantity] = useState("");
  const [reorder, setReorder] = useState("0");
  const [vatClass, setVatClass] = useState<VatClass>("standard");
  const [warranty, setWarranty] = useState("");
  const [date, setDate] = useState(today);
  const [msg, setMsg] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [receiveId, setReceiveId] = useState(items[0]?.id ?? "");
  const [receiveQty, setReceiveQty] = useState("");
  const [receiveCost, setReceiveCost] = useState("");
  const [payFrom, setPayFrom] = useState(banks.find((bank) => bank.kind === "cash")?.accountCode ?? banks[0]?.accountCode ?? "2000");
  const payables = accounts.find((account) => account.code === "2000");
  const value = items.reduce((sum, item) => sum + Math.round(item.quantity * item.cost), 0);

  return (
    <section className="space-y-4">
      <div>
        <h2 className="font-display text-3xl">Inventory</h2>
        <p className="text-sm text-muted">Goods held for sale. Opening quantities are posted to inventory and opening balances. Later receipts debit inventory and credit the account you choose.</p>
      </div>
      {!allowed && <Locked />}
      {allowed && (
        <form
          className="card grid gap-3 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            const err = addStockItem({ name, sku, unit, cost: Number(cost), price: Number(price), quantity: Number(quantity), reorder: Number(reorder), vatClass, warranty, date });
            setMsg(err ?? "Item added.");
            if (!err) { setName(""); setSku(""); setCost(""); setPrice(""); setQuantity(""); setWarranty(""); }
          }}
        >
          <label className="text-sm">Item<input className="field mt-1" value={name} onChange={(e) => setName(e.target.value)} required /></label>
          <label className="text-sm">SKU<input className="field mt-1" value={sku} onChange={(e) => setSku(e.target.value)} /></label>
          <label className="text-sm">Unit<input className="field mt-1" value={unit} onChange={(e) => setUnit(e.target.value)} /></label>
          <label className="text-sm">Date<input className="field mt-1" type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
          <label className="text-sm">Cost price (₦)<input className="field mt-1" type="number" min={0} value={cost} onChange={(e) => setCost(e.target.value)} required /></label>
          <label className="text-sm">Selling price (₦)<input className="field mt-1" type="number" min={0} value={price} onChange={(e) => setPrice(e.target.value)} required /></label>
          <label className="text-sm">Quantity on hand<input className="field mt-1" type="number" min={0} step="any" value={quantity} onChange={(e) => setQuantity(e.target.value)} /></label>
          <label className="text-sm">Reorder level<input className="field mt-1" type="number" min={0} value={reorder} onChange={(e) => setReorder(e.target.value)} /></label>
          <label className="text-sm">VAT
            <select className="field mt-1" value={vatClass} onChange={(e) => setVatClass(e.target.value as VatClass)}>
              <option value="standard">Include VAT at 7.5%</option>
              <option value="zero">Zero-rated</option>
              <option value="exempt">Exempt</option>
              <option value="exclusive">Do not include VAT</option>
            </select>
          </label>
          <label className="text-sm sm:col-span-2">Warranty terms, optional
            <textarea className="field mt-1 min-h-16" value={warranty} placeholder="Leave blank if this item has no warranty" onChange={(e) => setWarranty(e.target.value)} />
          </label>
          <div className="self-end"><button className="btn-primary" type="submit">Add item</button></div>
          {msg && <p className="text-sm sm:col-span-2">{msg}</p>}
        </form>
      )}
      {allowed && items.length > 0 && (
        <form
          className="card grid gap-3 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            const err = receiveStock({ itemId: receiveId, date, quantity: Number(receiveQty), unitCost: Number(receiveCost), payFrom });
            setMsg(err ?? "Stock received and posted.");
            if (!err) { setReceiveQty(""); setReceiveCost(""); }
          }}
        >
          <h3 className="font-display text-xl sm:col-span-2">Receive stock</h3>
          <label className="text-sm">Item
            <select className="field mt-1" value={receiveId} onChange={(e) => setReceiveId(e.target.value)}>
              {items.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </label>
          <label className="text-sm">Paid from
            <select className="field mt-1" value={payFrom} onChange={(e) => setPayFrom(e.target.value)}>
              {banks.map((bank) => <option key={bank.id} value={bank.accountCode}>{bank.name}</option>)}
              {payables && <option value="2000">Trade payables</option>}
            </select>
          </label>
          <label className="text-sm">Quantity<input className="field mt-1" type="number" min={0} step="any" value={receiveQty} onChange={(e) => setReceiveQty(e.target.value)} required /></label>
          <label className="text-sm">Unit cost (₦)<input className="field mt-1" type="number" min={0} value={receiveCost} onChange={(e) => setReceiveCost(e.target.value)} required /></label>
          <button className="btn-ghost sm:col-span-2" type="submit">Post receipt</button>
        </form>
      )}
      <div className="card">
        <p className="text-sm">Stock value {naira(value)}</p>
        {items.length === 0 && <p className="mt-2 text-sm text-muted">No items yet.</p>}
        <div className="mt-2 overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="text-left text-muted"><th className="py-2">Item</th><th>On hand</th><th>Cost</th><th>Price</th><th>Value</th><th></th></tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-t border-line">
                  {editing === item.id ? (
                    <ItemEdit item={item} onClose={() => setEditing(null)} onSave={(patch) => { updateStockItem(item.id, patch); setEditing(null); }} />
                  ) : (
                    <>
                      <td className="py-2">{item.name}{item.sku ? <span className="text-muted"> · {item.sku}</span> : null}{item.quantity <= item.reorder ? <span className="text-danger"> · low</span> : null}</td>
                      <td>{item.quantity} {item.unit}</td>
                      <td className="num">{naira(item.cost)}</td>
                      <td className="num">{naira(item.price)}</td>
                      <td className="num">{naira(Math.round(item.quantity * item.cost))}</td>
                      <td className="text-right">
                        {allowed && <button className="text-sm" onClick={() => setEditing(item.id)}>Edit</button>}
                        {allowed && <button className="ml-3 text-danger" onClick={() => setMsg(removeStockItem(item.id) ?? "Item removed.")}>Remove</button>}
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function ItemEdit({ item, onSave, onClose }: { item: StockItem; onSave: (patch: Pick<StockItem, "sku" | "name" | "unit" | "price" | "reorder" | "vatClass" | "warranty">) => void; onClose: () => void }) {
  const [name, setName] = useState(item.name);
  const [sku, setSku] = useState(item.sku);
  const [unit, setUnit] = useState(item.unit);
  const [price, setPrice] = useState(String(item.price));
  const [reorder, setReorder] = useState(String(item.reorder));
  const [vatClass, setVatClass] = useState<VatClass>(item.vatClass);
  const [warranty, setWarranty] = useState(item.warranty ?? "");
  return (
    <td className="py-2" colSpan={6}>
      <div className="grid gap-2 sm:grid-cols-3">
        <input className="field" value={name} onChange={(e) => setName(e.target.value)} />
        <input className="field" value={sku} onChange={(e) => setSku(e.target.value)} placeholder="SKU" />
        <input className="field" value={unit} onChange={(e) => setUnit(e.target.value)} />
        <input className="field" type="number" min={0} value={price} onChange={(e) => setPrice(e.target.value)} />
        <input className="field" type="number" min={0} value={reorder} onChange={(e) => setReorder(e.target.value)} />
        <select className="field" value={vatClass} onChange={(e) => setVatClass(e.target.value as VatClass)}>
          <option value="standard">VAT 7.5%</option>
          <option value="zero">Zero-rated</option>
          <option value="exempt">Exempt</option>
          <option value="exclusive">VAT exclusive</option>
        </select>
        <textarea className="field min-h-16 sm:col-span-3" value={warranty} placeholder="Warranty terms, optional" onChange={(e) => setWarranty(e.target.value)} />
        <div className="flex gap-2 sm:col-span-3">
          <button className="btn-primary" type="button" onClick={() => onSave({ name, sku, unit, price: Number(price), reorder: Number(reorder), vatClass, warranty })}>Save</button>
          <button className="btn-ghost" type="button" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </td>
  );
}

function customerPurchases(customer: Party, sales: PosSale[], invoices: InvoiceDoc[]) {
  const name = customer.name.trim().toLowerCase();
  const till = sales.filter((sale) => sale.customerId === customer.id || sale.customer.trim().toLowerCase() === name);
  const billed = invoices.filter((invoice) => invoice.customer.trim().toLowerCase() === name);
  const rows = [
    ...till.map((sale) => ({
      id: sale.id,
      date: sale.date,
      ref: sale.number,
      kind: "Till",
      detail: sale.lines.map((line) => `${line.name} × ${line.quantity}${line.serial ? ` · ${line.serial}` : ""}`).join(", "),
      total: sale.net + sale.vat,
    })),
    ...billed.map((invoice) => ({
      id: invoice.id,
      date: invoice.date,
      ref: invoice.number,
      kind: "Invoice",
      detail: invoice.description,
      total: (invoice.net || 0) + (invoice.vat || 0),
    })),
  ].sort((a, b) => b.date.localeCompare(a.date));
  return { rows, total: rows.reduce((sum, row) => sum + row.total, 0) };
}

function PurchaseHistory({ customer, sales, invoices }: { customer: Party; sales: PosSale[]; invoices: InvoiceDoc[] }) {
  const { rows, total } = customerPurchases(customer, sales, invoices);
  return (
    <div className="space-y-2 border-t border-line pt-3">
      <p className="text-sm font-medium">Purchase history · {rows.length} · {naira(total)}</p>
      {rows.length === 0 && <p className="text-sm text-muted">No purchases yet.</p>}
      {rows.map((row) => (
        <div key={row.id} className="flex flex-wrap items-start justify-between gap-2 text-sm">
          <span>{row.date} · {row.kind} {row.ref}<span className="block text-xs text-muted">{row.detail}</span></span>
          <span className="num">{naira(row.total)}</span>
        </div>
      ))}
    </div>
  );
}

function CustomerTotals({ customers, sales, invoices, onOpen }: { customers: Party[]; sales: PosSale[]; invoices: InvoiceDoc[]; onOpen: (id: string) => void }) {
  const rows = customers.map((customer) => {
    const history = customerPurchases(customer, sales, invoices);
    return { customer, count: history.rows.length, total: history.total, last: history.rows[0]?.date ?? "" };
  }).sort((a, b) => b.total - a.total);
  return (
    <div className="space-y-2 border-t border-line pt-3">
      <p className="text-sm font-medium">Purchase history</p>
      {rows.map((row) => (
        <button key={row.customer.id} type="button" className="flex w-full items-center justify-between gap-3 text-left text-sm" onClick={() => onOpen(row.customer.id)}>
          <span>{row.customer.name}<span className="block text-xs text-muted">{row.count ? `${row.count} purchases · last ${row.last}` : "No purchases yet"}</span></span>
          <span className="num">{naira(row.total)}</span>
        </button>
      ))}
    </div>
  );
}

export function PointOfSale({ role }: { role: Role }) {
  const items = useBooks((s) => s.items);
  const banks = useBooks((s) => s.banks);
  const sales = useBooks((s) => s.posSales);
  const invoices = useBooks((s) => s.invoices);
  const postPosSale = useBooks((s) => s.postPosSale);
  const parties = useBooks((s) => s.parties);
  const addParty = useBooks((s) => s.addParty);
  const updateParty = useBooks((s) => s.updateParty);
  const customers = parties.filter((party) => party.kind === "customer");
  const allowed = can(role, "pos");
  const today = new Date().toISOString().slice(0, 10);
  const [date, setDate] = useState(today);
  const [customerId, setCustomerId] = useState("");
  const [registering, setRegistering] = useState(false);
  const [regName, setRegName] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regAddress, setRegAddress] = useState("");
  const [regTin, setRegTin] = useState("");
  const [payAccount, setPayAccount] = useState(banks.find((bank) => bank.kind === "cash")?.accountCode ?? banks[0]?.accountCode ?? "");
  const [vatExclusive, setVatExclusive] = useState(false);
  const [itemId, setItemId] = useState(items[0]?.id ?? "");
  const [qty, setQty] = useState("1");
  const [serial, setSerial] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [cart, setCart] = useState<{ key: string; itemId: string; quantity: number; price: number; serial: string; warranty: string }[]>([]);
  const company = useBooks((s) => s.company);
  const lines = cart.map((line) => {
    const item = items.find((row) => row.id === line.itemId);
    const amount = Math.round(line.quantity * line.price);
    const vat = !item || vatExclusive || item.vatClass !== "standard" ? 0 : Math.round(amount * VAT_RATE);
    return { ...line, name: item?.name ?? "Removed", amount, vat };
  });
  const net = lines.reduce((sum, line) => sum + line.amount, 0);
  const vat = lines.reduce((sum, line) => sum + line.vat, 0);

  const selected = customers.find((party) => party.id === customerId);

  function openRegister(existing?: (typeof customers)[number]) {
    setRegistering(true);
    setRegName(existing?.name ?? "");
    setRegPhone(existing?.phone ?? "");
    setRegEmail(existing?.email ?? "");
    setRegAddress(existing?.address ?? "");
    setRegTin(existing?.tin ?? "");
  }

  function saveCustomer() {
    if (!regName.trim()) {
      setMsg("Enter the customer name.");
      return;
    }
    const known = customers.find((party) => party.name.toLowerCase() === regName.trim().toLowerCase());
    const details = { name: regName.trim(), phone: regPhone, email: regEmail, address: regAddress, tin: regTin, kind: "customer" as const, smallCompany: false };
    const id = known ? (updateParty(known.id, details), known.id) : addParty(details);
    setCustomerId(id);
    setEmail(regEmail);
    setRegistering(false);
    setMsg(known ? "Customer updated." : "Customer registered.");
  }

  function slip(sale: (typeof sales)[number], paper: "a4" | "80mm") {
    const body = receiptLines(company, sale);
    if (paper === "80mm") return { title: sale.number, lines: body, blob: buildTextPdf(["RECEIPT", ...body], PAPER.roll) };
    return { title: sale.number, lines: body, blob: buildTextPdf(["RECEIPT", ...body], PAPER.a4) };
  }

  return (
    <section className="space-y-4">
      <div>
        <h2 className="font-display text-3xl">Point of sale</h2>
        <p className="text-sm text-muted">Sell stocked items. Print an 80mm till slip or a standard page. Serial number and warranty are optional and print only when you fill them in.</p>
      </div>
      {!allowed && <Locked />}
      {allowed && (
        <div className="card space-y-3">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <label className="min-w-56 flex-1 text-sm">Customer
              <select
                className="field mt-1"
                value={customerId}
                onChange={(e) => {
                  const id = e.target.value;
                  setCustomerId(id);
                  const known = customers.find((party) => party.id === id);
                  if (known?.email) setEmail(known.email);
                }}
              >
                <option value="">Walk-in</option>
                {customers.map((party) => <option key={party.id} value={party.id}>{party.name}</option>)}
              </select>
            </label>
            <button className="btn-ghost" type="button" onClick={() => openRegister(selected)}>{selected ? "Edit customer" : "Register customer"}</button>
          </div>
          {selected && !registering && (
            <p className="text-sm text-muted">{[selected.phone, selected.email, selected.address, selected.tin && `TIN ${selected.tin}`].filter(Boolean).join(" · ") || "No contact details yet."}</p>
          )}
          {registering && (
            <div className="grid gap-2 sm:grid-cols-2">
              <input className="field" placeholder="Name" value={regName} onChange={(e) => setRegName(e.target.value)} />
              <input className="field" placeholder="Phone" value={regPhone} onChange={(e) => setRegPhone(e.target.value)} />
              <input className="field" type="email" placeholder="Email" value={regEmail} onChange={(e) => setRegEmail(e.target.value)} />
              <input className="field" placeholder="TIN" value={regTin} onChange={(e) => setRegTin(e.target.value)} />
              <input className="field sm:col-span-2" placeholder="Address" value={regAddress} onChange={(e) => setRegAddress(e.target.value)} />
              <div className="flex gap-2 sm:col-span-2">
                <button className="btn-primary" type="button" onClick={saveCustomer}>Save customer</button>
                <button className="btn-ghost" type="button" onClick={() => setRegistering(false)}>Cancel</button>
              </div>
            </div>
          )}
          {selected && !registering && <PurchaseHistory customer={selected} sales={sales} invoices={invoices} />}
          {!selected && !registering && customers.length > 0 && (
            <CustomerTotals customers={customers} sales={sales} invoices={invoices} onOpen={setCustomerId} />
          )}
        </div>
      )}
      {items.length === 0 && <p className="text-sm text-muted">Add items under Inventory before taking a sale.</p>}
      {allowed && items.length > 0 && (
        <form
          className="card space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            const err = postPosSale({
              date,
              customer: selected?.name ?? "",
              customerId: selected?.id ?? "",
              customerPhone: selected?.phone ?? "",
              customerEmail: selected?.email ?? "",
              customerAddress: selected?.address ?? "",
              payAccount,
              vatExclusive,
              lines: cart,
            });
            setMsg(err ?? "Sale posted. Print it from the list below.");
            if (!err) { setCart([]); setSerial(""); }
          }}
        >
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="text-sm">Date<input className="field mt-1" type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
            <label className="text-sm">Paid into
              <select className="field mt-1" value={payAccount} onChange={(e) => setPayAccount(e.target.value)}>
                {banks.map((bank) => <option key={bank.id} value={bank.accountCode}>{bank.name}</option>)}
                <option value="1100">On account (receivables)</option>
              </select>
            </label>
            <p className="text-sm">This sale
              <span className="mt-1 block rounded-lg border border-line px-3 py-2">{selected ? selected.name : "Walk-in"}{payAccount === "1100" && !selected ? " — register a customer for credit" : ""}</span>
            </p>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={vatExclusive} onChange={(e) => setVatExclusive(e.target.checked)} />
            Do not include VAT. The sale amount is VAT exclusive.
          </label>
          <div className="grid gap-2 sm:grid-cols-[1fr_120px_1fr_auto]">
            <select className="field" value={itemId} onChange={(e) => setItemId(e.target.value)}>
              {items.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.quantity} {item.unit} · {naira(item.price)}</option>)}
            </select>
            <input className="field" type="number" min={0} step="any" value={qty} onChange={(e) => setQty(e.target.value)} />
            <input className="field" value={serial} placeholder="Serial number, optional" onChange={(e) => setSerial(e.target.value)} />
            <button
              className="btn-ghost"
              type="button"
              onClick={() => {
                const item = items.find((row) => row.id === itemId);
                if (!item || !(Number(qty) > 0)) return;
                setCart((rows) => [...rows, { key: uid("cart"), itemId: item.id, quantity: Number(qty), price: item.price, serial, warranty: item.warranty ?? "" }]);
                setSerial("");
              }}
            >
              Add
            </button>
          </div>
          {lines.length === 0 && <p className="text-sm text-muted">No items in this sale yet.</p>}
          {lines.map((line) => (
            <div key={line.key} className="space-y-2 border-t border-line py-2 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span>{line.name} × {line.quantity}</span>
                <span className="num">{naira(line.amount)}</span>
                <button type="button" className="text-danger" onClick={() => setCart(cart.filter((row) => row.key !== line.key))}>Remove</button>
              </div>
              <label className="block text-xs text-muted">Serial number, optional
                <input className="field mt-1" value={line.serial} onChange={(e) => setCart(cart.map((row) => row.key === line.key ? { ...row, serial: e.target.value } : row))} />
              </label>
              <label className="block text-xs text-muted">Warranty, optional
                <textarea className="field mt-1 min-h-16" value={line.warranty} placeholder="Leave blank to omit warranty from the receipt" onChange={(e) => setCart(cart.map((row) => row.key === line.key ? { ...row, warranty: e.target.value } : row))} />
              </label>
            </div>
          ))}
          <div className="text-sm">
            <div className="flex justify-between"><span>Total</span><span className="num">{naira(net + vat)}</span></div>
            {vatExclusive && <p className="mt-2 rounded-lg border border-line bg-bg px-3 py-2 font-medium">This sale amount is VAT exclusive.</p>}
          </div>
          <button className="btn-primary" type="submit">Take payment</button>
          {msg && <p className="text-sm">{msg}</p>}
        </form>
      )}
      <div className="space-y-2">
        {sales.map((sale) => (
          <article key={sale.id} className="card space-y-2">
            <p className="font-medium">{sale.number} · {sale.customer || "Walk-in"}</p>
            <p className="text-xs text-muted">{sale.date} · {sale.payName} · {sale.lines.map((line) => `${line.name} × ${line.quantity}${line.serial ? ` · ${line.serial}` : ""}`).join(", ")}</p>
            <p className="num">{naira(sale.net + sale.vat)}</p>
            {sale.vatExclusive && <p className="text-xs font-medium">This sale amount is VAT exclusive.</p>}
            {sale.lines.some((line) => line.warranty) && <p className="text-xs text-muted">{sale.lines.filter((line) => line.warranty).map((line) => `${line.name}: ${line.warranty}`).join(" ")}</p>}
            <div className="flex flex-wrap gap-2">
              <button className="btn-ghost" type="button" onClick={() => setMsg(printDocument(sale.number, slip(sale, "80mm").lines, "80mm") ?? "Opening the 80mm slip.")}>Print 80mm</button>
              <button className="btn-ghost" type="button" onClick={() => setMsg(printDocument(sale.number, slip(sale, "a4").lines, "a4") ?? "Opening the standard page.")}>Print standard</button>
              <button className="btn-ghost" type="button" onClick={() => downloadPdf(slip(sale, "80mm").blob, `${sale.number}-80mm.pdf`)}>Download 80mm</button>
              <button className="btn-ghost" type="button" onClick={() => downloadPdf(slip(sale, "a4").blob, `${sale.number}.pdf`)}>Download standard</button>
            </div>
            <div className="flex flex-wrap gap-2">
              <input className="field w-56" type="email" placeholder="Email this receipt" value={email} onChange={(e) => setEmail(e.target.value)} />
              <button
                className="btn-primary"
                type="button"
                onClick={() => {
                  const file = slip(sale, "a4");
                  void sendDocument(file.blob, `${sale.number}.pdf`, {
                    to: email || sale.customerEmail || "",
                    subject: `Receipt ${sale.number} from ${company.name}`,
                    body: `Receipt ${sale.number} for ${naira(sale.net + sale.vat).replace("₦", "NGN ")}.`,
                  }).then(setMsg).catch(() => setMsg("Could not open sharing. Download the receipt instead."));
                }}
              >
                Send
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
