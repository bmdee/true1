import type { Job, Retainer, Ticket } from "@/lib/desk";

export type Role =
  | "administrator"
  | "accountant"
  | "bookkeeper"
  | "payroll"
  | "employee"
  | "viewer";

export type AccountType = "asset" | "liability" | "equity" | "income" | "expense";
export type VatClass = "standard" | "zero" | "exempt" | "exclusive";
export type CashFlow = "operating" | "investing" | "financing" | "none";

export interface StaffUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  active: boolean;
  password: string;
}

export interface Account {
  code: string;
  name: string;
  type: AccountType;
}

export interface BankAccount {
  id: string;
  name: string;
  bankName: string;
  number: string;
  accountCode: string;
  kind: "bank" | "cash";
  clearedKeys: string[];
  statementDate: string;
  statementBalance: number;
}

export interface JournalLine {
  account: string;
  debit: number;
  credit: number;
}

export interface Journal {
  id: string;
  date: string;
  ref: string;
  narration: string;
  source: string;
  cashFlow: CashFlow;
  lines: JournalLine[];
}

export interface Party {
  id: string;
  name: string;
  kind: "customer" | "vendor";
  tin: string;
  phone: string;
  email: string;
  address: string;
  smallCompany: boolean;
}

export interface Asset {
  id: string;
  name: string;
  category: string;
  cost: number;
  acquired: string;
  lifeYears: number;
  residual: number;
}

export interface Claim {
  id: string;
  employeeId: string;
  date: string;
  description: string;
  amount: number;
  status: "submitted" | "approved" | "rejected" | "paid";
  receiptName: string;
  receiptData: string;
  creditAccount: string;
}

export type Sex = "female" | "male";
export type EmploymentType = "permanent" | "contract" | "intern";
export type EmploymentStatus = "active" | "exited";
export type PayFrequency = "monthly" | "weekly" | "biweekly";
export type SalaryChange = "initial" | "upgrade" | "downgrade";

export interface Allowance {
  id: string;
  name: string;
  amount: number;
}

export interface SalaryRecord {
  id: string;
  effectiveDate: string;
  basic: number;
  allowances: Allowance[];
  frequency: PayFrequency;
  change: SalaryChange;
  note: string;
}

export interface AssignmentRecord {
  id: string;
  effectiveDate: string;
  department: string;
  roleTitle: string;
  employmentType: EmploymentType;
  note: string;
}

export interface StaffLoan {
  id: string;
  date: string;
  description: string;
  principal: number;
  balance: number;
}

export interface SalaryAdvance {
  id: string;
  date: string;
  amount: number;
  balance: number;
  note: string;
}

export interface Employee {
  id: string;
  employeeNo: string;
  surname: string;
  firstName: string;
  middleName: string;
  sex: Sex | "";
  dateOfBirth: string;
  phone: string;
  email: string;
  address: string;
  state: string;
  tin: string;
  hireDate: string;
  department: string;
  roleTitle: string;
  employmentType: EmploymentType;
  status: EmploymentStatus;
  exitDate: string;
  basic: number;
  allowances: Allowance[];
  payFrequency: PayFrequency;
  salaryEffective: string;
  monthlyGross: number;
  bankName: string;
  accountName: string;
  accountNumber: string;
  pfa: string;
  rsaPin: string;
  healthInsurance: string;
  pensionEnrolled: boolean;
  annualRent: number;
  rentEvidenceName: string;
  rentEvidenceData: string;
  loans: StaffLoan[];
  advances: SalaryAdvance[];
  salaryHistory: SalaryRecord[];
  assignmentHistory: AssignmentRecord[];
}

export type EmployeeDraft = Omit<Employee, "id" | "employeeNo" | "monthlyGross" | "salaryHistory" | "assignmentHistory">;

export function allowanceTotal(allowances: Allowance[]) {
  return allowances.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
}

