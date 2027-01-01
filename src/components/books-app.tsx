import { useEffect, useMemo, useState } from "react";
import {
  Banknote,
  Building2,
  FileText,
  Landmark,
  LayoutDashboard,
  LogOut,
  Receipt,
  Scale,
  Settings,
  Shield,
  Store,
  Users,
  Wallet,
  Package,
  Headset,
} from "lucide-react";
import {
  ROLE_LABEL,
  PRIVILEGES,
  VAT_RATE,
  accountTotals,
  assetDepreciation,
  can,
  employeeDisplayName,
  naira,
  normalizeEmployee,
  payrollSplit,
  installPrivileges,
  profit,
  sumType,
  whtMonthlyThreshold,
  DEFAULT_COMPANY,
  MODULES,
  modulesOf,
  type CompanyProfile,
  type ModuleId,
  type Role,
  type VatClass,
} from "@/lib/ledger";
import { replaceBooks, useBooks } from "@/lib/store";
import { Payroll } from "@/components/payroll-staff";
import { NewInvoice } from "@/components/new-invoice";
import { Inventory, PointOfSale } from "@/components/stock";
import { ClientPortal, ServiceDesk } from "@/components/desk";
import { RETAIL_REPORTS, RetailReport, type RetailReportId } from "@/components/stock-reports";
import { useCurrentUser, useCurrentUserState } from "@/lib/auth/use-current-user";
import { authEnabled, signOut as leaveAccount } from "@/lib/auth/client";
import { UserButton } from "@/lib/auth/gates";
import { HostedBackup, HostedSync, PortalSync, keepOwnerSession, useHost } from "@/components/hosted-sync";
import { HostLogin } from "@/components/host-login";
import { loadPortalSession } from "@/lib/portal";
import { buildInvoicePdf, companyLines, downloadPdf, emailInvoice, invoiceLines, buildStatementPdf, printReport, sendDocument, type ReportSection } from "@/lib/invoice-pdf";

type View =
  | "home"
  | "sales"
  | "purchases"
  | "banking"
  | "ledger"
  | "assets"
  | "claims"
  | "payroll"
  | "tax"
  | "reports"
  | "inventory"
  | "pos"
  | "desk"
  | "notes"
  | "settings"
  | "users";

const NAV: { id: View; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "home", label: "Dashboard", icon: LayoutDashboard },
  { id: "sales", label: "Sales", icon: Receipt },
  { id: "purchases", label: "Purchases", icon: FileText },
  { id: "banking", label: "Banking", icon: Banknote },
  { id: "ledger", label: "Ledger", icon: Scale },
  { id: "assets", label: "Fixed assets", icon: Building2 },
  { id: "claims", label: "Expense claims", icon: Wallet },
  { id: "payroll", label: "Payroll", icon: Users },
  { id: "tax", label: "Nigeria tax", icon: Landmark },
  { id: "reports", label: "Reports", icon: FileText },
  { id: "inventory", label: "Inventory", icon: Package },
  { id: "pos", label: "Point of sale", icon: Store },
  { id: "desk", label: "Service desk", icon: Headset },
  { id: "notes", label: "Notes", icon: FileText },
  { id: "settings", label: "Settings", icon: Settings },
  { id: "users", label: "Users", icon: Shield },
];

const VIEW_MODULE: Partial<Record<View, ModuleId>> = {
  sales: "sales",
  purchases: "purchases",
  banking: "banking",
  ledger: "ledger",
  assets: "assets",
  claims: "claims",
  payroll: "payroll",
  tax: "tax",
  reports: "reports",
  notes: "notes",
  inventory: "inventory",
  pos: "inventory",
  desk: "serviceDesk",
};

function moduleAllows(company: CompanyProfile, view: View) {
  const id = VIEW_MODULE[view];
  return !id || modulesOf(company)[id];
}

const FONTS = [
  "Bebas Neue",
  "Oswald",
  "Playfair Display",
  "Libre Baskerville",
  "Cormorant Garamond",
  "Literata",
  "Lora",
  "Merriweather",
  "Montserrat",
  "Source Sans 3",
  "Nunito Sans",
  "Inter",
  "DM Sans",
  "Roboto",
  "Poppins",
  "Raleway",
  "Work Sans",
  "Outfit",
  "Barlow",
  "Josefin Sans",
];

export function BooksApp() {
  const { user, isPending } = useCurrentUserState();
  const [gate, setGate] = useState<"wait" | "owner" | "client" | "missing">("wait");
  const enterAsClient = useBooks((s) => s.enterAsClient);
  useEffect(() => {
    if (!user) return;
    let cancel = false;
    setGate("wait");
    void loadPortalSession()
      .then((result) => {
        if (cancel) return;
        if (!result.portal) {
          setGate("owner");
          return;
        }
        if (!result.payload) {
          setGate("missing");
          return;
        }
        const parsed = JSON.parse(result.payload) as { sessionUserId?: string | null };
        keepOwnerSession(parsed.sessionUserId ?? null);
        replaceBooks(JSON.parse(result.payload));
        setGate(enterAsClient(result.retainerId) ? "missing" : "client");
      })
      .catch(() => {
        if (!cancel) setGate("owner");
      });
    return () => {
      cancel = true;
    };
  }, [user, enterAsClient]);
  if (isPending || (user && gate === "wait")) {
    return <main className="grid min-h-screen place-items-center text-sm text-muted">Opening your books…</main>;
  }
  if (!user) return <HostLogin />;
  if (gate === "missing") {
    return (
      <main className="mx-auto max-w-lg space-y-4 px-6 py-16">
        <h1 className="font-display text-4xl">Sign-in is not ready</h1>
        <p className="text-sm text-muted">This email is a retainer client, but the books have not been saved for that sign-in yet. Open the business account, save the retainer again, then try this email.</p>
        <button className="btn-primary" type="button" onClick={() => void leaveAccount("/")}>Sign out</button>
      </main>
    );
  }
  if (gate === "client") {
    return (
      <>
        <ThemeBridge />
        <PortalSync />
        <ClientPortal />
      </>
    );
  }
  return (
    <>
      <ThemeBridge />
      <HostedSync />
      <Gate />
    </>
  );
}

function Gate() {
  const sessionUserId = useBooks((s) => s.sessionUserId);
  const sessionClientId = useBooks((s) => s.sessionClientId);
  const company = useBooks((s) => s.company);
  const signOut = useBooks((s) => s.signOut);
  if (sessionClientId && !modulesOf(company).serviceDesk) {
    return (
      <main className="mx-auto max-w-lg space-y-4 px-6 py-16">
        <h1 className="font-display text-4xl">Service desk is off</h1>
        <p className="text-sm text-muted">This business has not switched on the service desk. Ask them to turn it on in Settings if you should be able to log requests.</p>
        <button className="btn-primary" onClick={signOut}>Sign out</button>
      </main>
    );
  }
  if (sessionClientId) return <ClientPortal />;
  if (!sessionUserId) return <Login />;
  return <Shell />;
}

function ThemeBridge() {
  const company = useBooks((s) => s.company);
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--font-display", `"${company.headingFont || "Bebas Neue"}", ui-sans-serif, sans-serif`);
    root.style.setProperty("--font-sans", `"${company.bodyFont || "Montserrat"}", ui-sans-serif, system-ui, sans-serif`);
    root.style.setProperty("--color-forest", company.accent || "#457a00");
    root.style.setProperty("--color-forest-2", company.accentSoft || "#00ab6d");
    root.style.setProperty("--color-gold", company.accentLink || "#0927eb");
    root.style.setProperty("--color-gold-2", company.accentLink || "#0927eb");
    root.style.setProperty("--color-line", company.lineColor || "#dfdfdf");
    root.style.setProperty("--color-ok", company.accentSoft || "#00ab6d");
  }, [company]);
  return null;
}

function Login() {
  const users = useBooks((s) => s.users);
  const company = useBooks((s) => s.company);
  const signIn = useBooks((s) => s.signIn);
  const enterAsOwner = useBooks((s) => s.enterAsOwner);
  const hosted = useCurrentUser();
  const ownerEmail = authEnabled && hosted && !hosted.isDevFallback ? hosted.primaryEmail : null;
  const [email, setEmail] = useState(ownerEmail ?? users[0]?.email ?? "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <section className="flex flex-col justify-between border-r border-line bg-surface px-8 py-10 lg:px-14">
        <div>
          <p className="whitespace-nowrap text-[13px] leading-none tracking-[0.08em] text-muted" style={{ fontFamily: '"Bebas Neue", sans-serif' }}>firstlightbooks</p>
          {company.logoDataUrl ? (
            <img src={company.logoDataUrl} alt="" className="mt-6 h-16 w-auto max-w-[220px] object-contain" />
          ) : null}
          <h1 className="font-display mt-6 max-w-md text-6xl leading-none text-forest">Bookkeeping made simple.</h1>
          <p className="mt-4 max-w-md text-muted">
            Track expenses, send invoices, and stay tax ready.
          </p>
        </div>
        <p className="text-sm text-muted">Staff sign in here. Retainer clients use the sign-in page before this one.</p>
      </section>
      <section className="flex items-center px-6 py-12">
        <form
          className="mx-auto w-full max-w-md space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            const typed = email.trim().toLowerCase();
            if (ownerEmail && typed === ownerEmail.toLowerCase()) {
              setError(enterAsOwner(hosted?.displayName || "Owner", ownerEmail));
              return;
            }
            setError(signIn(email, password));
          }}
        >
          <h2 className="font-display text-3xl">Sign in</h2>
          {ownerEmail && (
            <button
              className="btn-primary w-full"
              type="button"
              onClick={() => setError(enterAsOwner(hosted?.displayName || "Owner", ownerEmail))}
            >
              Continue as {ownerEmail}
            </button>
          )}
          {ownerEmail && (
            <p className="text-sm text-muted">
              That is the account you created. It opens the books as administrator. Use the form below only for another staff member or a client.
            </p>
          )}
          <label className="block text-sm">
            Email
            <input className="field mt-1" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label className="block text-sm">
            Password
            <input className="field mt-1" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          {error && <p className="text-sm text-danger">{error}</p>}
          <button className="btn-primary w-full" type="submit">Enter the ledger</button>
          <details className="text-sm">
            <summary className="cursor-pointer text-muted">Other staff already on these books</summary>
            <div className="mt-2 grid gap-2">
              {users.filter((u) => u.active).map((u) => (
                <button
                  key={u.id}
                  type="button"
                  className="flex items-center justify-between rounded-lg border border-line bg-surface px-3 py-2 text-left text-sm hover:border-forest"
                  onClick={() => {
                    setEmail(u.email);
                    setPassword("");
                  }}
                >
                  <span>{u.name}</span>
                  <span className="text-muted">{ROLE_LABEL[u.role]}</span>
                </button>
              ))}
            </div>
          </details>
        </form>
      </section>
    </main>
  );
}

