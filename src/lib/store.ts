import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  assetDepreciation,
  balanced,
  COMPANY,
  allowanceTotal,
  monthlyFromPay,
  nextEmployeeNo,
  normalizeEmployee,
  normalizePrivileges,
  modulesOf,
  payrollSplit,
  validateEmployee,
  withEmployeeNumbers,
  seedBooks,
  stripSample,
  booksNeedEmptying,
  emptyEnteredBooks,
  uid,
  VAT_RATE,
  whtMonthlyThreshold,
  type Account,
  type Asset,
  type BankAccount,
  type BooksState,
  type Claim,
  type CompanyProfile,
  type Employee,
  type EmployeeDraft,
  type InvoiceDoc,
  type InvoiceLine,
  type JournalLine,
  type Note,
  type Party,
  type PosLine,
  type PrivilegeId,
  type StockItem,
  type Role,
  type StaffUser,
  type VatClass,
} from "@/lib/ledger";
import { addCycle, clockMinutes, plusDays, SLA, type Job, type JobLine, type Retainer, type Ticket, type TicketChannel, type TicketPriority } from "@/lib/desk";

interface Actions {
  signIn: (email: string, password: string) => string | null;
  enterAsOwner: (name: string, email: string) => string | null;
  enterAsClient: (retainerId: string) => string | null;
  signOut: () => void;
  setAsOf: (date: string) => void;
  addUser: (user: Omit<StaffUser, "id">) => string | null;
  removeUser: (id: string) => string | null;
  setUserRole: (id: string, role: Role) => string | null;
  setPrivilege: (role: Role, action: PrivilegeId, allowed: boolean) => void;
  postJournal: (input: {
    date: string;
    ref: string;
    narration: string;
    source: string;
    cashFlow: BooksState["journals"][number]["cashFlow"];
    lines: JournalLine[];
  }) => string | null;
  postInvoice: (input: {
    number: string;
    date: string;
    dueDate: string;
    orderNumber: string;
    title: string;
    subheading: string;
    customer: string;
    customerEmail: string;
    customerPhone: string;
    customerAddress: string;
    customerTin: string;
    notes: string;
    footer: string;
    discount: number;
    lines: InvoiceLine[];
    vatClass: VatClass;
    attachmentName: string;
    attachmentData: string;
  }) => string | null;
  postBill: (input: {
    date: string;
    vendorName: string;
    vendorTin: string;
    vendorSmall: boolean;
    description: string;
    net: number;
    vatClass: VatClass;
    monthPaidToVendor: number;
  }) => string | null;
  postDepreciation: (date: string) => string | null;
  addClaim: (claim: Omit<Claim, "id" | "status">) => void;
  setClaimStatus: (id: string, status: Claim["status"]) => string | null;
  runPayroll: (date: string) => string | null;
  updateNote: (id: string, body: string) => void;
  addNote: (title: string) => void;
  updateCompany: (company: CompanyProfile) => void;
  addAsset: (input: Omit<Asset, "id"> & { payFrom: string }) => string | null;
  removeAsset: (id: string) => void;
  addEmployee: (employee: EmployeeDraft) => string | null;
  updateEmployee: (id: string, patch: Partial<Employee>) => void;
  reassignEmployee: (id: string, input: { department: string; roleTitle: string; employmentType: Employee["employmentType"]; effectiveDate: string; note: string }) => string | null;
  changeSalary: (id: string, input: { basic: number; allowances: Employee["allowances"]; frequency: Employee["payFrequency"]; effectiveDate: string; note: string }) => string | null;
  removeEmployee: (id: string) => void;
  addParty: (party: Omit<Party, "id">) => string;
  updateParty: (id: string, patch: Partial<Omit<Party, "id">>) => void;
  removeParty: (id: string) => void;
  addStockItem: (input: Omit<StockItem, "id" | "quantity" | "cost"> & { quantity: number; cost: number; date: string }) => string | null;
  updateStockItem: (id: string, patch: Pick<StockItem, "sku" | "name" | "unit" | "price" | "reorder" | "vatClass" | "warranty">) => void;
  removeStockItem: (id: string) => string | null;
  receiveStock: (input: { itemId: string; date: string; quantity: number; unitCost: number; payFrom: string }) => string | null;
  postPosSale: (input: { date: string; customer: string; customerId: string; customerPhone: string; customerEmail: string; customerAddress: string; payAccount: string; vatExclusive: boolean; lines: { itemId: string; quantity: number; price: number; serial: string; warranty: string }[] }) => string | null;
  saveRetainer: (input: Omit<Retainer, "id" | "number"> & { id?: string }) => string | null;
  removeRetainer: (id: string) => string | null;
  billRetainer: (id: string, date: string) => string | null;
  addTicket: (input: { retainerId: string; title: string; detail: string; priority: TicketPriority; channel: TicketChannel; inside: boolean; by: string }) => string | null;
  setTicketStatus: (id: string, status: Ticket["status"], extra?: { waitingOn?: Ticket["waitingOn"]; assignee?: string }) => string | null;
  addTicketNote: (id: string, by: string, text: string) => void;
  billTicket: (id: string, date: string, amount: number) => string | null;
  creditTicket: (id: string, date: string, percent: number) => string | null;
  addJob: (input: { partyId: string; title: string; detail: string; site: string; by: string }) => string | null;
  setJobStatus: (id: string, status: Job["status"], scheduledFor?: string) => void;
  saveJobLines: (id: string, lines: JobLine[]) => void;
  addJobNote: (id: string, by: string, text: string) => void;
  invoiceJob: (id: string, date: string) => string | null;
  addAccount: (account: Account) => string | null;
  addBank: (input: { name: string; bankName: string; number: string; code: string; opening: number; openingDate: string; kind: "bank" | "cash" }) => string | null;
  removeBank: (id: string) => string | null;
  saveReconciliation: (id: string, patch: Pick<BankAccount, "clearedKeys" | "statementDate" | "statementBalance">) => void;
  postMovement: (input: { date: string; narration: string; amount: number; debit: string; credit: string }) => string | null;
  reset: () => void;
}

function nextDeskNumber(prefix: string, existing: string[]) {
  let n = existing.length + 1;
  let number = `${prefix}-${String(n).padStart(5, "0")}`;
  while (existing.includes(number)) {
    n += 1;
    number = `${prefix}-${String(n).padStart(5, "0")}`;
  }
  return number;
}

function priorMonthEnd(date: string) {
  const d = new Date(date + "T00:00:00");
  d.setDate(0);
  return d.toISOString().slice(0, 10);
}