export function monthlyFromPay(basic: number, allowances: number, frequency: PayFrequency) {
  const gross = Math.round(basic) + Math.round(allowances);
  if (frequency === "weekly") return Math.round((gross * 52) / 12);
  if (frequency === "biweekly") return Math.round((gross * 26) / 12);
  return gross;
}

export function employeeDisplayName(employee: { surname?: string; firstName?: string; middleName?: string; name?: string }) {
  const parts = [employee.surname, employee.firstName, employee.middleName].map((part) => part?.trim() ?? "").filter(Boolean);
  if (parts.length) return parts.join(" ");
  return employee.name?.trim() || "Unnamed";
}

export function normalizeEmployee(raw: Partial<Employee> & { name?: string; monthlyGross?: number }): Employee {
  const allowances = (raw.allowances ?? []).map((item) => ({
    id: item.id || uid("alw"),
    name: item.name || "Allowance",
    amount: Number(item.amount) || 0,
  }));
  const basic = Number(raw.basic ?? raw.monthlyGross ?? 0);
  const payFrequency = raw.payFrequency ?? "monthly";
  return {
    id: raw.id ?? "",
    employeeNo: raw.employeeNo || "",
    surname: raw.surname ?? raw.name ?? "",
    firstName: raw.firstName ?? "",
    middleName: raw.middleName ?? "",
    sex: raw.sex === "female" || raw.sex === "male" ? raw.sex : "",
    dateOfBirth: raw.dateOfBirth ?? "",
    phone: raw.phone ?? "",
    email: raw.email ?? "",
    address: raw.address ?? "",
    state: raw.state ?? "",
    tin: raw.tin ?? "",
    hireDate: raw.hireDate ?? "",
    department: raw.department ?? "",
    roleTitle: raw.roleTitle ?? "",
    employmentType: raw.employmentType ?? "permanent",
    status: raw.status === "exited" ? "exited" : "active",
    exitDate: raw.exitDate ?? "",
    basic,
    allowances,
    payFrequency,
    salaryEffective: raw.salaryEffective ?? raw.hireDate ?? "",
    monthlyGross: monthlyFromPay(basic, allowanceTotal(allowances), payFrequency),
    bankName: raw.bankName ?? "",
    accountName: raw.accountName ?? "",
    accountNumber: raw.accountNumber ?? "",
    pfa: raw.pfa ?? "",
    rsaPin: raw.rsaPin ?? "",
    healthInsurance: raw.healthInsurance ?? "",
    pensionEnrolled: raw.pensionEnrolled ?? Boolean(raw.pfa || raw.rsaPin),
    annualRent: Number(raw.annualRent) || 0,
    rentEvidenceName: raw.rentEvidenceName ?? "",
    rentEvidenceData: raw.rentEvidenceData ?? "",
    loans: raw.loans ?? [],
    advances: raw.advances ?? [],
    salaryHistory: raw.salaryHistory ?? [],
    assignmentHistory: raw.assignmentHistory ?? [],
  };
}

export function withEmployeeNumbers(employees: Employee[]) {
  let max = employees.reduce((highest, employee) => {
    const match = /^EMP-(\d+)$/.exec(employee.employeeNo || "");
    return match ? Math.max(highest, Number(match[1])) : highest;
  }, 0);
  return employees.map((employee) => {
    if (/^EMP-\d+$/.test(employee.employeeNo)) return employee;
    max += 1;
    return { ...employee, employeeNo: `EMP-${String(max).padStart(4, "0")}` };
  });
}