function Shell() {
  const privileges = useBooks((s) => s.privileges);
  installPrivileges(privileges);
  const [view, setView] = useState<View>("home");
  const [open, setOpen] = useState(false);
  const users = useBooks((s) => s.users);
  const sessionUserId = useBooks((s) => s.sessionUserId);
  const signOut = useBooks((s) => s.signOut);
  const me = users.find((u) => u.id === sessionUserId)!;
  const company = useBooks((s) => s.company);
  const hostNote = useHost((s) => s.note);
  useEffect(() => {
    if (!moduleAllows(company, view)) setView("home");
    if (view === "inventory" && !can(me.role, "inventory")) setView("home");
    if (view === "pos" && !can(me.role, "pos")) setView("home");
    if (view === "desk" && !can(me.role, "desk")) setView("home");
  }, [company, view, me.role]);

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[260px_1fr]">
      <aside className={`${open ? "block" : "hidden"} border-r border-line bg-surface lg:block`}>
        <div className="border-b border-line px-4 py-6">
          {company.logoDataUrl ? (
            <img src={company.logoDataUrl} alt="" className="mb-3 h-12 w-auto max-w-[180px] object-contain" />
          ) : null}
          <p className="whitespace-nowrap text-[13px] leading-none tracking-[0.08em] text-muted" style={{ fontFamily: '"Bebas Neue", sans-serif' }}>firstlightbooks</p>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-4 lg:block lg:space-y-1 lg:px-3">
          {NAV.filter((item) => {
            if (!moduleAllows(company, item.id)) return false;
            if (item.id === "inventory" && !can(me.role, "inventory")) return false;
            if (item.id === "pos" && !can(me.role, "pos")) return false;
            if (item.id === "desk" && !can(me.role, "desk")) return false;
            return true;
          }).map((item) => {
            const Icon = item.icon;
            const active = view === item.id;
            return (
              <button
                key={item.id}
                className={`flex min-h-11 items-center gap-2 rounded-lg px-3 py-2 text-sm whitespace-nowrap ${active ? "bg-bg font-semibold text-forest" : "text-ink hover:bg-bg"}`}
                onClick={() => {
                  setView(item.id);
                  setOpen(false);
                }}
              >
                <Icon className="size-4" />
                {item.label}
              </button>
            );
          })}
        </nav>
      </aside>
      <div className="min-w-0">
        <header className="flex items-center justify-between gap-3 border-b border-line bg-surface px-4 py-3">
          <button className="btn-ghost lg:hidden" onClick={() => setOpen((v) => !v)}>Menu</button>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{company.name || "Your business"}</p>
            <p className="text-xs text-muted">Base currency {company.currency} · TIN {company.tin || "not set"} · {hostNote}</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden text-right sm:block">
              <p className="text-sm">{me.name}</p>
              <p className="text-xs text-muted">{ROLE_LABEL[me.role]}</p>
            </div>
            <UserButton />
            <button className="btn-ghost" onClick={signOut} aria-label="Sign out of these books">
              <LogOut className="size-4" />
            </button>
          </div>
        </header>
        <div className="px-4 py-6 sm:px-6">
          {view === "home" && <Home />}
          {view === "sales" && <Sales role={me.role} />}
          {view === "purchases" && <Purchases role={me.role} />}
          {view === "banking" && <Banking role={me.role} />}
          {view === "ledger" && <Ledger role={me.role} />}
          {view === "assets" && <Assets role={me.role} />}
          {view === "claims" && <Claims role={me.role} userId={me.id} />}
          {view === "payroll" && <Payroll role={me.role} />}
          {view === "tax" && <Tax role={me.role} />}
          {view === "reports" && <Reports role={me.role} />}
          {view === "inventory" && modulesOf(company).inventory && <Inventory role={me.role} />}
          {view === "pos" && modulesOf(company).inventory && <PointOfSale role={me.role} />}
          {view === "desk" && modulesOf(company).serviceDesk && <ServiceDesk role={me.role} userName={me.name} />}
          {view === "notes" && <Notes role={me.role} />}
          {view === "settings" && <SettingsPage role={me.role} />}
          {view === "users" && <UsersPage role={me.role} />}
        </div>
      </div>
    </div>
  );
}

function useRows() {
  const journals = useBooks((s) => s.journals);
  const accounts = useBooks((s) => s.accounts);
  const asOf = useBooks((s) => s.asOf);
  return useMemo(() => accountTotals(journals, accounts, asOf), [journals, accounts, asOf]);
}

function Home() {
  const rows = useRows();
  const asOf = useBooks((s) => s.asOf);
  const setAsOf = useBooks((s) => s.setAsOf);
  const banks = useBooks((s) => s.banks);
  const modules = modulesOf(useBooks((s) => s.company));
  const cash = banks.reduce((s, b) => s + (rows.find((r) => r.code === b.accountCode)?.balance ?? 0), 0);
  const ar = rows.find((r) => r.code === "1100")?.balance ?? 0;
  const ap = rows.find((r) => r.code === "2000")?.balance ?? 0;
  const p = profit(rows);
  const covers = [
    modules.sales && "Invoices and receivables",
    modules.purchases && "Supplier bills and payables",
    modules.banking && "Banking, cash and reconciliation",
    modules.ledger && "Journals, trial balance and the chart of accounts",
    modules.reports && "Balance sheet, profit or loss, cash flow and changes in equity",
    modules.assets && "Fixed asset register and depreciation",
    modules.claims && "Expense claims with receipts and approval",
    modules.payroll && "Payroll, PAYE and pension",
    modules.tax && "VAT at 7.5% and the 1 January 2027 withholding rules",
    modules.inventory && "Inventory and the point of sale",
    modules.serviceDesk && "Service desk for retainers and jobs",
    modules.notes && "Notes to the accounts",
  ].filter((line): line is string => Boolean(line));
  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-3xl">Dashboard</h2>
          <p className="text-sm text-muted">Position as of the date you pick. Every figure comes from the journal.</p>
        </div>
        <label className="text-sm">
          As of
          <input className="field ml-2" type="date" value={asOf} onChange={(e) => setAsOf(e.target.value)} />
        </label>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Cash and bank" value={naira(cash)} />
        <Stat label="Receivables" value={naira(ar)} />
        <Stat label="Payables" value={naira(ap)} />
        <Stat label="Profit to date" value={naira(p)} />
      </div>
      <div className="card">
        <h3 className="font-display text-xl">What this ledger covers</h3>
        <ul className="mt-3 grid gap-2 text-sm text-muted sm:grid-cols-2">
          {covers.map((line) => <li key={line}>{line}</li>)}
        </ul>
      </div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="card">
      <p className="text-xs tracking-wide uppercase text-muted">{label}</p>
      <p className="num font-display mt-2 text-2xl">{value}</p>
    </div>
  );
}

function Sales({ role }: { role: Role }) {
  const journals = useBooks((s) => s.journals);
  const invoices = useBooks((s) => s.invoices);
  const parties = useBooks((s) => s.parties);
  const company = useBooks((s) => s.company);
  const banks = useBooks((s) => s.banks);
  const removeParty = useBooks((s) => s.removeParty);
  const allowed = can(role, "sales");
  const customers = parties.filter((p) => p.kind === "customer");
  const [creating, setCreating] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const bank = banks.find((b) => b.kind === "bank") ?? banks[0];
  const bankLine = bank
    ? `Pay into ${bank.name}${bank.bankName ? `, ${bank.bankName}` : ""}${bank.number ? ` ${bank.number}` : ""}.`
    : "Add a bank account before asking the customer to pay by transfer.";

  function pdfFor(invoice: (typeof invoices)[number]) {
    return buildInvoicePdf(invoiceLines(company, invoice, bankLine));
  }

  if (creating && allowed) {
    return <NewInvoice onCancel={() => setCreating(false)} onPosted={(note) => { setMsg(note); setCreating(false); }} />;
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-3xl">Sales</h2>
        {allowed && <button className="btn-primary" onClick={() => setCreating(true)}>New invoice</button>}
      </div>
      {msg && <p className="text-sm">{msg}</p>}
      {!allowed && <Locked />}
      <div className="card">
        <p className="text-xs tracking-wide uppercase text-muted">Customers</p>
        {customers.length === 0 && <p className="mt-2 text-sm text-muted">No customers yet. Add one when you create an invoice.</p>}
        <ul className="mt-2 space-y-1 text-sm">
          {customers.map((c) => (
            <li key={c.id} className="flex items-center justify-between gap-2 border-t border-line py-2">
              <span>{c.name}{c.phone ? <span className="text-muted"> · {c.phone}</span> : null}{c.address ? <span className="text-muted"> · {c.address}</span> : null}{c.tin ? <span className="text-muted"> · {c.tin}</span> : null}</span>
              {allowed && <button className="text-danger" onClick={() => removeParty(c.id)}>Remove</button>}
            </li>
          ))}
        </ul>
      </div>
      <div className="space-y-2">
        {invoices.length === 0 && <p className="text-sm text-muted">No invoices yet.</p>}
        {invoices.map((invoice) => (
          <article key={invoice.id} className="card flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-medium">{invoice.number} · {invoice.customer}</p>
              <p className="text-xs text-muted">{invoice.date}{invoice.dueDate ? ` · due ${invoice.dueDate}` : ""} · {invoice.description}</p>
              {invoice.vatClass === "exclusive" && <p className="text-xs font-medium">This invoice amount is VAT exclusive.</p>}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="num">{naira((invoice.net || 0) + (invoice.vat || 0))}</span>
              {invoice.attachmentData && <a className="text-sm underline" href={invoice.attachmentData} target="_blank" rel="noreferrer">{invoice.attachmentName || "Attachment"}</a>}
              <button className="btn-ghost" onClick={() => downloadPdf(pdfFor(invoice), `${invoice.number}.pdf`)}>PDF</button>
              <button
                className="btn-primary"
                onClick={() => {
                  const blob = pdfFor(invoice);
                  const filename = `${invoice.number}.pdf`;
                  void emailInvoice(blob, filename, {
                    to: invoice.customerEmail,
                    subject: `Invoice ${invoice.number} from ${company.name}`,
                    body: `Please find invoice ${invoice.number} dated ${invoice.date} for ${naira(invoice.net + invoice.vat).replace("₦", "NGN ")}.\n\n${invoice.description}`,
                  }).then((note) => setMsg(note)).catch(() => setMsg("Could not open sharing. Download the PDF instead."));
                }}
              >
                Email
              </button>
            </div>
          </article>
        ))}
      </div>
      <JournalTable rows={journals.filter((j) => j.source === "invoice")} />
    </section>
  );
}