function withCash(saved: Partial<BooksState>, current: BooksState) {
  const banks = (saved.banks?.length ? saved.banks : current.banks).map((b) => ({
    ...b,
    kind: b.kind ?? "bank",
  }));
  let accounts = saved.accounts?.length ? saved.accounts : current.accounts;
  if (banks.some((b) => b.kind === "cash")) return { banks, accounts };
  let code = "1020";
  while (banks.some((b) => b.accountCode === code)) code = String(Number(code) + 10);
  if (!accounts.some((a) => a.code === code)) {
    accounts = [...accounts, { code, name: "Cash in hand", type: "asset" as const }];
  }
  return {
    accounts,
    banks: [
      ...banks,
      {
        id: "b-cash",
        name: "Cash in hand",
        bankName: "Cash",
        number: "",
        accountCode: code,
        kind: "cash" as const,
        clearedKeys: [],
        statementDate: saved.asOf || current.asOf,
        statementBalance: 0,
      },
    ],
  };
}

function withStockAccounts(accounts: Account[]) {
  const extra: Account[] = [
    { code: "1200", name: "Inventory", type: "asset" },
    { code: "4100", name: "Revenue — goods", type: "income" },
    { code: "5300", name: "Cost of sales", type: "expense" },
  ];
  const have = new Set(accounts.map((account) => account.code));
  return [...accounts, ...extra.filter((account) => !have.has(account.code))];
}

function restoreLook(company: CompanyProfile): CompanyProfile {
  const accent = (company.accent || "").toLowerCase();
  const soft = (company.accentSoft || "").toLowerCase();
  const link = (company.accentLink || "").toLowerCase();
  const line = (company.lineColor || "").toLowerCase();
  const next: CompanyProfile = {
    ...company,
    headingFont: company.headingFont === "Libre Baskerville" ? "Bebas Neue" : company.headingFont,
    bodyFont: company.bodyFont === "Source Sans 3" ? "Montserrat" : company.bodyFont,
    accent: accent === "#1f3a5f" ? "#457a00" : company.accent,
    accentSoft: soft === "#5c6b7a" ? "#00ab6d" : company.accentSoft,
    accentLink: link === "#3d4f63" ? "#0927eb" : company.accentLink,
    lineColor: line === "#e5e5e5" ? "#dfdfdf" : company.lineColor,
    stockItems: Boolean(company.stockItems),
    modules: company.modules,
  };
  const modules = modulesOf(next);
  return { ...next, modules, stockItems: modules.inventory };
}

function mergeBooks(persisted: unknown, current: BooksState): BooksState {
  const saved = (persisted ?? {}) as Partial<BooksState>;
  if (booksNeedEmptying(saved)) return emptyEnteredBooks({ ...current, ...saved });
  const cash = withCash(saved, current);
  return stripSample({
    ...current,
    ...saved,
    company: restoreLook({ ...COMPANY, ...(saved.company ?? {}) }),
    banks: cash.banks,
    accounts: withStockAccounts(cash.accounts),
    invoices: saved.invoices ?? current.invoices,
    items: saved.items ?? [],
    posSales: saved.posSales ?? [],
    employees: withEmployeeNumbers((saved.employees ?? current.employees).map((employee) => normalizeEmployee(employee))),
    privileges: normalizePrivileges(saved.privileges ?? current.privileges, !saved.posPrivilegeSplit, !saved.deskPrivilegeReady),
    deskPrivilegeReady: true,
    retainers: saved.retainers ?? [],
    tickets: saved.tickets ?? [],
    jobs: saved.jobs ?? [],
    sessionClientId: saved.sessionClientId ?? null,
    posPrivilegeSplit: true,
  });
}

let applyingHosted = false;

export function hostedApplyInProgress() {
  return applyingHosted;
}

export function booksSnapshot(state: BooksState): BooksState {
  return {
    users: state.users,
    sessionUserId: state.sessionUserId,
    sessionClientId: state.sessionClientId,
    accounts: state.accounts,
    banks: state.banks,
    journals: state.journals,
    invoices: state.invoices,
    parties: state.parties,
    assets: state.assets,
    claims: state.claims,
    employees: state.employees,
    notes: state.notes,
    items: state.items,
    posSales: state.posSales,
    retainers: state.retainers,
    tickets: state.tickets,
    jobs: state.jobs,
    asOf: state.asOf,
    company: state.company,
    privileges: state.privileges,
    posPrivilegeSplit: state.posPrivilegeSplit,
    deskPrivilegeReady: state.deskPrivilegeReady,
    booksEpoch: state.booksEpoch,
  };
}