export function nextEmployeeNo(employees: Employee[]) {
  const next = employees.reduce((max, employee) => {
    const match = /^EMP-(\d+)$/.exec(employee.employeeNo || "");
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0) + 1;
  return `EMP-${String(next).padStart(4, "0")}`;
}

export function validateEmployee(draft: Pick<EmployeeDraft, "surname" | "firstName" | "status" | "exitDate" | "accountNumber" | "basic">) {
  if (!draft.surname.trim() || !draft.firstName.trim()) return "Surname and first name are required.";
  if (draft.status === "exited" && !draft.exitDate) return "Enter the exit date.";
  if (draft.accountNumber.trim() && !/^\d{10}$/.test(draft.accountNumber.trim())) return "Account number must be 10 digits.";
  if (draft.basic < 0) return "Basic salary cannot be negative.";
  return null;
}

export function emptyEmployeeDraft(): EmployeeDraft {
  return {
    surname: "",
    firstName: "",
    middleName: "",
    sex: "",
    dateOfBirth: "",
    phone: "",
    email: "",
    address: "",
    state: "",
    tin: "",
    hireDate: new Date().toISOString().slice(0, 10),
    department: "",
    roleTitle: "",
    employmentType: "permanent",
    status: "active",
    exitDate: "",
    basic: 0,
    allowances: [],
    payFrequency: "monthly",
    salaryEffective: new Date().toISOString().slice(0, 10),
    bankName: "",
    accountName: "",
    accountNumber: "",
    pfa: "",
    rsaPin: "",
    healthInsurance: "",
    pensionEnrolled: false,
    annualRent: 0,
    rentEvidenceName: "",
    rentEvidenceData: "",
    loans: [],
    advances: [],
  };
}

export interface InvoiceLine {
  id: string;
  item: string;
  description: string;
  quantity: number;
  price: number;
  category: "Sale" | "Service" | "Deposit";
}

export interface InvoiceDoc {
  id: string;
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
  description: string;
  notes: string;
  footer: string;
  category: string;
  discount: number;
  lines: InvoiceLine[];
  net: number;
  vat: number;
  vatClass: VatClass;
  attachmentName: string;
  attachmentData: string;
}

export interface StockItem {
  id: string;
  sku: string;
  name: string;
  unit: string;
  cost: number;
  price: number;
  quantity: number;
  reorder: number;
  vatClass: VatClass;
  warranty: string;
}

export interface PosLine {
  itemId: string;
  name: string;
  quantity: number;
  price: number;
  cost: number;
  vatClass: VatClass;
  serial: string;
  warranty: string;
}

export interface PosSale {
  id: string;
  number: string;
  date: string;
  customer: string;
  customerId: string;
  customerPhone: string;
  customerEmail: string;
  customerAddress: string;
  payAccount: string;
  payName: string;
  lines: PosLine[];
  net: number;
  vat: number;
  cost: number;
  vatExclusive: boolean;
}

export interface Note {
  id: string;
  title: string;
  body: string;
}

export interface BooksState {
  users: StaffUser[];
  sessionUserId: string | null;
  sessionClientId: string | null;
  accounts: Account[];
  banks: BankAccount[];
  journals: Journal[];
  invoices: InvoiceDoc[];
  parties: Party[];
  assets: Asset[];
  claims: Claim[];
  employees: Employee[];
  notes: Note[];
  items: StockItem[];
  posSales: PosSale[];
  retainers: Retainer[];
  tickets: Ticket[];
  jobs: Job[];
  asOf: string;
  company: CompanyProfile;
  privileges: PrivilegeMap;
  posPrivilegeSplit: boolean;
  deskPrivilegeReady: boolean;
  /** Bumped when entered figures are wiped. Older copies are emptied once. */
  booksEpoch: string;
}

export const MODULES = [
  { id: "sales", label: "Sales and invoices", detail: "Customers, invoices and what they still owe" },
  { id: "purchases", label: "Purchases", detail: "Supplier bills and what the business owes" },
  { id: "banking", label: "Banking and cash", detail: "Bank accounts, cash and reconciliation" },
  { id: "ledger", label: "Ledger", detail: "Journals, the trial balance and the chart of accounts" },
  { id: "assets", label: "Fixed assets", detail: "The asset register and depreciation" },
  { id: "claims", label: "Expense claims", detail: "Staff expenses, receipts and approval" },
  { id: "payroll", label: "Payroll", detail: "Employees, PAYE and pension" },
  { id: "tax", label: "Nigeria tax", detail: "VAT, withholding tax and the rules from 1 January 2027" },
  { id: "reports", label: "Reports", detail: "Financial statements and the other reports" },
  { id: "notes", label: "Notes to the accounts", detail: "Accounting policies and notes" },
  { id: "inventory", label: "Inventory and point of sale", detail: "Stock, the till, and the stock reports" },
  { id: "serviceDesk", label: "Service desk", detail: "Retainers, support requests and jobs" },
] as const;

export type ModuleId = (typeof MODULES)[number]["id"];
export type CompanyModules = Record<ModuleId, boolean>;

export function defaultModules(inventory = false): CompanyModules {
  return {
    sales: true,
    purchases: true,
    banking: true,
    ledger: true,
    assets: true,
    claims: true,
    payroll: true,
    tax: true,
    reports: true,
    notes: true,
    inventory,
    serviceDesk: false,
  };
}

export function modulesOf(company: Partial<CompanyProfile> | null | undefined): CompanyModules {
  return { ...defaultModules(Boolean(company?.stockItems)), ...(company?.modules ?? {}) };
}

export interface CompanyProfile {
  name: string;
  tradingName: string;
  address: string;
  city: string;
  state: string;
  country: string;
  phone: string;
  email: string;
  website: string;
  tin: string;
  rcNumber: string;
  vatTin: string;
  yearStartMonth: number;
  smallCompany: boolean;
  turnoverCeiling: number;
  assetCeiling: number;
  currency: "NGN";
  headingFont: string;
  bodyFont: string;
  accent: string;
  accentSoft: string;
  accentLink: string;
  lineColor: string;
  logoDataUrl: string;
  stockItems: boolean;
  modules: CompanyModules;
}

export const DEFAULT_COMPANY: CompanyProfile = {
  name: "Firstlight Systems & Solutions",
  tradingName: "Firstlight",
  address: "14 Adeniyi Jones Avenue",
  city: "Ikeja",
  state: "Lagos",
  country: "Nigeria",
  phone: "+234 1 700 4410",
  email: "accounts@firstlight.ng",
  website: "www.firstlight.ng",
  tin: "23881122-0001",
  rcNumber: "RC 1844201",
  vatTin: "23881122-0001",
  yearStartMonth: 1,
  smallCompany: true,
  turnoverCeiling: 100_000_000,
  assetCeiling: 250_000_000,
  currency: "NGN",
  headingFont: "Bebas Neue",
  bodyFont: "Montserrat",
  accent: "#457a00",
  accentSoft: "#00ab6d",
  accentLink: "#0927eb",
  lineColor: "#dfdfdf",
  logoDataUrl: "",
  stockItems: false,
  modules: defaultModules(false),
};

/** Seed identity. Live books read the profile stored with the ledger. */
export const COMPANY = DEFAULT_COMPANY;

export const VAT_RATE = 0.075;
export const WHT_CUTOVER = "2027-01-01";

export const PRIVILEGES = [
  { id: "journal", label: "Post journals" },
  { id: "sales", label: "Sales and invoices" },
  { id: "purchases", label: "Supplier bills" },
  { id: "banking", label: "Banking and cash" },
  { id: "assets", label: "Fixed assets" },
  { id: "claims-submit", label: "Submit expenses" },
  { id: "claims-approve", label: "Approve expenses" },
  { id: "payroll-view", label: "View payroll" },
  { id: "payroll-edit", label: "Edit employees" },
  { id: "payroll-run", label: "Run payroll" },
  { id: "tax", label: "Tax tools" },
  { id: "notes", label: "Notes to the accounts" },
  { id: "reports", label: "Financial statements" },
  { id: "inventory", label: "Inventory" },
  { id: "pos", label: "Point of sale" },
  { id: "desk", label: "Service desk" },
] as const;

export type PrivilegeId = (typeof PRIVILEGES)[number]["id"];
export type PrivilegeMap = Record<Role, PrivilegeId[]>;

const ROLES: Role[] = ["administrator", "accountant", "bookkeeper", "payroll", "employee", "viewer"];

export function defaultPrivileges(): PrivilegeMap {
  const allow = (...roles: Role[]) => roles;
  const rows: Record<PrivilegeId, Role[]> = {
    journal: allow("administrator", "accountant"),
    sales: allow("administrator", "accountant", "bookkeeper"),
    purchases: allow("administrator", "accountant", "bookkeeper"),
    banking: allow("administrator", "accountant", "bookkeeper"),
    assets: allow("administrator", "accountant"),
    "claims-approve": allow("administrator", "accountant"),
    "claims-submit": allow("administrator", "accountant", "bookkeeper", "payroll", "employee"),
    "payroll-edit": allow("administrator", "payroll"),
    "payroll-run": allow("administrator", "payroll"),
    "payroll-view": allow("administrator", "accountant", "payroll", "employee"),
    tax: allow("administrator", "accountant"),
    notes: allow("administrator", "accountant"),
    reports: allow("administrator", "accountant", "bookkeeper", "payroll", "viewer"),
    inventory: allow("administrator", "accountant", "bookkeeper"),
    pos: allow("administrator", "accountant", "bookkeeper"),
    desk: allow("administrator", "accountant", "bookkeeper"),
  };
  const map = Object.fromEntries(ROLES.map((role) => [role, [] as PrivilegeId[]])) as PrivilegeMap;
  for (const item of PRIVILEGES) {
    for (const role of rows[item.id]) map[role].push(item.id);
  }
  return map;
}

let livePrivileges = defaultPrivileges();

export function installPrivileges(map: PrivilegeMap | undefined) {
  livePrivileges = normalizePrivileges(map);
}

export function normalizePrivileges(saved?: Partial<PrivilegeMap> | null, grantPos = false, grantDesk = false): PrivilegeMap {
  const next = defaultPrivileges();
  const known = new Set<string>(PRIVILEGES.map((item) => item.id));
  if (!saved) return next;
  for (const role of ROLES) {
    if (role === "administrator") continue;
    const list = saved[role];
    if (!Array.isArray(list)) continue;
    const kept = list.filter((id): id is PrivilegeId => known.has(id));
    if (grantPos && kept.includes("inventory") && !kept.includes("pos")) kept.push("pos");
    if (grantDesk && (role === "accountant" || role === "bookkeeper") && !kept.includes("desk")) kept.push("desk");
    next[role] = kept;
  }
  return next;
}

export const ROLE_LABEL: Record<Role, string> = {
  administrator: "Administrator",
  accountant: "Accountant",
  bookkeeper: "Bookkeeper",
  payroll: "Payroll officer",
  employee: "Employee",
  viewer: "Viewer",
};

export function whtMonthlyThreshold(date: string): number {
  return date >= WHT_CUTOVER ? 8_000_000 : 2_000_000;
}

/** Working PAYE model aligned to the Nigeria Tax Act structure: first ₦800,000 at 0%, top rate 25% above ₦50m. Confirm against the gazette before filing. */
export function annualPaye(chargeableAnnual: number): number {
  const edges = [800_000, 3_000_000, 12_000_000, 25_000_000, 50_000_000, Number.POSITIVE_INFINITY];
  const rates = [0, 0.15, 0.18, 0.21, 0.23, 0.25];
  let left = Math.max(0, chargeableAnnual);
  let cursor = 0;
  let tax = 0;
  for (let i = 0; i < edges.length && left > 0; i++) {
    const cap = edges[i] === Number.POSITIVE_INFINITY ? left : edges[i] - cursor;
    const slice = Math.min(left, cap);
    tax += slice * rates[i];
    left -= slice;
    cursor = edges[i];
  }
  return Math.round(tax);
}

export function payrollSplit(monthlyGross: number, pensionEnrolled = false) {
  const pensionEe = pensionEnrolled ? Math.round(monthlyGross * 0.08) : 0;
  const pensionEr = pensionEnrolled ? Math.round(monthlyGross * 0.1) : 0;
  const chargeableAnnual = (monthlyGross - pensionEe) * 12;
  const paye = Math.round(annualPaye(chargeableAnnual) / 12);
  const net = monthlyGross - pensionEe - paye;
  return { pensionEe, pensionEr, paye, net, chargeableAnnual };
}

export function naira(n: number): string {
  const sign = n < 0 ? "-" : "";
  const v = Math.abs(Math.round(n));
  return `${sign}₦${v.toLocaleString("en-NG")}`;
}

export function can(role: Role, action: string): boolean {
  if (action === "settings" || action === "users") return role === "administrator";
  return livePrivileges[role]?.includes(action as PrivilegeId) ?? false;
}

const ACCOUNTS: Account[] = [
  { code: "1000", name: "Cash at bank — NGN", type: "asset" },
  { code: "1020", name: "Cash in hand", type: "asset" },
  { code: "1100", name: "Trade receivables", type: "asset" },
  { code: "1200", name: "Inventory", type: "asset" },
  { code: "1500", name: "Property, plant & equipment", type: "asset" },
  { code: "1510", name: "Accumulated depreciation", type: "asset" },
  { code: "2000", name: "Trade payables", type: "liability" },
  { code: "2100", name: "VAT control", type: "liability" },
  { code: "2110", name: "WHT payable", type: "liability" },
  { code: "2200", name: "PAYE payable", type: "liability" },
  { code: "2300", name: "Pension payable", type: "liability" },
  { code: "3000", name: "Share capital", type: "equity" },
  { code: "3100", name: "Retained earnings", type: "equity" },
  { code: "3200", name: "Opening balances", type: "equity" },
  { code: "4000", name: "Revenue — services", type: "income" },
  { code: "4100", name: "Revenue — goods", type: "income" },
  { code: "5000", name: "Operating expenses", type: "expense" },
  { code: "5100", name: "Depreciation", type: "expense" },
  { code: "5200", name: "Staff costs", type: "expense" },
  { code: "5300", name: "Cost of sales", type: "expense" },
];

const SAMPLE_EMAILS = new Set([
  "amaka@firstlight.ng",
  "tunde@firstlight.ng",
  "ngozi@firstlight.ng",
  "ibrahim@firstlight.ng",
  "adaeze@firstlight.ng",
  "audit@firstlight.ng",
]);

const SAMPLE_NOTE_IDS = new Set(["n1", "n2", "n3", "n4"]);

/** Copies from before this date are emptied once, including invoices and retainers. */
export const BOOKS_EPOCH = "2027-01-01-empty";

export function booksNeedEmptying(saved: Partial<BooksState> | null | undefined) {
  return saved?.booksEpoch !== BOOKS_EPOCH;
}

/** Blank ledger. The signed-in owner stays so the same account can start again. */
export function emptyEnteredBooks(previous: Partial<BooksState> | null | undefined): BooksState {
  const next = seedBooks();
  const owner = previous?.users?.find(
    (user) => user.id === previous.sessionUserId && user.email && !SAMPLE_EMAILS.has(user.email.trim().toLowerCase()),
  );
  return {
    ...next,
    booksEpoch: BOOKS_EPOCH,
    users: owner ? [owner] : [],
    sessionUserId: owner?.id ?? null,
    sessionClientId: null,
  };
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

/** Identity fields left blank so a real business is typed in, not the demo company. */
export function blankCompany(): CompanyProfile {
  return {
    ...DEFAULT_COMPANY,
    name: "",
    tradingName: "",
    address: "",
    city: "",
    state: "",
    phone: "",
    email: "",
    website: "",
    tin: "",
    rcNumber: "",
    vatTin: "",
  };
}

export function isSampleCompany(company: Partial<CompanyProfile> | null | undefined) {
  if (!company) return false;
  return company.name === DEFAULT_COMPANY.name && (company.tin === DEFAULT_COMPANY.tin || company.email === DEFAULT_COMPANY.email);
}

export function containsSample(saved: Partial<BooksState> | null | undefined) {
  if (!saved) return false;
  if (isSampleCompany(saved.company)) return true;
  if (saved.users?.some((user) => SAMPLE_EMAILS.has(user.email.trim().toLowerCase()))) return true;
  if (saved.notes?.some((note) => SAMPLE_NOTE_IDS.has(note.id))) return true;
  return false;
}

/** Drop the fictional staff, notes and company. Posted figures and real names stay. */
export function stripSample(state: BooksState): BooksState {
  const users = state.users.filter((user) => !SAMPLE_EMAILS.has(user.email.trim().toLowerCase()));
  const notes = state.notes.filter((note) => !SAMPLE_NOTE_IDS.has(note.id));
  const company = isSampleCompany(state.company) ? blankCompany() : state.company;
  const idle = state.journals.length === 0 && state.invoices.length === 0 && state.parties.length === 0;
  const sessionUserId = users.some((user) => user.id === state.sessionUserId) ? state.sessionUserId : null;
  return {
    ...state,
    users,
    notes,
    company,
    sessionUserId,
    asOf: idle && state.asOf === "2026-12-23" ? todayISO() : state.asOf,
  };
}

export function seedBooks(): BooksState {
  const today = todayISO();
  return {
    sessionUserId: null,
    sessionClientId: null,
    asOf: today,
    company: blankCompany(),
    privileges: defaultPrivileges(),
    posPrivilegeSplit: true,
    deskPrivilegeReady: true,
    users: [],
    accounts: ACCOUNTS,
    banks: [
      {
        id: "b-cash",
        name: "Cash in hand",
        bankName: "Cash",
        number: "",
        accountCode: "1020",
        kind: "cash",
        clearedKeys: [],
        statementDate: today,
        statementBalance: 0,
      },
    ],
    parties: [],
    employees: [],
    assets: [],
    claims: [],
    invoices: [],
    items: [],
    posSales: [],
    retainers: [],
    tickets: [],
    jobs: [],
    notes: [],
    journals: [],
    booksEpoch: BOOKS_EPOCH,
  };
}

export function normalBalance(type: AccountType, debit: number, credit: number): number {
  if (type === "asset" || type === "expense") return debit - credit;
  return credit - debit;
}

export function linesTo(journals: Journal[], asOf: string): Journal[] {
  return journals.filter((jnl) => jnl.date <= asOf);
}

export function accountTotals(journals: Journal[], accounts: Account[], asOf: string) {
  const map = new Map<string, { debit: number; credit: number }>();
  for (const a of accounts) map.set(a.code, { debit: 0, credit: 0 });
  for (const jnl of linesTo(journals, asOf)) {
    for (const line of jnl.lines) {
      const slot = map.get(line.account);
      if (!slot) continue;
      slot.debit += line.debit;
      slot.credit += line.credit;
    }
  }
  return accounts.map((a) => {
    const t = map.get(a.code)!;
    return { ...a, debit: t.debit, credit: t.credit, balance: normalBalance(a.type, t.debit, t.credit) };
  });
}

export function sumType(rows: ReturnType<typeof accountTotals>, type: AccountType) {
  return rows.filter((r) => r.type === type).reduce((s, r) => s + r.balance, 0);
}

export function profit(rows: ReturnType<typeof accountTotals>) {
  return sumType(rows, "income") - sumType(rows, "expense");
}

export function assetDepreciation(asset: Asset, asOf: string): number {
  const start = new Date(asset.acquired + "T00:00:00");
  const end = new Date(asOf + "T00:00:00");
  if (end < start) return 0;
  const months =
    (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth()) + 1;
  const lifeMonths = asset.lifeYears * 12;
  const depreciable = Math.max(0, asset.cost - asset.residual);
  const monthly = depreciable / lifeMonths;
  return Math.round(Math.min(lifeMonths, months) * monthly);
}

export function balanced(lines: JournalLine[]): boolean {
  const d = lines.reduce((s, l) => s + l.debit, 0);
  const c = lines.reduce((s, l) => s + l.credit, 0);
  return Math.round(d) === Math.round(c) && d > 0;
}

export function uid(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}