function Purchases({ role }: { role: Role }) {
  const journals = useBooks((s) => s.journals);
  const parties = useBooks((s) => s.parties);
  const postBill = useBooks((s) => s.postBill);
  const addParty = useBooks((s) => s.addParty);
  const removeParty = useBooks((s) => s.removeParty);
  const allowed = can(role, "purchases");
  const vendors = parties.filter((p) => p.kind === "vendor");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [vendorName, setVendorName] = useState("");
  const [vendorTin, setVendorTin] = useState("");
  const [vendorSmall, setVendorSmall] = useState(false);
  const [description, setDescription] = useState("");
  const [net, setNet] = useState(0);
  const [monthPaid, setMonthPaid] = useState(0);
  const [vatClass, setVatClass] = useState<VatClass>("standard");
  const [msg, setMsg] = useState<string | null>(null);
  const [vname, setVname] = useState("");
  const [vtin, setVtin] = useState("");
  const [vsmall, setVsmall] = useState(false);
  const threshold = whtMonthlyThreshold(date);

  return (
    <section className="space-y-4">
      <h2 className="font-display text-3xl">Purchases</h2>
      <p className="text-sm text-muted">Use this only for a supplier’s bill, when the company owes the supplier. A receipt you paid yourself, or from the company bank, is an expense, not a purchase.</p>
      <p className="text-sm text-muted">
        On {date >= "2027-01-01" ? "or after" : "before"} 1 January 2027 the small-company WHT threshold is {naira(threshold)} a month.
      </p>
      {allowed ? (
        <>
          <form
            className="card grid gap-3 sm:grid-cols-2"
            onSubmit={(e) => {
              e.preventDefault();
              const err = postBill({
                date,
                vendorName,
                vendorTin,
                vendorSmall,
                description,
                net: Number(net),
                vatClass,
                monthPaidToVendor: Number(monthPaid),
              });
              setMsg(err ?? "Bill posted.");
            }}
          >
            <label className="text-sm">Date<input className="field mt-1" type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
            <label className="text-sm">Vendor
              <input className="field mt-1" list="vendors" value={vendorName} onChange={(e) => {
                const name = e.target.value;
                setVendorName(name);
                const known = vendors.find((v) => v.name === name);
                if (known) { setVendorTin(known.tin); setVendorSmall(known.smallCompany); }
              }} required />
              <datalist id="vendors">{vendors.map((v) => <option key={v.id} value={v.name} />)}</datalist>
            </label>
            <label className="text-sm">Vendor TIN<input className="field mt-1" value={vendorTin} onChange={(e) => setVendorTin(e.target.value)} /></label>
            <label className="text-sm">Already paid to this vendor this month (₦)<input className="field mt-1" type="number" min={0} value={monthPaid} onChange={(e) => setMonthPaid(Number(e.target.value))} /></label>
            <label className="text-sm sm:col-span-2">Description<input className="field mt-1" value={description} onChange={(e) => setDescription(e.target.value)} /></label>
            <label className="text-sm">Net (₦)<input className="field mt-1" type="number" min={1} value={net || ""} onChange={(e) => setNet(Number(e.target.value))} /></label>
            <label className="text-sm">
              VAT
              <select className="field mt-1" value={vatClass} onChange={(e) => setVatClass(e.target.value as VatClass)}>
                <option value="standard">Standard 7.5%</option>
                <option value="zero">Zero-rated</option>
                <option value="exempt">Exempt</option>
              </select>
            </label>
            <label className="flex items-center gap-2 text-sm sm:col-span-2">
              <input type="checkbox" checked={vendorSmall} onChange={(e) => setVendorSmall(e.target.checked)} />
              Vendor has declared small-company status
            </label>
            <button className="btn-primary sm:col-span-2" type="submit">Post bill</button>
            {msg && <p className="text-sm sm:col-span-2">{msg}</p>}
          </form>
          <form
            className="card grid gap-3 sm:grid-cols-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (!vname.trim()) return;
              addParty({ name: vname, kind: "vendor", tin: vtin, phone: "", email: "", address: "", smallCompany: vsmall });
              setVendorName(vname);
              setVendorTin(vtin);
              setVendorSmall(vsmall);
              setVname("");
              setVtin("");
              setVsmall(false);
              setMsg("Vendor added.");
            }}
          >
            <label className="text-sm">New vendor<input className="field mt-1" value={vname} onChange={(e) => setVname(e.target.value)} required /></label>
            <label className="text-sm">TIN<input className="field mt-1" value={vtin} onChange={(e) => setVtin(e.target.value)} /></label>
            <label className="flex items-center gap-2 text-sm sm:col-span-2">
              <input type="checkbox" checked={vsmall} onChange={(e) => setVsmall(e.target.checked)} />
              Small company
            </label>
            <button className="btn-ghost sm:col-span-2" type="submit">Add vendor</button>
          </form>
        </>
      ) : (
        <Locked />
      )}
      <div className="card">
        <p className="text-xs tracking-wide uppercase text-muted">Vendors</p>
        <ul className="mt-2 space-y-1 text-sm">
          {vendors.map((v) => (
            <li key={v.id} className="flex items-center justify-between gap-2 border-t border-line py-2">
              <span>{v.name}{v.tin ? <span className="text-muted"> · {v.tin}</span> : null}{v.smallCompany ? " · small company" : ""}</span>
              {allowed && <button className="text-danger" onClick={() => removeParty(v.id)}>Remove</button>}
            </li>
          ))}
        </ul>
      </div>
      <JournalTable rows={journals.filter((j) => j.source === "bill")} />
    </section>
  );
}