export const useBooks = create<BooksState & Actions>()(
  persist(
    (set, get) => ({
      ...seedBooks(),
      signIn: (email, password) => {
        const key = email.trim().toLowerCase();
        const user = get().users.find((u) => u.email.toLowerCase() === key);
        if (user) {
          if (!user.active) return "No active account with that email.";
          if (user.password !== password) return "Password does not match.";
          set({ sessionUserId: user.id, sessionClientId: null });
          return null;
        }
        const retainer = get().retainers.find((row) => row.portalEmail.toLowerCase() === key && row.status === "active");
        if (retainer && retainer.portalPassword === password) {
          if (!modulesOf(get().company).serviceDesk) return "The service desk is not switched on for this business.";
          set({ sessionUserId: null, sessionClientId: retainer.id });
          return null;
        }
        return "No active account with that email.";
      },
      enterAsOwner: (name, email) => {
        const key = email.trim().toLowerCase();
        if (!key) return "That account has no email address.";
        let user = get().users.find((u) => u.email.toLowerCase() === key);
        if (!user) {
          user = {
            id: uid("u"),
            name: name.trim() || "Owner",
            email: email.trim(),
            role: "administrator",
            active: true,
            password: uid("pw"),
          };
          set({ users: [...get().users, user] });
        }
        if (!user.active) return "No active account with that email.";
        set({ sessionUserId: user.id, sessionClientId: null });
        return null;
      },
      enterAsClient: (retainerId) => {
        const retainer = get().retainers.find((row) => row.id === retainerId && row.status !== "ended");
        if (!retainer) return "That client sign-in is no longer active.";
        set({ sessionUserId: null, sessionClientId: retainer.id });
        return null;
      },
      signOut: () => set({ sessionUserId: null, sessionClientId: null }),
      setAsOf: (asOf) => set({ asOf }),
      addUser: (user) => {
        if (!user.password.trim()) return "Enter a password.";
        if (get().users.some((u) => u.email.toLowerCase() === user.email.toLowerCase())) {
          return "That email is already on the directory.";
        }
        set({ users: [...get().users, { ...user, id: uid("u") }] });
        return null;
      },
      removeUser: (id) => {
        const actor = get().users.find((u) => u.id === get().sessionUserId);
        if (!actor || actor.role !== "administrator") return "Only an administrator can delete users.";
        if (id === actor.id) return "You cannot delete the account you are signed in with.";
        const target = get().users.find((u) => u.id === id);
        if (!target) return "User not found.";
        const adminsLeft = get().users.filter((u) => u.role === "administrator" && u.id !== id);
        if (target.role === "administrator" && adminsLeft.length === 0) return "Keep at least one administrator.";
        set({ users: get().users.filter((u) => u.id !== id) });
        return null;
      },
      setUserRole: (id, role) => {
        const actor = get().users.find((u) => u.id === get().sessionUserId);
        if (!actor || actor.role !== "administrator") return "Only an administrator can change roles.";
        const target = get().users.find((u) => u.id === id);
        if (!target) return "User not found.";
        if (id === actor.id && role !== "administrator") return "You cannot change your own administrator role.";
        const otherAdmins = get().users.filter((u) => u.role === "administrator" && u.id !== id);
        if (target.role === "administrator" && role !== "administrator" && otherAdmins.length === 0) {
          return "Keep at least one administrator.";
        }
        set({ users: get().users.map((u) => (u.id === id ? { ...u, role } : u)) });
        return null;
      },
      setPrivilege: (role, action, allowed) => {
        if (role === "administrator") return;
        const current = normalizePrivileges(get().privileges);
        const next = new Set(current[role]);
        if (allowed) next.add(action);
        else next.delete(action);
        set({ privileges: { ...current, [role]: [...next] } });
      },
      postJournal: (input) => {
        if (!balanced(input.lines)) return "Debits and credits must match.";
        set({ journals: [...get().journals, { ...input, id: uid("j") }] });
        return null;
      },
      postInvoice: (input) => {
        const linesIn = input.lines
          .map((line) => ({
            ...line,
            item: line.item.trim(),
            description: line.description.trim(),
            category: line.category || "Sale",
            quantity: Number(line.quantity) || 0,
            price: Math.round(Number(line.price) || 0),
          }))
          .filter((line) => line.item && line.quantity > 0 && line.price > 0);
        if (!input.customer.trim()) return "Choose a customer.";
        if (!linesIn.length) return "Add at least one item with a quantity and a price.";
        if (!input.date || !input.dueDate) return "Invoice date and due date are required.";
        const subtotal = linesIn.reduce((sum, line) => sum + Math.round(line.quantity * line.price), 0);
        const discount = Math.min(subtotal, Math.max(0, Math.round(Number(input.discount) || 0)));
        const net = subtotal - discount;
        if (!(net > 0)) return "The invoice total must be more than zero.";
        const number = input.number.trim() || `INV-${String(get().invoices.length + 1).padStart(5, "0")}`;
        if (get().invoices.some((invoice) => invoice.number === number)) return "That invoice number is already used.";
        const vat = input.vatClass === "standard" ? Math.round(net * VAT_RATE) : 0;
        const description = linesIn.map((line) => line.item).join(", ");
        const journal: JournalLine[] = [
          { account: "1100", debit: net + vat, credit: 0 },
          { account: "4000", debit: 0, credit: net },
        ];
        if (vat) journal.push({ account: "2100", debit: 0, credit: vat });
        const err = get().postJournal({
          date: input.date,
          ref: number,
          narration: `${input.customer.trim()} — ${description} (${input.vatClass === "exclusive" ? "VAT exclusive" : `${input.vatClass} VAT`})`,
          source: "invoice",
          cashFlow: "none",
          lines: journal,
        });
        if (err) return err;
        const doc: InvoiceDoc = {
          id: uid("inv"),
          number,
          date: input.date,
          dueDate: input.dueDate,
          orderNumber: input.orderNumber.trim(),
          title: input.title.trim() || "Invoice",
          subheading: input.subheading.trim(),
          customer: input.customer.trim(),
          customerEmail: input.customerEmail.trim(),
          customerPhone: input.customerPhone.trim(),
          customerAddress: input.customerAddress.trim(),
          customerTin: input.customerTin.trim(),
          description,
          notes: input.notes.trim(),
          footer: input.footer.trim(),
          category: [...new Set(linesIn.map((line) => line.category))].join(", "),
          discount,
          lines: linesIn,
          net,
          vat,
          vatClass: input.vatClass,
          attachmentName: input.attachmentName,
          attachmentData: input.attachmentData,
        };
        set({ invoices: [doc, ...get().invoices] });
        return null;
      },
      postBill: ({ date, vendorName, vendorTin, vendorSmall, description, net, vatClass, monthPaidToVendor }) => {
        const vat = vatClass === "standard" ? Math.round(net * VAT_RATE) : 0;
        const threshold = whtMonthlyThreshold(date);
        const underThreshold = get().company.smallCompany && vendorTin.trim().length > 0 && monthPaidToVendor + net <= threshold;
        const payeeExempt = vendorSmall && vendorTin.trim().length > 0 && date >= "2027-01-01";
        const wht = underThreshold || payeeExempt ? 0 : Math.round(net * 0.05);
        const lines: JournalLine[] = [{ account: "5000", debit: net, credit: 0 }];
        if (vat) lines.push({ account: "2100", debit: vat, credit: 0 });
        lines.push({ account: "2000", debit: 0, credit: net + vat - wht });
        if (wht) lines.push({ account: "2110", debit: 0, credit: wht });
        const why = wht
          ? "WHT at 5% withheld."
          : payeeExempt
            ? "No WHT — payment to a small company with a TIN (from 1 Jan 2027)."
            : `No WHT — small-company payer, valid TIN, month total within ₦${(threshold / 1_000_000).toFixed(0)}m.`;
        return get().postJournal({
          date,
          ref: `BILL-${uid("x").slice(-4).toUpperCase()}`,
          narration: `${vendorName} — ${description}. ${why}`,
          source: "bill",
          cashFlow: "none",
          lines,
        });
      },
      postDepreciation: (date) => {
        const month = date.slice(0, 7);
        if (get().journals.some((j) => j.source === "depreciation" && j.date.slice(0, 7) === month)) {
          return "Depreciation for that month is already posted.";
        }
        const now = get().assets.reduce((s, a) => s + assetDepreciation(a, date), 0);
        const prev = get().assets.reduce((s, a) => s + assetDepreciation(a, priorMonthEnd(date)), 0);
        const amount = Math.max(0, now - prev);
        if (!amount) return "Nothing to depreciate for that month.";
        return get().postJournal({
          date,
          ref: `DEP-${month}`,
          narration: "Monthly straight-line depreciation",
          source: "depreciation",
          cashFlow: "none",
          lines: [
            { account: "5100", debit: amount, credit: 0 },
            { account: "1510", debit: 0, credit: amount },
          ],
        });
      },
      addClaim: (claim) => {
        set({ claims: [{ ...claim, id: uid("cl"), status: "submitted" }, ...get().claims] });
      },
      setClaimStatus: (id, status) => {
        const claim = get().claims.find((c) => c.id === id);
        if (!claim) return "Claim not found.";
        if (status === "paid" && claim.status !== "paid") {
          const credit = claim.creditAccount || get().banks[0]?.accountCode || "1000";
          const fromBank = get().banks.some((b) => b.accountCode === credit);
          const err = get().postJournal({
            date: claim.date,
            ref: `CLM-${id.slice(-4).toUpperCase()}`,
            narration: `Expense — ${claim.description}. Receipt ${claim.receiptName || "on file"}.`,
            source: "claim",
            cashFlow: fromBank ? "operating" : "none",
            lines: [
              { account: "5000", debit: claim.amount, credit: 0 },
              { account: credit, debit: 0, credit: claim.amount },
            ],
          });
          if (err) return err;
        }
        set({ claims: get().claims.map((c) => (c.id === id ? { ...c, status } : c)) });
        return null;
      },
      runPayroll: (date) => {
        const month = date.slice(0, 7);
        if (get().journals.some((j) => j.source === "payroll" && j.date.slice(0, 7) === month)) {
          return "Payroll for that month is already posted.";
        }
        let staff = 0;
        let cash = 0;
        let pension = 0;
        let paye = 0;
        for (const raw of get().employees) {
          const emp = normalizeEmployee(raw);
          if (emp.status === "exited" && (!emp.exitDate || emp.exitDate <= date)) continue;
          if (!(emp.monthlyGross > 0)) continue;
          const p = payrollSplit(emp.monthlyGross, emp.pensionEnrolled);
          staff += emp.monthlyGross + p.pensionEr;
          cash += p.net;
          pension += p.pensionEe + p.pensionEr;
          paye += p.paye;
        }
        if (!(staff > 0)) return "No active employees with pay to run.";
        const lines = [
          { account: "5200", debit: staff, credit: 0 },
          { account: get().banks[0]?.accountCode ?? "1000", debit: 0, credit: cash },
        ];
        if (pension) lines.push({ account: "2300", debit: 0, credit: pension });
        if (paye) lines.push({ account: "2200", debit: 0, credit: paye });
        return get().postJournal({
          date,
          ref: `PAY-${month}`,
          narration: "Monthly payroll run",
          source: "payroll",
          cashFlow: "operating",
          lines,
        });
      },
      updateNote: (id, body) => set({ notes: get().notes.map((n) => (n.id === id ? { ...n, body } : n)) }),
      addNote: (title) => set({ notes: [...get().notes, { id: uid("n"), title, body: "" } satisfies Note] }),
      updateCompany: (company) => set({ company: { ...company, currency: "NGN" } }),
      addAsset: (input) => {
        if (!input.name.trim() || input.cost <= 0 || input.lifeYears <= 0) return "Name, cost and useful life are required.";
        const id = uid("a");
        const credit = input.payFrom === "credit" ? "2000" : input.payFrom || "1000";
        const err = get().postJournal({
          date: input.acquired,
          ref: `FA-${id.slice(-4).toUpperCase()}`,
          narration: `Acquire ${input.name}`,
          source: "asset",
          cashFlow: input.payFrom === "credit" ? "none" : "investing",
          lines: [
            { account: "1500", debit: Math.round(input.cost), credit: 0 },
            { account: credit, debit: 0, credit: Math.round(input.cost) },
          ],
        });
        if (err) return err;
        set({
          assets: [
            ...get().assets,
            {
              id,
              name: input.name.trim(),
              category: input.category.trim() || "Equipment",
              cost: Math.round(input.cost),
              acquired: input.acquired,
              lifeYears: input.lifeYears,
              residual: Math.round(input.residual || 0),
            },
          ],
        });
        return null;
      },
      removeAsset: (id) => set({ assets: get().assets.filter((a) => a.id !== id) }),
      addEmployee: (draft) => {
        const err = validateEmployee(draft);
        if (err) return err;
        const employees = get().employees.map((employee) => normalizeEmployee(employee));
        const employeeNo = nextEmployeeNo(employees);
        const employee = normalizeEmployee({ ...draft, id: uid("e"), employeeNo });
        employee.salaryHistory = [
          {
            id: uid("sal"),
            effectiveDate: employee.salaryEffective || employee.hireDate,
            basic: employee.basic,
            allowances: employee.allowances,
            frequency: employee.payFrequency,
            change: "initial",
            note: "Starting salary",
          },
        ];
        employee.assignmentHistory = [
          {
            id: uid("asg"),
            effectiveDate: employee.hireDate,
            department: employee.department,
            roleTitle: employee.roleTitle,
            employmentType: employee.employmentType,
            note: "Hire",
          },
        ];
        set({ employees: [...employees, employee] });
        return null;
      },
      updateEmployee: (id, patch) =>
        set({
          employees: get().employees.map((employee) =>
            employee.id === id ? normalizeEmployee({ ...normalizeEmployee(employee), ...patch, id, employeeNo: employee.employeeNo }) : employee,
          ),
        }),
      reassignEmployee: (id, input) => {
        const current = get().employees.find((employee) => employee.id === id);
        if (!current) return "Employee not found.";
        const employee = normalizeEmployee(current);
        if (!input.effectiveDate) return "Enter the date the new role starts.";
        if (!input.roleTitle.trim() && !input.department.trim()) return "Enter the new department or job title.";
        if (
          input.department.trim() === employee.department &&
          input.roleTitle.trim() === employee.roleTitle &&
          input.employmentType === employee.employmentType
        ) {
          return "Department, job title and employment type are unchanged.";
        }
        const next = {
          ...employee,
          department: input.department.trim(),
          roleTitle: input.roleTitle.trim(),
          employmentType: input.employmentType,
          assignmentHistory: [
            {
              id: uid("asg"),
              effectiveDate: input.effectiveDate,
              department: input.department.trim(),
              roleTitle: input.roleTitle.trim(),
              employmentType: input.employmentType,
              note: input.note.trim() || "Reassignment",
            },
            ...employee.assignmentHistory,
          ],
        };
        set({ employees: get().employees.map((item) => (item.id === id ? next : item)) });
        return null;
      },
      changeSalary: (id, input) => {
        const current = get().employees.find((employee) => employee.id === id);
        if (!current) return "Employee not found.";
        const employee = normalizeEmployee(current);
        if (!input.effectiveDate) return "Enter the date the new salary starts.";
        if (!(input.basic >= 0)) return "Basic salary cannot be negative.";
        const allowances = input.allowances.map((item) => ({ ...item, amount: Math.round(Number(item.amount) || 0) }));
        const nextGross = monthlyFromPay(input.basic, allowanceTotal(allowances), input.frequency);
        if (nextGross === employee.monthlyGross && input.frequency === employee.payFrequency) {
          return "Salary is unchanged.";
        }
        const next = {
          ...employee,
          basic: Math.round(input.basic),
          allowances,
          payFrequency: input.frequency,
          salaryEffective: input.effectiveDate,
          monthlyGross: nextGross,
          salaryHistory: [
            {
              id: uid("sal"),
              effectiveDate: input.effectiveDate,
              basic: Math.round(input.basic),
              allowances,
              frequency: input.frequency,
              change: nextGross > employee.monthlyGross ? "upgrade" as const : "downgrade" as const,
              note: input.note.trim(),
            },
            ...employee.salaryHistory,
          ],
        };
        set({ employees: get().employees.map((item) => (item.id === id ? next : item)) });
        return null;
      },
      removeEmployee: (id) => set({ employees: get().employees.filter((e) => e.id !== id) }),
      addParty: (party) => {
        const id = uid("p");
        set({
          parties: [...get().parties, {
            ...party,
            id,
            name: party.name.trim(),
            phone: (party.phone ?? "").trim(),
            email: (party.email ?? "").trim(),
            address: (party.address ?? "").trim(),
          }],
        });
        return id;
      },
      updateParty: (id, patch) => set({
        parties: get().parties.map((party) => (party.id === id ? { ...party, ...patch, phone: (patch.phone ?? party.phone ?? "").trim(), email: (patch.email ?? party.email ?? "").trim(), address: (patch.address ?? party.address ?? "").trim() } : party)),
      }),
      removeParty: (id) => set({ parties: get().parties.filter((p) => p.id !== id) }),
      addAccount: (account) => {
        const code = account.code.trim();
        if (!/^\d{3,6}$/.test(code)) return "Use a numeric code, 3 to 6 digits.";
        if (get().accounts.some((a) => a.code === code)) return "That code is already on the chart.";
        if (!account.name.trim()) return "Name the account.";
        set({ accounts: [...get().accounts, { ...account, code, name: account.name.trim() }] });
        return null;
      },
      addBank: ({ name, bankName, number, code, opening, openingDate, kind }) => {
        const trimmed = name.trim();
        if (!trimmed) return "Name the account.";
        let accountCode = code.trim();
        if (!accountCode) {
          let n = kind === "cash" ? 1020 : 1010;
          while (get().accounts.some((a) => a.code === String(n)) || get().banks.some((b) => b.accountCode === String(n))) n += 10;
          accountCode = String(n);
        }
        if (!/^\d{3,6}$/.test(accountCode)) return "Use a numeric ledger code, 3 to 6 digits.";
        if (get().banks.some((b) => b.accountCode === accountCode)) return "That ledger code is already a cash or bank account.";
        const accounts = get().accounts.some((a) => a.code === accountCode)
          ? get().accounts
          : [...get().accounts, { code: accountCode, name: trimmed, type: "asset" as const }];
        const withOpening = accounts.some((a) => a.code === "3200")
          ? accounts
          : [...accounts, { code: "3200", name: "Opening balances", type: "equity" as const }];
        const bank: BankAccount = {
          id: uid("b"),
          name: trimmed,
          bankName: kind === "cash" ? "Cash" : bankName.trim(),
          number: kind === "cash" ? "" : number.trim(),
          accountCode,
          kind,
          clearedKeys: [],
          statementDate: openingDate,
          statementBalance: Math.round(opening || 0),
        };
        set({ accounts: withOpening, banks: [...get().banks, bank] });
        if (opening > 0) {
          const err = get().postJournal({
            date: openingDate,
            ref: `OB-${accountCode}`,
            narration: `Opening balance — ${trimmed}`,
            source: "opening",
            cashFlow: "financing",
            lines: [
              { account: accountCode, debit: Math.round(opening), credit: 0 },
              { account: "3200", debit: 0, credit: Math.round(opening) },
            ],
          });
          if (err) return err;
        }
        return null;
      },
      removeBank: (id) => {
        const bank = get().banks.find((b) => b.id === id);
        if (!bank) return "Bank account not found.";
        if (get().banks.length <= 1) return "Keep at least one bank account.";
        const used = get().journals.some((j) => j.lines.some((l) => l.account === bank.accountCode));
        set({
          banks: get().banks.filter((b) => b.id !== id),
          accounts: used ? get().accounts : get().accounts.filter((a) => a.code !== bank.accountCode),
        });
        return null;
      },
      saveReconciliation: (id, patch) =>
        set({ banks: get().banks.map((b) => (b.id === id ? { ...b, ...patch } : b)) }),
      postMovement: ({ date, narration, amount, debit, credit }) => {
        if (!debit || !credit) return "Choose both the account to debit and the account to credit.";
        if (debit === credit) return "Debit and credit must be different accounts.";
        if (!(amount > 0)) return "Enter an amount.";
        const bankCodes = new Set(get().banks.map((b) => b.accountCode));
        const debitBank = bankCodes.has(debit);
        const creditBank = bankCodes.has(credit);
        const source = debitBank && creditBank ? "transfer" : debitBank ? "receipt" : creditBank ? "payment" : "manual";
        const cashFlow = debitBank && creditBank ? "none" : debitBank || creditBank ? "operating" : "none";
        return get().postJournal({
          date,
          ref: `BNK-${uid("x").slice(-4).toUpperCase()}`,
          narration: narration.trim() || "Bank entry",
          source,
          cashFlow,
          lines: [
            { account: debit, debit: Math.round(amount), credit: 0 },
            { account: credit, debit: 0, credit: Math.round(amount) },
          ],
        });
      },
      addStockItem: ({ sku, name, unit, cost, price, quantity, reorder, vatClass, warranty, date }) => {
        if (!name.trim()) return "Enter the item name.";
        if (!(price >= 0) || !(cost >= 0)) return "Cost and selling price cannot be negative.";
        const qty = Number(quantity) || 0;
        if (qty < 0) return "Quantity cannot be negative.";
        const item: StockItem = {
          id: uid("sku"),
          sku: sku.trim(),
          name: name.trim(),
          unit: unit.trim() || "each",
          cost: Math.round(cost),
          price: Math.round(price),
          quantity: qty,
          reorder: Math.max(0, Math.round(reorder) || 0),
          vatClass,
          warranty: (warranty ?? "").trim(),
        };
        const value = Math.round(item.cost * item.quantity);
        if (value > 0) {
          const err = get().postJournal({
            date: date || new Date().toISOString().slice(0, 10),
            ref: `STK-${item.sku || item.id.slice(-4).toUpperCase()}`,
            narration: `Opening stock — ${item.name}`,
            source: "stock",
            cashFlow: "none",
            lines: [
              { account: "1200", debit: value, credit: 0 },
              { account: "3200", debit: 0, credit: value },
            ],
          });
          if (err) return err;
        }
        set({ items: [...get().items, item] });
        return null;
      },
      updateStockItem: (id, patch) => set({
        items: get().items.map((item) => (item.id === id ? { ...item, ...patch, name: patch.name.trim(), sku: patch.sku.trim(), unit: patch.unit.trim() || "each", price: Math.round(patch.price), reorder: Math.max(0, Math.round(patch.reorder) || 0), warranty: (patch.warranty ?? "").trim() } : item)),
      }),
      removeStockItem: (id) => {
        const item = get().items.find((row) => row.id === id);
        if (!item) return "Item not found.";
        if (item.quantity > 0) return "Sell or write off the remaining quantity before removing this item.";
        set({ items: get().items.filter((row) => row.id !== id) });
        return null;
      },
      receiveStock: ({ itemId, date, quantity, unitCost, payFrom }) => {
        const item = get().items.find((row) => row.id === itemId);
        if (!item) return "Choose an item.";
        const qty = Number(quantity);
        const cost = Math.round(Number(unitCost));
        if (!(qty > 0)) return "Enter the quantity received.";
        if (cost < 0) return "Unit cost cannot be negative.";
        if (!payFrom) return "Choose the account that was credited.";
        const value = Math.round(qty * cost);
        if (value > 0) {
          const bankCodes = new Set(get().banks.map((bank) => bank.accountCode));
          const err = get().postJournal({
            date,
            ref: `GRN-${uid("g").slice(-4).toUpperCase()}`,
            narration: `Stock received — ${item.name} × ${qty}`,
            source: "stock",
            cashFlow: bankCodes.has(payFrom) ? "operating" : "none",
            lines: [
              { account: "1200", debit: value, credit: 0 },
              { account: payFrom, debit: 0, credit: value },
            ],
          });
          if (err) return err;
        }
        const nextQty = item.quantity + qty;
        const nextCost = nextQty ? Math.round((item.quantity * item.cost + value) / nextQty) : cost;
        set({ items: get().items.map((row) => (row.id === itemId ? { ...row, quantity: nextQty, cost: nextCost } : row)) });
        return null;
      },
      postPosSale: ({ date, customer, customerId, customerPhone, customerEmail, customerAddress, payAccount, vatExclusive, lines }) => {
        if (!payAccount) return "Choose how this sale was paid.";
        if (payAccount === "1100" && !customer.trim()) return "A credit sale needs a customer name.";
        const items = get().items;
        const wanted = new Map<string, number>();
        for (const line of lines) {
          const qty = Number(line.quantity);
          if (!(qty > 0)) continue;
          wanted.set(line.itemId, (wanted.get(line.itemId) ?? 0) + qty);
        }
        for (const [itemId, qty] of wanted) {
          const item = items.find((row) => row.id === itemId);
          if (item && qty > item.quantity + 0.0001) return `Only ${item.quantity} ${item.unit} of ${item.name} is in stock.`;
        }
        const sold: PosLine[] = [];
        for (const line of lines) {
          const item = items.find((row) => row.id === line.itemId);
          if (!item) return "One of the items is no longer in stock.";
          const qty = Number(line.quantity);
          const price = Math.round(Number(line.price));
          if (!(qty > 0) || !(price >= 0)) return `Enter a quantity and price for ${item.name}.`;
          sold.push({
            itemId: item.id,
            name: item.name,
            quantity: qty,
            price,
            cost: item.cost,
            vatClass: vatExclusive ? "exclusive" : item.vatClass,
            serial: (line.serial ?? "").trim(),
            warranty: (line.warranty ?? "").trim(),
          });
        }
        if (!sold.length) return "Add at least one item.";
        const net = sold.reduce((sum, line) => sum + Math.round(line.quantity * line.price), 0);
        const vat = vatExclusive ? 0 : sold.reduce((sum, line) => sum + (line.vatClass === "standard" ? Math.round(line.quantity * line.price * VAT_RATE) : 0), 0);
        const cost = sold.reduce((sum, line) => sum + Math.round(line.quantity * line.cost), 0);
        if (!(net > 0)) return "The sale total must be more than zero.";
        const number = `POS-${String(get().posSales.length + 1).padStart(5, "0")}`;
        const payName = payAccount === "1100" ? "Trade receivables" : get().banks.find((bank) => bank.accountCode === payAccount)?.name ?? payAccount;
        const bankCodes = new Set(get().banks.map((bank) => bank.accountCode));
        const journal: JournalLine[] = [
          { account: payAccount, debit: net + vat, credit: 0 },
          { account: "4100", debit: 0, credit: net },
        ];
        if (vat) journal.push({ account: "2100", debit: 0, credit: vat });
        if (cost) {
          journal.push({ account: "5300", debit: cost, credit: 0 });
          journal.push({ account: "1200", debit: 0, credit: cost });
        }
        const err = get().postJournal({
          date,
          ref: number,
          narration: `${customer.trim() || "Walk-in"} — ${sold.map((line) => line.name).join(", ")}${vatExclusive ? " (VAT exclusive)" : ""}`,
          source: "pos",
          cashFlow: bankCodes.has(payAccount) ? "operating" : "none",
          lines: journal,
        });
        if (err) return err;
        set({
          posSales: [{
            id: uid("pos"),
            number,
            date,
            customer: customer.trim(),
            customerId: customerId || "",
            customerPhone: (customerPhone ?? "").trim(),
            customerEmail: (customerEmail ?? "").trim(),
            customerAddress: (customerAddress ?? "").trim(),
            payAccount,
            payName,
            lines: sold,
            net,
            vat,
            cost,
            vatExclusive,
          }, ...get().posSales],
          items: get().items.map((item) => {
            const taken = sold.filter((line) => line.itemId === item.id).reduce((sum, line) => sum + line.quantity, 0);
            return taken ? { ...item, quantity: Math.max(0, item.quantity - taken) } : item;
          }),
        });
        return null;
      },
      saveRetainer: (input) => {
        if (!input.partyId) return "Choose the client.";
        if (!(input.fee > 0)) return "Enter the retainer fee.";
        if (!input.portalEmail.trim() || !input.portalPassword.trim()) return "The client needs an email and a password to sign in.";
        const email = input.portalEmail.trim().toLowerCase();
        const clash = get().retainers.some((row) => row.portalEmail.toLowerCase() === email && row.id !== input.id);
        const staff = get().users.some((user) => user.email.toLowerCase() === email);
        if (clash || staff) return "That email is already used.";
        if (input.id) {
          set({
            retainers: get().retainers.map((row) => (row.id === input.id ? { ...row, ...input, id: row.id, number: row.number, portalEmail: email } : row)),
          });
          return null;
        }
        const retainer: Retainer = {
          ...input,
          id: uid("ret"),
          number: nextDeskNumber("RET", get().retainers.map((row) => row.number)),
          fee: Math.round(input.fee),
          portalEmail: email,
          portalPassword: input.portalPassword.trim(),
          scope: input.scope.trim(),
          hours: input.hours.trim() || "Monday to Friday, 08:00–17:00 WAT",
        };
        set({ retainers: [retainer, ...get().retainers] });
        return null;
      },
      removeRetainer: (id) => {
        const retainer = get().retainers.find((row) => row.id === id);
        if (!retainer) return "That retainer was not found.";
        const retainers = get().retainers.filter((row) => row.id !== id);
        const tickets = get().tickets.filter((row) => row.retainerId !== id);
        const partyUsed =
          retainers.some((row) => row.partyId === retainer.partyId) ||
          get().jobs.some((row) => row.partyId === retainer.partyId) ||
          tickets.some((row) => row.partyId === retainer.partyId);
        set({
          retainers,
          tickets,
          parties: partyUsed ? get().parties : get().parties.filter((row) => row.id !== retainer.partyId),
          sessionClientId: get().sessionClientId === id ? null : get().sessionClientId,
        });
        return null;
      },
      billRetainer: (id, date) => {
        const retainer = get().retainers.find((row) => row.id === id);
        const party = retainer && get().parties.find((row) => row.id === retainer.partyId);
        if (!retainer || !party) return "That retainer was not found.";
        if (retainer.status !== "active") return "Only an active retainer can be invoiced.";
        const covered = retainer.nextBill;
        const err = get().postInvoice({
          number: "",
          date,
          dueDate: plusDays(date, 14),
          orderNumber: retainer.number,
          title: "Invoice",
          subheading: "IT retainer",
          customer: party.name,
          customerEmail: party.email,
          customerPhone: party.phone,
          customerAddress: party.address,
          customerTin: party.tin,
          notes: `${retainer.cycle} cover from ${covered}. ${retainer.hours}. ${retainer.scope}`,
          footer: "",
          discount: 0,
          lines: [{ id: uid("ln"), item: "IT retainer", description: retainer.scope || retainer.cycle, quantity: 1, price: retainer.fee, category: "Service" }],
          vatClass: "standard",
          attachmentName: "",
          attachmentData: "",
        });
        if (err) return err;
        set({ retainers: get().retainers.map((row) => (row.id === id ? { ...row, nextBill: addCycle(covered, row.cycle) } : row)) });
        return null;
      },
      addTicket: ({ retainerId, title, detail, priority, channel, inside, by }) => {
        const retainer = get().retainers.find((row) => row.id === retainerId);
        if (!retainer || retainer.status === "ended") return "That retainer is not open for requests.";
        if (!title.trim()) return "Say what the request is about.";
        const ticket: Ticket = {
          id: uid("req"),
          number: nextDeskNumber("REQ", get().tickets.map((row) => row.number)),
          retainerId,
          partyId: retainer.partyId,
          title: title.trim(),
          detail: detail.trim(),
          priority,
          channel,
          status: "open",
          waitingOn: "",
          inside,
          assignee: "",
          openedAt: new Date().toISOString(),
          acknowledgedAt: "",
          restoredAt: "",
          pauseMs: 0,
          pauseStartedAt: "",
          notes: [{ at: new Date().toISOString(), by, text: "Request logged." }],
          invoiceId: "",
          creditInvoiceId: "",
        };
        set({ tickets: [ticket, ...get().tickets] });
        return null;
      },
      setTicketStatus: (id, status, extra) => {
        const ticket = get().tickets.find((row) => row.id === id);
        if (!ticket) return "That request was not found.";
        const now = new Date().toISOString();
        const rule = SLA[ticket.priority];
        let pauseMs = ticket.pauseMs;
        let pauseStartedAt = ticket.pauseStartedAt;
        if (ticket.status === "waiting" && status !== "waiting" && pauseStartedAt) {
          pauseMs += clockMinutes(pauseStartedAt, now, rule.calendar);
          pauseStartedAt = "";
        }
        if (status === "waiting" && !pauseStartedAt) pauseStartedAt = now;
        const acknowledgedAt = ticket.acknowledgedAt || (status !== "open" ? now : "");
        const restoredAt = ticket.restoredAt || (status === "restored" || status === "closed" ? now : "");
        set({
          tickets: get().tickets.map((row) => (row.id === id
            ? { ...row, status, waitingOn: status === "waiting" ? (extra?.waitingOn || row.waitingOn || "client") : "", assignee: extra?.assignee ?? row.assignee, pauseMs, pauseStartedAt, acknowledgedAt, restoredAt }
            : row)),
        });
        return null;
      },
      addTicketNote: (id, by, text) => {
        if (!text.trim()) return;
        const note = { at: new Date().toISOString(), by, text: text.trim() };
        set({ tickets: get().tickets.map((row) => (row.id === id ? { ...row, notes: [...row.notes, note] } : row)) });
      },
      billTicket: (id, date, amount) => {
        const ticket = get().tickets.find((row) => row.id === id);
        const party = ticket && get().parties.find((row) => row.id === ticket.partyId);
        if (!ticket || !party) return "That request was not found.";
        if (ticket.inside) return "This request is inside the retainer. It is not invoiced on its own.";
        if (ticket.invoiceId) return "This request is already invoiced.";
        if (!(amount > 0)) return "Enter the amount to invoice.";
        const err = get().postInvoice({
          number: "",
          date,
          dueDate: plusDays(date, 14),
          orderNumber: ticket.number,
          title: "Invoice",
          subheading: "Work outside the retainer",
          customer: party.name,
          customerEmail: party.email,
          customerPhone: party.phone,
          customerAddress: party.address,
          customerTin: party.tin,
          notes: ticket.title,
          footer: "",
          discount: 0,
          lines: [{ id: uid("ln"), item: ticket.title, description: ticket.detail || "Outside the retainer", quantity: 1, price: Math.round(amount), category: "Service" }],
          vatClass: "standard",
          attachmentName: "",
          attachmentData: "",
        });
        if (err) return err;
        const invoice = get().invoices[0];
        set({ tickets: get().tickets.map((row) => (row.id === id ? { ...row, invoiceId: invoice?.id ?? "billed" } : row)) });
        return null;
      },
      creditTicket: (id, date, percent) => {
        const ticket = get().tickets.find((row) => row.id === id);
        const retainer = ticket && get().retainers.find((row) => row.id === ticket.retainerId);
        const party = retainer && get().parties.find((row) => row.id === retainer.partyId);
        if (!ticket || !retainer || !party) return "That request was not found.";
        if (ticket.creditInvoiceId) return "A credit has already been issued for this request.";
        const share = Math.min(100, Math.max(1, Math.round(percent)));
        const net = Math.round(retainer.fee * share / 100);
        if (!(net > 0)) return "The retainer fee is zero, so there is nothing to credit.";
        const vat = Math.round(net * VAT_RATE);
        const number = nextDeskNumber("CN", get().invoices.map((row) => row.number));
        const err = get().postJournal({
          date,
          ref: number,
          narration: `SLA credit ${share}% — ${party.name} — ${ticket.number}`,
          source: "credit",
          cashFlow: "none",
          lines: [
            { account: "4000", debit: net, credit: 0 },
            { account: "2100", debit: vat, credit: 0 },
            { account: "1100", debit: 0, credit: net + vat },
          ],
        });
        if (err) return err;
        const doc: InvoiceDoc = {
          id: uid("inv"),
          number,
          date,
          dueDate: date,
          orderNumber: ticket.number,
          title: "Credit note",
          subheading: "SLA credit",
          customer: party.name,
          customerEmail: party.email,
          customerPhone: party.phone,
          customerAddress: party.address,
          customerTin: party.tin,
          description: `SLA credit on ${ticket.number}`,
          notes: `${share}% of the ${retainer.cycle} retainer fee, because a service target was missed.`,
          footer: "",
          category: "Service",
          discount: 0,
          lines: [{ id: uid("ln"), item: "SLA credit", description: ticket.title, quantity: 1, price: -net, category: "Service" }],
          net: -net,
          vat: -vat,
          vatClass: "standard",
          attachmentName: "",
          attachmentData: "",
        };
        set({
          invoices: [doc, ...get().invoices],
          tickets: get().tickets.map((row) => (row.id === id ? { ...row, creditInvoiceId: doc.id } : row)),
        });
        return null;
      },
      addJob: ({ partyId, title, detail, site, by }) => {
        if (!partyId) return "Choose the client.";
        if (!title.trim()) return "Say what the job is.";
        const job: Job = {
          id: uid("job"),
          number: nextDeskNumber("JOB", get().jobs.map((row) => row.number)),
          partyId,
          title: title.trim(),
          detail: detail.trim(),
          site: site.trim(),
          status: "requested",
          lines: [],
          assignee: "",
          openedAt: new Date().toISOString(),
          scheduledFor: "",
          notes: [{ at: new Date().toISOString(), by, text: "Job requested." }],
          invoiceId: "",
        };
        set({ jobs: [job, ...get().jobs] });
        return null;
      },
      setJobStatus: (id, status, scheduledFor) => {
        set({
          jobs: get().jobs.map((row) => (row.id === id ? { ...row, status: row.invoiceId ? row.status : status, scheduledFor: scheduledFor ?? row.scheduledFor } : row)),
        });
      },
      saveJobLines: (id, lines) => {
        set({
          jobs: get().jobs.map((row) => (row.id === id && !row.invoiceId ? { ...row, lines: lines.filter((line) => line.description.trim() && line.quantity > 0) } : row)),
        });
      },
      addJobNote: (id, by, text) => {
        if (!text.trim()) return;
        const note = { at: new Date().toISOString(), by, text: text.trim() };
        set({ jobs: get().jobs.map((row) => (row.id === id ? { ...row, notes: [...row.notes, note] } : row)) });
      },
      invoiceJob: (id, date) => {
        const job = get().jobs.find((row) => row.id === id);
        const party = job && get().parties.find((row) => row.id === job.partyId);
        if (!job || !party) return "That job was not found.";
        if (job.invoiceId) return "This job is already invoiced.";
        if (!job.lines.length) return "Add the quotation before invoicing.";
        let serviceNet = 0;
        let goodsNet = 0;
        let vat = 0;
        let cost = 0;
        for (const line of job.lines) {
          const amount = Math.round(line.quantity * line.price);
          if (!(amount > 0)) return "Each line needs a price.";
          if (line.itemId) {
            const item = get().items.find((row) => row.id === line.itemId);
            if (!item) return "A quoted part is no longer in inventory.";
            if (item.quantity < line.quantity) return `Not enough ${item.name} in stock.`;
            goodsNet += amount;
            cost += Math.round(line.quantity * item.cost);
            if (item.vatClass === "standard") vat += Math.round(amount * VAT_RATE);
          } else {
            serviceNet += amount;
            vat += Math.round(amount * VAT_RATE);
          }
        }
        const number = nextDeskNumber("INV", get().invoices.map((row) => row.number));
        const journal: JournalLine[] = [{ account: "1100", debit: serviceNet + goodsNet + vat, credit: 0 }];
        if (serviceNet) journal.push({ account: "4000", debit: 0, credit: serviceNet });
        if (goodsNet) journal.push({ account: "4100", debit: 0, credit: goodsNet });
        if (vat) journal.push({ account: "2100", debit: 0, credit: vat });
        if (cost) {
          journal.push({ account: "5300", debit: cost, credit: 0 });
          journal.push({ account: "1200", debit: 0, credit: cost });
        }
        const err = get().postJournal({
          date,
          ref: number,
          narration: `${party.name} — ${job.title}`,
          source: "invoice",
          cashFlow: "none",
          lines: journal,
        });
        if (err) return err;
        const doc: InvoiceDoc = {
          id: uid("inv"),
          number,
          date,
          dueDate: plusDays(date, 14),
          orderNumber: job.number,
          title: "Invoice",
          subheading: job.site ? `Job at ${job.site}` : "Job",
          customer: party.name,
          customerEmail: party.email,
          customerPhone: party.phone,
          customerAddress: party.address,
          customerTin: party.tin,
          description: job.title,
          notes: job.detail,
          footer: "",
          category: goodsNet && serviceNet ? "Sale, Service" : goodsNet ? "Sale" : "Service",
          discount: 0,
          lines: job.lines.map((line) => ({
            id: line.id || uid("ln"),
            item: line.description,
            description: line.itemId ? "Part supplied and installed" : "Service",
            quantity: line.quantity,
            price: Math.round(line.price),
            category: line.itemId ? "Sale" as const : "Service" as const,
          })),
          net: serviceNet + goodsNet,
          vat,
          vatClass: "standard",
          attachmentName: "",
          attachmentData: "",
        };
        set({
          invoices: [doc, ...get().invoices],
          jobs: get().jobs.map((row) => (row.id === id ? { ...row, status: "invoiced", invoiceId: doc.id } : row)),
          items: get().items.map((item) => {
            const taken = job.lines.filter((line) => line.itemId === item.id).reduce((sum, line) => sum + line.quantity, 0);
            return taken ? { ...item, quantity: item.quantity - taken } : item;
          }),
        });
        return null;
      },
      reset: () => set({ ...seedBooks(), sessionUserId: get().sessionUserId, sessionClientId: get().sessionClientId }),
    }),
    {
      name: "firstlight-books-v2",
      merge: (persisted, current) => mergeBooks(persisted, current) as typeof current,
    },
  ),
);

export function replaceBooks(saved: Partial<BooksState>) {
  applyingHosted = true;
  useBooks.setState((current) => ({ ...current, ...mergeBooks(saved, current) }));
  applyingHosted = false;
}