function Banking({ role }: { role: Role }) {
  const accounts = useBooks((s) => s.accounts);
  const banks = useBooks((s) => s.banks);
  const journals = useBooks((s) => s.journals);
  const asOf = useBooks((s) => s.asOf);
  const addBank = useBooks((s) => s.addBank);
  const removeBank = useBooks((s) => s.removeBank);
  const postMovement = useBooks((s) => s.postMovement);
  const saveReconciliation = useBooks((s) => s.saveReconciliation);
  const rows = useRows();
  const allowed = can(role, "banking");
  const [bankId, setBankId] = useState(banks[0]?.id ?? "");
  const bank = banks.find((b) => b.id === bankId) ?? banks[0];
  const [name, setName] = useState("");
  const [bankName, setBankName] = useState("");
  const [number, setNumber] = useState("");
  const [code, setCode] = useState("");
  const [opening, setOpening] = useState(0);
  const [openingDate, setOpeningDate] = useState(asOf);
  const [kind, setKind] = useState<"bank" | "cash">("bank");
  const [date, setDate] = useState(asOf);
  const [narration, setNarration] = useState("");
  const [amount, setAmount] = useState(100_000);
  const [debit, setDebit] = useState(bank?.accountCode ?? "1000");
  const [credit, setCredit] = useState("1100");
  const [statementDate, setStatementDate] = useState(bank?.statementDate ?? asOf);
  const [statementBalance, setStatementBalance] = useState(bank?.statementBalance ?? 0);
  const [cleared, setCleared] = useState<string[]>(bank?.clearedKeys ?? []);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!bank) return;
    setStatementDate(bank.statementDate || asOf);
    setStatementBalance(bank.statementBalance || 0);
    setCleared(bank.clearedKeys ?? []);
    setDebit(bank.accountCode);
  }, [bank, asOf]);

  const accountName = (codeValue: string) => accounts.find((a) => a.code === codeValue)?.name ?? codeValue;
  const lines = journals
    .filter((j) => j.date <= statementDate)
    .flatMap((j) => j.lines.map((line, index) => ({ j, line, index, key: `${j.id}:${index}` })))
    .filter((row) => row.line.account === bank?.accountCode);
  const signed = (line: { debit: number; credit: number }) => line.debit - line.credit;
  const bookBalance = lines.reduce((s, row) => s + signed(row.line), 0);
  const clearedTotal = lines.filter((row) => cleared.includes(row.key)).reduce((s, row) => s + signed(row.line), 0);
  const difference = statementBalance - clearedTotal;

  return (
    <section className="space-y-4">
      <h2 className="font-display text-3xl">Banking</h2>
      <p className="text-sm text-muted">Cash in hand sits beside the bank accounts. Choose which account is debited and which is credited. Reconciliation ticks the lines that appear on the statement or the cash count.</p>
      {allowed && (
        <form
          className="card grid gap-3 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            const err = addBank({ name, bankName, number, code, opening: Number(opening), openingDate, kind });
            setMsg(err ?? `${name} added.`);
            if (!err) { setName(""); setNumber(""); setCode(""); setOpening(0); }
          }}
        >
          <label className="text-sm">Type
            <select className="field mt-1" value={kind} onChange={(e) => setKind(e.target.value as "bank" | "cash")}>
              <option value="bank">Bank account</option>
              <option value="cash">Cash account</option>
            </select>
          </label>
          <label className="text-sm">Account name<input className="field mt-1" value={name} onChange={(e) => setName(e.target.value)} placeholder={kind === "cash" ? "Petty cash" : "Zenith current"} required /></label>
          {kind === "bank" && (
            <>
              <label className="text-sm">Bank<input className="field mt-1" value={bankName} onChange={(e) => setBankName(e.target.value)} placeholder="Zenith Bank" /></label>
              <label className="text-sm">Account number<input className="field mt-1" value={number} onChange={(e) => setNumber(e.target.value)} /></label>
            </>
          )}
          <label className="text-sm">Ledger code<input className="field mt-1" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Leave blank to assign the next code" /></label>
          <label className="text-sm">Opening balance (₦)<input className="field mt-1" type="number" min={0} value={opening} onChange={(e) => setOpening(Number(e.target.value))} /></label>
          <label className="text-sm">Opening date<input className="field mt-1" type="date" value={openingDate} onChange={(e) => setOpeningDate(e.target.value)} /></label>
          <button className="btn-primary sm:col-span-2" type="submit">{kind === "cash" ? "Add cash account" : "Add bank account"}</button>
        </form>
      )}
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="text-left text-muted"><th className="py-2">Account</th><th>Number</th><th>Code</th><th className="text-right">Book balance</th><th></th></tr>
          </thead>
          <tbody>
            {banks.map((b) => (
              <tr key={b.id} className="border-t border-line">
                <td className="py-2">{b.name}<div className="text-xs text-muted">{b.kind === "cash" ? "Cash account" : b.bankName || "Bank"}</div></td>
                <td>{b.number || "—"}</td>
                <td>{b.accountCode}</td>
                <td className="num text-right">{naira(rows.find((r) => r.code === b.accountCode)?.balance ?? 0)}</td>
                <td className="text-right">
                  <button className="btn-ghost" onClick={() => setBankId(b.id)}>Use</button>
                  {allowed && <button className="ml-2 text-danger" onClick={() => setMsg(removeBank(b.id) ?? "Account removed.")}>Remove</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {allowed && bank && (
        <form
          className="card grid gap-3 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            const err = postMovement({ date, narration, amount: Number(amount), debit, credit });
            setMsg(err ?? "Entry posted.");
          }}
        >
          <p className="text-sm font-medium sm:col-span-2">Post to {bank.name}</p>
          <label className="text-sm">Date<input className="field mt-1" type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
          <label className="text-sm">Amount (₦)<input className="field mt-1" type="number" min={1} value={amount} onChange={(e) => setAmount(Number(e.target.value))} /></label>
          <label className="text-sm sm:col-span-2">Narration<input className="field mt-1" value={narration} onChange={(e) => setNarration(e.target.value)} placeholder="Who paid, or what was paid" /></label>
          <label className="text-sm">Account to debit
            <select className="field mt-1" value={debit} onChange={(e) => setDebit(e.target.value)}>
              {accounts.map((a) => <option key={a.code} value={a.code}>{a.code} {a.name}</option>)}
            </select>
          </label>
          <label className="text-sm">Account to credit
            <select className="field mt-1" value={credit} onChange={(e) => setCredit(e.target.value)}>
              {accounts.map((a) => <option key={a.code} value={a.code}>{a.code} {a.name}</option>)}
            </select>
          </label>
          <div className="flex flex-wrap gap-2 sm:col-span-2">
            <button type="button" className="btn-ghost" onClick={() => { setDebit(bank.accountCode); setCredit("1100"); setNarration((n) => n || "Customer receipt"); }}>Money in — debit this account</button>
            <button type="button" className="btn-ghost" onClick={() => { setDebit("2000"); setCredit(bank.accountCode); setNarration((n) => n || "Supplier payment"); }}>Money out — credit this account</button>
            {banks.filter((b) => b.id !== bank.id)[0] && (
              <button type="button" className="btn-ghost" onClick={() => { setDebit(banks.find((b) => b.id !== bank.id)!.accountCode); setCredit(bank.accountCode); setNarration("Transfer between bank accounts"); }}>Transfer out</button>
            )}
          </div>
          <p className="text-sm text-muted sm:col-span-2">Debit {accountName(debit)}. Credit {accountName(credit)}.</p>
          <button className="btn-primary sm:col-span-2" type="submit">Post entry</button>
        </form>
      )}
      {bank && (
        <div className="card space-y-3">
          <h3 className="font-display text-2xl">Reconcile {bank.name}</h3>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="text-sm">Statement date<input className="field mt-1" type="date" value={statementDate} onChange={(e) => setStatementDate(e.target.value)} /></label>
            <label className="text-sm">Statement balance (₦)<input className="field mt-1" type="number" value={statementBalance} onChange={(e) => setStatementBalance(Number(e.target.value))} /></label>
            <div className="text-sm">
              <p className="text-muted">Book balance {naira(bookBalance)}</p>
              <p className="text-muted">Cleared {naira(clearedTotal)}</p>
              <p className={difference === 0 ? "text-ok" : "text-danger"}>Difference {naira(difference)}</p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="text-left text-muted"><th className="py-2">On statement</th><th>Date</th><th>Ref</th><th>Narration</th><th className="text-right">In</th><th className="text-right">Out</th></tr>
              </thead>
              <tbody>
                {lines.map((row) => (
                  <tr key={row.key} className="border-t border-line">
                    <td className="py-2">
                      <input
                        type="checkbox"
                        checked={cleared.includes(row.key)}
                        onChange={(e) => setCleared((keys) => e.target.checked ? [...keys, row.key] : keys.filter((k) => k !== row.key))}
                      />
                    </td>
                    <td>{row.j.date}</td>
                    <td>{row.j.ref}</td>
                    <td>{row.j.narration}</td>
                    <td className="num text-right">{row.line.debit ? naira(row.line.debit) : ""}</td>
                    <td className="num text-right">{row.line.credit ? naira(row.line.credit) : ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!lines.length && <p className="py-3 text-sm text-muted">No movements on this account up to the statement date.</p>}
          </div>
          {allowed && (
            <button
              className="btn-primary"
              onClick={() => {
                saveReconciliation(bank.id, { statementDate, statementBalance: Number(statementBalance), clearedKeys: cleared });
                setMsg(difference === 0 ? "Reconciliation saved. Statement matches the ticked lines." : "Reconciliation saved. The difference is still open.");
              }}
            >
              Save reconciliation
            </button>
          )}
        </div>
      )}
      {msg && <p className="text-sm">{msg}</p>}
      {!allowed && <Locked />}
    </section>
  );
}

function Ledger({ role }: { role: Role }) {
  const accounts = useBooks((s) => s.accounts);
  const journals = useBooks((s) => s.journals);
  const asOf = useBooks((s) => s.asOf);
  const postJournal = useBooks((s) => s.postJournal);
  const addAccount = useBooks((s) => s.addAccount);
  const banks = useBooks((s) => s.banks);
  const rows = useRows();
  const allowed = can(role, "journal");
  const [date, setDate] = useState(asOf);
  const [narration, setNarration] = useState("Manual journal");
  const [debitAcct, setDebitAcct] = useState("5000");
  const [creditAcct, setCreditAcct] = useState("1000");
  const [amount, setAmount] = useState(10_000);
  const [msg, setMsg] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [acctName, setAcctName] = useState("");
  const [acctType, setAcctType] = useState<"asset" | "liability" | "equity" | "income" | "expense">("expense");
  const debits = rows.reduce((s, r) => s + r.debit, 0);
  const credits = rows.reduce((s, r) => s + r.credit, 0);

  return (
    <section className="space-y-4">
      <h2 className="font-display text-3xl">Ledger</h2>
      <p className="text-sm text-muted">Trial balance to {asOf}. Debits {naira(debits)} · Credits {naira(credits)} · {debits === credits ? "In balance" : "Out of balance"}.</p>
      {allowed && (
        <form
          className="card grid gap-3 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            const err = postJournal({
              date,
              ref: "JNL",
              narration,
              source: "manual",
              cashFlow: (() => {
                const codes = new Set(banks.map((b) => b.accountCode));
                const debitBank = codes.has(debitAcct);
                const creditBank = codes.has(creditAcct);
                if (debitBank && creditBank) return "none";
                return debitBank || creditBank ? "operating" : "none";
              })(),
              lines: [
                { account: debitAcct, debit: Number(amount), credit: 0 },
                { account: creditAcct, debit: 0, credit: Number(amount) },
              ],
            });
            setMsg(err ?? "Journal posted.");
          }}
        >
          <label className="text-sm">Date<input className="field mt-1" type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
          <label className="text-sm">Amount (₦)<input className="field mt-1" type="number" min={1} value={amount} onChange={(e) => setAmount(Number(e.target.value))} /></label>
          <label className="text-sm sm:col-span-2">Narration<input className="field mt-1" value={narration} onChange={(e) => setNarration(e.target.value)} /></label>
          <label className="text-sm">Account to debit
            <select className="field mt-1" value={debitAcct} onChange={(e) => setDebitAcct(e.target.value)}>
              {accounts.map((a) => <option key={a.code} value={a.code}>{a.code} {a.name}</option>)}
            </select>
          </label>
          <label className="text-sm">Account to credit
            <select className="field mt-1" value={creditAcct} onChange={(e) => setCreditAcct(e.target.value)}>
              {accounts.map((a) => <option key={a.code} value={a.code}>{a.code} {a.name}</option>)}
            </select>
          </label>
          <button className="btn-primary sm:col-span-2" type="submit">Post journal</button>
          {msg && <p className="text-sm">{msg}</p>}
        </form>
      )}
      {allowed && (
        <form
          className="card grid gap-3 sm:grid-cols-3"
          onSubmit={(e) => {
            e.preventDefault();
            const err = addAccount({ code, name: acctName, type: acctType });
            setMsg(err ?? `Account ${code} added.`);
            if (!err) { setCode(""); setAcctName(""); }
          }}
        >
          <label className="text-sm">New code<input className="field mt-1" value={code} onChange={(e) => setCode(e.target.value)} placeholder="5300" /></label>
          <label className="text-sm">Account name<input className="field mt-1" value={acctName} onChange={(e) => setAcctName(e.target.value)} /></label>
          <label className="text-sm">Type
            <select className="field mt-1" value={acctType} onChange={(e) => setAcctType(e.target.value as typeof acctType)}>
              <option value="asset">Asset</option>
              <option value="liability">Liability</option>
              <option value="equity">Equity</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </label>
          <button className="btn-ghost sm:col-span-3" type="submit">Add account</button>
        </form>
      )}
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="text-left text-muted">
              <th className="py-2">Code</th><th>Account</th><th>Type</th><th className="text-right">Debit</th><th className="text-right">Credit</th><th className="text-right">Balance</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.code} className="border-t border-line">
                <td className="py-2">{r.code}</td>
                <td>{r.name}</td>
                <td className="capitalize">{r.type}</td>
                <td className="num text-right">{naira(r.debit)}</td>
                <td className="num text-right">{naira(r.credit)}</td>
                <td className="num text-right">{naira(r.balance)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <JournalTable rows={[...journals].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 12)} />
    </section>
  );
}

function Assets({ role }: { role: Role }) {
  const assets = useBooks((s) => s.assets);
  const asOf = useBooks((s) => s.asOf);
  const postDepreciation = useBooks((s) => s.postDepreciation);
  const addAsset = useBooks((s) => s.addAsset);
  const removeAsset = useBooks((s) => s.removeAsset);
  const [msg, setMsg] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Equipment");
  const [cost, setCost] = useState(500_000);
  const [acquired, setAcquired] = useState(asOf);
  const [lifeYears, setLifeYears] = useState(4);
  const [residual, setResidual] = useState(0);
  const banks = useBooks((s) => s.banks);
  const [payFrom, setPayFrom] = useState(banks[0]?.accountCode ?? "1000");
  const allowed = can(role, "assets");
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="font-display text-3xl">Fixed asset schedule</h2>
        {allowed && (
          <button className="btn-primary" onClick={() => setMsg(postDepreciation(asOf) ?? "Depreciation posted.")}>
            Post depreciation to {asOf.slice(0, 7)}
          </button>
        )}
      </div>
      {allowed ? (
        <form
          className="card grid gap-3 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            const err = addAsset({ name, category, cost: Number(cost), acquired, lifeYears: Number(lifeYears), residual: Number(residual), payFrom });
            setMsg(err ?? "Asset added and the purchase journal posted.");
            if (!err) setName("");
          }}
        >
          <label className="text-sm sm:col-span-2">Asset name<input className="field mt-1" value={name} onChange={(e) => setName(e.target.value)} required /></label>
          <label className="text-sm">Category<input className="field mt-1" value={category} onChange={(e) => setCategory(e.target.value)} /></label>
          <label className="text-sm">Acquired<input className="field mt-1" type="date" value={acquired} onChange={(e) => setAcquired(e.target.value)} /></label>
          <label className="text-sm">Cost (₦)<input className="field mt-1" type="number" min={1} value={cost} onChange={(e) => setCost(Number(e.target.value))} /></label>
          <label className="text-sm">Residual (₦)<input className="field mt-1" type="number" min={0} value={residual} onChange={(e) => setResidual(Number(e.target.value))} /></label>
          <label className="text-sm">Useful life (years)<input className="field mt-1" type="number" min={1} value={lifeYears} onChange={(e) => setLifeYears(Number(e.target.value))} /></label>
          <label className="text-sm">Paid from
            <select className="field mt-1" value={payFrom} onChange={(e) => setPayFrom(e.target.value)}>
              {banks.map((b) => <option key={b.id} value={b.accountCode}>Credit {b.name}</option>)}
              <option value="credit">On credit (payables)</option>
            </select>
          </label>
          <button className="btn-primary sm:col-span-2" type="submit">Add asset</button>
        </form>
      ) : <Locked />}
      {msg && <p className="text-sm">{msg}</p>}
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="text-left text-muted">
              <th className="py-2">Asset</th><th>Category</th><th className="text-right">Cost</th><th className="text-right">Depreciation</th><th className="text-right">NBV</th><th></th>
            </tr>
          </thead>
          <tbody>
            {assets.map((a) => {
              const dep = assetDepreciation(a, asOf);
              return (
                <tr key={a.id} className="border-t border-line">
                  <td className="py-2">{a.name}<div className="text-xs text-muted">Acquired {a.acquired} · {a.lifeYears} years</div></td>
                  <td>{a.category}</td>
                  <td className="num text-right">{naira(a.cost)}</td>
                  <td className="num text-right">{naira(dep)}</td>
                  <td className="num text-right">{naira(a.cost - dep)}</td>
                  <td className="text-right">{allowed && <button className="text-danger" onClick={() => { removeAsset(a.id); setMsg("Removed from the register. The purchase journal stays in the ledger."); }}>Remove</button>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-sm text-muted">Straight-line, monthly, to the as-of date on the dashboard. Adding an asset posts cost to property, plant and equipment.</p>
    </section>
  );
}

function Claims({ role, userId }: { role: Role; userId: string }) {
  const claims = useBooks((s) => s.claims);
  const users = useBooks((s) => s.users);
  const banks = useBooks((s) => s.banks);
  const accounts = useBooks((s) => s.accounts);
  const addClaim = useBooks((s) => s.addClaim);
  const addAccount = useBooks((s) => s.addAccount);
  const setClaimStatus = useBooks((s) => s.setClaimStatus);
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [creditAccount, setCreditAccount] = useState(banks.find((b) => b.kind === "cash")?.accountCode ?? banks[0]?.accountCode ?? "1020");
  const [receipt, setReceipt] = useState<{ name: string; data: string } | null>(null);
  const [fileKey, setFileKey] = useState(0);
  const [msg, setMsg] = useState<string | null>(null);
  const visible = role === "employee" ? claims.filter((c) => c.employeeId === userId) : claims;
  const payFrom = [
    ...banks.map((b) => ({ code: b.accountCode, label: b.kind === "cash" ? b.name : `${b.name} (company paid)` })),
    { code: "2400", label: "Due to director — paid personally" },
  ];

  async function onReceipt(file: File | undefined) {
    if (!file) return;
    if (file.type.startsWith("image/")) {
      const data = await new Promise<string>((resolve, reject) => {
        const img = new Image();
        const url = URL.createObjectURL(file);
        img.onload = () => {
          const scale = Math.min(1, 1200 / Math.max(img.width, img.height));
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
      setReceipt({ name: file.name, data });
      return;
    }
    if (file.type === "application/pdf") {
      if (file.size > 700_000) {
        setMsg("That PDF is too large. Photograph the receipt, or use a PDF under 700 KB.");
        return;
      }
      const data = await file.arrayBuffer().then((buf) => {
        const bytes = new Uint8Array(buf);
        let binary = "";
        for (const byte of bytes) binary += String.fromCharCode(byte);
        return `data:application/pdf;base64,${btoa(binary)}`;
      });
      setReceipt({ name: file.name, data });
      return;
    }
    setMsg("Attach a photo or a PDF of the receipt.");
  }

  return (
    <section className="space-y-4">
      <h2 className="font-display text-3xl">Expense claims</h2>
      <p className="text-sm text-muted">Post a receipted cost here. It debits operating expenses. It does not create a supplier payable. Purchases is only for a supplier bill.</p>
      {can(role, "claims-submit") && (
        <form
          className="card grid gap-3 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!description.trim() || !(Number(amount) > 0)) {
              setMsg("Enter what it was for, and the amount.");
              return;
            }
            if (!receipt) {
              setMsg("Attach the receipt before submitting.");
              return;
            }
            if (creditAccount === "2400" && !accounts.some((a) => a.code === "2400")) {
              const err = addAccount({ code: "2400", name: "Due to director", type: "liability" });
              if (err) { setMsg(err); return; }
            }
            addClaim({
              employeeId: userId,
              date,
              description: description.trim(),
              amount: Math.round(Number(amount)),
              receiptName: receipt.name,
              receiptData: receipt.data,
              creditAccount,
            });
            setDescription("");
            setAmount("");
            setReceipt(null);
            setFileKey((n) => n + 1);
            setMsg("Expense saved with the receipt. Approve and pay to post it.");
          }}
        >
          <label className="text-sm">Date<input className="field mt-1" type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
          <label className="text-sm">Amount (₦)<input className="field mt-1" type="number" min={1} value={amount} onChange={(e) => setAmount(e.target.value)} required /></label>
          <label className="text-sm sm:col-span-2">What was it for?<input className="field mt-1" value={description} onChange={(e) => setDescription(e.target.value)} required /></label>
          <label className="text-sm sm:col-span-2">Paid from
            <select className="field mt-1" value={creditAccount} onChange={(e) => setCreditAccount(e.target.value)}>
              {payFrom.map((p) => <option key={p.code} value={p.code}>{p.label}</option>)}
            </select>
          </label>
          <label className="text-sm sm:col-span-2">Receipt
            <input key={fileKey} className="field mt-1" type="file" accept="image/*,application/pdf" onChange={(e) => void onReceipt(e.target.files?.[0]).catch((err: Error) => setMsg(err.message))} />
          </label>
          {receipt && <p className="text-xs text-muted sm:col-span-2">Attached: {receipt.name}</p>}
          <button className="btn-primary sm:col-span-2" type="submit">Save expense</button>
        </form>
      )}
      {msg && <p className="text-sm">{msg}</p>}
      {visible.length === 0 && <p className="text-sm text-muted">No expenses yet.</p>}
      <div className="space-y-2">
        {visible.map((c) => (
          <article key={c.id} className="card flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-medium">{c.description}</p>
              <p className="text-xs text-muted">{c.date} · {users.find((u) => u.id === c.employeeId)?.name ?? "Staff"} · {accounts.find((a) => a.code === c.creditAccount)?.name ?? c.creditAccount} · {c.status}</p>
              {c.receiptData ? (
                <a className="text-sm underline" href={c.receiptData} target="_blank" rel="noreferrer">{c.receiptName || "View receipt"}</a>
              ) : (
                <p className="text-xs text-muted">No receipt attached</p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <span className="num">{naira(c.amount)}</span>
              {can(role, "claims-approve") && c.status === "submitted" && (
                <>
                  <button className="btn-ghost" onClick={() => setMsg(setClaimStatus(c.id, "rejected") ?? "Rejected.")}>Reject</button>
                  <button className="btn-primary" onClick={() => setMsg(setClaimStatus(c.id, "paid") ?? "Posted to operating expenses.")}>Approve & post</button>
                </>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Tax({ role }: { role: Role }) {
  const company = useBooks((s) => s.company);
  const [date, setDate] = useState("2027-01-15");
  const [monthSoFar, setMonthSoFar] = useState(1_500_000);
  const [payment, setPayment] = useState(3_000_000);
  const [tin, setTin] = useState("55443322-0001");
  const [smallPayee, setSmallPayee] = useState(false);
  if (!can(role, "tax")) return <section><h2 className="font-display text-3xl">Nigeria tax</h2><Locked /></section>;
  const threshold = whtMonthlyThreshold(date);
  const payerExempt = company.smallCompany && tin.trim() && monthSoFar + payment <= threshold;
  const payeeExempt = smallPayee && tin.trim() && date >= "2027-01-01";
  const wht = payerExempt || payeeExempt ? 0 : Math.round(payment * 0.05);
  return (
    <section className="space-y-4">
      <h2 className="font-display text-3xl">Nigeria tax</h2>
      <div className="grid gap-3 lg:grid-cols-3">
        <Stat label="VAT standard rate" value="7.5%" />
        <Stat label="WHT threshold this date" value={naira(threshold)} />
        <Stat label="Company status" value={company.smallCompany ? "Small company" : "Other"} />
      </div>
      <div className="card space-y-2 text-sm text-muted">
        <p>From 1 January 2027, a qualifying small company does not deduct withholding tax on payments to a supplier with a valid TIN when the month’s transactions with that supplier stay within {naira(8_000_000)}. Before that date the threshold is {naira(2_000_000)}.</p>
        <p>Payments to a small company that holds a TIN and has declared that status are also exempt from withholding tax from 1 January 2027.</p>
        <p>Basic food, medicines, educational materials and school tuition stay zero-rated for VAT. {company.tradingName || company.name} is marked {company.smallCompany ? "as a small company" : "as not a small company"} in Settings. The modelled ceilings are {naira(company.turnoverCeiling)} turnover and {naira(company.assetCeiling)} fixed assets. While those apply, company income tax, capital gains tax and the development levy are modelled as not applying.</p>
        <p>Non-resident digital businesses earning ₦100 million or more a year from Nigerian users fall under the significant economic presence order. That does not change these books unless {company.name} itself is the non-resident.</p>
      </div>
      <form className="card grid gap-3 sm:grid-cols-2">
        <label className="text-sm">Payment date<input className="field mt-1" type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
        <label className="text-sm">This payment (₦)<input className="field mt-1" type="number" value={payment} onChange={(e) => setPayment(Number(e.target.value))} /></label>
        <label className="text-sm">Already paid to them this month<input className="field mt-1" type="number" value={monthSoFar} onChange={(e) => setMonthSoFar(Number(e.target.value))} /></label>
        <label className="text-sm">Supplier TIN<input className="field mt-1" value={tin} onChange={(e) => setTin(e.target.value)} /></label>
        <label className="flex items-center gap-2 text-sm sm:col-span-2">
          <input type="checkbox" checked={smallPayee} onChange={(e) => setSmallPayee(e.target.checked)} />
          Supplier is a declared small company
        </label>
        <p className="text-sm sm:col-span-2">Withholding on this payment: <strong className="num">{naira(wht)}</strong>. {wht === 0 ? "Exemption applies." : "Deduct and credit WHT payable."}</p>
      </form>
    </section>
  );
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
        <button
          className="btn-primary"
          type="button"
          onClick={() => {
            void sendDocument(file(), filename, { to, subject: `${title} from ${company.name}`, body: title })
              .then(setNote)
              .catch(() => setNote("Could not open sharing. Download the PDF instead."));
          }}
        >
          Send
        </button>
      </div>
      {note && <p className="text-sm">{note}</p>}
      <div className="card">
        <h3 className="font-display text-2xl">{title}</h3>
        {company.logoDataUrl ? <img src={company.logoDataUrl} alt="" className="mt-2 h-10 w-auto object-contain" /> : null}
        <p className="text-sm">{company.name}</p>
        <p className="text-sm text-muted">{header.filter((line) => line !== company.name).join(" · ")}</p>
        {sections.map((section) => (
          <div key={section.heading || title} className="mt-4">
            {section.heading && <p className="text-xs tracking-wide uppercase text-muted">{section.heading}</p>}
            {section.rows.map((row, index) => (
              <div key={`${section.heading}-${index}`} className={`flex justify-between gap-4 border-b border-line py-2 text-sm ${row.strong ? "font-medium" : ""}`}>
                <span>{row.label}{row.detail ? <span className="block text-xs font-normal text-muted">{row.detail}</span> : null}</span>
                <span className="num">{row.value}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function Reports({ role }: { role: Role }) {
  const rows = useRows();
  const journals = useBooks((s) => s.journals);
  const invoices = useBooks((s) => s.invoices);
  const posSales = useBooks((s) => s.posSales);
  const modules = modulesOf(useBooks((s) => s.company));
  const stockOn = modules.inventory;
  const asOf = useBooks((s) => s.asOf);
  const banks = useBooks((s) => s.banks);
  const employees = useBooks((s) => s.employees);
  const claims = useBooks((s) => s.claims);
  const fixedAssets = useBooks((s) => s.assets);
  const users = useBooks((s) => s.users);
  const [which, setWhich] = useState<"bs" | "pl" | "cf" | "eq">("bs");
  const [menu, setMenu] = useState("menu");
  if (!can(role, "reports")) return <section><h2 className="font-display text-3xl">Reports</h2><Locked /></section>;
  if (menu.startsWith("retail:")) {
    return <RetailReport id={menu.slice(7) as RetailReportId} onBack={() => setMenu("menu")} />;
  }
  const invoiceNet = invoices.reduce((sum, invoice) => sum + (invoice.net || 0), 0);
  const invoiceVat = invoices.reduce((sum, invoice) => sum + (invoice.vat || 0), 0);
  const posVat = posSales.reduce((sum, sale) => sum + sale.vat, 0);
  const books = [
    { id: "statements", title: "Financial statements", detail: "Balance sheet, profit or loss, cash flow and changes in equity" },
    ...(modules.sales ? [{ id: "sales", title: "Sales", detail: "Invoices raised and the amounts still sitting in receivables until paid" }] : []),
    ...(modules.purchases ? [{ id: "purchases", title: "Purchases", detail: "Supplier bills posted to the ledger" }] : []),
    ...(modules.claims ? [{ id: "expenses", title: "Expense claims", detail: "Staff claims, whether still waiting or already posted" }] : []),
    ...(modules.banking ? [{ id: "banking", title: "Cash and bank", detail: "Balances on each cash and bank account" }] : []),
    ...(modules.ledger ? [{ id: "trial", title: "Trial balance", detail: "Every account with a balance, debits beside credits" }] : []),
    ...(modules.ledger ? [{ id: "journals", title: "Journals", detail: "Every entry posted to the ledger" }] : []),
    ...(modules.assets ? [{ id: "assets", title: "Fixed assets", detail: "Cost, depreciation to date and carrying amount" }] : []),
    ...(modules.payroll ? [{ id: "payroll", title: "Payroll", detail: "Gross pay, optional pension, PAYE and net for each employee" }] : []),
    ...(modules.tax ? [{ id: "vat", title: "VAT", detail: "Output VAT charged on invoices and till sales" }] : []),
    ...(modules.tax || modules.payroll ? [{ id: "statutory", title: "Tax and statutory", detail: "VAT, withholding tax, PAYE and pension still to remit" }] : []),
  ];
  if (menu === "menu") {
    return (
      <section className="space-y-4">
        <h2 className="font-display text-3xl">Reports</h2>
        <p className="text-sm text-muted">Choose a report. Inventory and the till appear only when that module is switched on. Each report can be printed, downloaded or sent.</p>
        <p className="text-xs tracking-wide uppercase text-muted">Books</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {books.map((choice) => (
            <button key={choice.id} className="card text-left" onClick={() => setMenu(choice.id)}>
              <p className="font-medium">{choice.title}</p>
              <p className="mt-1 text-sm text-muted">{choice.detail}</p>
            </button>
          ))}
        </div>
        {stockOn && (can(role, "inventory") || can(role, "pos")) && (
          <>
            <p className="text-xs tracking-wide uppercase text-muted">Inventory and point of sale</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {RETAIL_REPORTS.filter((choice) => can(role, ["stock-on-hand", "retail-value", "price-list", "reorder", "receipts", "movement", "unsold"].includes(choice.id) ? "inventory" : "pos")).map((choice) => (
                <button key={choice.id} className="card text-left" onClick={() => setMenu(`retail:${choice.id}`)}>
                  <p className="font-medium">{choice.title}</p>
                  <p className="mt-1 text-sm text-muted">{choice.detail}</p>
                </button>
              ))}
            </div>
          </>
        )}
      </section>
    );
  }
  if (menu === "sales") {
    return (
      <section className="space-y-4">
        <button className="btn-ghost" onClick={() => setMenu("menu")}>All reports</button>
        <h2 className="font-display text-3xl">Sales report</h2>
        <ReportActions
          title="Sales report"
          filename="sales-report.pdf"
          sections={[
            {
              heading: "Totals",
              rows: [
                { label: "Invoiced", value: naira(invoiceNet) },
                { label: "VAT", value: naira(invoiceVat) },
                { label: "Total", value: naira(invoiceNet + invoiceVat), strong: true },
              ],
            },
            {
              heading: "Invoices",
              rows: invoices.length
                ? invoices.map((invoice) => ({
                    label: invoice.number,
                    detail: `${invoice.date} · ${invoice.customer}`,
                    value: naira((invoice.net || 0) + (invoice.vat || 0)),
                  }))
                : [{ label: "No invoices yet.", value: "" }],
            },
          ]}
        />
      </section>
    );
  }
  if (menu === "purchases") {
    const bills = journals.filter((journal) => journal.source === "bill" && journal.date <= asOf);
    return (
      <section className="space-y-4">
        <button className="btn-ghost" onClick={() => setMenu("menu")}>All reports</button>
        <h2 className="font-display text-3xl">Purchases</h2>
        <ReportActions
          title="Purchases"
          filename="purchases.pdf"
          sections={[{
            heading: `Bills up to ${asOf}`,
            rows: bills.length
              ? bills.map((bill) => ({
                  label: bill.ref,
                  detail: `${bill.date} · ${bill.narration}`,
                  value: naira(bill.lines.reduce((sum, line) => sum + line.debit, 0)),
                }))
              : [{ label: "No supplier bills yet.", value: "" }],
          }]}
        />
      </section>
    );
  }
  if (menu === "expenses") {
    return (
      <section className="space-y-4">
        <button className="btn-ghost" onClick={() => setMenu("menu")}>All reports</button>
        <h2 className="font-display text-3xl">Expense claims</h2>
        <ReportActions
          title="Expense claims"
          filename="expense-claims.pdf"
          sections={[{
            heading: "Claims",
            rows: claims.length
              ? claims.map((claim) => ({
                  label: claim.description,
                  detail: `${claim.date} · ${users.find((user) => user.id === claim.employeeId)?.name ?? "Staff"} · ${claim.status}`,
                  value: naira(claim.amount),
                }))
              : [{ label: "No expense claims yet.", value: "" }],
          }]}
        />
      </section>
    );
  }
  if (menu === "banking") {
    return (
      <section className="space-y-4">
        <button className="btn-ghost" onClick={() => setMenu("menu")}>All reports</button>
        <h2 className="font-display text-3xl">Cash and bank</h2>
        <ReportActions
          title="Cash and bank"
          filename="cash-and-bank.pdf"
          sections={[{
            heading: `Balances as of ${asOf}`,
            rows: banks.map((bank) => ({ label: bank.kind === "cash" ? bank.name : `${bank.name} · ${bank.bankName}`, value: naira(rows.find((row) => row.code === bank.accountCode)?.balance ?? 0) })),
          }]}
        />
      </section>
    );
  }
  if (menu === "trial") {
    const side = (row: (typeof rows)[number]) => {
      const amount = Math.abs(row.balance);
      const debitNormal = row.type === "asset" || row.type === "expense";
      const onDebit = row.balance >= 0 ? debitNormal : !debitNormal;
      return onDebit ? { debit: amount, credit: 0 } : { debit: 0, credit: amount };
    };
    const open = rows.filter((row) => row.balance !== 0).map((row) => ({ row, ...side(row) }));
    const debit = open.reduce((sum, row) => sum + row.debit, 0);
    const credit = open.reduce((sum, row) => sum + row.credit, 0);
    return (
      <section className="space-y-4">
        <button className="btn-ghost" onClick={() => setMenu("menu")}>All reports</button>
        <h2 className="font-display text-3xl">Trial balance</h2>
        <ReportActions
          title="Trial balance"
          filename="trial-balance.pdf"
          sections={[{
            heading: `As of ${asOf}`,
            rows: [
              ...open.map((row) => ({
                label: `${row.row.code} ${row.row.name}`,
                value: row.debit ? `Dr ${naira(row.debit)}` : `Cr ${naira(row.credit)}`,
              })),
              { label: "Debits", value: naira(debit), strong: true },
              { label: "Credits", value: naira(credit), strong: true },
              { label: Math.round(debit) === Math.round(credit) ? "Debits equal credits." : "Out of balance. Review the journals.", value: "" },
            ],
          }]}
        />
      </section>
    );
  }
  if (menu === "journals") {
    const posted = journals.filter((journal) => journal.date <= asOf);
    return (
      <section className="space-y-4">
        <button className="btn-ghost" onClick={() => setMenu("menu")}>All reports</button>
        <h2 className="font-display text-3xl">Journals</h2>
        <ReportActions
          title="Journals"
          filename="journals.pdf"
          sections={[{
            heading: `Entries up to ${asOf}`,
            rows: posted.length
              ? posted.map((journal) => ({
                  label: journal.ref || journal.source,
                  detail: `${journal.date} · ${journal.narration}`,
                  value: naira(journal.lines.reduce((sum, line) => sum + line.debit, 0)),
                }))
              : [{ label: "No journals yet.", value: "" }],
          }]}
        />
      </section>
    );
  }
  if (menu === "assets") {
    return (
      <section className="space-y-4">
        <button className="btn-ghost" onClick={() => setMenu("menu")}>All reports</button>
        <h2 className="font-display text-3xl">Fixed assets</h2>
        <ReportActions
          title="Fixed asset schedule"
          filename="fixed-assets.pdf"
          sections={[{
            heading: `Carrying amounts as of ${asOf}`,
            rows: fixedAssets.length
              ? fixedAssets.map((asset) => {
                  const depreciation = assetDepreciation(asset, asOf);
                  return {
                    label: asset.name,
                    detail: `Cost ${naira(asset.cost)} · Depreciation ${naira(depreciation)}`,
                    value: naira(asset.cost - depreciation),
                  };
                })
              : [{ label: "No fixed assets yet.", value: "" }],
          }]}
        />
      </section>
    );
  }
  if (menu === "payroll") {
    const active = employees.map((employee) => normalizeEmployee(employee)).filter((employee) => employee.status === "active" && employee.monthlyGross > 0);
    const totals = active.reduce(
      (sum, employee) => {
        const pay = payrollSplit(employee.monthlyGross, employee.pensionEnrolled);
        return {
          gross: sum.gross + employee.monthlyGross,
          pension: sum.pension + pay.pensionEe + pay.pensionEr,
          paye: sum.paye + pay.paye,
          net: sum.net + pay.net,
        };
      },
      { gross: 0, pension: 0, paye: 0, net: 0 },
    );
    return (
      <section className="space-y-4">
        <button className="btn-ghost" onClick={() => setMenu("menu")}>All reports</button>
        <h2 className="font-display text-3xl">Payroll</h2>
        <ReportActions
          title="Payroll report"
          filename="payroll.pdf"
          sections={[
            {
              heading: "This month's active pay",
              rows: [
                { label: "Gross", value: naira(totals.gross) },
                { label: "Pension, employee and employer", value: naira(totals.pension) },
                { label: "PAYE", value: naira(totals.paye) },
                { label: "Net pay", value: naira(totals.net), strong: true },
              ],
            },
            {
              heading: "Employees",
              rows: active.length
                ? active.map((employee) => {
                    const pay = payrollSplit(employee.monthlyGross, employee.pensionEnrolled);
                    const pension = employee.pensionEnrolled ? `Pension ${naira(pay.pensionEe)}` : "Pension not enrolled";
                    const cover = employee.healthInsurance ? `Health ${employee.healthInsurance}` : "No health insurance number";
                    return {
                      label: `${employee.employeeNo} ${employeeDisplayName(employee)}`,
                      detail: `${pension} · PAYE ${naira(pay.paye)} · ${cover}`,
                      value: naira(pay.net),
                    };
                  })
                : [{ label: "No active employees with pay.", value: "" }],
            },
          ]}
        />
      </section>
    );
  }
  if (menu === "statutory") {
    const balance = (code: string) => rows.find((row) => row.code === code)?.balance ?? 0;
    return (
      <section className="space-y-4">
        <button className="btn-ghost" onClick={() => setMenu("menu")}>All reports</button>
        <h2 className="font-display text-3xl">Tax and statutory</h2>
        <ReportActions
          title="Tax and statutory"
          filename="tax-and-statutory.pdf"
          sections={[{
            heading: `Amounts in the control accounts as of ${asOf}`,
            rows: [
              { label: "VAT control", detail: "Output VAT less input VAT posted on bills", value: naira(balance("2100")) },
              { label: "Withholding tax payable", value: naira(balance("2110")) },
              { label: "PAYE payable", detail: "Posted when payroll is run", value: naira(balance("2200")) },
              { label: "Pension payable", detail: "Only employees enrolled in pension", value: naira(balance("2300")), strong: true },
            ],
          }]}
        />
      </section>
    );
  }
  if (menu === "vat") {
    return (
      <section className="space-y-4">
        <button className="btn-ghost" onClick={() => setMenu("menu")}>All reports</button>
        <h2 className="font-display text-3xl">VAT report</h2>
        <ReportActions
          title="VAT report"
          filename="vat-report.pdf"
          sections={[{
            heading: "Output VAT. Input VAT on bills stays in the VAT control account.",
            rows: [
              { label: "VAT on invoices", value: naira(invoiceVat) },
              { label: "VAT on point of sale", value: naira(posVat) },
              { label: "Output VAT", value: naira(invoiceVat + posVat), strong: true },
            ],
          }]}
        />
      </section>
    );
  }
  const p = profit(rows);
  const assets = sumType(rows, "asset");
  const liabilities = sumType(rows, "liability");
  const equity = sumType(rows, "equity") + p;
  const bankCodes = new Set(banks.map((b) => b.accountCode));
  if (!bankCodes.size) bankCodes.add("1000");
  const cashRows = journals.filter((j) => j.date <= asOf);
  const cashMove = (flow: "operating" | "investing" | "financing") =>
    cashRows.filter((j) => j.cashFlow === flow).reduce((s, j) => {
      return s + j.lines.filter((l) => bankCodes.has(l.account)).reduce((n, l) => n + l.debit - l.credit, 0);
    }, 0);
  const op = cashMove("operating");
  const inv = cashMove("investing");
  const fin = cashMove("financing");
  const row = (label: string, value: number, strong = false) => ({ label, value: naira(value), strong });
  const statementSections: ReportSection[] = which === "bs"
    ? [
        { heading: `Assets as of ${asOf}`, rows: [...rows.filter((r) => r.type === "asset" && r.balance !== 0).map((r) => row(r.name, r.balance)), row("Total assets", assets, true)] },
        { heading: "Liabilities", rows: [...rows.filter((r) => r.type === "liability" && r.balance !== 0).map((r) => row(r.name, r.balance)), row("Total liabilities", liabilities, true)] },
        { heading: "Equity", rows: [...rows.filter((r) => r.type === "equity").map((r) => row(r.name, r.balance)), row("Profit for the period", p), row("Total equity", equity, true)] },
        { heading: "", rows: [{ label: Math.round(assets) === Math.round(liabilities + equity) ? "Assets equal liabilities plus equity." : "Out of balance. Review the journals.", value: "" }] },
      ]
    : which === "pl"
      ? [
          { heading: `Income as of ${asOf}`, rows: [...rows.filter((r) => r.type === "income").map((r) => row(r.name, r.balance)), row("Total income", sumType(rows, "income"), true)] },
          { heading: "Expenses", rows: [...rows.filter((r) => r.type === "expense" && r.balance !== 0).map((r) => row(r.name, r.balance)), row("Total expenses", sumType(rows, "expense"), true)] },
          { heading: "", rows: [row("Profit for the period", p, true)] },
        ]
      : which === "cf"
        ? [{
            heading: `Cash movements as of ${asOf}`,
            rows: [row("Operating", op), row("Investing", inv), row("Financing", fin), row("Net increase in cash", op + inv + fin, true), { label: "Accruals that do not touch cash are excluded.", value: "" }],
          }]
        : [{
            heading: `Movement as of ${asOf}`,
            rows: [row("Equity accounts", sumType(rows, "equity")), row("Profit for the period", p), row("Closing equity", equity, true), { label: "No dividends or other comprehensive income have been recorded.", value: "" }],
          }];
  const statementTitle = which === "bs" ? "Statement of financial position" : which === "pl" ? "Profit or loss" : which === "cf" ? "Statement of cash flows" : "Statement of changes in equity";

  return (
    <section className="space-y-4">
      <button className="btn-ghost" onClick={() => setMenu("menu")}>All reports</button>
      <h2 className="font-display text-3xl">Financial statements</h2>
      <p className="text-sm text-muted">As of {asOf}. The printout and the PDF use this same layout.</p>
      <div className="flex flex-wrap gap-2">
        {([["bs", "Balance sheet"], ["pl", "Profit or loss"], ["cf", "Cash flow"], ["eq", "Changes in equity"]] as const).map(([id, label]) => (
          <button key={id} className={which === id ? "btn-primary" : "btn-ghost"} onClick={() => setWhich(id)}>{label}</button>
        ))}
      </div>
      <ReportActions title={statementTitle} filename={`${which}-statement.pdf`} sections={statementSections} />
    </section>
  );
}

function Statement({
  title,
  groups,
  footnote,
}: {
  title: string;
  groups: { heading: string; lines: [string, number][]; total: [string, number] }[];
  footnote: string;
}) {
  const company = useBooks((s) => s.company);
  const place = [company.address, company.city, company.state, company.country].filter(Boolean).join(", ");
  return (
    <div className="card">
      <h3 className="font-display text-2xl">{title}</h3>
      {company.logoDataUrl ? <img src={company.logoDataUrl} alt="" className="mt-2 h-10 w-auto object-contain" /> : null}
      <p className="text-sm">{company.name}</p>
      <p className="text-sm text-muted">{place}{company.tin ? ` · TIN ${company.tin}` : ""}</p>
      {groups.map((g) => (
        <div key={g.heading} className="mt-4">
          <p className="text-xs tracking-wide uppercase text-muted">{g.heading}</p>
          {g.lines.map(([name, value]) => (
            <div key={name} className="flex justify-between gap-4 border-b border-line py-2 text-sm">
              <span>{name}</span><span className="num">{naira(value)}</span>
            </div>
          ))}
          <div className="flex justify-between gap-4 py-2 text-sm font-medium">
            <span>{g.total[0]}</span><span className="num">{naira(g.total[1])}</span>
          </div>
        </div>
      ))}
      <p className="mt-3 text-sm text-ok">{footnote}</p>
    </div>
  );
}

function RolesAndPrivileges({ onMessage }: { onMessage: (message: string | null) => void }) {
  const users = useBooks((s) => s.users);
  const privileges = useBooks((s) => s.privileges);
  const sessionUserId = useBooks((s) => s.sessionUserId);
  const setUserRole = useBooks((s) => s.setUserRole);
  const setPrivilege = useBooks((s) => s.setPrivilege);
  const roles = Object.keys(ROLE_LABEL) as Role[];

  return (
    <div className="space-y-4">
      <div className="card space-y-3">
        <h3 className="font-display text-2xl">User roles</h3>
        <p className="text-sm text-muted">Each person has one role. Creating and deleting accounts stays on Users, and only an administrator can do that.</p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-sm">
            <thead>
              <tr className="text-left text-muted"><th className="py-2">Name</th><th>Email</th><th>Role</th></tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-t border-line">
                  <td className="py-2">{user.name}{user.id === sessionUserId ? " (you)" : ""}</td>
                  <td>{user.email}</td>
                  <td>
                    <select
                      className="field"
                      value={user.role}
                      onChange={(e) => onMessage(setUserRole(user.id, e.target.value as Role) ?? `${user.name} is now ${ROLE_LABEL[e.target.value as Role]}.`)}
                    >
                      {roles.map((role) => <option key={role} value={role}>{ROLE_LABEL[role]}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="card overflow-x-auto">
        <h3 className="font-display text-2xl">Privileges</h3>
        <p className="mt-1 text-sm text-muted">Tick what each role may do. Settings and user accounts stay with the administrator. The administrator column cannot be turned off.</p>
        <table className="mt-3 w-full min-w-[760px] text-sm">
          <thead>
            <tr className="text-left text-muted">
              <th className="py-2">Privilege</th>
              {roles.map((role) => <th key={role} className="text-center">{ROLE_LABEL[role]}</th>)}
            </tr>
          </thead>
          <tbody>
            {["Settings", "Create and delete users"].map((label) => (
              <tr key={label} className="border-t border-line">
                <td className="py-2">{label}</td>
                {roles.map((role) => (
                  <td key={role} className="text-center">
                    <input type="checkbox" checked={role === "administrator"} disabled aria-label={`${label} for ${ROLE_LABEL[role]}`} />
                  </td>
                ))}
              </tr>
            ))}
            {PRIVILEGES.map((item) => (
              <tr key={item.id} className="border-t border-line">
                <td className="py-2">{item.label}</td>
                {roles.map((role) => (
                  <td key={role} className="text-center">
                    <input
                      type="checkbox"
                      checked={role === "administrator" || Boolean(privileges?.[role]?.includes(item.id))}
                      disabled={role === "administrator"}
                      aria-label={`${item.label} for ${ROLE_LABEL[role]}`}
                      onChange={(e) => setPrivilege(role, item.id, e.target.checked)}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SettingsPage({ role }: { role: Role }) {
  const saved = useBooks((s) => s.company);
  const updateCompany = useBooks((s) => s.updateCompany);
  const [draft, setDraft] = useState<CompanyProfile>({ ...DEFAULT_COMPANY, ...saved });
  const [msg, setMsg] = useState<string | null>(null);
  const editable = can(role, "settings");
  useEffect(() => {
    setDraft({ ...DEFAULT_COMPANY, ...saved });
  }, [saved]);
  const set = <K extends keyof CompanyProfile>(key: K, value: CompanyProfile[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));
  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const colour = (value: string, fallback: string) => (/^#[0-9a-fA-F]{6}$/.test(value) ? value : fallback);

  function saveDetails() {
    if (!draft.name.trim()) {
      setMsg("Enter the legal name, then press Save again.");
      return;
    }
    const email = draft.email.trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setMsg("The email is not valid. Correct it, or clear it, then press Save again.");
      return;
    }
    updateCompany({
      ...draft,
      name: draft.name.trim(),
      email,
      accent: colour(draft.accent, DEFAULT_COMPANY.accent),
      accentSoft: colour(draft.accentSoft, DEFAULT_COMPANY.accentSoft),
      accentLink: colour(draft.accentLink, DEFAULT_COMPANY.accentLink),
      lineColor: colour(draft.lineColor, DEFAULT_COMPANY.lineColor),
      modules: modulesOf(draft),
      stockItems: modulesOf(draft).inventory,
    });
    setMsg("Business details saved. Statements and the header now use them.");
  }

  return (
    <section className="space-y-4">
      <div>
        <h2 className="font-display text-3xl">Settings</h2>
        <p className="text-sm text-muted">
          Legal name, address and tax identity print on the statements. Modules decide which parts of the books this business sees. Only an administrator can change them.
        </p>
      </div>
      {!editable && <Locked text="You can read these details. Ask an administrator to edit them." />}
      {editable && <HostedBackup onMessage={setMsg} />}
      <form
        className="space-y-4"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          saveDetails();
        }}
      >
        <fieldset className="card grid gap-3 sm:grid-cols-2" disabled={!editable}>
          <legend className="px-1 text-xs tracking-wide uppercase text-muted">Business</legend>
          <label className="text-sm sm:col-span-2">Legal name
            <input className="field mt-1" value={draft.name} onChange={(e) => set("name", e.target.value)} />
          </label>
          <label className="text-sm">Trading name
            <input className="field mt-1" value={draft.tradingName} onChange={(e) => set("tradingName", e.target.value)} />
          </label>
          <label className="text-sm">Email
            <input className="field mt-1" type="text" inputMode="email" autoComplete="email" value={draft.email} onChange={(e) => set("email", e.target.value)} />
          </label>
          <label className="text-sm sm:col-span-2">Street address
            <input className="field mt-1" value={draft.address} onChange={(e) => set("address", e.target.value)} />
          </label>
          <label className="text-sm">City
            <input className="field mt-1" value={draft.city} onChange={(e) => set("city", e.target.value)} />
          </label>
          <label className="text-sm">State
            <input className="field mt-1" value={draft.state} onChange={(e) => set("state", e.target.value)} />
          </label>
          <label className="text-sm">Country
            <input className="field mt-1" value={draft.country} onChange={(e) => set("country", e.target.value)} />
          </label>
          <label className="text-sm">Phone
            <input className="field mt-1" value={draft.phone} onChange={(e) => set("phone", e.target.value)} />
          </label>
          <label className="text-sm sm:col-span-2">Website
            <input className="field mt-1" value={draft.website} onChange={(e) => set("website", e.target.value)} />
          </label>
        </fieldset>
        <fieldset className="card grid gap-3 sm:grid-cols-2" disabled={!editable}>
          <legend className="px-1 text-xs tracking-wide uppercase text-muted">Tax identity</legend>
          <label className="text-sm">TIN
            <input className="field mt-1" value={draft.tin} onChange={(e) => set("tin", e.target.value)} />
          </label>
          <label className="text-sm">VAT TIN
            <input className="field mt-1" value={draft.vatTin} onChange={(e) => set("vatTin", e.target.value)} />
          </label>
          <label className="text-sm">CAC / RC number
            <input className="field mt-1" value={draft.rcNumber} onChange={(e) => set("rcNumber", e.target.value)} />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={draft.smallCompany} onChange={(e) => set("smallCompany", e.target.checked)} />
            Qualifying small company (WHT and CIT model)
          </label>
        </fieldset>
        <fieldset className="card space-y-3" disabled={!editable}>
          <legend className="px-1 text-xs tracking-wide uppercase text-muted">Modules</legend>
          <p className="text-sm text-muted">Switch off anything this business does not need before you hand the books over. The dashboard, settings and user accounts stay. Figures already posted are kept.</p>
          {MODULES.map((mod) => (
            <label key={mod.id} className="flex items-start gap-2 text-sm">
              <input
                className="mt-1"
                type="checkbox"
                checked={modulesOf(draft)[mod.id]}
                onChange={(e) => {
                  const modules = { ...modulesOf(draft), [mod.id]: e.target.checked };
                  setDraft((current) => ({ ...current, modules, stockItems: modules.inventory }));
                }}
              />
              <span>
                <span className="font-medium">{mod.label}</span>
                <span className="block text-muted">{mod.detail}</span>
              </span>
            </label>
          ))}
        </fieldset>
        <fieldset className="card grid gap-3 sm:grid-cols-2" disabled={!editable}>
          <legend className="px-1 text-xs tracking-wide uppercase text-muted">Preferences</legend>
          <label className="text-sm">Financial year starts
            <select className="field mt-1" value={draft.yearStartMonth} onChange={(e) => set("yearStartMonth", Number(e.target.value))}>
              {months.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
            </select>
          </label>
          <label className="text-sm">Presentation currency
            <input className="field mt-1" value="Nigerian Naira (NGN)" readOnly />
          </label>
          <label className="text-sm">Small-company turnover ceiling (₦)
            <input className="field mt-1" type="number" min={0} value={draft.turnoverCeiling} onChange={(e) => set("turnoverCeiling", Number(e.target.value))} />
          </label>
          <label className="text-sm">Fixed-asset ceiling (₦)
            <input className="field mt-1" type="number" min={0} value={draft.assetCeiling} onChange={(e) => set("assetCeiling", Number(e.target.value))} />
          </label>
        </fieldset>
        <fieldset className="card grid gap-3 sm:grid-cols-2" disabled={!editable}>
          <legend className="px-1 text-xs tracking-wide uppercase text-muted">Look</legend>
          <label className="text-sm">Heading font
            <select className="field mt-1" value={draft.headingFont} onChange={(e) => set("headingFont", e.target.value)}>
              {FONTS.map((f) => <option key={f}>{f}</option>)}
            </select>
          </label>
          <label className="text-sm">Body font
            <select className="field mt-1" value={draft.bodyFont} onChange={(e) => set("bodyFont", e.target.value)}>
              {FONTS.map((f) => <option key={f}>{f}</option>)}
            </select>
          </label>
          <label className="text-sm">Primary colour
            <input className="field mt-1 h-11" type="color" value={colour(draft.accent, DEFAULT_COMPANY.accent)} onChange={(e) => set("accent", e.target.value)} />
          </label>
          <label className="text-sm">Secondary colour
            <input className="field mt-1 h-11" type="color" value={colour(draft.accentSoft, DEFAULT_COMPANY.accentSoft)} onChange={(e) => set("accentSoft", e.target.value)} />
          </label>
          <label className="text-sm">Link colour
            <input className="field mt-1 h-11" type="color" value={colour(draft.accentLink, DEFAULT_COMPANY.accentLink)} onChange={(e) => set("accentLink", e.target.value)} />
          </label>
          <label className="text-sm">Line colour
            <input className="field mt-1 h-11" type="color" value={colour(draft.lineColor, DEFAULT_COMPANY.lineColor)} onChange={(e) => set("lineColor", e.target.value)} />
          </label>
          <div className="text-sm sm:col-span-2">
            Logo
            <input
              className="field mt-1"
              type="file"
              accept="image/*"
              disabled={!editable}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                void resizeLogo(file).then((url) => set("logoDataUrl", url)).catch(() => setMsg("Could not read that image."));
              }}
            />
            {draft.logoDataUrl ? (
              <div className="mt-3 flex items-center gap-3">
                <img src={draft.logoDataUrl} alt="Logo preview" className="h-14 w-auto max-w-[180px] object-contain" />
                {editable && <button type="button" className="btn-ghost" onClick={() => set("logoDataUrl", "")}>Remove logo</button>}
              </div>
            ) : <p className="mt-2 text-muted">PNG or JPG. It is stored with these books and shown in the sidebar.</p>}
          </div>
        </fieldset>
        {msg && <p className="text-sm font-medium" role="status">{msg}</p>}
        {editable && <button className="btn-primary" type="button" onClick={saveDetails}>Save business details</button>}
      </form>
      {editable && <RolesAndPrivileges onMessage={setMsg} />}
    </section>
  );
}

function Notes({ role }: { role: Role }) {
  const notes = useBooks((s) => s.notes);
  const updateNote = useBooks((s) => s.updateNote);
  const addNote = useBooks((s) => s.addNote);
  const allowed = can(role, "notes");
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-3xl">Notes to the accounts</h2>
        {allowed && <button className="btn-ghost" onClick={() => addNote(`${notes.length + 1}. New note`)}>Add note</button>}
      </div>
      {notes.map((n) => (
        <article key={n.id} className="card space-y-2">
          <h3 className="font-display text-xl">{n.title}</h3>
          {allowed ? (
            <textarea className="field min-h-28" value={n.body} onChange={(e) => updateNote(n.id, e.target.value)} />
          ) : (
            <p className="text-sm">{n.body}</p>
          )}
        </article>
      ))}
    </section>
  );
}

function UsersPage({ role }: { role: Role }) {
  const users = useBooks((s) => s.users);
  const addUser = useBooks((s) => s.addUser);
  const removeUser = useBooks((s) => s.removeUser);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [userRole, setUserRole] = useState<Role>("bookkeeper");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  if (!can(role, "users")) {
    return (
      <section className="space-y-3">
        <h2 className="font-display text-3xl">Users</h2>
        <Locked text="Only an administrator can create, view passwords for, or delete staff accounts." />
        <ul className="text-sm text-muted">
          {users.filter((u) => u.active).map((u) => (
            <li key={u.id}>{u.name} — {ROLE_LABEL[u.role]}</li>
          ))}
        </ul>
      </section>
    );
  }
  return (
    <section className="space-y-4">
      <h2 className="font-display text-3xl">Users</h2>
      <p className="text-sm text-muted">Accounts are created here by an administrator. Nobody can register themselves. What each role can open is set under Settings.</p>
      <form
        className="card grid gap-3 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          const err = addUser({ name, email, role: userRole, password, active: true });
          setMsg(err ?? `${name} can now sign in.`);
          if (!err) { setName(""); setEmail(""); }
        }}
      >
        <label className="text-sm">Name<input className="field mt-1" required value={name} onChange={(e) => setName(e.target.value)} /></label>
        <label className="text-sm">Email<input className="field mt-1" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label className="text-sm">Role
          <select className="field mt-1" value={userRole} onChange={(e) => setUserRole(e.target.value as Role)}>
            {(Object.keys(ROLE_LABEL) as Role[]).map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
          </select>
        </label>
        <label className="text-sm">Temporary password<input className="field mt-1" required value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        <button className="btn-primary sm:col-span-2" type="submit">Create user</button>
        {msg && <p className="text-sm sm:col-span-2">{msg}</p>}
      </form>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="text-left text-muted"><th className="py-2">Name</th><th>Email</th><th>Role</th><th></th></tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-t border-line">
                <td className="py-2">{u.name}</td>
                <td>{u.email}</td>
                <td>{ROLE_LABEL[u.role]}</td>
                <td className="text-right">
                  <button className="btn-ghost text-danger" onClick={() => setMsg(removeUser(u.id) ?? "User removed.")}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function JournalTable({ rows }: { rows: { id: string; date: string; ref: string; narration: string }[] }) {
  if (!rows.length) return <p className="text-sm text-muted">Nothing posted yet.</p>;
  return (
    <div className="card overflow-x-auto">
      <table className="w-full min-w-[640px] text-sm">
        <thead>
          <tr className="text-left text-muted"><th className="py-2">Date</th><th>Ref</th><th>Narration</th></tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-t border-line">
              <td className="py-2 whitespace-nowrap">{r.date}</td>
              <td className="whitespace-nowrap">{r.ref}</td>
              <td>{r.narration}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Locked({ text = "Your role cannot change this." }: { text?: string }) {
  return <p className="card text-sm text-muted">{text}</p>;
}

function resizeLogo(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("read"));
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const max = 480;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("canvas"));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/png"));
      };
      img.onerror = () => reject(new Error("image"));
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
