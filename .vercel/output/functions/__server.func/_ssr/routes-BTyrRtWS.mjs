import { o as __toESM } from "../_runtime.mjs";
import { Gt as require_react, d as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as Shield, c as Receipt, d as LayoutDashboard, f as Landmark, g as Banknote, h as Building2, i as Store, l as Package, m as FileText, n as Users, o as Settings, p as Headset, s as Scale, t as Wallet, u as LogOut } from "../_libs/lucide-react.mjs";
import { n as create, t as persist } from "../_libs/zustand.mjs";
import { i as signOut, t as authClient } from "./client-LM-FwMph.mjs";
import { a as hasGateSessionMarker } from "./server-v2Tm07Uv.mjs";
import { a as getServerFnById, i as TSS_SERVER_FUNCTION, r as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-Drgj7vUs.mjs";
import { t as HostLogin } from "./host-login-DkyhRygp.mjs";
// node_modules/.nitro/vite/services/ssr/assets/routes-BTyrRtWS.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function allowanceTotal(allowances) {
	return allowances.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
}
function monthlyFromPay(basic, allowances, frequency) {
	const gross = Math.round(basic) + Math.round(allowances);
	if (frequency === "weekly") return Math.round(gross * 52 / 12);
	if (frequency === "biweekly") return Math.round(gross * 26 / 12);
	return gross;
}
function employeeDisplayName(employee) {
	const parts = [
		employee.surname,
		employee.firstName,
		employee.middleName
	].map((part) => part?.trim() ?? "").filter(Boolean);
	if (parts.length) return parts.join(" ");
	return employee.name?.trim() || "Unnamed";
}
function normalizeEmployee(raw) {
	const allowances = (raw.allowances ?? []).map((item) => ({
		id: item.id || uid("alw"),
		name: item.name || "Allowance",
		amount: Number(item.amount) || 0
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
		annualRent: Number(raw.annualRent) || 0,
		rentEvidenceName: raw.rentEvidenceName ?? "",
		rentEvidenceData: raw.rentEvidenceData ?? "",
		loans: raw.loans ?? [],
		advances: raw.advances ?? [],
		salaryHistory: raw.salaryHistory ?? [],
		assignmentHistory: raw.assignmentHistory ?? []
	};
}
function withEmployeeNumbers(employees) {
	let max = employees.reduce((highest, employee) => {
		const match = /^EMP-(\d+)$/.exec(employee.employeeNo || "");
		return match ? Math.max(highest, Number(match[1])) : highest;
	}, 0);
	return employees.map((employee) => {
		if (/^EMP-\d+$/.test(employee.employeeNo)) return employee;
		max += 1;
		return {
			...employee,
			employeeNo: `EMP-${String(max).padStart(4, "0")}`
		};
	});
}
function nextEmployeeNo(employees) {
	const next = employees.reduce((max, employee) => {
		const match = /^EMP-(\d+)$/.exec(employee.employeeNo || "");
		return match ? Math.max(max, Number(match[1])) : max;
	}, 0) + 1;
	return `EMP-${String(next).padStart(4, "0")}`;
}
function validateEmployee(draft) {
	if (!draft.surname.trim() || !draft.firstName.trim()) return "Surname and first name are required.";
	if (draft.status === "exited" && !draft.exitDate) return "Enter the exit date.";
	if (draft.accountNumber.trim() && !/^\d{10}$/.test(draft.accountNumber.trim())) return "Account number must be 10 digits.";
	if (draft.basic < 0) return "Basic salary cannot be negative.";
	return null;
}
function emptyEmployeeDraft() {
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
		hireDate: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
		department: "",
		roleTitle: "",
		employmentType: "permanent",
		status: "active",
		exitDate: "",
		basic: 0,
		allowances: [],
		payFrequency: "monthly",
		salaryEffective: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
		bankName: "",
		accountName: "",
		accountNumber: "",
		pfa: "",
		rsaPin: "",
		healthInsurance: "",
		annualRent: 0,
		rentEvidenceName: "",
		rentEvidenceData: "",
		loans: [],
		advances: []
	};
}
var MODULES = [
	{
		id: "sales",
		label: "Sales and invoices",
		detail: "Customers, invoices and what they still owe"
	},
	{
		id: "purchases",
		label: "Purchases",
		detail: "Supplier bills and what the business owes"
	},
	{
		id: "banking",
		label: "Banking and cash",
		detail: "Bank accounts, cash and reconciliation"
	},
	{
		id: "ledger",
		label: "Ledger",
		detail: "Journals, the trial balance and the chart of accounts"
	},
	{
		id: "assets",
		label: "Fixed assets",
		detail: "The asset register and depreciation"
	},
	{
		id: "claims",
		label: "Expense claims",
		detail: "Staff expenses, receipts and approval"
	},
	{
		id: "payroll",
		label: "Payroll",
		detail: "Employees, PAYE and pension"
	},
	{
		id: "tax",
		label: "Nigeria tax",
		detail: "VAT, withholding tax and the rules from 1 January 2027"
	},
	{
		id: "reports",
		label: "Reports",
		detail: "Financial statements and the other reports"
	},
	{
		id: "notes",
		label: "Notes to the accounts",
		detail: "Accounting policies and notes"
	},
	{
		id: "inventory",
		label: "Inventory and point of sale",
		detail: "Stock, the till, and the stock reports"
	},
	{
		id: "serviceDesk",
		label: "Service desk",
		detail: "Retainers, support requests and jobs"
	}
];
function defaultModules(inventory = false) {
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
		serviceDesk: false
	};
}
function modulesOf(company) {
	return {
		...defaultModules(Boolean(company?.stockItems)),
		...company?.modules ?? {}
	};
}
var DEFAULT_COMPANY = {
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
	turnoverCeiling: 1e8,
	assetCeiling: 25e7,
	currency: "NGN",
	headingFont: "Bebas Neue",
	bodyFont: "Montserrat",
	accent: "#457a00",
	accentSoft: "#00ab6d",
	accentLink: "#0927eb",
	lineColor: "#dfdfdf",
	logoDataUrl: "",
	stockItems: false,
	modules: defaultModules(false)
};
/** Seed identity. Live books read the profile stored with the ledger. */
var COMPANY = DEFAULT_COMPANY;
var VAT_RATE = .075;
var PRIVILEGES = [
	{
		id: "journal",
		label: "Post journals"
	},
	{
		id: "sales",
		label: "Sales and invoices"
	},
	{
		id: "purchases",
		label: "Supplier bills"
	},
	{
		id: "banking",
		label: "Banking and cash"
	},
	{
		id: "assets",
		label: "Fixed assets"
	},
	{
		id: "claims-submit",
		label: "Submit expenses"
	},
	{
		id: "claims-approve",
		label: "Approve expenses"
	},
	{
		id: "payroll-view",
		label: "View payroll"
	},
	{
		id: "payroll-edit",
		label: "Edit employees"
	},
	{
		id: "payroll-run",
		label: "Run payroll"
	},
	{
		id: "tax",
		label: "Tax tools"
	},
	{
		id: "notes",
		label: "Notes to the accounts"
	},
	{
		id: "reports",
		label: "Financial statements"
	},
	{
		id: "inventory",
		label: "Inventory"
	},
	{
		id: "pos",
		label: "Point of sale"
	},
	{
		id: "desk",
		label: "Service desk"
	}
];
var ROLES = [
	"administrator",
	"accountant",
	"bookkeeper",
	"payroll",
	"employee",
	"viewer"
];
function defaultPrivileges() {
	const allow = (...roles) => roles;
	const rows = {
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
		desk: allow("administrator", "accountant", "bookkeeper")
	};
	const map = Object.fromEntries(ROLES.map((role) => [role, []]));
	for (const item of PRIVILEGES) for (const role of rows[item.id]) map[role].push(item.id);
	return map;
}
var livePrivileges = defaultPrivileges();
function installPrivileges(map) {
	livePrivileges = normalizePrivileges(map);
}
function normalizePrivileges(saved, grantPos = false, grantDesk = false) {
	const next = defaultPrivileges();
	const known = new Set(PRIVILEGES.map((item) => item.id));
	if (!saved) return next;
	for (const role of ROLES) {
		if (role === "administrator") continue;
		const list = saved[role];
		if (!Array.isArray(list)) continue;
		const kept = list.filter((id) => known.has(id));
		if (grantPos && kept.includes("inventory") && !kept.includes("pos")) kept.push("pos");
		if (grantDesk && (role === "accountant" || role === "bookkeeper") && !kept.includes("desk")) kept.push("desk");
		next[role] = kept;
	}
	return next;
}
var ROLE_LABEL = {
	administrator: "Administrator",
	accountant: "Accountant",
	bookkeeper: "Bookkeeper",
	payroll: "Payroll officer",
	employee: "Employee",
	viewer: "Viewer"
};
function whtMonthlyThreshold(date) {
	return date >= "2027-01-01" ? 8e6 : 2e6;
}
/** Working PAYE model aligned to the Nigeria Tax Act structure: first ₦800,000 at 0%, top rate 25% above ₦50m. Confirm against the gazette before filing. */
function annualPaye(chargeableAnnual) {
	const edges = [
		8e5,
		3e6,
		12e6,
		25e6,
		5e7,
		Number.POSITIVE_INFINITY
	];
	const rates = [
		0,
		.15,
		.18,
		.21,
		.23,
		.25
	];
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
function payrollSplit(monthlyGross) {
	const pensionEe = Math.round(monthlyGross * .08);
	const pensionEr = Math.round(monthlyGross * .1);
	const chargeableAnnual = (monthlyGross - pensionEe) * 12;
	const paye = Math.round(annualPaye(chargeableAnnual) / 12);
	return {
		pensionEe,
		pensionEr,
		paye,
		net: monthlyGross - pensionEe - paye,
		chargeableAnnual
	};
}
function naira(n) {
	return `${n < 0 ? "-" : ""}₦${Math.abs(Math.round(n)).toLocaleString("en-NG")}`;
}
function can(role, action) {
	if (action === "settings" || action === "users") return role === "administrator";
	return livePrivileges[role]?.includes(action) ?? false;
}
var ACCOUNTS = [
	{
		code: "1000",
		name: "Cash at bank — NGN",
		type: "asset"
	},
	{
		code: "1020",
		name: "Cash in hand",
		type: "asset"
	},
	{
		code: "1100",
		name: "Trade receivables",
		type: "asset"
	},
	{
		code: "1200",
		name: "Inventory",
		type: "asset"
	},
	{
		code: "1500",
		name: "Property, plant & equipment",
		type: "asset"
	},
	{
		code: "1510",
		name: "Accumulated depreciation",
		type: "asset"
	},
	{
		code: "2000",
		name: "Trade payables",
		type: "liability"
	},
	{
		code: "2100",
		name: "VAT control",
		type: "liability"
	},
	{
		code: "2110",
		name: "WHT payable",
		type: "liability"
	},
	{
		code: "2200",
		name: "PAYE payable",
		type: "liability"
	},
	{
		code: "2300",
		name: "Pension payable",
		type: "liability"
	},
	{
		code: "3000",
		name: "Share capital",
		type: "equity"
	},
	{
		code: "3100",
		name: "Retained earnings",
		type: "equity"
	},
	{
		code: "3200",
		name: "Opening balances",
		type: "equity"
	},
	{
		code: "4000",
		name: "Revenue — services",
		type: "income"
	},
	{
		code: "4100",
		name: "Revenue — goods",
		type: "income"
	},
	{
		code: "5000",
		name: "Operating expenses",
		type: "expense"
	},
	{
		code: "5100",
		name: "Depreciation",
		type: "expense"
	},
	{
		code: "5200",
		name: "Staff costs",
		type: "expense"
	},
	{
		code: "5300",
		name: "Cost of sales",
		type: "expense"
	}
];
function seedBooks() {
	return {
		sessionUserId: null,
		sessionClientId: null,
		asOf: "2026-12-23",
		company: { ...DEFAULT_COMPANY },
		privileges: defaultPrivileges(),
		posPrivilegeSplit: true,
		deskPrivilegeReady: true,
		users: [
			{
				id: "u-admin",
				name: "Amaka Okonkwo",
				email: "amaka@firstlight.ng",
				role: "administrator",
				active: true,
				password: "firstlight"
			},
			{
				id: "u-acc",
				name: "Tunde Bakare",
				email: "tunde@firstlight.ng",
				role: "accountant",
				active: true,
				password: "firstlight"
			},
			{
				id: "u-book",
				name: "Ngozi Eze",
				email: "ngozi@firstlight.ng",
				role: "bookkeeper",
				active: true,
				password: "firstlight"
			},
			{
				id: "u-pay",
				name: "Ibrahim Sule",
				email: "ibrahim@firstlight.ng",
				role: "payroll",
				active: true,
				password: "firstlight"
			},
			{
				id: "u-emp",
				name: "Adaeze Nwosu",
				email: "adaeze@firstlight.ng",
				role: "employee",
				active: true,
				password: "firstlight"
			},
			{
				id: "u-view",
				name: "External Auditor",
				email: "audit@firstlight.ng",
				role: "viewer",
				active: true,
				password: "firstlight"
			}
		],
		accounts: ACCOUNTS,
		banks: [{
			id: "b-cash",
			name: "Cash in hand",
			bankName: "Cash",
			number: "",
			accountCode: "1020",
			kind: "cash",
			clearedKeys: [],
			statementDate: "2026-12-23",
			statementBalance: 0
		}],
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
		notes: [
			{
				id: "n1",
				title: "1. Reporting entity",
				body: "These books are the management accounts of Firstlight Systems & Solutions, a Nigerian company providing systems implementation and support. The presentation currency is the Naira."
			},
			{
				id: "n2",
				title: "2. Basis of preparation",
				body: "Figures are prepared on the accrual basis using double-entry. Revenue is recognised when the service is invoiced. This workspace is a working ledger, not a substitute for audited financial statements."
			},
			{
				id: "n3",
				title: "3. Tax",
				body: "VAT is modelled at 7.5%, with standard, zero-rated and exempt classes. From 1 January 2027 the monthly withholding-tax threshold for a qualifying small company paying a supplier with a valid TIN rises from ₦2 million to ₦8 million. PAYE uses a working band model (first ₦800,000 at nil, top rate 25%). Confirm rates against the gazetted Nigeria Tax Act schedules before filing."
			},
			{
				id: "n4",
				title: "4. Property, plant and equipment",
				body: "Assets are carried at cost less straight-line depreciation over useful life, with residual value where stated. Depreciation is posted monthly to the ledger."
			}
		],
		journals: []
	};
}
function normalBalance(type, debit, credit) {
	if (type === "asset" || type === "expense") return debit - credit;
	return credit - debit;
}
function linesTo(journals, asOf) {
	return journals.filter((jnl) => jnl.date <= asOf);
}
function accountTotals(journals, accounts, asOf) {
	const map = /* @__PURE__ */ new Map();
	for (const a of accounts) map.set(a.code, {
		debit: 0,
		credit: 0
	});
	for (const jnl of linesTo(journals, asOf)) for (const line of jnl.lines) {
		const slot = map.get(line.account);
		if (!slot) continue;
		slot.debit += line.debit;
		slot.credit += line.credit;
	}
	return accounts.map((a) => {
		const t = map.get(a.code);
		return {
			...a,
			debit: t.debit,
			credit: t.credit,
			balance: normalBalance(a.type, t.debit, t.credit)
		};
	});
}
function sumType(rows, type) {
	return rows.filter((r) => r.type === type).reduce((s, r) => s + r.balance, 0);
}
function profit(rows) {
	return sumType(rows, "income") - sumType(rows, "expense");
}
function assetDepreciation(asset, asOf) {
	const start = /* @__PURE__ */ new Date(asset.acquired + "T00:00:00");
	const end = /* @__PURE__ */ new Date(asOf + "T00:00:00");
	if (end < start) return 0;
	const months = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth()) + 1;
	const lifeMonths = asset.lifeYears * 12;
	const monthly = Math.max(0, asset.cost - asset.residual) / lifeMonths;
	return Math.round(Math.min(lifeMonths, months) * monthly);
}
function balanced(lines) {
	const d = lines.reduce((s, l) => s + l.debit, 0);
	const c = lines.reduce((s, l) => s + l.credit, 0);
	return Math.round(d) === Math.round(c) && d > 0;
}
function uid(prefix) {
	return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}
var SLA = {
	P1: {
		response: 30,
		restore: 240,
		calendar: true,
		label: "Critical"
	},
	P2: {
		response: 60,
		restore: 480,
		calendar: false,
		label: "High"
	},
	P3: {
		response: 240,
		restore: 960,
		calendar: false,
		label: "Medium"
	},
	P4: {
		response: 480,
		restore: 2400,
		calendar: false,
		label: "Low"
	}
};
var STATUS_LABEL = {
	open: "Logged",
	acknowledged: "Seen",
	"in-progress": "In progress",
	waiting: "Waiting",
	restored: "Restored",
	closed: "Closed"
};
var JOB_LABEL = {
	requested: "Requested",
	survey: "Survey",
	quoted: "Quoted",
	accepted: "Accepted",
	scheduled: "Scheduled",
	"on-site": "On site",
	completed: "Completed",
	invoiced: "Invoiced"
};
function ticketStatusLabel(status) {
	return STATUS_LABEL[status];
}
function jobStatusLabel(status) {
	return JOB_LABEL[status];
}
function addCycle(date, cycle) {
	const next = /* @__PURE__ */ new Date(`${date}T00:00:00`);
	const months = cycle === "monthly" ? 1 : cycle === "quarterly" ? 3 : 12;
	next.setMonth(next.getMonth() + months);
	return next.toISOString().slice(0, 10);
}
function plusDays(date, days) {
	const next = /* @__PURE__ */ new Date(`${date}T00:00:00`);
	next.setDate(next.getDate() + days);
	return next.toISOString().slice(0, 10);
}
function watParts(ms) {
	const shifted = new Date(ms + 36e5);
	return {
		year: shifted.getUTCFullYear(),
		month: shifted.getUTCMonth(),
		day: shifted.getUTCDate(),
		weekday: shifted.getUTCDay()
	};
}
/** Minutes inside Monday–Friday 08:00–17:00 WAT. */
function businessMinutes(fromIso, toIso) {
	const start = new Date(fromIso).getTime();
	const end = new Date(toIso).getTime();
	if (!(end > start)) return 0;
	let cursor = watParts(start);
	let minutes = 0;
	for (let guard = 0; guard < 800; guard += 1) {
		const dayStart = Date.UTC(cursor.year, cursor.month, cursor.day) - 36e5;
		const open = dayStart + 288e5;
		const close = dayStart + 612e5;
		if (cursor.weekday !== 0 && cursor.weekday !== 6) {
			const from = Math.max(start, open);
			const to = Math.min(end, close);
			if (to > from) minutes += Math.round((to - from) / 6e4);
		}
		if (close >= end) break;
		const next = new Date(Date.UTC(cursor.year, cursor.month, cursor.day + 1));
		cursor = {
			year: next.getUTCFullYear(),
			month: next.getUTCMonth(),
			day: next.getUTCDate(),
			weekday: next.getUTCDay()
		};
	}
	return minutes;
}
function clockMinutes(fromIso, toIso, calendar) {
	if (!fromIso || !toIso) return 0;
	if (calendar) return Math.max(0, Math.round((new Date(toIso).getTime() - new Date(fromIso).getTime()) / 6e4));
	return businessMinutes(fromIso, toIso);
}
function ticketElapsed(ticket, nowIso) {
	const rule = SLA[ticket.priority];
	const pauseNow = ticket.pauseStartedAt ? clockMinutes(ticket.pauseStartedAt, nowIso, rule.calendar) : 0;
	const paused = ticket.pauseMs + pauseNow;
	const responseEnd = ticket.acknowledgedAt || nowIso;
	const restoreEnd = ticket.restoredAt || (ticket.status === "closed" ? ticket.restoredAt || nowIso : nowIso);
	return {
		response: Math.max(0, clockMinutes(ticket.openedAt, responseEnd, rule.calendar) - paused),
		restore: Math.max(0, clockMinutes(ticket.openedAt, restoreEnd, rule.calendar) - paused),
		rule
	};
}
function formatMinutes(minutes) {
	if (minutes < 60) return `${minutes} min`;
	const hours = Math.floor(minutes / 60);
	const rest = minutes % 60;
	if (hours < 48) return rest ? `${hours}h ${rest}m` : `${hours}h`;
	return `${Math.round(hours / 24)} days`;
}
function nextDeskNumber(prefix, existing) {
	let n = existing.length + 1;
	let number = `${prefix}-${String(n).padStart(5, "0")}`;
	while (existing.includes(number)) {
		n += 1;
		number = `${prefix}-${String(n).padStart(5, "0")}`;
	}
	return number;
}
function priorMonthEnd(date) {
	const d = /* @__PURE__ */ new Date(date + "T00:00:00");
	d.setDate(0);
	return d.toISOString().slice(0, 10);
}
function withCash(saved, current) {
	const banks = (saved.banks?.length ? saved.banks : current.banks).map((b) => ({
		...b,
		kind: b.kind ?? "bank"
	}));
	let accounts = saved.accounts?.length ? saved.accounts : current.accounts;
	if (banks.some((b) => b.kind === "cash")) return {
		banks,
		accounts
	};
	let code = "1020";
	while (banks.some((b) => b.accountCode === code)) code = String(Number(code) + 10);
	if (!accounts.some((a) => a.code === code)) accounts = [...accounts, {
		code,
		name: "Cash in hand",
		type: "asset"
	}];
	return {
		accounts,
		banks: [...banks, {
			id: "b-cash",
			name: "Cash in hand",
			bankName: "Cash",
			number: "",
			accountCode: code,
			kind: "cash",
			clearedKeys: [],
			statementDate: saved.asOf || current.asOf,
			statementBalance: 0
		}]
	};
}
function withStockAccounts(accounts) {
	const extra = [
		{
			code: "1200",
			name: "Inventory",
			type: "asset"
		},
		{
			code: "4100",
			name: "Revenue — goods",
			type: "income"
		},
		{
			code: "5300",
			name: "Cost of sales",
			type: "expense"
		}
	];
	const have = new Set(accounts.map((account) => account.code));
	return [...accounts, ...extra.filter((account) => !have.has(account.code))];
}
function restoreLook(company) {
	const accent = (company.accent || "").toLowerCase();
	const soft = (company.accentSoft || "").toLowerCase();
	const link = (company.accentLink || "").toLowerCase();
	const line = (company.lineColor || "").toLowerCase();
	const next = {
		...company,
		headingFont: company.headingFont === "Libre Baskerville" ? "Bebas Neue" : company.headingFont,
		bodyFont: company.bodyFont === "Source Sans 3" ? "Montserrat" : company.bodyFont,
		accent: accent === "#1f3a5f" ? "#457a00" : company.accent,
		accentSoft: soft === "#5c6b7a" ? "#00ab6d" : company.accentSoft,
		accentLink: link === "#3d4f63" ? "#0927eb" : company.accentLink,
		lineColor: line === "#e5e5e5" ? "#dfdfdf" : company.lineColor,
		stockItems: Boolean(company.stockItems),
		modules: company.modules
	};
	const modules = modulesOf(next);
	return {
		...next,
		modules,
		stockItems: modules.inventory
	};
}
function mergeBooks(persisted, current) {
	const saved = persisted ?? {};
	const cash = withCash(saved, current);
	return {
		...current,
		...saved,
		company: restoreLook({
			...COMPANY,
			...saved.company ?? {}
		}),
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
		posPrivilegeSplit: true
	};
}
var applyingHosted = false;
function hostedApplyInProgress() {
	return applyingHosted;
}
function booksSnapshot(state) {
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
		deskPrivilegeReady: state.deskPrivilegeReady
	};
}
var useBooks = create()(persist((set, get) => ({
	...seedBooks(),
	signIn: (email, password) => {
		const key = email.trim().toLowerCase();
		const user = get().users.find((u) => u.email.toLowerCase() === key);
		if (user) {
			if (!user.active) return "No active account with that email.";
			if (user.password !== password) return "Password does not match.";
			set({
				sessionUserId: user.id,
				sessionClientId: null
			});
			return null;
		}
		const retainer = get().retainers.find((row) => row.portalEmail.toLowerCase() === key && row.status === "active");
		if (retainer && retainer.portalPassword === password) {
			if (!modulesOf(get().company).serviceDesk) return "The service desk is not switched on for this business.";
			set({
				sessionUserId: null,
				sessionClientId: retainer.id
			});
			return null;
		}
		return "No active account with that email.";
	},
	signOut: () => set({
		sessionUserId: null,
		sessionClientId: null
	}),
	setAsOf: (asOf) => set({ asOf }),
	addUser: (user) => {
		if (get().users.some((u) => u.email.toLowerCase() === user.email.toLowerCase())) return "That email is already on the directory.";
		set({ users: [...get().users, {
			...user,
			id: uid("u")
		}] });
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
		if (target.role === "administrator" && role !== "administrator" && otherAdmins.length === 0) return "Keep at least one administrator.";
		set({ users: get().users.map((u) => u.id === id ? {
			...u,
			role
		} : u) });
		return null;
	},
	setPrivilege: (role, action, allowed) => {
		if (role === "administrator") return;
		const current = normalizePrivileges(get().privileges);
		const next = new Set(current[role]);
		if (allowed) next.add(action);
		else next.delete(action);
		set({ privileges: {
			...current,
			[role]: [...next]
		} });
	},
	postJournal: (input) => {
		if (!balanced(input.lines)) return "Debits and credits must match.";
		set({ journals: [...get().journals, {
			...input,
			id: uid("j")
		}] });
		return null;
	},
	postInvoice: (input) => {
		const linesIn = input.lines.map((line) => ({
			...line,
			item: line.item.trim(),
			description: line.description.trim(),
			category: line.category || "Sale",
			quantity: Number(line.quantity) || 0,
			price: Math.round(Number(line.price) || 0)
		})).filter((line) => line.item && line.quantity > 0 && line.price > 0);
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
		const journal = [{
			account: "1100",
			debit: net + vat,
			credit: 0
		}, {
			account: "4000",
			debit: 0,
			credit: net
		}];
		if (vat) journal.push({
			account: "2100",
			debit: 0,
			credit: vat
		});
		const err = get().postJournal({
			date: input.date,
			ref: number,
			narration: `${input.customer.trim()} — ${description} (${input.vatClass === "exclusive" ? "VAT exclusive" : `${input.vatClass} VAT`})`,
			source: "invoice",
			cashFlow: "none",
			lines: journal
		});
		if (err) return err;
		set({ invoices: [{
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
			attachmentData: input.attachmentData
		}, ...get().invoices] });
		return null;
	},
	postBill: ({ date, vendorName, vendorTin, vendorSmall, description, net, vatClass, monthPaidToVendor }) => {
		const vat = vatClass === "standard" ? Math.round(net * VAT_RATE) : 0;
		const threshold = whtMonthlyThreshold(date);
		const underThreshold = get().company.smallCompany && vendorTin.trim().length > 0 && monthPaidToVendor + net <= threshold;
		const payeeExempt = vendorSmall && vendorTin.trim().length > 0 && date >= "2027-01-01";
		const wht = underThreshold || payeeExempt ? 0 : Math.round(net * .05);
		const lines = [{
			account: "5000",
			debit: net,
			credit: 0
		}];
		if (vat) lines.push({
			account: "2100",
			debit: vat,
			credit: 0
		});
		lines.push({
			account: "2000",
			debit: 0,
			credit: net + vat - wht
		});
		if (wht) lines.push({
			account: "2110",
			debit: 0,
			credit: wht
		});
		const why = wht ? "WHT at 5% withheld." : payeeExempt ? "No WHT — payment to a small company with a TIN (from 1 Jan 2027)." : `No WHT — small-company payer, valid TIN, month total within ₦${(threshold / 1e6).toFixed(0)}m.`;
		return get().postJournal({
			date,
			ref: `BILL-${uid("x").slice(-4).toUpperCase()}`,
			narration: `${vendorName} — ${description}. ${why}`,
			source: "bill",
			cashFlow: "none",
			lines
		});
	},
	postDepreciation: (date) => {
		const month = date.slice(0, 7);
		if (get().journals.some((j) => j.source === "depreciation" && j.date.slice(0, 7) === month)) return "Depreciation for that month is already posted.";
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
			lines: [{
				account: "5100",
				debit: amount,
				credit: 0
			}, {
				account: "1510",
				debit: 0,
				credit: amount
			}]
		});
	},
	addClaim: (claim) => {
		set({ claims: [{
			...claim,
			id: uid("cl"),
			status: "submitted"
		}, ...get().claims] });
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
				lines: [{
					account: "5000",
					debit: claim.amount,
					credit: 0
				}, {
					account: credit,
					debit: 0,
					credit: claim.amount
				}]
			});
			if (err) return err;
		}
		set({ claims: get().claims.map((c) => c.id === id ? {
			...c,
			status
		} : c) });
		return null;
	},
	runPayroll: (date) => {
		const month = date.slice(0, 7);
		if (get().journals.some((j) => j.source === "payroll" && j.date.slice(0, 7) === month)) return "Payroll for that month is already posted.";
		let staff = 0;
		let cash = 0;
		let pension = 0;
		let paye = 0;
		for (const raw of get().employees) {
			const emp = normalizeEmployee(raw);
			if (emp.status === "exited" && (!emp.exitDate || emp.exitDate <= date)) continue;
			if (!(emp.monthlyGross > 0)) continue;
			const p = payrollSplit(emp.monthlyGross);
			staff += emp.monthlyGross + p.pensionEr;
			cash += p.net;
			pension += p.pensionEe + p.pensionEr;
			paye += p.paye;
		}
		if (!(staff > 0)) return "No active employees with pay to run.";
		return get().postJournal({
			date,
			ref: `PAY-${month}`,
			narration: "Monthly payroll run",
			source: "payroll",
			cashFlow: "operating",
			lines: [
				{
					account: "5200",
					debit: staff,
					credit: 0
				},
				{
					account: get().banks[0]?.accountCode ?? "1000",
					debit: 0,
					credit: cash
				},
				{
					account: "2300",
					debit: 0,
					credit: pension
				},
				{
					account: "2200",
					debit: 0,
					credit: paye
				}
			]
		});
	},
	updateNote: (id, body) => set({ notes: get().notes.map((n) => n.id === id ? {
		...n,
		body
	} : n) }),
	addNote: (title) => set({ notes: [...get().notes, {
		id: uid("n"),
		title,
		body: ""
	}] }),
	updateCompany: (company) => set({ company: {
		...company,
		currency: "NGN"
	} }),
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
			lines: [{
				account: "1500",
				debit: Math.round(input.cost),
				credit: 0
			}, {
				account: credit,
				debit: 0,
				credit: Math.round(input.cost)
			}]
		});
		if (err) return err;
		set({ assets: [...get().assets, {
			id,
			name: input.name.trim(),
			category: input.category.trim() || "Equipment",
			cost: Math.round(input.cost),
			acquired: input.acquired,
			lifeYears: input.lifeYears,
			residual: Math.round(input.residual || 0)
		}] });
		return null;
	},
	removeAsset: (id) => set({ assets: get().assets.filter((a) => a.id !== id) }),
	addEmployee: (draft) => {
		const err = validateEmployee(draft);
		if (err) return err;
		const employees = get().employees.map((employee) => normalizeEmployee(employee));
		const employeeNo = nextEmployeeNo(employees);
		const employee = normalizeEmployee({
			...draft,
			id: uid("e"),
			employeeNo
		});
		employee.salaryHistory = [{
			id: uid("sal"),
			effectiveDate: employee.salaryEffective || employee.hireDate,
			basic: employee.basic,
			allowances: employee.allowances,
			frequency: employee.payFrequency,
			change: "initial",
			note: "Starting salary"
		}];
		employee.assignmentHistory = [{
			id: uid("asg"),
			effectiveDate: employee.hireDate,
			department: employee.department,
			roleTitle: employee.roleTitle,
			employmentType: employee.employmentType,
			note: "Hire"
		}];
		set({ employees: [...employees, employee] });
		return null;
	},
	updateEmployee: (id, patch) => set({ employees: get().employees.map((employee) => employee.id === id ? normalizeEmployee({
		...normalizeEmployee(employee),
		...patch,
		id,
		employeeNo: employee.employeeNo
	}) : employee) }),
	reassignEmployee: (id, input) => {
		const current = get().employees.find((employee) => employee.id === id);
		if (!current) return "Employee not found.";
		const employee = normalizeEmployee(current);
		if (!input.effectiveDate) return "Enter the date the new role starts.";
		if (!input.roleTitle.trim() && !input.department.trim()) return "Enter the new department or job title.";
		if (input.department.trim() === employee.department && input.roleTitle.trim() === employee.roleTitle && input.employmentType === employee.employmentType) return "Department, job title and employment type are unchanged.";
		const next = {
			...employee,
			department: input.department.trim(),
			roleTitle: input.roleTitle.trim(),
			employmentType: input.employmentType,
			assignmentHistory: [{
				id: uid("asg"),
				effectiveDate: input.effectiveDate,
				department: input.department.trim(),
				roleTitle: input.roleTitle.trim(),
				employmentType: input.employmentType,
				note: input.note.trim() || "Reassignment"
			}, ...employee.assignmentHistory]
		};
		set({ employees: get().employees.map((item) => item.id === id ? next : item) });
		return null;
	},
	changeSalary: (id, input) => {
		const current = get().employees.find((employee) => employee.id === id);
		if (!current) return "Employee not found.";
		const employee = normalizeEmployee(current);
		if (!input.effectiveDate) return "Enter the date the new salary starts.";
		if (!(input.basic >= 0)) return "Basic salary cannot be negative.";
		const allowances = input.allowances.map((item) => ({
			...item,
			amount: Math.round(Number(item.amount) || 0)
		}));
		const nextGross = monthlyFromPay(input.basic, allowanceTotal(allowances), input.frequency);
		if (nextGross === employee.monthlyGross && input.frequency === employee.payFrequency) return "Salary is unchanged.";
		const next = {
			...employee,
			basic: Math.round(input.basic),
			allowances,
			payFrequency: input.frequency,
			salaryEffective: input.effectiveDate,
			monthlyGross: nextGross,
			salaryHistory: [{
				id: uid("sal"),
				effectiveDate: input.effectiveDate,
				basic: Math.round(input.basic),
				allowances,
				frequency: input.frequency,
				change: nextGross > employee.monthlyGross ? "upgrade" : "downgrade",
				note: input.note.trim()
			}, ...employee.salaryHistory]
		};
		set({ employees: get().employees.map((item) => item.id === id ? next : item) });
		return null;
	},
	removeEmployee: (id) => set({ employees: get().employees.filter((e) => e.id !== id) }),
	addParty: (party) => {
		const id = uid("p");
		set({ parties: [...get().parties, {
			...party,
			id,
			name: party.name.trim(),
			phone: (party.phone ?? "").trim(),
			email: (party.email ?? "").trim(),
			address: (party.address ?? "").trim()
		}] });
		return id;
	},
	updateParty: (id, patch) => set({ parties: get().parties.map((party) => party.id === id ? {
		...party,
		...patch,
		phone: (patch.phone ?? party.phone ?? "").trim(),
		email: (patch.email ?? party.email ?? "").trim(),
		address: (patch.address ?? party.address ?? "").trim()
	} : party) }),
	removeParty: (id) => set({ parties: get().parties.filter((p) => p.id !== id) }),
	addAccount: (account) => {
		const code = account.code.trim();
		if (!/^\d{3,6}$/.test(code)) return "Use a numeric code, 3 to 6 digits.";
		if (get().accounts.some((a) => a.code === code)) return "That code is already on the chart.";
		if (!account.name.trim()) return "Name the account.";
		set({ accounts: [...get().accounts, {
			...account,
			code,
			name: account.name.trim()
		}] });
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
		const accounts = get().accounts.some((a) => a.code === accountCode) ? get().accounts : [...get().accounts, {
			code: accountCode,
			name: trimmed,
			type: "asset"
		}];
		const withOpening = accounts.some((a) => a.code === "3200") ? accounts : [...accounts, {
			code: "3200",
			name: "Opening balances",
			type: "equity"
		}];
		const bank = {
			id: uid("b"),
			name: trimmed,
			bankName: kind === "cash" ? "Cash" : bankName.trim(),
			number: kind === "cash" ? "" : number.trim(),
			accountCode,
			kind,
			clearedKeys: [],
			statementDate: openingDate,
			statementBalance: Math.round(opening || 0)
		};
		set({
			accounts: withOpening,
			banks: [...get().banks, bank]
		});
		if (opening > 0) {
			const err = get().postJournal({
				date: openingDate,
				ref: `OB-${accountCode}`,
				narration: `Opening balance — ${trimmed}`,
				source: "opening",
				cashFlow: "financing",
				lines: [{
					account: accountCode,
					debit: Math.round(opening),
					credit: 0
				}, {
					account: "3200",
					debit: 0,
					credit: Math.round(opening)
				}]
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
			accounts: used ? get().accounts : get().accounts.filter((a) => a.code !== bank.accountCode)
		});
		return null;
	},
	saveReconciliation: (id, patch) => set({ banks: get().banks.map((b) => b.id === id ? {
		...b,
		...patch
	} : b) }),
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
			lines: [{
				account: debit,
				debit: Math.round(amount),
				credit: 0
			}, {
				account: credit,
				debit: 0,
				credit: Math.round(amount)
			}]
		});
	},
	addStockItem: ({ sku, name, unit, cost, price, quantity, reorder, vatClass, warranty, date }) => {
		if (!name.trim()) return "Enter the item name.";
		if (!(price >= 0) || !(cost >= 0)) return "Cost and selling price cannot be negative.";
		const qty = Number(quantity) || 0;
		if (qty < 0) return "Quantity cannot be negative.";
		const item = {
			id: uid("sku"),
			sku: sku.trim(),
			name: name.trim(),
			unit: unit.trim() || "each",
			cost: Math.round(cost),
			price: Math.round(price),
			quantity: qty,
			reorder: Math.max(0, Math.round(reorder) || 0),
			vatClass,
			warranty: (warranty ?? "").trim()
		};
		const value = Math.round(item.cost * item.quantity);
		if (value > 0) {
			const err = get().postJournal({
				date: date || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
				ref: `STK-${item.sku || item.id.slice(-4).toUpperCase()}`,
				narration: `Opening stock — ${item.name}`,
				source: "stock",
				cashFlow: "none",
				lines: [{
					account: "1200",
					debit: value,
					credit: 0
				}, {
					account: "3200",
					debit: 0,
					credit: value
				}]
			});
			if (err) return err;
		}
		set({ items: [...get().items, item] });
		return null;
	},
	updateStockItem: (id, patch) => set({ items: get().items.map((item) => item.id === id ? {
		...item,
		...patch,
		name: patch.name.trim(),
		sku: patch.sku.trim(),
		unit: patch.unit.trim() || "each",
		price: Math.round(patch.price),
		reorder: Math.max(0, Math.round(patch.reorder) || 0),
		warranty: (patch.warranty ?? "").trim()
	} : item) }),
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
				lines: [{
					account: "1200",
					debit: value,
					credit: 0
				}, {
					account: payFrom,
					debit: 0,
					credit: value
				}]
			});
			if (err) return err;
		}
		const nextQty = item.quantity + qty;
		const nextCost = nextQty ? Math.round((item.quantity * item.cost + value) / nextQty) : cost;
		set({ items: get().items.map((row) => row.id === itemId ? {
			...row,
			quantity: nextQty,
			cost: nextCost
		} : row) });
		return null;
	},
	postPosSale: ({ date, customer, customerId, customerPhone, customerEmail, customerAddress, payAccount, vatExclusive, lines }) => {
		if (!payAccount) return "Choose how this sale was paid.";
		if (payAccount === "1100" && !customer.trim()) return "A credit sale needs a customer name.";
		const items = get().items;
		const wanted = /* @__PURE__ */ new Map();
		for (const line of lines) {
			const qty = Number(line.quantity);
			if (!(qty > 0)) continue;
			wanted.set(line.itemId, (wanted.get(line.itemId) ?? 0) + qty);
		}
		for (const [itemId, qty] of wanted) {
			const item = items.find((row) => row.id === itemId);
			if (item && qty > item.quantity + 1e-4) return `Only ${item.quantity} ${item.unit} of ${item.name} is in stock.`;
		}
		const sold = [];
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
				warranty: (line.warranty ?? "").trim()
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
		const journal = [{
			account: payAccount,
			debit: net + vat,
			credit: 0
		}, {
			account: "4100",
			debit: 0,
			credit: net
		}];
		if (vat) journal.push({
			account: "2100",
			debit: 0,
			credit: vat
		});
		if (cost) {
			journal.push({
				account: "5300",
				debit: cost,
				credit: 0
			});
			journal.push({
				account: "1200",
				debit: 0,
				credit: cost
			});
		}
		const err = get().postJournal({
			date,
			ref: number,
			narration: `${customer.trim() || "Walk-in"} — ${sold.map((line) => line.name).join(", ")}${vatExclusive ? " (VAT exclusive)" : ""}`,
			source: "pos",
			cashFlow: bankCodes.has(payAccount) ? "operating" : "none",
			lines: journal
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
				vatExclusive
			}, ...get().posSales],
			items: get().items.map((item) => {
				const taken = sold.filter((line) => line.itemId === item.id).reduce((sum, line) => sum + line.quantity, 0);
				return taken ? {
					...item,
					quantity: Math.max(0, item.quantity - taken)
				} : item;
			})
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
			set({ retainers: get().retainers.map((row) => row.id === input.id ? {
				...row,
				...input,
				id: row.id,
				number: row.number,
				portalEmail: email
			} : row) });
			return null;
		}
		set({ retainers: [{
			...input,
			id: uid("ret"),
			number: nextDeskNumber("RET", get().retainers.map((row) => row.number)),
			fee: Math.round(input.fee),
			portalEmail: email,
			portalPassword: input.portalPassword.trim(),
			scope: input.scope.trim(),
			hours: input.hours.trim() || "Monday to Friday, 08:00–17:00 WAT"
		}, ...get().retainers] });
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
			lines: [{
				id: uid("ln"),
				item: "IT retainer",
				description: retainer.scope || retainer.cycle,
				quantity: 1,
				price: retainer.fee,
				category: "Service"
			}],
			vatClass: "standard",
			attachmentName: "",
			attachmentData: ""
		});
		if (err) return err;
		set({ retainers: get().retainers.map((row) => row.id === id ? {
			...row,
			nextBill: addCycle(covered, row.cycle)
		} : row) });
		return null;
	},
	addTicket: ({ retainerId, title, detail, priority, channel, inside, by }) => {
		const retainer = get().retainers.find((row) => row.id === retainerId);
		if (!retainer || retainer.status === "ended") return "That retainer is not open for requests.";
		if (!title.trim()) return "Say what the request is about.";
		set({ tickets: [{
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
			openedAt: (/* @__PURE__ */ new Date()).toISOString(),
			acknowledgedAt: "",
			restoredAt: "",
			pauseMs: 0,
			pauseStartedAt: "",
			notes: [{
				at: (/* @__PURE__ */ new Date()).toISOString(),
				by,
				text: "Request logged."
			}],
			invoiceId: "",
			creditInvoiceId: ""
		}, ...get().tickets] });
		return null;
	},
	setTicketStatus: (id, status, extra) => {
		const ticket = get().tickets.find((row) => row.id === id);
		if (!ticket) return "That request was not found.";
		const now = (/* @__PURE__ */ new Date()).toISOString();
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
		set({ tickets: get().tickets.map((row) => row.id === id ? {
			...row,
			status,
			waitingOn: status === "waiting" ? extra?.waitingOn || row.waitingOn || "client" : "",
			assignee: extra?.assignee ?? row.assignee,
			pauseMs,
			pauseStartedAt,
			acknowledgedAt,
			restoredAt
		} : row) });
		return null;
	},
	addTicketNote: (id, by, text) => {
		if (!text.trim()) return;
		const note = {
			at: (/* @__PURE__ */ new Date()).toISOString(),
			by,
			text: text.trim()
		};
		set({ tickets: get().tickets.map((row) => row.id === id ? {
			...row,
			notes: [...row.notes, note]
		} : row) });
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
			lines: [{
				id: uid("ln"),
				item: ticket.title,
				description: ticket.detail || "Outside the retainer",
				quantity: 1,
				price: Math.round(amount),
				category: "Service"
			}],
			vatClass: "standard",
			attachmentName: "",
			attachmentData: ""
		});
		if (err) return err;
		const invoice = get().invoices[0];
		set({ tickets: get().tickets.map((row) => row.id === id ? {
			...row,
			invoiceId: invoice?.id ?? "billed"
		} : row) });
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
				{
					account: "4000",
					debit: net,
					credit: 0
				},
				{
					account: "2100",
					debit: vat,
					credit: 0
				},
				{
					account: "1100",
					debit: 0,
					credit: net + vat
				}
			]
		});
		if (err) return err;
		const doc = {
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
			lines: [{
				id: uid("ln"),
				item: "SLA credit",
				description: ticket.title,
				quantity: 1,
				price: -net,
				category: "Service"
			}],
			net: -net,
			vat: -vat,
			vatClass: "standard",
			attachmentName: "",
			attachmentData: ""
		};
		set({
			invoices: [doc, ...get().invoices],
			tickets: get().tickets.map((row) => row.id === id ? {
				...row,
				creditInvoiceId: doc.id
			} : row)
		});
		return null;
	},
	addJob: ({ partyId, title, detail, site, by }) => {
		if (!partyId) return "Choose the client.";
		if (!title.trim()) return "Say what the job is.";
		set({ jobs: [{
			id: uid("job"),
			number: nextDeskNumber("JOB", get().jobs.map((row) => row.number)),
			partyId,
			title: title.trim(),
			detail: detail.trim(),
			site: site.trim(),
			status: "requested",
			lines: [],
			assignee: "",
			openedAt: (/* @__PURE__ */ new Date()).toISOString(),
			scheduledFor: "",
			notes: [{
				at: (/* @__PURE__ */ new Date()).toISOString(),
				by,
				text: "Job requested."
			}],
			invoiceId: ""
		}, ...get().jobs] });
		return null;
	},
	setJobStatus: (id, status, scheduledFor) => {
		set({ jobs: get().jobs.map((row) => row.id === id ? {
			...row,
			status: row.invoiceId ? row.status : status,
			scheduledFor: scheduledFor ?? row.scheduledFor
		} : row) });
	},
	saveJobLines: (id, lines) => {
		set({ jobs: get().jobs.map((row) => row.id === id && !row.invoiceId ? {
			...row,
			lines: lines.filter((line) => line.description.trim() && line.quantity > 0)
		} : row) });
	},
	addJobNote: (id, by, text) => {
		if (!text.trim()) return;
		const note = {
			at: (/* @__PURE__ */ new Date()).toISOString(),
			by,
			text: text.trim()
		};
		set({ jobs: get().jobs.map((row) => row.id === id ? {
			...row,
			notes: [...row.notes, note]
		} : row) });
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
		const journal = [{
			account: "1100",
			debit: serviceNet + goodsNet + vat,
			credit: 0
		}];
		if (serviceNet) journal.push({
			account: "4000",
			debit: 0,
			credit: serviceNet
		});
		if (goodsNet) journal.push({
			account: "4100",
			debit: 0,
			credit: goodsNet
		});
		if (vat) journal.push({
			account: "2100",
			debit: 0,
			credit: vat
		});
		if (cost) {
			journal.push({
				account: "5300",
				debit: cost,
				credit: 0
			});
			journal.push({
				account: "1200",
				debit: 0,
				credit: cost
			});
		}
		const err = get().postJournal({
			date,
			ref: number,
			narration: `${party.name} — ${job.title}`,
			source: "invoice",
			cashFlow: "none",
			lines: journal
		});
		if (err) return err;
		const doc = {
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
				category: line.itemId ? "Sale" : "Service"
			})),
			net: serviceNet + goodsNet,
			vat,
			vatClass: "standard",
			attachmentName: "",
			attachmentData: ""
		};
		set({
			invoices: [doc, ...get().invoices],
			jobs: get().jobs.map((row) => row.id === id ? {
				...row,
				status: "invoiced",
				invoiceId: doc.id
			} : row),
			items: get().items.map((item) => {
				const taken = job.lines.filter((line) => line.itemId === item.id).reduce((sum, line) => sum + line.quantity, 0);
				return taken ? {
					...item,
					quantity: item.quantity - taken
				} : item;
			})
		});
		return null;
	},
	reset: () => set({
		...seedBooks(),
		sessionUserId: get().sessionUserId,
		sessionClientId: get().sessionClientId
	})
}), {
	name: "firstlight-books-v2",
	merge: (persisted, current) => mergeBooks(persisted, current)
}));
function replaceBooks(saved) {
	applyingHosted = true;
	useBooks.setState((current) => ({
		...current,
		...mergeBooks(saved, current)
	}));
	applyingHosted = false;
}
var NIGERIAN_STATES = [
	"Abia",
	"Adamawa",
	"Akwa Ibom",
	"Anambra",
	"Bauchi",
	"Bayelsa",
	"Benue",
	"Borno",
	"Cross River",
	"Delta",
	"Ebonyi",
	"Edo",
	"Ekiti",
	"Enugu",
	"FCT Abuja",
	"Gombe",
	"Imo",
	"Jigawa",
	"Kaduna",
	"Kano",
	"Katsina",
	"Kebbi",
	"Kogi",
	"Kwara",
	"Lagos",
	"Nasarawa",
	"Niger",
	"Ogun",
	"Ondo",
	"Osun",
	"Oyo",
	"Plateau",
	"Rivers",
	"Sokoto",
	"Taraba",
	"Yobe",
	"Zamfara"
];
var NIGERIAN_BANKS = [
	"Access Bank",
	"Alternative Bank",
	"Citibank Nigeria",
	"Ecobank Nigeria",
	"Fidelity Bank",
	"First Bank of Nigeria",
	"First City Monument Bank",
	"Globus Bank",
	"Guaranty Trust Bank",
	"Jaiz Bank",
	"Keystone Bank",
	"Kuda Bank",
	"Lotus Bank",
	"Moniepoint",
	"OPay",
	"Optimus Bank",
	"PalmPay",
	"Parallex Bank",
	"Polaris Bank",
	"PremiumTrust Bank",
	"Providus Bank",
	"Signature Bank",
	"Stanbic IBTC Bank",
	"Standard Chartered",
	"Sterling Bank",
	"SunTrust Bank",
	"TAJ Bank",
	"Titan Trust Bank",
	"Union Bank",
	"United Bank for Africa",
	"Unity Bank",
	"Wema Bank",
	"Zenith Bank"
];
var PENSION_ADMINISTRATORS = [
	"Access Pensions",
	"ARM Pension Managers",
	"Crusader Sterling Pensions",
	"FCMB Pensions",
	"Fidelity Pension Managers",
	"Guaranty Trust Pension Managers",
	"Leadway Pensure",
	"NLPC Pension Fund Administrators",
	"NPF Pensions",
	"Oak Pensions",
	"PAL Pensions",
	"Pensions Alliance Limited",
	"Premium Pension",
	"Radix Pension Managers",
	"Stanbic IBTC Pension Managers",
	"Tangerine Pensions",
	"Trustfund Pensions",
	"Veritas Glanvills Pensions"
];
var FREQUENCIES = [
	{
		value: "monthly",
		label: "Monthly"
	},
	{
		value: "weekly",
		label: "Weekly"
	},
	{
		value: "biweekly",
		label: "Every two weeks"
	}
];
function Field({ label, children, className = "" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: `text-sm ${className}`,
		children: [label, children]
	});
}
async function readEvidence(file) {
	if (file.type.startsWith("image/")) {
		const data = await new Promise((resolve, reject) => {
			const img = new Image();
			const url = URL.createObjectURL(file);
			img.onload = () => {
				const scale = Math.min(1, 1200 / Math.max(img.width, img.height));
				const canvas = document.createElement("canvas");
				canvas.width = Math.max(1, Math.round(img.width * scale));
				canvas.height = Math.max(1, Math.round(img.height * scale));
				canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
				URL.revokeObjectURL(url);
				resolve(canvas.toDataURL("image/jpeg", .72));
			};
			img.onerror = () => reject(/* @__PURE__ */ new Error("Could not read that image."));
			img.src = url;
		});
		return {
			name: file.name,
			data
		};
	}
	if (file.type === "application/pdf") {
		if (file.size > 7e5) throw new Error("That PDF is too large. Photograph the document, or use a PDF under 700 KB.");
		const buf = await file.arrayBuffer();
		let binary = "";
		for (const byte of new Uint8Array(buf)) binary += String.fromCharCode(byte);
		return {
			name: file.name,
			data: `data:application/pdf;base64,${btoa(binary)}`
		};
	}
	throw new Error("Attach a photo or a PDF.");
}
function AllowanceFields({ items, onChange }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-2 sm:col-span-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm",
				children: "Allowances"
			}),
			items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-[1fr_120px_auto] gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "field",
						value: item.name,
						placeholder: "Housing, transport…",
						onChange: (e) => onChange(items.map((row) => row.id === item.id ? {
							...row,
							name: e.target.value
						} : row))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "field",
						type: "number",
						min: 0,
						value: item.amount || "",
						placeholder: "Amount",
						onChange: (e) => onChange(items.map((row) => row.id === item.id ? {
							...row,
							amount: Number(e.target.value)
						} : row))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "text-danger",
						onClick: () => onChange(items.filter((row) => row.id !== item.id)),
						children: "Remove"
					})
				]
			}, item.id)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "btn-ghost",
				onClick: () => onChange([...items, {
					id: uid("alw"),
					name: "",
					amount: 0
				}]),
				children: "Add allowance"
			})
		]
	});
}
function Payroll({ role }) {
	const employees = useBooks((s) => s.employees).map((employee) => normalizeEmployee(employee));
	const runPayroll = useBooks((s) => s.runPayroll);
	const addEmployee = useBooks((s) => s.addEmployee);
	const updateEmployee = useBooks((s) => s.updateEmployee);
	const reassignEmployee = useBooks((s) => s.reassignEmployee);
	const changeSalary = useBooks((s) => s.changeSalary);
	const removeEmployee = useBooks((s) => s.removeEmployee);
	const [date, setDate] = (0, import_react.useState)((/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
	const [msg, setMsg] = (0, import_react.useState)(null);
	const [openId, setOpenId] = (0, import_react.useState)(null);
	if (!can(role, "payroll-view")) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
		className: "font-display text-3xl",
		children: "Payroll"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-muted",
		children: "You do not have access to payroll."
	})] });
	const editable = can(role, "payroll-edit");
	const open = openId && openId !== "new" ? employees.find((employee) => employee.id === openId) ?? null : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-3xl",
				children: "Payroll"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Employee numbers are assigned in order, starting at EMP-0001. Pension is 8% employee and 10% employer. PAYE uses the working annual bands. A salary change or reassignment keeps the earlier record."
			}),
			editable && openId !== "new" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "btn-primary",
				onClick: () => {
					setOpenId("new");
					setMsg(null);
				},
				children: "Add employee"
			}),
			msg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm",
				children: msg
			}),
			editable && openId === "new" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmployeeForm, {
				title: "New employee",
				employeeNo: "Assigned on save",
				draft: emptyEmployeeDraft(),
				onCancel: () => setOpenId(null),
				onSave: (draft) => {
					const err = addEmployee(draft);
					setMsg(err ?? "Employee saved.");
					if (!err) setOpenId(null);
				}
			}),
			editable && open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmployeeEditor, {
				employee: open,
				onClose: () => setOpenId(null),
				onMessage: setMsg,
				updateEmployee,
				reassignEmployee,
				changeSalary
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [employees.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "No employees yet."
				}), employees.map((employee) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "card flex flex-wrap items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-medium",
							children: [
								employee.employeeNo,
								" · ",
								employeeDisplayName(employee)
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted",
							children: [
								employee.department || "No department",
								" · ",
								employee.roleTitle || "No job title",
								" · ",
								employee.employmentType,
								" · ",
								employee.status,
								employee.status === "exited" && employee.exitDate ? ` ${employee.exitDate}` : ""
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "num text-sm",
							children: [
								naira(employee.monthlyGross),
								" a month · ",
								employee.payFrequency
							]
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [editable && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: "btn-ghost",
							onClick: () => {
								setOpenId(employee.id);
								setMsg(null);
							},
							children: "Edit"
						}), editable && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: "text-danger",
							onClick: () => removeEmployee(employee.id),
							children: "Remove"
						})]
					})]
				}, employee.id))]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "card overflow-x-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full min-w-[720px] text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "text-left text-muted",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2",
								children: "Employee"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "text-right",
								children: "Monthly gross"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "text-right",
								children: "Pension"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "text-right",
								children: "PAYE"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "text-right",
								children: "Net"
							})
						]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: employees.filter((employee) => employee.status === "active" && employee.monthlyGross > 0).map((employee) => {
						const pay = payrollSplit(employee.monthlyGross);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-t border-line",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "py-2",
									children: [
										employee.employeeNo,
										" ",
										employeeDisplayName(employee)
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "num text-right",
									children: naira(employee.monthlyGross)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "num text-right",
									children: naira(pay.pensionEe)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "num text-right",
									children: naira(pay.paye)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "num text-right",
									children: naira(pay.net)
								})
							]
						}, employee.id);
					}) })]
				})
			}),
			can(role, "payroll-run") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "card flex flex-wrap items-end gap-3",
				onSubmit: (e) => {
					e.preventDefault();
					setMsg(runPayroll(date) ?? "Payroll journal posted for active employees.");
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Pay date",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "field mt-1",
						type: "date",
						value: date,
						onChange: (e) => setDate(e.target.value)
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "btn-primary",
					type: "submit",
					children: "Run payroll"
				})]
			})
		]
	});
}
function EmployeeForm({ title, employeeNo, draft, lockJobPay = false, onCancel, onSave }) {
	const [form, setForm] = (0, import_react.useState)(draft);
	const [msg, setMsg] = (0, import_react.useState)(null);
	const [bankOther, setBankOther] = (0, import_react.useState)(form.bankName && !NIGERIAN_BANKS.includes(form.bankName) ? form.bankName : "");
	const [pfaOther, setPfaOther] = (0, import_react.useState)(form.pfa && !PENSION_ADMINISTRATORS.includes(form.pfa) ? form.pfa : "");
	const gross = monthlyFromPay(form.basic, allowanceTotal(form.allowances), form.payFrequency);
	const patch = (next) => setForm({
		...form,
		...next
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "card grid gap-3 sm:grid-cols-2",
		onSubmit: (e) => {
			e.preventDefault();
			const bankName = form.bankName === "Other" ? bankOther.trim() : form.bankName;
			const pfa = form.pfa === "Other" ? pfaOther.trim() : form.pfa;
			const next = {
				...form,
				bankName,
				pfa,
				surname: form.surname.trim(),
				firstName: form.firstName.trim(),
				middleName: form.middleName.trim(),
				accountNumber: form.accountNumber.trim()
			};
			const err = validateEmployee(next);
			if (err) {
				setMsg(err);
				return;
			}
			onSave(next);
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "font-display text-2xl sm:col-span-2",
				children: title
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted sm:col-span-2",
				children: ["Employee ID ", employeeNo]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Surname",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field mt-1",
					value: form.surname,
					onChange: (e) => patch({ surname: e.target.value }),
					required: true
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "First name",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field mt-1",
					value: form.firstName,
					onChange: (e) => patch({ firstName: e.target.value }),
					required: true
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Middle name",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field mt-1",
					value: form.middleName,
					onChange: (e) => patch({ middleName: e.target.value })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Sex",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					className: "field mt-1",
					value: form.sex,
					onChange: (e) => patch({ sex: e.target.value }),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							children: "Select"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "female",
							children: "Female"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "male",
							children: "Male"
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Date of birth",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field mt-1",
					type: "date",
					value: form.dateOfBirth,
					onChange: (e) => patch({ dateOfBirth: e.target.value })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Phone",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field mt-1",
					value: form.phone,
					onChange: (e) => patch({ phone: e.target.value })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Email",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field mt-1",
					type: "email",
					value: form.email,
					onChange: (e) => patch({ email: e.target.value })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "TIN",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field mt-1",
					value: form.tin,
					onChange: (e) => patch({ tin: e.target.value })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Home address",
				className: "sm:col-span-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field mt-1",
					value: form.address,
					onChange: (e) => patch({ address: e.target.value })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "State of residence",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					className: "field mt-1",
					value: form.state,
					onChange: (e) => patch({ state: e.target.value }),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "",
						children: "Select"
					}), NIGERIAN_STATES.map((state) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: state }, state))]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Hire date",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field mt-1",
					type: "date",
					value: form.hireDate,
					onChange: (e) => patch({ hireDate: e.target.value })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Department",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field mt-1",
					value: form.department,
					disabled: lockJobPay,
					onChange: (e) => patch({ department: e.target.value })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Job title",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field mt-1",
					value: form.roleTitle,
					disabled: lockJobPay,
					onChange: (e) => patch({ roleTitle: e.target.value })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Employment type",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					className: "field mt-1",
					value: form.employmentType,
					disabled: lockJobPay,
					onChange: (e) => patch({ employmentType: e.target.value }),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "permanent",
							children: "Permanent"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "contract",
							children: "Contract"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "intern",
							children: "Intern"
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Status",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					className: "field mt-1",
					value: form.status,
					onChange: (e) => patch({ status: e.target.value }),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "active",
						children: "Active"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "exited",
						children: "Exited"
					})]
				})
			}),
			form.status === "exited" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Exit date",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field mt-1",
					type: "date",
					value: form.exitDate,
					onChange: (e) => patch({ exitDate: e.target.value }),
					required: true
				})
			}),
			lockJobPay && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted sm:col-span-2",
				children: "Department, job title, employment type and salary are changed in the sections below, so the old role and the old pay stay on record."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Basic salary (₦)",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field mt-1",
					type: "number",
					min: 0,
					value: form.basic || "",
					disabled: lockJobPay,
					onChange: (e) => patch({ basic: Number(e.target.value) })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Pay frequency",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					className: "field mt-1",
					value: form.payFrequency,
					disabled: lockJobPay,
					onChange: (e) => patch({ payFrequency: e.target.value }),
					children: FREQUENCIES.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: item.value,
						children: item.label
					}, item.value))
				})
			}),
			lockJobPay ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm sm:col-span-2",
				children: ["Allowances: ", form.allowances.length ? form.allowances.map((item) => `${item.name || "Allowance"} ${naira(item.amount)}`).join(", ") : "none"]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AllowanceFields, {
				items: form.allowances,
				onChange: (allowances) => patch({ allowances })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Effective date of this salary",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field mt-1",
					type: "date",
					value: form.salaryEffective,
					disabled: lockJobPay,
					onChange: (e) => patch({ salaryEffective: e.target.value })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted sm:col-span-2",
				children: [
					"Monthly equivalent for payroll ",
					naira(gross),
					". Weekly and two-weekly pay is converted to a month before PAYE."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Bank",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					className: "field mt-1",
					value: NIGERIAN_BANKS.includes(form.bankName) || form.bankName === "" ? form.bankName : "Other",
					onChange: (e) => patch({ bankName: e.target.value }),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							children: "Select"
						}),
						NIGERIAN_BANKS.map((bank) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: bank }, bank)),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Other" })
					]
				})
			}),
			(form.bankName === "Other" || form.bankName && !NIGERIAN_BANKS.includes(form.bankName)) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Bank name",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field mt-1",
					value: bankOther,
					onChange: (e) => setBankOther(e.target.value)
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Account name",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field mt-1",
					value: form.accountName,
					onChange: (e) => patch({ accountName: e.target.value })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Account number",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field mt-1",
					inputMode: "numeric",
					value: form.accountNumber,
					onChange: (e) => patch({ accountNumber: e.target.value })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Pension fund administrator",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					className: "field mt-1",
					value: PENSION_ADMINISTRATORS.includes(form.pfa) || form.pfa === "" ? form.pfa : "Other",
					onChange: (e) => patch({ pfa: e.target.value }),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							children: "Select"
						}),
						PENSION_ADMINISTRATORS.map((pfa) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: pfa }, pfa)),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Other" })
					]
				})
			}),
			(form.pfa === "Other" || form.pfa && !PENSION_ADMINISTRATORS.includes(form.pfa)) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "PFA name",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field mt-1",
					value: pfaOther,
					onChange: (e) => setPfaOther(e.target.value)
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "RSA PIN",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field mt-1",
					value: form.rsaPin,
					onChange: (e) => patch({ rsaPin: e.target.value })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Health insurance number(s)",
				className: "sm:col-span-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field mt-1",
					value: form.healthInsurance,
					onChange: (e) => patch({ healthInsurance: e.target.value })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Annual rent paid (₦)",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field mt-1",
					type: "number",
					min: 0,
					value: form.annualRent || "",
					onChange: (e) => patch({ annualRent: Number(e.target.value) })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Rent relief evidence",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field mt-1",
					type: "file",
					accept: "image/*,application/pdf",
					onChange: (e) => {
						const file = e.target.files?.[0];
						if (!file) return;
						readEvidence(file).then((evidence) => patch({
							rentEvidenceName: evidence.name,
							rentEvidenceData: evidence.data
						})).catch((err) => setMsg(err.message));
					}
				})
			}),
			form.rentEvidenceData && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				className: "text-sm underline sm:col-span-2",
				href: form.rentEvidenceData,
				target: "_blank",
				rel: "noreferrer",
				children: form.rentEvidenceName || "View rent evidence"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoanFields, {
				loans: form.loans,
				advances: form.advances,
				onLoans: (loans) => patch({ loans }),
				onAdvances: (advances) => patch({ advances })
			}),
			msg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm sm:col-span-2",
				children: msg
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-2 sm:col-span-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "btn-primary",
					type: "submit",
					children: "Save employee"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "btn-ghost",
					type: "button",
					onClick: onCancel,
					children: "Cancel"
				})]
			})
		]
	});
}
function EmployeeEditor({ employee, onClose, onMessage, updateEmployee, reassignEmployee, changeSalary }) {
	const [job, setJob] = (0, import_react.useState)({
		department: employee.department,
		roleTitle: employee.roleTitle,
		employmentType: employee.employmentType,
		effectiveDate: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
		note: ""
	});
	const [pay, setPay] = (0, import_react.useState)({
		basic: employee.basic,
		allowances: employee.allowances,
		frequency: employee.payFrequency,
		effectiveDate: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
		note: ""
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmployeeForm, {
				title: `Edit ${employee.employeeNo}`,
				employeeNo: employee.employeeNo,
				draft: employee,
				lockJobPay: true,
				onCancel: onClose,
				onSave: (draft) => {
					updateEmployee(employee.id, {
						surname: draft.surname,
						firstName: draft.firstName,
						middleName: draft.middleName,
						sex: draft.sex,
						dateOfBirth: draft.dateOfBirth,
						phone: draft.phone,
						email: draft.email,
						address: draft.address,
						state: draft.state,
						tin: draft.tin,
						hireDate: draft.hireDate,
						status: draft.status,
						exitDate: draft.exitDate,
						bankName: draft.bankName,
						accountName: draft.accountName,
						accountNumber: draft.accountNumber,
						pfa: draft.pfa,
						rsaPin: draft.rsaPin,
						healthInsurance: draft.healthInsurance,
						annualRent: draft.annualRent,
						rentEvidenceName: draft.rentEvidenceName,
						rentEvidenceData: draft.rentEvidenceData,
						loans: draft.loans,
						advances: draft.advances
					});
					onMessage("Employee details saved. Job and salary changes are saved in the sections below.");
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "card grid gap-3 sm:grid-cols-2",
				onSubmit: (e) => {
					e.preventDefault();
					onMessage(reassignEmployee(employee.id, job) ?? "Reassignment saved. The previous role stays in the history.");
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-display text-2xl sm:col-span-2",
						children: "Reassignment"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "New department",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							value: job.department,
							onChange: (e) => setJob({
								...job,
								department: e.target.value
							})
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "New job title",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							value: job.roleTitle,
							onChange: (e) => setJob({
								...job,
								roleTitle: e.target.value
							})
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Employment type",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: "field mt-1",
							value: job.employmentType,
							onChange: (e) => setJob({
								...job,
								employmentType: e.target.value
							}),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "permanent",
									children: "Permanent"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "contract",
									children: "Contract"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "intern",
									children: "Intern"
								})
							]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Effective date",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							type: "date",
							value: job.effectiveDate,
							onChange: (e) => setJob({
								...job,
								effectiveDate: e.target.value
							})
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Note",
						className: "sm:col-span-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							value: job.note,
							onChange: (e) => setJob({
								...job,
								note: e.target.value
							}),
							placeholder: "Redesignation, transfer, correction"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "btn-primary sm:col-span-2",
						type: "submit",
						children: "Save reassignment"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-1 text-xs text-muted sm:col-span-2",
						children: employee.assignmentHistory.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							item.effectiveDate,
							": ",
							item.department || "—",
							" · ",
							item.roleTitle || "—",
							" · ",
							item.employmentType,
							item.note ? ` · ${item.note}` : ""
						] }, item.id))
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "card grid gap-3 sm:grid-cols-2",
				onSubmit: (e) => {
					e.preventDefault();
					onMessage(changeSalary(employee.id, pay) ?? (monthlyFromPay(pay.basic, allowanceTotal(pay.allowances), pay.frequency) > employee.monthlyGross ? "Salary upgrade saved." : "Salary downgrade saved."));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-display text-2xl sm:col-span-2",
						children: "Salary upgrade or downgrade"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "New basic salary (₦)",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							type: "number",
							min: 0,
							value: pay.basic || "",
							onChange: (e) => setPay({
								...pay,
								basic: Number(e.target.value)
							})
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Pay frequency",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							className: "field mt-1",
							value: pay.frequency,
							onChange: (e) => setPay({
								...pay,
								frequency: e.target.value
							}),
							children: FREQUENCIES.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: item.value,
								children: item.label
							}, item.value))
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AllowanceFields, {
						items: pay.allowances,
						onChange: (allowances) => setPay({
							...pay,
							allowances
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Effective date",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							type: "date",
							value: pay.effectiveDate,
							onChange: (e) => setPay({
								...pay,
								effectiveDate: e.target.value
							})
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Note",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							value: pay.note,
							onChange: (e) => setPay({
								...pay,
								note: e.target.value
							}),
							placeholder: "Annual review, promotion, reduction"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted sm:col-span-2",
						children: [
							"New monthly equivalent ",
							naira(monthlyFromPay(pay.basic, allowanceTotal(pay.allowances), pay.frequency)),
							". Current ",
							naira(employee.monthlyGross),
							"."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "btn-primary sm:col-span-2",
						type: "submit",
						children: "Save salary change"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-1 text-xs text-muted sm:col-span-2",
						children: employee.salaryHistory.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							item.effectiveDate,
							": ",
							item.change,
							" · basic ",
							naira(item.basic),
							" · ",
							item.frequency,
							item.note ? ` · ${item.note}` : ""
						] }, item.id))
					})
				]
			})
		]
	});
}
function LoanFields({ loans, advances, onLoans, onAdvances }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-2 sm:col-span-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm",
				children: "Loans"
			}),
			loans.map((loan) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-2 sm:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "field",
						type: "date",
						value: loan.date,
						onChange: (e) => onLoans(loans.map((row) => row.id === loan.id ? {
							...row,
							date: e.target.value
						} : row))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "field",
						placeholder: "What the loan is for",
						value: loan.description,
						onChange: (e) => onLoans(loans.map((row) => row.id === loan.id ? {
							...row,
							description: e.target.value
						} : row))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "field",
						type: "number",
						min: 0,
						placeholder: "Principal",
						value: loan.principal || "",
						onChange: (e) => onLoans(loans.map((row) => row.id === loan.id ? {
							...row,
							principal: Number(e.target.value)
						} : row))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "field",
						type: "number",
						min: 0,
						placeholder: "Balance",
						value: loan.balance || "",
						onChange: (e) => onLoans(loans.map((row) => row.id === loan.id ? {
							...row,
							balance: Number(e.target.value)
						} : row))
					})
				]
			}, loan.id)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "btn-ghost",
				onClick: () => onLoans([...loans, {
					id: uid("lon"),
					date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
					description: "",
					principal: 0,
					balance: 0
				}]),
				children: "Add loan"
			})
		]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-2 sm:col-span-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm",
				children: "Salary advances"
			}),
			advances.map((advance) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-2 sm:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "field",
						type: "date",
						value: advance.date,
						onChange: (e) => onAdvances(advances.map((row) => row.id === advance.id ? {
							...row,
							date: e.target.value
						} : row))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "field",
						type: "number",
						min: 0,
						placeholder: "Amount",
						value: advance.amount || "",
						onChange: (e) => onAdvances(advances.map((row) => row.id === advance.id ? {
							...row,
							amount: Number(e.target.value)
						} : row))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "field",
						type: "number",
						min: 0,
						placeholder: "Balance",
						value: advance.balance || "",
						onChange: (e) => onAdvances(advances.map((row) => row.id === advance.id ? {
							...row,
							balance: Number(e.target.value)
						} : row))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "field",
						placeholder: "Note",
						value: advance.note,
						onChange: (e) => onAdvances(advances.map((row) => row.id === advance.id ? {
							...row,
							note: e.target.value
						} : row))
					})
				]
			}, advance.id)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "btn-ghost",
				onClick: () => onAdvances([...advances, {
					id: uid("adv"),
					date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
					amount: 0,
					balance: 0,
					note: ""
				}]),
				children: "Add salary advance"
			})
		]
	})] });
}
function pdfEscape(value) {
	return value.replace(/₦/g, "NGN ").replace(/[^\x20-\x7E]/g, " ").replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}
function wrapLine(value, width) {
	if (!value) return [""];
	const words = value.split(/\s+/);
	const lines = [];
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
function buildTextPdf(lines, spec = {
	width: 595,
	height: 842
}) {
	const fontSize = spec.fontSize ?? (spec.width < 300 ? 8 : 11);
	const margin = spec.margin ?? (spec.width < 300 ? 12 : 48);
	const leading = fontSize + 4;
	const chars = Math.max(16, Math.floor((spec.width - margin * 2) / (fontSize * .52)));
	const wrapped = lines.flatMap((line) => wrapLine(line, chars));
	const height = spec.fit ? Math.max(240, margin * 2 + wrapped.length * leading + 16) : spec.height;
	const perPage = spec.fit ? Math.max(1, wrapped.length) : Math.max(1, Math.floor((height - margin * 2) / leading));
	const chunks = [];
	for (let i = 0; i < wrapped.length; i += perPage) chunks.push(wrapped.slice(i, i + perPage));
	if (!chunks.length) chunks.push([""]);
	const fontId = 3;
	const objects = [
		"",
		"",
		`${fontId} 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n`
	];
	const kids = [];
	chunks.forEach((chunk, index) => {
		const pageId = 4 + index * 2;
		const contentId = pageId + 1;
		kids.push(`${pageId} 0 R`);
		const commands = [
			"BT",
			`/F1 ${fontSize} Tf`,
			`${leading} TL`,
			`${margin} ${height - margin - fontSize} Td`
		];
		for (const line of chunk) commands.push(`(${pdfEscape(line)}) Tj`, "T*");
		commands.push("ET");
		const stream = commands.join("\n");
		objects.push(`${pageId} 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 ${spec.width} ${height}] /Contents ${contentId} 0 R /Resources << /Font << /F1 ${fontId} 0 R >> >> >> endobj\n`, `${contentId} 0 obj << /Length ${stream.length} >> stream\n${stream}\nendstream endobj\n`);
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
function buildInvoicePdf(lines) {
	return buildTextPdf(lines);
}
var PAPER = {
	a4: {
		width: 595,
		height: 842,
		fontSize: 11,
		margin: 48
	},
	roll: {
		width: 227,
		height: 800,
		fontSize: 8,
		margin: 12,
		fit: true
	}
};
function htmlEscape(value) {
	return value.replace(/&/g, "&").replace(/</g, "<").replace(/>/g, ">");
}
function printDocument(title, lines, paper) {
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
function downloadPdf(blob, filename) {
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = filename;
	link.click();
	URL.revokeObjectURL(url);
}
async function shareFile(blob, filename, mail, ready) {
	const file = new File([blob], filename, { type: "application/pdf" });
	if (navigator.canShare?.({ files: [file] })) {
		await navigator.share({
			files: [file],
			title: mail.subject,
			text: mail.body
		});
		return ready;
	}
	downloadPdf(blob, filename);
	const href = `mailto:${encodeURIComponent(mail.to)}?subject=${encodeURIComponent(mail.subject)}&body=${encodeURIComponent(`${mail.body}\n\nThe PDF has been downloaded. Attach ${filename} before you send.`)}`;
	window.location.href = href;
	return "Your email app is opening. Attach the downloaded PDF.";
}
function emailInvoice(blob, filename, mail) {
	return shareFile(blob, filename, mail, "The invoice PDF is ready to send from your email or messaging app.");
}
function sendDocument(blob, filename, mail) {
	return shareFile(blob, filename, mail, "The PDF is ready to send from your email or messaging app.");
}
function companyLines(company) {
	const place = [
		company.address,
		company.city,
		company.state,
		company.country
	].filter(Boolean).join(", ");
	return [
		company.name,
		place,
		company.phone ? `Phone ${company.phone}` : "",
		company.email || "",
		company.tin ? `TIN ${company.tin}` : ""
	].filter((line) => line !== "");
}
function receiptLines(company, sale) {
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
			line.warranty ? `Warranty ${line.warranty}` : ""
		]),
		"",
		sale.vat ? `VAT ${naira(sale.vat)}` : "",
		sale.vatExclusive ? "This amount is VAT exclusive." : "",
		`Total ${naira(sale.net + sale.vat)}`
	].filter((line) => line !== void 0);
}
function invoiceLines(company, invoice, bankLine) {
	const place = [
		company.address,
		company.city,
		company.state
	].filter(Boolean).join(", ");
	const rows = invoice.lines ?? [];
	const itemLines = rows.length ? rows.flatMap((line) => [`${line.category ? `${line.category}: ` : ""}${line.item}  x${line.quantity}  ${naira(line.price).replace("₦", "NGN ")}  = ${naira(Math.round(line.quantity * line.price)).replace("₦", "NGN ")}`, line.description]) : [invoice.description];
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
		bankLine
	].filter((line) => line !== void 0 && line !== "");
}
var LINE_CATEGORIES = [
	"Sale",
	"Service",
	"Deposit"
];
function nextNumber(existing) {
	const next = existing.reduce((max, invoice) => {
		const match = /INV-(\d+)/.exec(invoice.number);
		return match ? Math.max(max, Number(match[1])) : max;
	}, 0) + 1;
	return `INV-${String(next).padStart(5, "0")}`;
}
function blankLine() {
	return {
		id: uid("line"),
		item: "",
		description: "",
		quantity: 1,
		price: 0,
		category: "Sale"
	};
}
async function readFile(file) {
	if (file.type.startsWith("image/")) {
		const data = await new Promise((resolve, reject) => {
			const img = new Image();
			const url = URL.createObjectURL(file);
			img.onload = () => {
				const scale = Math.min(1, 900 / Math.max(img.width, img.height));
				const canvas = document.createElement("canvas");
				canvas.width = Math.max(1, Math.round(img.width * scale));
				canvas.height = Math.max(1, Math.round(img.height * scale));
				canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
				URL.revokeObjectURL(url);
				resolve(canvas.toDataURL("image/jpeg", .72));
			};
			img.onerror = () => reject(/* @__PURE__ */ new Error("Could not read that image."));
			img.src = url;
		});
		return {
			name: file.name,
			data
		};
	}
	if (file.type === "application/pdf" && file.size <= 7e5) {
		const buf = await file.arrayBuffer();
		let binary = "";
		for (const byte of new Uint8Array(buf)) binary += String.fromCharCode(byte);
		return {
			name: file.name,
			data: `data:application/pdf;base64,${btoa(binary)}`
		};
	}
	throw new Error("Use a photo, or a PDF under 700 KB.");
}
function NewInvoice({ onCancel, onPosted }) {
	const company = useBooks((s) => s.company);
	const updateCompany = useBooks((s) => s.updateCompany);
	const invoices = useBooks((s) => s.invoices);
	const parties = useBooks((s) => s.parties);
	const banks = useBooks((s) => s.banks);
	const postInvoice = useBooks((s) => s.postInvoice);
	const addParty = useBooks((s) => s.addParty);
	const updateParty = useBooks((s) => s.updateParty);
	const customers = parties.filter((party) => party.kind === "customer");
	const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	const [title, setTitle] = (0, import_react.useState)("Invoice");
	const [subheading, setSubheading] = (0, import_react.useState)("");
	const [customer, setCustomer] = (0, import_react.useState)("");
	const [email, setEmail] = (0, import_react.useState)("");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [address, setAddress] = (0, import_react.useState)("");
	const [tin, setTin] = (0, import_react.useState)("");
	const [addingCustomer, setAddingCustomer] = (0, import_react.useState)(false);
	const [date, setDate] = (0, import_react.useState)(today);
	const [due, setDue] = (0, import_react.useState)(today);
	const [number, setNumber] = (0, import_react.useState)(nextNumber(invoices));
	const [orderNumber, setOrderNumber] = (0, import_react.useState)("");
	const [lines, setLines] = (0, import_react.useState)([blankLine()]);
	const [discount, setDiscount] = (0, import_react.useState)(0);
	const [vatClass, setVatClass] = (0, import_react.useState)("standard");
	const [notes, setNotes] = (0, import_react.useState)("");
	const [footer, setFooter] = (0, import_react.useState)("");
	const [logo, setLogo] = (0, import_react.useState)(company.logoDataUrl);
	(0, import_react.useEffect)(() => {
		if (company.logoDataUrl) setLogo((current) => current || company.logoDataUrl);
	}, [company.logoDataUrl]);
	const [attachment, setAttachment] = (0, import_react.useState)(null);
	const [editCompany, setEditCompany] = (0, import_react.useState)(false);
	const [msg, setMsg] = (0, import_react.useState)(null);
	const subtotal = lines.reduce((sum, line) => sum + Math.round((Number(line.quantity) || 0) * (Number(line.price) || 0)), 0);
	const discountUsed = Math.min(subtotal, Math.max(0, Math.round(discount) || 0));
	const net = Math.max(0, subtotal - discountUsed);
	const vat = vatClass === "standard" ? Math.round(net * VAT_RATE) : 0;
	const bank = banks.find((item) => item.kind === "bank") ?? banks[0];
	const bankLine = bank ? `Pay into ${bank.name}${bank.bankName ? `, ${bank.bankName}` : ""}${bank.number ? ` ${bank.number}` : ""}.` : "";
	function chooseCustomer(name) {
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
			attachmentData: attachment?.data ?? ""
		};
	}
	function save(thenSend) {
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
			vat
		};
		emailInvoice(buildInvoicePdf(invoiceLines(company, posted, bankLine)), `${number}.pdf`, {
			to: email,
			subject: `${title} ${number} from ${company.name}`,
			body: `Please find ${number} for ${naira(net + vat).replace("₦", "NGN ")}.${vatClass === "exclusive" ? " This invoice amount is VAT exclusive." : ""} It is due on ${due}.`
		}).then((note) => onPosted(`Invoice saved. ${note}`)).catch(() => onPosted("Invoice saved. Download the PDF from the list to attach it."));
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "space-y-4",
		onSubmit: (e) => {
			e.preventDefault();
			save(false);
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-3xl",
					children: "New invoice"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "btn-ghost",
					onClick: onCancel,
					children: "Back"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "card space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "text-base font-medium",
					children: "Company"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted",
					children: "Title, logo and the address printed on this invoice."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-4 lg:grid-cols-[1fr_180px_1fr]",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-sm",
								children: ["Title", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "field mt-1",
									value: title,
									onChange: (e) => setTitle(e.target.value)
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-sm",
								children: ["Subheading", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "field mt-1",
									value: subheading,
									placeholder: "Enter subheading",
									onChange: (e) => setSubheading(e.target.value)
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex min-h-28 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-line px-2 text-center text-xs text-muted",
							children: [
								logo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: logo,
									alt: "Company logo",
									className: "max-h-20 max-w-[140px] object-contain"
								}) : "No company logo yet",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mt-1",
									children: logo ? "Company logo. Choose a file to replace it." : "Add a logo in Settings, or drop one here."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "sr-only",
									type: "file",
									accept: "image/*",
									onChange: (e) => {
										const file = e.target.files?.[0];
										if (!file) return;
										readFile(file).then((fileLogo) => {
											setLogo(fileLogo.data);
											updateCompany({
												...company,
												logoDataUrl: fileLogo.data
											});
										}).catch((error) => setMsg(error.message));
									}
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex justify-end",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "text-xs text-muted",
									onClick: () => setEditCompany((open) => !open),
									children: editCompany ? "Done" : "Edit"
								})
							}), editCompany ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: "field",
										value: company.name,
										onChange: (e) => updateCompany({
											...company,
											name: e.target.value
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: "field",
										value: company.address,
										onChange: (e) => updateCompany({
											...company,
											address: e.target.value
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: "field",
										value: company.city,
										onChange: (e) => updateCompany({
											...company,
											city: e.target.value
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: "field",
										value: company.state,
										onChange: (e) => updateCompany({
											...company,
											state: e.target.value
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: "field",
										value: company.tin,
										onChange: (e) => updateCompany({
											...company,
											tin: e.target.value
										}),
										placeholder: "Tax number"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: "field",
										value: company.email,
										onChange: (e) => updateCompany({
											...company,
											email: e.target.value
										})
									})
								]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "leading-6",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-medium",
										children: company.name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: company.address }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: [company.city, company.state].filter(Boolean).join(", ") }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: company.country }),
									company.tin && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Tax number: ", company.tin] }),
									company.email && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: company.email })
								]
							})]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "card space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "text-base font-medium",
					children: "Billing"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted",
					children: "These details print on the invoice. The due date is when you expect to be paid."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-4 lg:grid-cols-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm",
							children: "Customer"
						}), customer && !addingCustomer ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "mt-1 w-full rounded-lg border border-line px-3 py-4 text-left",
							onClick: () => setAddingCustomer(true),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium",
									children: customer
								}),
								address && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mt-1 block text-xs text-muted",
									children: address
								}),
								phone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-xs text-muted",
									children: phone
								}),
								email && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-xs text-muted",
									children: email
								}),
								tin && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "block text-xs text-muted",
									children: ["TIN ", tin]
								})
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-1 space-y-2 rounded-lg border border-dashed border-line p-3",
							children: [
								customers.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									className: "field",
									value: "",
									onChange: (e) => chooseCustomer(e.target.value),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "",
										children: "Choose a saved customer"
									}), customers.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: item.name,
										children: item.name
									}, item.id))]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "field",
									placeholder: "Customer name",
									value: customer,
									onChange: (e) => setCustomer(e.target.value)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "field",
									placeholder: "Address",
									value: address,
									onChange: (e) => setAddress(e.target.value)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "field",
									placeholder: "Phone number",
									value: phone,
									onChange: (e) => setPhone(e.target.value)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "field",
									type: "email",
									placeholder: "Email",
									value: email,
									onChange: (e) => setEmail(e.target.value)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "field",
									placeholder: "TIN",
									value: tin,
									onChange: (e) => setTin(e.target.value)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "btn-ghost",
									onClick: () => {
										if (!customer.trim()) return;
										const known = customers.find((item) => item.name.toLowerCase() === customer.trim().toLowerCase());
										if (known) updateParty(known.id, {
											tin,
											phone,
											email,
											address
										});
										else addParty({
											name: customer.trim(),
											kind: "customer",
											tin,
											phone,
											email,
											address,
											smallCompany: false
										});
										setAddingCustomer(false);
									},
									children: "Use this customer"
								})
							]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-sm",
							children: ["Invoice date", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "field mt-1",
								type: "date",
								value: date,
								onChange: (e) => setDate(e.target.value),
								required: true
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-sm",
							children: ["Invoice number", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "field mt-1",
								value: number,
								onChange: (e) => setNumber(e.target.value),
								required: true
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-sm",
							children: ["Due date", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "field mt-1",
								type: "date",
								value: due,
								onChange: (e) => setDue(e.target.value),
								required: true
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-sm",
							children: ["Order number", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "field mt-1",
								value: orderNumber,
								placeholder: "Enter order number",
								onChange: (e) => setOrderNumber(e.target.value)
							})]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "card space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "overflow-x-auto",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
							className: "w-full min-w-[760px] text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "text-left text-muted",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-2",
										children: "Item"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Category" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Description" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "w-24",
										children: "Quantity"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "w-32",
										children: "Price"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "w-32 text-right",
										children: "Amount"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { className: "w-8" })
								]
							}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: lines.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "border-t border-line",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 pr-2",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											className: "field",
											value: line.item,
											onChange: (e) => setLines(lines.map((row) => row.id === line.id ? {
												...row,
												item: e.target.value
											} : row))
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "pr-2",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
											className: "field",
											value: line.category,
											onChange: (e) => setLines(lines.map((row) => row.id === line.id ? {
												...row,
												category: e.target.value
											} : row)),
											children: LINE_CATEGORIES.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: item }, item))
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "pr-2",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											className: "field",
											value: line.description,
											onChange: (e) => setLines(lines.map((row) => row.id === line.id ? {
												...row,
												description: e.target.value
											} : row))
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "pr-2",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											className: "field",
											type: "number",
											min: 1,
											value: line.quantity || "",
											onChange: (e) => setLines(lines.map((row) => row.id === line.id ? {
												...row,
												quantity: Number(e.target.value)
											} : row))
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "pr-2",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											className: "field",
											type: "number",
											min: 0,
											value: line.price || "",
											onChange: (e) => setLines(lines.map((row) => row.id === line.id ? {
												...row,
												price: Number(e.target.value)
											} : row))
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "num text-right",
										children: naira(Math.round((Number(line.quantity) || 0) * (Number(line.price) || 0)))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "text-right",
										children: lines.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "text-danger",
											onClick: () => setLines(lines.filter((row) => row.id !== line.id)),
											children: "×"
										})
									})
								]
							}, line.id)) })]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "text-sm",
						onClick: () => setLines([...lines, blankLine()]),
						children: "+ Add an item"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ml-auto grid w-full max-w-md gap-2 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Subtotal" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "num",
									children: naira(subtotal)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center justify-between gap-3",
								children: ["Discount", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "field w-32 text-right",
									type: "number",
									min: 0,
									value: discount || "",
									onChange: (e) => setDiscount(Number(e.target.value))
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center justify-between gap-3",
								children: ["VAT", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									className: "field w-52",
									value: vatClass,
									onChange: (e) => setVatClass(e.target.value),
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "standard",
											children: "Include VAT at 7.5%"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "zero",
											children: "Zero-rated"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "exempt",
											children: "Exempt"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "exclusive",
											children: "Do not include VAT"
										})
									]
								})]
							}),
							vatClass !== "exclusive" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "VAT" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "num",
									children: naira(vat)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between font-medium",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Total · Nigerian Naira" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "num",
									children: naira(net + vat)
								})]
							}),
							vatClass === "exclusive" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "rounded-lg border border-line bg-bg px-3 py-2 font-medium",
								children: "This invoice amount is VAT exclusive."
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Notes", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: "field mt-1 min-h-20",
							value: notes,
							placeholder: "Enter notes",
							onChange: (e) => setNotes(e.target.value)
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "card space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-base font-medium",
						children: "Advanced"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted",
						children: "Footer and a file to keep with this invoice. Sale and service are chosen on each line, so one invoice can contain both."
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Footer", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: "field mt-1 min-h-28",
							value: footer,
							placeholder: "Enter footer",
							onChange: (e) => setFooter(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex min-h-20 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-line text-xs text-muted",
						children: [attachment ? attachment.name : "Drop a file here to attach", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "sr-only",
							type: "file",
							accept: "image/*,application/pdf",
							onChange: (e) => {
								const file = e.target.files?.[0];
								if (!file) return;
								readFile(file).then(setAttachment).catch((error) => setMsg(error.message));
							}
						})]
					})
				]
			}),
			msg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm",
				children: msg
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap justify-end gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "btn-ghost",
						onClick: onCancel,
						children: "Cancel"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						className: "btn-primary",
						children: "Save"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "btn-ghost",
						onClick: () => save(true),
						children: "Send to"
					})
				]
			})
		]
	});
}
function Locked$1() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-muted",
		children: "Your role cannot change this. Ask an administrator."
	});
}
function Inventory({ role }) {
	const items = useBooks((s) => s.items);
	const banks = useBooks((s) => s.banks);
	const accounts = useBooks((s) => s.accounts);
	const addStockItem = useBooks((s) => s.addStockItem);
	const updateStockItem = useBooks((s) => s.updateStockItem);
	const removeStockItem = useBooks((s) => s.removeStockItem);
	const receiveStock = useBooks((s) => s.receiveStock);
	const allowed = can(role, "inventory");
	const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	const [name, setName] = (0, import_react.useState)("");
	const [sku, setSku] = (0, import_react.useState)("");
	const [unit, setUnit] = (0, import_react.useState)("each");
	const [cost, setCost] = (0, import_react.useState)("");
	const [price, setPrice] = (0, import_react.useState)("");
	const [quantity, setQuantity] = (0, import_react.useState)("");
	const [reorder, setReorder] = (0, import_react.useState)("0");
	const [vatClass, setVatClass] = (0, import_react.useState)("standard");
	const [warranty, setWarranty] = (0, import_react.useState)("");
	const [date, setDate] = (0, import_react.useState)(today);
	const [msg, setMsg] = (0, import_react.useState)(null);
	const [editing, setEditing] = (0, import_react.useState)(null);
	const [receiveId, setReceiveId] = (0, import_react.useState)(items[0]?.id ?? "");
	const [receiveQty, setReceiveQty] = (0, import_react.useState)("");
	const [receiveCost, setReceiveCost] = (0, import_react.useState)("");
	const [payFrom, setPayFrom] = (0, import_react.useState)(banks.find((bank) => bank.kind === "cash")?.accountCode ?? banks[0]?.accountCode ?? "2000");
	const payables = accounts.find((account) => account.code === "2000");
	const value = items.reduce((sum, item) => sum + Math.round(item.quantity * item.cost), 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-3xl",
				children: "Inventory"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Goods held for sale. Opening quantities are posted to inventory and opening balances. Later receipts debit inventory and credit the account you choose."
			})] }),
			!allowed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Locked$1, {}),
			allowed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "card grid gap-3 sm:grid-cols-2",
				onSubmit: (e) => {
					e.preventDefault();
					const err = addStockItem({
						name,
						sku,
						unit,
						cost: Number(cost),
						price: Number(price),
						quantity: Number(quantity),
						reorder: Number(reorder),
						vatClass,
						warranty,
						date
					});
					setMsg(err ?? "Item added.");
					if (!err) {
						setName("");
						setSku("");
						setCost("");
						setPrice("");
						setQuantity("");
						setWarranty("");
					}
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Item", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							value: name,
							onChange: (e) => setName(e.target.value),
							required: true
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["SKU", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							value: sku,
							onChange: (e) => setSku(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Unit", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							value: unit,
							onChange: (e) => setUnit(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Date", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							type: "date",
							value: date,
							onChange: (e) => setDate(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Cost price (₦)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							type: "number",
							min: 0,
							value: cost,
							onChange: (e) => setCost(e.target.value),
							required: true
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Selling price (₦)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							type: "number",
							min: 0,
							value: price,
							onChange: (e) => setPrice(e.target.value),
							required: true
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Quantity on hand", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							type: "number",
							min: 0,
							step: "any",
							value: quantity,
							onChange: (e) => setQuantity(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Reorder level", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							type: "number",
							min: 0,
							value: reorder,
							onChange: (e) => setReorder(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["VAT", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: "field mt-1",
							value: vatClass,
							onChange: (e) => setVatClass(e.target.value),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "standard",
									children: "Include VAT at 7.5%"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "zero",
									children: "Zero-rated"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "exempt",
									children: "Exempt"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "exclusive",
									children: "Do not include VAT"
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm sm:col-span-2",
						children: ["Warranty terms, optional", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: "field mt-1 min-h-16",
							value: warranty,
							placeholder: "Leave blank if this item has no warranty",
							onChange: (e) => setWarranty(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "self-end",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: "btn-primary",
							type: "submit",
							children: "Add item"
						})
					}),
					msg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm sm:col-span-2",
						children: msg
					})
				]
			}),
			allowed && items.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "card grid gap-3 sm:grid-cols-2",
				onSubmit: (e) => {
					e.preventDefault();
					const err = receiveStock({
						itemId: receiveId,
						date,
						quantity: Number(receiveQty),
						unitCost: Number(receiveCost),
						payFrom
					});
					setMsg(err ?? "Stock received and posted.");
					if (!err) {
						setReceiveQty("");
						setReceiveCost("");
					}
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-display text-xl sm:col-span-2",
						children: "Receive stock"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Item", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							className: "field mt-1",
							value: receiveId,
							onChange: (e) => setReceiveId(e.target.value),
							children: items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: item.id,
								children: item.name
							}, item.id))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Paid from", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: "field mt-1",
							value: payFrom,
							onChange: (e) => setPayFrom(e.target.value),
							children: [banks.map((bank) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: bank.accountCode,
								children: bank.name
							}, bank.id)), payables && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "2000",
								children: "Trade payables"
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Quantity", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							type: "number",
							min: 0,
							step: "any",
							value: receiveQty,
							onChange: (e) => setReceiveQty(e.target.value),
							required: true
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Unit cost (₦)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							type: "number",
							min: 0,
							value: receiveCost,
							onChange: (e) => setReceiveCost(e.target.value),
							required: true
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "btn-ghost sm:col-span-2",
						type: "submit",
						children: "Post receipt"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "card",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm",
						children: ["Stock value ", naira(value)]
					}),
					items.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted",
						children: "No items yet."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-2 overflow-x-auto",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
							className: "w-full min-w-[720px] text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "text-left text-muted",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-2",
										children: "Item"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "On hand" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Cost" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Price" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Value" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {})
								]
							}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", {
								className: "border-t border-line",
								children: editing === item.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ItemEdit, {
									item,
									onClose: () => setEditing(null),
									onSave: (patch) => {
										updateStockItem(item.id, patch);
										setEditing(null);
									}
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
										className: "py-2",
										children: [
											item.name,
											item.sku ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-muted",
												children: [" · ", item.sku]
											}) : null,
											item.quantity <= item.reorder ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-danger",
												children: " · low"
											}) : null
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", { children: [
										item.quantity,
										" ",
										item.unit
									] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "num",
										children: naira(item.cost)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "num",
										children: naira(item.price)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "num",
										children: naira(Math.round(item.quantity * item.cost))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
										className: "text-right",
										children: [allowed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											className: "text-sm",
											onClick: () => setEditing(item.id),
											children: "Edit"
										}), allowed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											className: "ml-3 text-danger",
											onClick: () => setMsg(removeStockItem(item.id) ?? "Item removed."),
											children: "Remove"
										})]
									})
								] })
							}, item.id)) })]
						})
					})
				]
			})
		]
	});
}
function ItemEdit({ item, onSave, onClose }) {
	const [name, setName] = (0, import_react.useState)(item.name);
	const [sku, setSku] = (0, import_react.useState)(item.sku);
	const [unit, setUnit] = (0, import_react.useState)(item.unit);
	const [price, setPrice] = (0, import_react.useState)(String(item.price));
	const [reorder, setReorder] = (0, import_react.useState)(String(item.reorder));
	const [vatClass, setVatClass] = (0, import_react.useState)(item.vatClass);
	const [warranty, setWarranty] = (0, import_react.useState)(item.warranty ?? "");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
		className: "py-2",
		colSpan: 6,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-2 sm:grid-cols-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field",
					value: name,
					onChange: (e) => setName(e.target.value)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field",
					value: sku,
					onChange: (e) => setSku(e.target.value),
					placeholder: "SKU"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field",
					value: unit,
					onChange: (e) => setUnit(e.target.value)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field",
					type: "number",
					min: 0,
					value: price,
					onChange: (e) => setPrice(e.target.value)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field",
					type: "number",
					min: 0,
					value: reorder,
					onChange: (e) => setReorder(e.target.value)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					className: "field",
					value: vatClass,
					onChange: (e) => setVatClass(e.target.value),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "standard",
							children: "VAT 7.5%"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "zero",
							children: "Zero-rated"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "exempt",
							children: "Exempt"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "exclusive",
							children: "VAT exclusive"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					className: "field min-h-16 sm:col-span-3",
					value: warranty,
					placeholder: "Warranty terms, optional",
					onChange: (e) => setWarranty(e.target.value)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2 sm:col-span-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "btn-primary",
						type: "button",
						onClick: () => onSave({
							name,
							sku,
							unit,
							price: Number(price),
							reorder: Number(reorder),
							vatClass,
							warranty
						}),
						children: "Save"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "btn-ghost",
						type: "button",
						onClick: onClose,
						children: "Cancel"
					})]
				})
			]
		})
	});
}
function customerPurchases(customer, sales, invoices) {
	const name = customer.name.trim().toLowerCase();
	const till = sales.filter((sale) => sale.customerId === customer.id || sale.customer.trim().toLowerCase() === name);
	const billed = invoices.filter((invoice) => invoice.customer.trim().toLowerCase() === name);
	const rows = [...till.map((sale) => ({
		id: sale.id,
		date: sale.date,
		ref: sale.number,
		kind: "Till",
		detail: sale.lines.map((line) => `${line.name} × ${line.quantity}${line.serial ? ` · ${line.serial}` : ""}`).join(", "),
		total: sale.net + sale.vat
	})), ...billed.map((invoice) => ({
		id: invoice.id,
		date: invoice.date,
		ref: invoice.number,
		kind: "Invoice",
		detail: invoice.description,
		total: (invoice.net || 0) + (invoice.vat || 0)
	}))].sort((a, b) => b.date.localeCompare(a.date));
	return {
		rows,
		total: rows.reduce((sum, row) => sum + row.total, 0)
	};
}
function PurchaseHistory({ customer, sales, invoices }) {
	const { rows, total } = customerPurchases(customer, sales, invoices);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-2 border-t border-line pt-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm font-medium",
				children: [
					"Purchase history · ",
					rows.length,
					" · ",
					naira(total)
				]
			}),
			rows.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "No purchases yet."
			}),
			rows.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-start justify-between gap-2 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
					row.date,
					" · ",
					row.kind,
					" ",
					row.ref,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block text-xs text-muted",
						children: row.detail
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "num",
					children: naira(row.total)
				})]
			}, row.id))
		]
	});
}
function CustomerTotals({ customers, sales, invoices, onOpen }) {
	const rows = customers.map((customer) => {
		const history = customerPurchases(customer, sales, invoices);
		return {
			customer,
			count: history.rows.length,
			total: history.total,
			last: history.rows[0]?.date ?? ""
		};
	}).sort((a, b) => b.total - a.total);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-2 border-t border-line pt-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm font-medium",
			children: "Purchase history"
		}), rows.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			className: "flex w-full items-center justify-between gap-3 text-left text-sm",
			onClick: () => onOpen(row.customer.id),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [row.customer.name, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "block text-xs text-muted",
				children: row.count ? `${row.count} purchases · last ${row.last}` : "No purchases yet"
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "num",
				children: naira(row.total)
			})]
		}, row.customer.id))]
	});
}
function PointOfSale({ role }) {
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
	const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	const [date, setDate] = (0, import_react.useState)(today);
	const [customerId, setCustomerId] = (0, import_react.useState)("");
	const [registering, setRegistering] = (0, import_react.useState)(false);
	const [regName, setRegName] = (0, import_react.useState)("");
	const [regPhone, setRegPhone] = (0, import_react.useState)("");
	const [regEmail, setRegEmail] = (0, import_react.useState)("");
	const [regAddress, setRegAddress] = (0, import_react.useState)("");
	const [regTin, setRegTin] = (0, import_react.useState)("");
	const [payAccount, setPayAccount] = (0, import_react.useState)(banks.find((bank) => bank.kind === "cash")?.accountCode ?? banks[0]?.accountCode ?? "");
	const [vatExclusive, setVatExclusive] = (0, import_react.useState)(false);
	const [itemId, setItemId] = (0, import_react.useState)(items[0]?.id ?? "");
	const [qty, setQty] = (0, import_react.useState)("1");
	const [serial, setSerial] = (0, import_react.useState)("");
	const [msg, setMsg] = (0, import_react.useState)(null);
	const [email, setEmail] = (0, import_react.useState)("");
	const [cart, setCart] = (0, import_react.useState)([]);
	const company = useBooks((s) => s.company);
	const lines = cart.map((line) => {
		const item = items.find((row) => row.id === line.itemId);
		const amount = Math.round(line.quantity * line.price);
		const vat = !item || vatExclusive || item.vatClass !== "standard" ? 0 : Math.round(amount * VAT_RATE);
		return {
			...line,
			name: item?.name ?? "Removed",
			amount,
			vat
		};
	});
	const net = lines.reduce((sum, line) => sum + line.amount, 0);
	const vat = lines.reduce((sum, line) => sum + line.vat, 0);
	const selected = customers.find((party) => party.id === customerId);
	function openRegister(existing) {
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
		const details = {
			name: regName.trim(),
			phone: regPhone,
			email: regEmail,
			address: regAddress,
			tin: regTin,
			kind: "customer",
			smallCompany: false
		};
		const id = known ? (updateParty(known.id, details), known.id) : addParty(details);
		setCustomerId(id);
		setEmail(regEmail);
		setRegistering(false);
		setMsg(known ? "Customer updated." : "Customer registered.");
	}
	function slip(sale, paper) {
		const body = receiptLines(company, sale);
		if (paper === "80mm") return {
			title: sale.number,
			lines: body,
			blob: buildTextPdf(["RECEIPT", ...body], PAPER.roll)
		};
		return {
			title: sale.number,
			lines: body,
			blob: buildTextPdf(["RECEIPT", ...body], PAPER.a4)
		};
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-3xl",
				children: "Point of sale"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Sell stocked items. Print an 80mm till slip or a standard page. Serial number and warranty are optional and print only when you fill them in."
			})] }),
			!allowed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Locked$1, {}),
			allowed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "card space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-end justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "min-w-56 flex-1 text-sm",
							children: ["Customer", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								className: "field mt-1",
								value: customerId,
								onChange: (e) => {
									const id = e.target.value;
									setCustomerId(id);
									const known = customers.find((party) => party.id === id);
									if (known?.email) setEmail(known.email);
								},
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "",
									children: "Walk-in"
								}), customers.map((party) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: party.id,
									children: party.name
								}, party.id))]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: "btn-ghost",
							type: "button",
							onClick: () => openRegister(selected),
							children: selected ? "Edit customer" : "Register customer"
						})]
					}),
					selected && !registering && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: [
							selected.phone,
							selected.email,
							selected.address,
							selected.tin && `TIN ${selected.tin}`
						].filter(Boolean).join(" · ") || "No contact details yet."
					}),
					registering && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-2 sm:grid-cols-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "field",
								placeholder: "Name",
								value: regName,
								onChange: (e) => setRegName(e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "field",
								placeholder: "Phone",
								value: regPhone,
								onChange: (e) => setRegPhone(e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "field",
								type: "email",
								placeholder: "Email",
								value: regEmail,
								onChange: (e) => setRegEmail(e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "field",
								placeholder: "TIN",
								value: regTin,
								onChange: (e) => setRegTin(e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "field sm:col-span-2",
								placeholder: "Address",
								value: regAddress,
								onChange: (e) => setRegAddress(e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2 sm:col-span-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									className: "btn-primary",
									type: "button",
									onClick: saveCustomer,
									children: "Save customer"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									className: "btn-ghost",
									type: "button",
									onClick: () => setRegistering(false),
									children: "Cancel"
								})]
							})
						]
					}),
					selected && !registering && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PurchaseHistory, {
						customer: selected,
						sales,
						invoices
					}),
					!selected && !registering && customers.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CustomerTotals, {
						customers,
						sales,
						invoices,
						onOpen: setCustomerId
					})
				]
			}),
			items.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Add items under Inventory before taking a sale."
			}),
			allowed && items.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "card space-y-3",
				onSubmit: (e) => {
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
						lines: cart
					});
					setMsg(err ?? "Sale posted. Print it from the list below.");
					if (!err) {
						setCart([]);
						setSerial("");
					}
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-sm",
								children: ["Date", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "field mt-1",
									type: "date",
									value: date,
									onChange: (e) => setDate(e.target.value)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-sm",
								children: ["Paid into", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									className: "field mt-1",
									value: payAccount,
									onChange: (e) => setPayAccount(e.target.value),
									children: [banks.map((bank) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: bank.accountCode,
										children: bank.name
									}, bank.id)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "1100",
										children: "On account (receivables)"
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm",
								children: ["This sale", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "mt-1 block rounded-lg border border-line px-3 py-2",
									children: [selected ? selected.name : "Walk-in", payAccount === "1100" && !selected ? " — register a customer for credit" : ""]
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-2 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: vatExclusive,
							onChange: (e) => setVatExclusive(e.target.checked)
						}), "Do not include VAT. The sale amount is VAT exclusive."]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-2 sm:grid-cols-[1fr_120px_1fr_auto]",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								className: "field",
								value: itemId,
								onChange: (e) => setItemId(e.target.value),
								children: items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
									value: item.id,
									children: [
										item.name,
										" · ",
										item.quantity,
										" ",
										item.unit,
										" · ",
										naira(item.price)
									]
								}, item.id))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "field",
								type: "number",
								min: 0,
								step: "any",
								value: qty,
								onChange: (e) => setQty(e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "field",
								value: serial,
								placeholder: "Serial number, optional",
								onChange: (e) => setSerial(e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: "btn-ghost",
								type: "button",
								onClick: () => {
									const item = items.find((row) => row.id === itemId);
									if (!item || !(Number(qty) > 0)) return;
									setCart((rows) => [...rows, {
										key: uid("cart"),
										itemId: item.id,
										quantity: Number(qty),
										price: item.price,
										serial,
										warranty: item.warranty ?? ""
									}]);
									setSerial("");
								},
								children: "Add"
							})
						]
					}),
					lines.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: "No items in this sale yet."
					}),
					lines.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2 border-t border-line py-2 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
										line.name,
										" × ",
										line.quantity
									] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "num",
										children: naira(line.amount)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "text-danger",
										onClick: () => setCart(cart.filter((row) => row.key !== line.key)),
										children: "Remove"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-xs text-muted",
								children: ["Serial number, optional", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "field mt-1",
									value: line.serial,
									onChange: (e) => setCart(cart.map((row) => row.key === line.key ? {
										...row,
										serial: e.target.value
									} : row))
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-xs text-muted",
								children: ["Warranty, optional", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									className: "field mt-1 min-h-16",
									value: line.warranty,
									placeholder: "Leave blank to omit warranty from the receipt",
									onChange: (e) => setCart(cart.map((row) => row.key === line.key ? {
										...row,
										warranty: e.target.value
									} : row))
								})]
							})
						]
					}, line.key)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Total" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "num",
								children: naira(net + vat)
							})]
						}), vatExclusive && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 rounded-lg border border-line bg-bg px-3 py-2 font-medium",
							children: "This sale amount is VAT exclusive."
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "btn-primary",
						type: "submit",
						children: "Take payment"
					}),
					msg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm",
						children: msg
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-2",
				children: sales.map((sale) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "card space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-medium",
							children: [
								sale.number,
								" · ",
								sale.customer || "Walk-in"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted",
							children: [
								sale.date,
								" · ",
								sale.payName,
								" · ",
								sale.lines.map((line) => `${line.name} × ${line.quantity}${line.serial ? ` · ${line.serial}` : ""}`).join(", ")
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "num",
							children: naira(sale.net + sale.vat)
						}),
						sale.vatExclusive && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-medium",
							children: "This sale amount is VAT exclusive."
						}),
						sale.lines.some((line) => line.warranty) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted",
							children: sale.lines.filter((line) => line.warranty).map((line) => `${line.name}: ${line.warranty}`).join(" ")
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									className: "btn-ghost",
									type: "button",
									onClick: () => setMsg(printDocument(sale.number, slip(sale, "80mm").lines, "80mm") ?? "Opening the 80mm slip."),
									children: "Print 80mm"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									className: "btn-ghost",
									type: "button",
									onClick: () => setMsg(printDocument(sale.number, slip(sale, "a4").lines, "a4") ?? "Opening the standard page."),
									children: "Print standard"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									className: "btn-ghost",
									type: "button",
									onClick: () => downloadPdf(slip(sale, "80mm").blob, `${sale.number}-80mm.pdf`),
									children: "Download 80mm"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									className: "btn-ghost",
									type: "button",
									onClick: () => downloadPdf(slip(sale, "a4").blob, `${sale.number}.pdf`),
									children: "Download standard"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "field w-56",
								type: "email",
								placeholder: "Email this receipt",
								value: email,
								onChange: (e) => setEmail(e.target.value)
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: "btn-primary",
								type: "button",
								onClick: () => {
									sendDocument(slip(sale, "a4").blob, `${sale.number}.pdf`, {
										to: email || sale.customerEmail || "",
										subject: `Receipt ${sale.number} from ${company.name}`,
										body: `Receipt ${sale.number} for ${naira(sale.net + sale.vat).replace("₦", "NGN ")}.`
									}).then(setMsg).catch(() => setMsg("Could not open sharing. Download the receipt instead."));
								},
								children: "Send"
							})]
						})
					]
				}, sale.id))
			})
		]
	});
}
var JOB_FLOW = [
	"requested",
	"survey",
	"quoted",
	"accepted",
	"scheduled",
	"on-site",
	"completed"
];
function ClientPortal() {
	const retainerId = useBooks((s) => s.sessionClientId);
	const retainers = useBooks((s) => s.retainers);
	const parties = useBooks((s) => s.parties);
	const tickets = useBooks((s) => s.tickets);
	const jobs = useBooks((s) => s.jobs);
	const company = useBooks((s) => s.company);
	const signOut = useBooks((s) => s.signOut);
	const addTicket = useBooks((s) => s.addTicket);
	const addJob = useBooks((s) => s.addJob);
	const retainer = retainers.find((row) => row.id === retainerId);
	const party = parties.find((row) => row.id === retainer?.partyId);
	const [kind, setKind] = (0, import_react.useState)("problem");
	const [title, setTitle] = (0, import_react.useState)("");
	const [detail, setDetail] = (0, import_react.useState)("");
	const [site, setSite] = (0, import_react.useState)("");
	const [priority, setPriority] = (0, import_react.useState)("P3");
	const [msg, setMsg] = (0, import_react.useState)(null);
	if (!retainer || !party) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-lg px-6 py-16",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "This retainer is no longer active." }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			className: "btn-primary mt-4",
			onClick: signOut,
			children: "Sign out"
		})]
	});
	const mineTickets = tickets.filter((row) => row.retainerId === retainer.id);
	const mineJobs = jobs.filter((row) => row.partyId === party.id);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-3xl space-y-6 px-4 py-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex items-start justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[13px] tracking-[0.08em] text-muted",
						style: { fontFamily: "\"Bebas Neue\", sans-serif" },
						children: "firstlightbooks"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display text-4xl leading-none",
						children: company.tradingName || company.name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-sm text-muted",
						children: [
							party.name,
							" · ",
							retainer.number,
							" · ",
							retainer.cycle
						]
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "btn-ghost",
					onClick: signOut,
					"aria-label": "Sign out",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "size-4" })
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "card space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: kind === "problem" ? "btn-primary" : "btn-ghost",
						type: "button",
						onClick: () => setKind("problem"),
						children: "Something is broken"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: kind === "work" ? "btn-primary" : "btn-ghost",
						type: "button",
						onClick: () => setKind("work"),
						children: "I need new work"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "space-y-3",
					onSubmit: (e) => {
						e.preventDefault();
						const err = kind === "problem" ? addTicket({
							retainerId: retainer.id,
							title,
							detail,
							priority,
							channel: "portal",
							inside: true,
							by: party.name
						}) : addJob({
							partyId: party.id,
							title,
							detail,
							site,
							by: party.name
						});
						setMsg(err ?? (kind === "problem" ? "Request logged. Firstlight can see it." : "Job requested. Firstlight will quote it."));
						if (!err) {
							setTitle("");
							setDetail("");
							setSite("");
						}
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field",
							placeholder: kind === "problem" ? "What is wrong?" : "What do you need done?",
							value: title,
							onChange: (e) => setTitle(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: "field min-h-24",
							placeholder: "Add the site, the system, and what you have already tried.",
							value: detail,
							onChange: (e) => setDetail(e.target.value)
						}),
						kind === "problem" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-sm",
							children: ["How badly is the business affected?", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								className: "field mt-1",
								value: priority,
								onChange: (e) => setPriority(e.target.value),
								children: Object.keys(SLA).map((key) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
									value: key,
									children: [
										key,
										" · ",
										SLA[key].label
									]
								}, key))
							})]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field",
							placeholder: "Site or office",
							value: site,
							onChange: (e) => setSite(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: "btn-primary",
							type: "submit",
							children: kind === "problem" ? "Log request" : "Request the job"
						}),
						msg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm",
							children: msg
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-2xl",
						children: "Your requests"
					}),
					mineTickets.length === 0 && mineJobs.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: "Nothing open yet."
					}),
					mineTickets.map((ticket) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClientTicket, { ticket }, ticket.id)),
					mineJobs.map((job) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "card space-y-2 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-medium",
								children: [
									job.number,
									" · ",
									job.title
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-muted",
								children: [
									jobStatusLabel(job.status),
									job.site ? ` · ${job.site}` : "",
									job.scheduledFor ? ` · ${job.scheduledFor}` : ""
								]
							}),
							job.lines.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Quotation ", naira(job.lines.reduce((sum, line) => sum + Math.round(line.quantity * line.price), 0))] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NoteList, { notes: job.notes })
						]
					}, job.id))
				]
			})
		]
	});
}
function ClientTicket({ ticket }) {
	const [now, setNow] = (0, import_react.useState)(() => (/* @__PURE__ */ new Date()).toISOString());
	(0, import_react.useEffect)(() => {
		const timer = window.setInterval(() => setNow((/* @__PURE__ */ new Date()).toISOString()), 3e4);
		return () => window.clearInterval(timer);
	}, []);
	const clock = ticketElapsed(ticket, now);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "card space-y-2 text-sm",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "font-medium",
				children: [
					ticket.number,
					" · ",
					ticket.title
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-muted",
				children: [
					ticketStatusLabel(ticket.status),
					" · ",
					ticket.priority,
					" ",
					clock.rule.label,
					ticket.assignee ? ` · ${ticket.assignee}` : ""
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-muted",
				children: slaSentence(ticket, now)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NoteList, { notes: ticket.notes })
		]
	});
}
function NoteList({ notes }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "space-y-1 border-t border-line pt-2 text-xs text-muted",
		children: notes.map((note) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
			note.at.slice(0, 16).replace("T", " "),
			" · ",
			note.by,
			": ",
			note.text
		] }, note.at + note.text))
	});
}
function ServiceDesk({ role, userName }) {
	const [tab, setTab] = (0, import_react.useState)("queue");
	if (!can(role, "desk")) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
		className: "font-display text-3xl",
		children: "Service desk"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-muted",
		children: "You do not have access to the service desk."
	})] });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-3xl",
				children: "Service desk"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Retainer requests are timed against the agreement. New jobs are quoted, then invoiced into the books. Clients sign in with the email on their retainer."
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: tab === "queue" ? "btn-primary" : "btn-ghost",
						type: "button",
						onClick: () => setTab("queue"),
						children: "Queue"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: tab === "retainers" ? "btn-primary" : "btn-ghost",
						type: "button",
						onClick: () => setTab("retainers"),
						children: "Retainers"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: tab === "log" ? "btn-primary" : "btn-ghost",
						type: "button",
						onClick: () => setTab("log"),
						children: "Log for a client"
					})
				]
			}),
			tab === "queue" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Queue, { userName }),
			tab === "retainers" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Retainers, {}),
			tab === "log" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogForClient, { userName })
		]
	});
}
function Queue({ userName }) {
	const tickets = useBooks((s) => s.tickets);
	const jobs = useBooks((s) => s.jobs);
	const parties = useBooks((s) => s.parties);
	const name = (id) => parties.find((party) => party.id === id)?.name ?? "Client";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3",
		children: [
			tickets.length === 0 && jobs.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "No requests yet. Open a retainer, then log one, or wait for the client to sign in."
			}),
			tickets.map((ticket) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TicketCard, {
				ticket,
				client: name(ticket.partyId),
				userName
			}, ticket.id)),
			jobs.map((job) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(JobCard, {
				job,
				client: name(job.partyId),
				userName
			}, job.id))
		]
	});
}
function slaSentence(ticket, now) {
	const { response, restore, rule } = ticketElapsed(ticket, now);
	if (ticket.status === "waiting") return `Clock paused — waiting on the ${ticket.waitingOn || "client"}.`;
	if (ticket.status === "closed" || ticket.status === "restored") return `Restored in ${formatMinutes(restore)}. Response took ${formatMinutes(response)}.`;
	const responseLeft = rule.response - response;
	const restoreLeft = rule.restore - restore;
	return `${ticket.acknowledgedAt ? "Seen" : responseLeft >= 0 ? `Response due in ${formatMinutes(responseLeft)}` : `Response missed by ${formatMinutes(-responseLeft)}`}. ${restoreLeft >= 0 ? `restore due in ${formatMinutes(restoreLeft)}` : `restore missed by ${formatMinutes(-restoreLeft)}`}.`;
}
function TicketCard({ ticket, client, userName }) {
	const users = useBooks((s) => s.users);
	const setTicketStatus = useBooks((s) => s.setTicketStatus);
	const addTicketNote = useBooks((s) => s.addTicketNote);
	const billTicket = useBooks((s) => s.billTicket);
	const creditTicket = useBooks((s) => s.creditTicket);
	const [now, setNow] = (0, import_react.useState)(() => (/* @__PURE__ */ new Date()).toISOString());
	const [note, setNote] = (0, import_react.useState)("");
	const [amount, setAmount] = (0, import_react.useState)("");
	const [percent, setPercent] = (0, import_react.useState)("10");
	const [msg, setMsg] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		const timer = window.setInterval(() => setNow((/* @__PURE__ */ new Date()).toISOString()), 3e4);
		return () => window.clearInterval(timer);
	}, []);
	const today = now.slice(0, 10);
	const clock = ticketElapsed(ticket, now);
	const missed = !ticket.acknowledgedAt && clock.response > clock.rule.response || !ticket.restoredAt && clock.restore > clock.rule.restore;
	const move = (status, waitingOn) => {
		setMsg(setTicketStatus(ticket.id, status, { waitingOn }));
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "card space-y-3 text-sm",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-start justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "font-medium",
					children: [
						ticket.number,
						" · ",
						ticket.title
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs text-muted",
					children: [
						client,
						" · ",
						ticket.channel,
						" · ",
						ticket.priority,
						" ",
						clock.rule.label,
						" · ",
						ticket.inside ? "Inside retainer" : "Outside retainer"
					]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-xs",
					children: ticketStatusLabel(ticket.status)
				})]
			}),
			ticket.detail && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: ticket.detail }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: missed ? "text-danger" : "text-muted",
				children: slaSentence(ticket, now)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [
					ticket.status === "open" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "btn-ghost",
						type: "button",
						onClick: () => move("acknowledged"),
						children: "Acknowledge"
					}),
					(ticket.status === "acknowledged" || ticket.status === "waiting") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "btn-ghost",
						type: "button",
						onClick: () => move("in-progress"),
						children: "Start work"
					}),
					ticket.status !== "waiting" && ticket.status !== "closed" && ticket.status !== "restored" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: "btn-ghost",
							type: "button",
							onClick: () => move("waiting", "client"),
							children: "Wait on client"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: "btn-ghost",
							type: "button",
							onClick: () => move("waiting", "parts"),
							children: "Wait on parts"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: "btn-ghost",
							type: "button",
							onClick: () => move("waiting", "isp"),
							children: "Wait on ISP or power"
						})
					] }),
					ticket.status !== "restored" && ticket.status !== "closed" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "btn-primary",
						type: "button",
						onClick: () => move("restored"),
						children: "Mark restored"
					}),
					ticket.status === "restored" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "btn-ghost",
						type: "button",
						onClick: () => move("closed"),
						children: "Close"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "block text-xs",
				children: ["Assignee", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					className: "field mt-1",
					value: ticket.assignee,
					onChange: (e) => setTicketStatus(ticket.id, ticket.status, { assignee: e.target.value }),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "",
						children: "Unassigned"
					}), users.filter((user) => user.active).map((user) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: user.name,
						children: user.name
					}, user.id))]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NoteList, { notes: ticket.notes }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "flex gap-2",
				onSubmit: (e) => {
					e.preventDefault();
					addTicketNote(ticket.id, userName, note);
					setNote("");
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field",
					placeholder: "Update the client will see",
					value: note,
					onChange: (e) => setNote(e.target.value)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "btn-ghost",
					type: "submit",
					children: "Add"
				})]
			}),
			!ticket.inside && !ticket.invoiceId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-end gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "text-xs",
					children: ["Invoice amount", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "field mt-1",
						inputMode: "numeric",
						value: amount,
						onChange: (e) => setAmount(e.target.value)
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "btn-primary",
					type: "button",
					onClick: () => setMsg(billTicket(ticket.id, today, Number(amount) || 0) ?? "Invoiced in the books."),
					children: "Invoice this request"
				})]
			}),
			missed && !ticket.creditInvoiceId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-end gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "text-xs",
					children: ["Credit % of the retainer fee", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "field mt-1 w-24",
						inputMode: "numeric",
						value: percent,
						onChange: (e) => setPercent(e.target.value)
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "btn-ghost",
					type: "button",
					onClick: () => setMsg(creditTicket(ticket.id, today, Number(percent) || 10) ?? "Credit note posted against the client."),
					children: "Issue SLA credit"
				})]
			}),
			ticket.invoiceId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted",
				children: "Invoiced."
			}),
			ticket.creditInvoiceId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted",
				children: "SLA credit issued."
			}),
			msg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm",
				children: msg
			})
		]
	});
}
function JobCard({ job, client, userName }) {
	const items = useBooks((s) => s.items);
	const stockOn = useBooks((s) => s.company.stockItems);
	const setJobStatus = useBooks((s) => s.setJobStatus);
	const saveJobLines = useBooks((s) => s.saveJobLines);
	const addJobNote = useBooks((s) => s.addJobNote);
	const invoiceJob = useBooks((s) => s.invoiceJob);
	const [lines, setLines] = (0, import_react.useState)(job.lines);
	const [note, setNote] = (0, import_react.useState)("");
	const [when, setWhen] = (0, import_react.useState)(job.scheduledFor);
	const [msg, setMsg] = (0, import_react.useState)(null);
	const next = JOB_FLOW[JOB_FLOW.indexOf(job.status) + 1];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "card space-y-3 text-sm",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap items-start justify-between gap-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "font-medium",
					children: [
						job.number,
						" · ",
						job.title
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs text-muted",
					children: [
						client,
						job.site ? ` · ${job.site}` : "",
						" · ",
						jobStatusLabel(job.status)
					]
				})] })
			}),
			job.detail && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: job.detail }),
			!job.invoiceId && next && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "btn-ghost",
				type: "button",
				onClick: () => setJobStatus(job.id, next),
				children: `Move to ${jobStatusLabel(next)}`
			}),
			!job.invoiceId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [lines.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-2 sm:grid-cols-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field sm:col-span-2",
							value: line.description,
							placeholder: "Description",
							onChange: (e) => setLines(lines.map((row) => row.id === line.id ? {
								...row,
								description: e.target.value
							} : row))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field",
							inputMode: "numeric",
							value: line.quantity,
							onChange: (e) => setLines(lines.map((row) => row.id === line.id ? {
								...row,
								quantity: Number(e.target.value) || 0
							} : row))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field",
							inputMode: "numeric",
							value: line.price,
							onChange: (e) => setLines(lines.map((row) => row.id === line.id ? {
								...row,
								price: Number(e.target.value) || 0
							} : row))
						}),
						stockOn && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: "field sm:col-span-4",
							value: line.itemId,
							onChange: (e) => setLines(lines.map((row) => row.id === line.id ? {
								...row,
								itemId: e.target.value
							} : row)),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "Labour or service, not a stock item"
							}), items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: item.id,
								children: [
									item.name,
									" · ",
									item.quantity,
									" on hand"
								]
							}, item.id))]
						})
					]
				}, line.id)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "btn-ghost",
						type: "button",
						onClick: () => setLines([...lines, {
							id: uid("jl"),
							description: "",
							quantity: 1,
							price: 0,
							itemId: ""
						}]),
						children: "Add line"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "btn-ghost",
						type: "button",
						onClick: () => {
							saveJobLines(job.id, lines);
							setMsg("Quotation saved.");
						},
						children: "Save quotation"
					})]
				})]
			}),
			job.invoiceId && job.lines.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "flex justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
					line.description,
					" × ",
					line.quantity
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "num",
					children: naira(line.quantity * line.price)
				})]
			}, line.id)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "block text-xs",
				children: ["Visit date", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field mt-1",
					type: "date",
					value: when,
					onChange: (e) => {
						setWhen(e.target.value);
						setJobStatus(job.id, job.status, e.target.value);
					}
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NoteList, { notes: job.notes }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "flex gap-2",
				onSubmit: (e) => {
					e.preventDefault();
					addJobNote(job.id, userName, note);
					setNote("");
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field",
					placeholder: "Update the client will see",
					value: note,
					onChange: (e) => setNote(e.target.value)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "btn-ghost",
					type: "submit",
					children: "Add"
				})]
			}),
			!job.invoiceId && job.lines.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "btn-primary",
				type: "button",
				onClick: () => setMsg(invoiceJob(job.id, (/* @__PURE__ */ new Date()).toISOString().slice(0, 10)) ?? "Invoice posted, and any parts have left stock."),
				children: "Raise invoice"
			}),
			msg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm",
				children: msg
			})
		]
	});
}
function Retainers() {
	const retainers = useBooks((s) => s.retainers);
	const parties = useBooks((s) => s.parties);
	const addParty = useBooks((s) => s.addParty);
	const saveRetainer = useBooks((s) => s.saveRetainer);
	const billRetainer = useBooks((s) => s.billRetainer);
	const customers = parties.filter((party) => party.kind === "customer");
	const [partyId, setPartyId] = (0, import_react.useState)("");
	const [newName, setNewName] = (0, import_react.useState)("");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [address, setAddress] = (0, import_react.useState)("");
	const [fee, setFee] = (0, import_react.useState)("");
	const [cycle, setCycle] = (0, import_react.useState)("monthly");
	const [start, setStart] = (0, import_react.useState)((/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
	const [scope, setScope] = (0, import_react.useState)("Helpdesk, network and CCTV already installed, and the software Firstlight looks after.");
	const [hours, setHours] = (0, import_react.useState)("Monday to Friday, 08:00–17:00 WAT. Public holidays excluded.");
	const [cap, setCap] = (0, import_react.useState)("25");
	const [email, setEmail] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [msg, setMsg] = (0, import_react.useState)(null);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			className: "card grid gap-3 sm:grid-cols-2",
			onSubmit: (e) => {
				e.preventDefault();
				let id = partyId;
				if (!id) {
					if (!newName.trim()) {
						setMsg("Choose a client, or enter a new name.");
						return;
					}
					id = addParty({
						name: newName.trim(),
						kind: "customer",
						tin: "",
						phone,
						email,
						address,
						smallCompany: false
					});
				}
				const err = saveRetainer({
					partyId: id,
					fee: Number(fee) || 0,
					cycle,
					start,
					nextBill: start,
					hours,
					scope,
					userCap: Number(cap) || 0,
					status: "active",
					portalEmail: email,
					portalPassword: password
				});
				setMsg(err ?? "Retainer opened. The client can sign in with that email.");
				if (!err) {
					setFee("");
					setPassword("");
				}
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "text-sm sm:col-span-2",
					children: ["Client", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						className: "field mt-1",
						value: partyId,
						onChange: (e) => setPartyId(e.target.value),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							children: "New client"
						}), customers.map((party) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: party.id,
							children: party.name
						}, party.id))]
					})]
				}),
				!partyId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "field",
						placeholder: "Client name",
						value: newName,
						onChange: (e) => setNewName(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "field",
						placeholder: "Phone",
						value: phone,
						onChange: (e) => setPhone(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "field sm:col-span-2",
						placeholder: "Address",
						value: address,
						onChange: (e) => setAddress(e.target.value)
					})
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "text-sm",
					children: ["Fee per cycle, before VAT", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "field mt-1",
						inputMode: "numeric",
						value: fee,
						onChange: (e) => setFee(e.target.value)
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "text-sm",
					children: ["Billed", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						className: "field mt-1",
						value: cycle,
						onChange: (e) => setCycle(e.target.value),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "monthly",
								children: "Monthly"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "quarterly",
								children: "Quarterly"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "yearly",
								children: "Yearly"
							})
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "text-sm",
					children: ["First period starts", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "field mt-1",
						type: "date",
						value: start,
						onChange: (e) => setStart(e.target.value)
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "text-sm",
					children: ["Users included", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "field mt-1",
						inputMode: "numeric",
						value: cap,
						onChange: (e) => setCap(e.target.value)
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					className: "field min-h-20 sm:col-span-2",
					value: scope,
					onChange: (e) => setScope(e.target.value)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field sm:col-span-2",
					value: hours,
					onChange: (e) => setHours(e.target.value)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field",
					type: "email",
					placeholder: "Client sign-in email",
					value: email,
					onChange: (e) => setEmail(e.target.value)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field",
					placeholder: "Client password",
					value: password,
					onChange: (e) => setPassword(e.target.value)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "btn-primary sm:col-span-2",
					type: "submit",
					children: "Open retainer"
				}),
				msg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm sm:col-span-2",
					children: msg
				})
			]
		}), retainers.map((retainer) => {
			const party = parties.find((row) => row.id === retainer.partyId);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "card flex flex-wrap items-center justify-between gap-3 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-medium",
						children: [
							retainer.number,
							" · ",
							party?.name ?? "Client"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted",
						children: [
							retainer.cycle,
							" · ",
							naira(retainer.fee),
							" before VAT · next invoice ",
							retainer.nextBill,
							" · sign-in ",
							retainer.portalEmail
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted",
						children: retainer.scope
					})
				] }), retainer.status === "active" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "btn-primary",
					type: "button",
					onClick: () => setMsg(billRetainer(retainer.id, (/* @__PURE__ */ new Date()).toISOString().slice(0, 10)) ?? `Invoiced. Next period starts ${addCycle(retainer.nextBill, retainer.cycle)}.`),
					children: "Raise this period"
				})]
			}, retainer.id);
		})]
	});
}
function LogForClient({ userName }) {
	const retainers = useBooks((s) => s.retainers);
	const parties = useBooks((s) => s.parties);
	const addTicket = useBooks((s) => s.addTicket);
	const addJob = useBooks((s) => s.addJob);
	const addParty = useBooks((s) => s.addParty);
	const [retainerId, setRetainerId] = (0, import_react.useState)(retainers[0]?.id ?? "");
	const [kind, setKind] = (0, import_react.useState)("problem");
	const [channel, setChannel] = (0, import_react.useState)("phone");
	const [priority, setPriority] = (0, import_react.useState)("P2");
	const [inside, setInside] = (0, import_react.useState)(true);
	const [title, setTitle] = (0, import_react.useState)("");
	const [detail, setDetail] = (0, import_react.useState)("");
	const [site, setSite] = (0, import_react.useState)("");
	const [newName, setNewName] = (0, import_react.useState)("");
	const [msg, setMsg] = (0, import_react.useState)(null);
	const customers = parties.filter((party) => party.kind === "customer");
	const [partyId, setPartyId] = (0, import_react.useState)(customers[0]?.id ?? "");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "card space-y-3",
		onSubmit: (e) => {
			e.preventDefault();
			if (kind === "problem") setMsg(addTicket({
				retainerId,
				title,
				detail,
				priority,
				channel,
				inside,
				by: userName
			}) ?? "Request logged.");
			else {
				let id = partyId;
				if (!id) {
					if (!newName.trim()) {
						setMsg("Choose a client, or enter a new name.");
						return;
					}
					id = addParty({
						name: newName.trim(),
						kind: "customer",
						tin: "",
						phone: "",
						email: "",
						address: "",
						smallCompany: false
					});
				}
				setMsg(addJob({
					partyId: id,
					title,
					detail,
					site,
					by: userName
				}) ?? "Job opened.");
			}
			setTitle("");
			setDetail("");
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: kind === "problem" ? "btn-primary" : "btn-ghost",
					type: "button",
					onClick: () => setKind("problem"),
					children: "Retainer request"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: kind === "work" ? "btn-primary" : "btn-ghost",
					type: "button",
					onClick: () => setKind("work"),
					children: "New job"
				})]
			}),
			kind === "problem" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "block text-sm",
				children: ["Retainer", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					className: "field mt-1",
					value: retainerId,
					onChange: (e) => setRetainerId(e.target.value),
					children: retainers.filter((row) => row.status === "active").map((row) => {
						const party = parties.find((item) => item.id === row.partyId);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: row.id,
							children: party?.name ?? row.number
						}, row.id);
					})
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block text-sm",
					children: ["Client", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						className: "field mt-1",
						value: partyId,
						onChange: (e) => setPartyId(e.target.value),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							children: "New client"
						}), customers.map((party) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: party.id,
							children: party.name
						}, party.id))]
					})]
				}),
				!partyId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field",
					placeholder: "Client name",
					value: newName,
					onChange: (e) => setNewName(e.target.value)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field",
					placeholder: "Site",
					value: site,
					onChange: (e) => setSite(e.target.value)
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				className: "field",
				placeholder: "Summary",
				value: title,
				onChange: (e) => setTitle(e.target.value)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
				className: "field min-h-24",
				placeholder: "What the client said",
				value: detail,
				onChange: (e) => setDetail(e.target.value)
			}),
			kind === "problem" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Priority", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							className: "field mt-1",
							value: priority,
							onChange: (e) => setPriority(e.target.value),
							children: Object.keys(SLA).map((key) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: key,
								children: [
									key,
									" · ",
									SLA[key].label
								]
							}, key))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Came in by", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: "field mt-1",
							value: channel,
							onChange: (e) => setChannel(e.target.value),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "phone",
									children: "Phone"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "whatsapp",
									children: "WhatsApp"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "email",
									children: "Email"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "portal",
									children: "Portal"
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-2 text-sm sm:mt-6",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: inside,
							onChange: (e) => setInside(e.target.checked)
						}), "Inside the retainer"]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "btn-primary",
				type: "submit",
				children: "Save"
			}),
			msg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm",
				children: msg
			})
		]
	});
}
var RETAIL_REPORTS = [
	{
		id: "stock-on-hand",
		title: "Stock on hand",
		detail: "Quantity still in stock and its cost value"
	},
	{
		id: "retail-value",
		title: "Retail value",
		detail: "What the stock on hand would sell for at current prices"
	},
	{
		id: "price-list",
		title: "Price list",
		detail: "Cost, selling price, VAT and warranty for every item"
	},
	{
		id: "reorder",
		title: "Reorder",
		detail: "Items at or below the reorder level"
	},
	{
		id: "receipts",
		title: "Stock receipts",
		detail: "Opening stock and goods received, as posted"
	},
	{
		id: "movement",
		title: "Stock movement",
		detail: "Quantity received, sold and still on hand"
	},
	{
		id: "unsold",
		title: "Unsold items",
		detail: "Items that have never been sold on the till"
	},
	{
		id: "takings",
		title: "Till takings",
		detail: "Every point-of-sale receipt"
	},
	{
		id: "by-day",
		title: "Sales by day",
		detail: "Takings, VAT, cost and margin for each day"
	},
	{
		id: "by-item",
		title: "Sales by item",
		detail: "Quantity sold, revenue, cost and margin"
	},
	{
		id: "by-customer",
		title: "Sales by customer",
		detail: "Till purchases for each customer, including walk-in"
	},
	{
		id: "by-payment",
		title: "Sales by payment",
		detail: "Cash, bank and credit takings"
	},
	{
		id: "margin",
		title: "Gross margin",
		detail: "Till revenue less the cost of the goods sold"
	},
	{
		id: "serials",
		title: "Serial numbers and warranty",
		detail: "Serial numbers and warranty terms written on receipts"
	},
	{
		id: "pos-vat",
		title: "Till VAT",
		detail: "VAT charged on the till, and sales marked VAT exclusive"
	}
];
function soldOf(item, sales) {
	return sales.flatMap((sale) => sale.lines).filter((line) => line.itemId === item.id).reduce((sum, line) => sum + line.quantity, 0);
}
function build(id, items, sales, receipts) {
	const rows = [];
	const lines = [];
	if (id === "stock-on-hand") {
		const total = items.reduce((sum, item) => sum + Math.round(item.quantity * item.cost), 0);
		lines.push(`Cost value on hand ${naira(total)}`);
		for (const item of items) {
			const value = Math.round(item.quantity * item.cost);
			rows.push({
				title: item.name,
				detail: `${item.quantity} ${item.unit}${item.sku ? ` · ${item.sku}` : ""}`,
				amount: naira(value)
			});
			lines.push(`${item.name}  ${item.quantity} ${item.unit}  ${naira(value)}`);
		}
		if (!items.length) lines.push("No stock items yet.");
	}
	if (id === "retail-value") {
		const total = items.reduce((sum, item) => sum + Math.round(item.quantity * item.price), 0);
		lines.push(`Retail value ${naira(total)}`);
		for (const item of items) {
			const value = Math.round(item.quantity * item.price);
			rows.push({
				title: item.name,
				detail: `${item.quantity} ${item.unit} at ${naira(item.price)}`,
				amount: naira(value)
			});
			lines.push(`${item.name}  ${item.quantity} x ${naira(item.price)}  ${naira(value)}`);
		}
		if (!items.length) lines.push("No stock items yet.");
	}
	if (id === "price-list") {
		for (const item of items) {
			const detail = `Cost ${naira(item.cost)} · VAT ${item.vatClass}${item.warranty ? ` · ${item.warranty}` : ""}`;
			rows.push({
				title: `${item.name}${item.sku ? ` · ${item.sku}` : ""}`,
				detail,
				amount: naira(item.price)
			});
			lines.push(`${item.name}  sell ${naira(item.price)}  cost ${naira(item.cost)}  ${item.vatClass}${item.warranty ? `  ${item.warranty}` : ""}`);
		}
		if (!items.length) lines.push("No stock items yet.");
	}
	if (id === "reorder") {
		const low = items.filter((item) => item.quantity <= item.reorder);
		lines.push(low.length ? `${low.length} item${low.length === 1 ? "" : "s"} to reorder` : "No item is at its reorder level.");
		for (const item of low) {
			rows.push({
				title: item.name,
				detail: `${item.quantity} ${item.unit} on hand · reorder at ${item.reorder}`,
				amount: naira(item.cost)
			});
			lines.push(`${item.name}  on hand ${item.quantity}  reorder ${item.reorder}`);
		}
	}
	if (id === "receipts") {
		const total = receipts.reduce((sum, row) => sum + row.amount, 0);
		lines.push(`Posted to inventory ${naira(total)}`);
		for (const row of receipts) {
			rows.push({
				title: `${row.date} · ${row.ref}`,
				detail: row.narration,
				amount: naira(row.amount)
			});
			lines.push(`${row.date}  ${row.ref}  ${row.narration}  ${naira(row.amount)}`);
		}
		if (!receipts.length) lines.push("No stock receipts yet.");
	}
	if (id === "movement") {
		for (const item of items) {
			const sold = soldOf(item, sales);
			const inward = item.quantity + sold;
			rows.push({
				title: item.name,
				detail: `In ${inward} · sold ${sold} · on hand ${item.quantity} ${item.unit}`,
				amount: naira(Math.round(item.quantity * item.cost))
			});
			lines.push(`${item.name}  in ${inward}  sold ${sold}  on hand ${item.quantity}`);
		}
		if (!items.length) lines.push("No stock items yet.");
	}
	if (id === "unsold") {
		const quiet = items.filter((item) => soldOf(item, sales) === 0);
		lines.push(quiet.length ? `${quiet.length} unsold` : "Every item has been sold at least once.");
		for (const item of quiet) {
			rows.push({
				title: item.name,
				detail: `${item.quantity} ${item.unit} still on hand`,
				amount: naira(Math.round(item.quantity * item.cost))
			});
			lines.push(`${item.name}  ${item.quantity} ${item.unit}  ${naira(Math.round(item.quantity * item.cost))}`);
		}
	}
	if (id === "takings") {
		const total = sales.reduce((sum, sale) => sum + sale.net + sale.vat, 0);
		lines.push(`Takings ${naira(total)}`, `${sales.length} receipts`);
		for (const sale of sales) {
			const detail = `${sale.date} · ${sale.payName} · ${sale.lines.map((line) => `${line.name} × ${line.quantity}`).join(", ")}`;
			rows.push({
				title: `${sale.number} · ${sale.customer || "Walk-in"}`,
				detail,
				amount: naira(sale.net + sale.vat)
			});
			lines.push(`${sale.number}  ${sale.date}  ${sale.customer || "Walk-in"}  ${sale.payName}  ${naira(sale.net + sale.vat)}`);
		}
		if (!sales.length) lines.push("No till sales yet.");
	}
	if (id === "by-day") {
		const days = /* @__PURE__ */ new Map();
		for (const sale of sales) {
			const day = days.get(sale.date) ?? {
				net: 0,
				vat: 0,
				cost: 0,
				count: 0
			};
			day.net += sale.net;
			day.vat += sale.vat;
			day.cost += sale.cost;
			day.count += 1;
			days.set(sale.date, day);
		}
		for (const [date, day] of [...days.entries()].sort((a, b) => b[0].localeCompare(a[0]))) {
			rows.push({
				title: date,
				detail: `${day.count} receipts · VAT ${naira(day.vat)} · cost ${naira(day.cost)}`,
				amount: naira(day.net + day.vat)
			});
			lines.push(`${date}  receipts ${day.count}  takings ${naira(day.net + day.vat)}  margin ${naira(day.net - day.cost)}`);
		}
		if (!sales.length) lines.push("No till sales yet.");
	}
	if (id === "by-item") {
		const map = /* @__PURE__ */ new Map();
		for (const sale of sales) for (const line of sale.lines) {
			const row = map.get(line.itemId) ?? {
				name: line.name,
				qty: 0,
				revenue: 0,
				cost: 0
			};
			row.qty += line.quantity;
			row.revenue += Math.round(line.quantity * line.price);
			row.cost += Math.round(line.quantity * line.cost);
			map.set(line.itemId, row);
		}
		const ranked = [...map.values()].sort((a, b) => b.revenue - a.revenue);
		for (const row of ranked) {
			rows.push({
				title: row.name,
				detail: `${row.qty} sold · cost ${naira(row.cost)} · margin ${naira(row.revenue - row.cost)}`,
				amount: naira(row.revenue)
			});
			lines.push(`${row.name}  qty ${row.qty}  revenue ${naira(row.revenue)}  cost ${naira(row.cost)}  margin ${naira(row.revenue - row.cost)}`);
		}
		if (!ranked.length) lines.push("No till sales yet.");
	}
	if (id === "by-customer") {
		const map = /* @__PURE__ */ new Map();
		for (const sale of sales) {
			const key = sale.customerId || sale.customer || "walk-in";
			const row = map.get(key) ?? {
				name: sale.customer || "Walk-in",
				count: 0,
				total: 0
			};
			row.count += 1;
			row.total += sale.net + sale.vat;
			map.set(key, row);
		}
		const ranked = [...map.values()].sort((a, b) => b.total - a.total);
		for (const row of ranked) {
			rows.push({
				title: row.name,
				detail: `${row.count} purchases`,
				amount: naira(row.total)
			});
			lines.push(`${row.name}  ${row.count}  ${naira(row.total)}`);
		}
		if (!ranked.length) lines.push("No till sales yet.");
	}
	if (id === "by-payment") {
		const map = /* @__PURE__ */ new Map();
		for (const sale of sales) {
			const row = map.get(sale.payName) ?? {
				count: 0,
				total: 0
			};
			row.count += 1;
			row.total += sale.net + sale.vat;
			map.set(sale.payName, row);
		}
		for (const [name, row] of map) {
			rows.push({
				title: name,
				detail: `${row.count} receipts`,
				amount: naira(row.total)
			});
			lines.push(`${name}  ${row.count}  ${naira(row.total)}`);
		}
		if (!sales.length) lines.push("No till sales yet.");
	}
	if (id === "margin") {
		const net = sales.reduce((sum, sale) => sum + sale.net, 0);
		const vat = sales.reduce((sum, sale) => sum + sale.vat, 0);
		const cost = sales.reduce((sum, sale) => sum + sale.cost, 0);
		const margin = net - cost;
		const rate = net ? Math.round(margin / net * 100) : 0;
		rows.push({
			title: "Revenue before VAT",
			detail: "Goods sold on the till",
			amount: naira(net)
		});
		rows.push({
			title: "VAT",
			detail: "Charged on standard-rated till sales",
			amount: naira(vat)
		});
		rows.push({
			title: "Cost of goods",
			detail: "Cost at the time of each sale",
			amount: naira(cost)
		});
		rows.push({
			title: "Gross margin",
			detail: `${rate}% of revenue`,
			amount: naira(margin)
		});
		lines.push(`Revenue ${naira(net)}`, `VAT ${naira(vat)}`, `Cost ${naira(cost)}`, `Gross margin ${naira(margin)} (${rate}%)`);
	}
	if (id === "serials") {
		for (const sale of sales) for (const line of sale.lines) {
			if (!line.serial && !line.warranty) continue;
			const detail = [line.serial && `Serial ${line.serial}`, line.warranty && `Warranty ${line.warranty}`].filter(Boolean).join(" · ");
			rows.push({
				title: `${sale.date} · ${line.name}`,
				detail: `${sale.number} · ${sale.customer || "Walk-in"} · ${detail}`,
				amount: naira(Math.round(line.quantity * line.price))
			});
			lines.push(`${sale.date}  ${sale.number}  ${line.name}  ${detail}`);
		}
		if (!rows.length) lines.push("No serial numbers or warranty terms have been recorded.");
	}
	if (id === "pos-vat") {
		const vat = sales.reduce((sum, sale) => sum + sale.vat, 0);
		const exclusive = sales.filter((sale) => sale.vatExclusive);
		const standard = sales.filter((sale) => !sale.vatExclusive);
		rows.push({
			title: "VAT charged",
			detail: `${standard.length} sales with VAT rules applied`,
			amount: naira(vat)
		});
		rows.push({
			title: "VAT exclusive",
			detail: `${exclusive.length} sales marked VAT exclusive`,
			amount: naira(exclusive.reduce((sum, sale) => sum + sale.net, 0))
		});
		lines.push(`VAT charged ${naira(vat)}`, `VAT exclusive sales ${exclusive.length}  ${naira(exclusive.reduce((sum, sale) => sum + sale.net, 0))}`);
		for (const sale of sales) lines.push(`${sale.number}  ${sale.date}  ${sale.vatExclusive ? "VAT exclusive" : `VAT ${naira(sale.vat)}`}  ${naira(sale.net + sale.vat)}`);
	}
	return {
		lines,
		rows
	};
}
function ReportActions$1({ title, filename, lines }) {
	const company = useBooks((s) => s.company);
	const [to, setTo] = (0, import_react.useState)("");
	const [note, setNote] = (0, import_react.useState)(null);
	const body = [
		...companyLines(company),
		"",
		title,
		...lines
	];
	const file = () => buildTextPdf(body, PAPER.a4);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-wrap items-center gap-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "btn-ghost",
				type: "button",
				onClick: () => setNote(printDocument(title, body, "a4") ?? "Opening the print dialog."),
				children: "Print"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "btn-ghost",
				type: "button",
				onClick: () => downloadPdf(file(), filename),
				children: "Download"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				className: "field w-56",
				type: "email",
				placeholder: "Send to",
				value: to,
				onChange: (e) => setTo(e.target.value)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "btn-primary",
				type: "button",
				onClick: () => {
					sendDocument(file(), filename, {
						to,
						subject: `${title} from ${company.name}`,
						body: title
					}).then(setNote).catch(() => setNote("Could not open sharing. Download the PDF instead."));
				},
				children: "Send"
			}),
			note && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "w-full text-sm",
				children: note
			})
		]
	});
}
function RetailReport({ id, onBack }) {
	const items = useBooks((s) => s.items);
	const sales = useBooks((s) => s.posSales);
	const journals = useBooks((s) => s.journals);
	const spec = RETAIL_REPORTS.find((report) => report.id === id) ?? RETAIL_REPORTS[0];
	const receipts = journals.filter((journal) => journal.source === "stock").map((journal) => ({
		date: journal.date,
		ref: journal.ref,
		narration: journal.narration,
		amount: journal.lines.find((line) => line.account === "1200")?.debit ?? 0
	}));
	const report = build(spec.id, items, sales, receipts);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "btn-ghost",
				onClick: onBack,
				children: "All reports"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-3xl",
				children: spec.title
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: spec.detail
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportActions$1, {
				title: spec.title,
				filename: `${spec.id}.pdf`,
				lines: report.lines
			}),
			report.rows.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: report.lines[0]
			}),
			report.rows.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "card flex justify-between gap-3 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [row.title, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block text-xs text-muted",
					children: row.detail
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "num",
					children: row.amount
				})]
			}, `${row.title}-${row.detail}`))
		]
	});
}
/**
* Current user + loading state. Same behavior in live preview and when deployed:
*   - Auth enabled -> the real signed-in user; `user` is `null` while
*                            the session resolves (`isPending: true`) and when
*                            signed out (`isPending: false`). Session comes from
*                            Better Auth `useSession()` → `/api/auth/get-session`
*                            (cookie when deployed; bearer in live preview).
*   - Auth disabled (`VITE_AUTH_ENABLED=false`) -> `DEV_USER`, never pending.
*
* Protect a route by waiting out `isPending` before acting on `user` —
* redirecting on `user: null` alone bounces signed-in visitors to sign-in on
* every hard reload:
*
*   import { RedirectToSignIn } from "@/lib/auth/gates";
*   const { user, isPending } = useCurrentUserState();
*   if (isPending) return null;              // still resolving — don't redirect yet
*   if (!user) return <RedirectToSignIn />;  // definitely signed out
*
* `authEnabled` is a module-level constant fixed at load, so the guarded hook
* call keeps a stable hook order across every render of a given component.
*/
function useCurrentUserState() {
	return useSessionUserState();
}
function useSessionUserState() {
	const { data, isPending } = authClient.useSession();
	const id = data?.user.id;
	const displayName = data?.user.name ?? null;
	const primaryEmail = data?.user.email ?? null;
	const profileImageUrl = data?.user.image ?? null;
	const user = (0, import_react.useMemo)(() => id ? {
		id,
		displayName,
		primaryEmail,
		profileImageUrl,
		isDevFallback: false
	} : null, [
		id,
		displayName,
		primaryEmail,
		profileImageUrl
	]);
	return (0, import_react.useMemo)(() => ({
		user,
		isPending
	}), [user, isPending]);
}
/**
* Convenience view of `useCurrentUserState().user` for display (e.g.
* `user?.displayName ?? "Guest"`). NOTE: `null` means *loading OR signed out* —
* for redirects/guards use `useCurrentUserState()` and check `isPending`.
*/
function useCurrentUser() {
	return useCurrentUserState().user;
}
var subscribeToNothing = () => () => {};
var noGateSessionOnServer = () => false;
/**
* Minimal signed-in identity chip + sign-out. Restyle freely (see the
* `design-ui` skill). Sign-out is only shown when auth is enabled (the
* disabled-auth dev user has nothing to sign out of) and the session is not
* gate-materialized — behind the gate the next request signs the viewer
* straight back in, so a sign-out control there is a broken loop.
*/
function UserButton() {
	const user = useCurrentUser();
	const [signingOut, setSigningOut] = (0, import_react.useState)(false);
	const gateSession = (0, import_react.useSyncExternalStore)(subscribeToNothing, hasGateSessionMarker, noGateSessionOnServer);
	if (!user) return null;
	const label = user.displayName ?? user.primaryEmail ?? "Account";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-2",
		children: [
			user.profileImageUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: user.profileImageUrl,
				alt: "",
				className: "h-8 w-8 rounded-full object-cover"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "grid h-8 w-8 place-items-center rounded-full bg-black/10 text-sm font-medium dark:bg-white/20",
				children: label.charAt(0).toUpperCase()
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-sm font-medium",
				children: label
			}),
			!gateSession && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				disabled: signingOut,
				onClick: () => {
					setSigningOut(true);
					signOut().catch(() => setSigningOut(false));
				},
				className: "cursor-pointer text-sm underline-offset-4 opacity-70 hover:underline disabled:cursor-wait disabled:no-underline",
				children: signingOut ? "Signing out…" : "Sign out"
			})
		]
	});
}
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var MAX_PAYLOAD = 12e6;
var loadHostedBooks = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("f0f9eb5a4701176f9fd2a9fa1470be5b3d9ca26caef2928c103d36a466aa21d0"));
var saveHostedBooks = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => {
	if (!data || typeof data.payload !== "string") throw new Error("The books could not be read.");
	if (data.payload.length > MAX_PAYLOAD) throw new Error("The books are too large to store. Download a backup and remove old receipt images.");
	if (!data.payload.startsWith("{")) throw new Error("The books could not be read.");
	return { payload: data.payload };
}).handler(createSsrRpc("7119194921c83dfcf92a904a88c1272e117f8dc931d72128c36898a1e4523945"));
var useHost = create((set) => ({
	phase: "loading",
	note: "Opening the hosted copy…",
	set: (next) => set(next)
}));
function HostedSync() {
	const setHost = useHost((s) => s.set);
	(0, import_react.useEffect)(() => {
		let stop = false;
		let timer = 0;
		let last = "";
		let unsub = () => {};
		(async () => {
			setHost({
				phase: "loading",
				note: "Opening the hosted copy…"
			});
			try {
				const remote = await loadHostedBooks();
				if (stop) return;
				if (remote.found) replaceBooks(JSON.parse(remote.payload));
				const snap = JSON.stringify(booksSnapshot(useBooks.getState()));
				last = snap;
				if (!remote.found) {
					const saved = await saveHostedBooks({ data: { payload: snap } });
					if (!saved.ok) throw new Error(saved.error);
				}
				if (stop) return;
				setHost({
					phase: "saved",
					note: "Saved to your account"
				});
			} catch {
				if (!stop) setHost({
					phase: "local",
					note: "This browser has the books. The hosted copy did not open."
				});
			}
			unsub = useBooks.subscribe((state) => {
				if (stop || hostedApplyInProgress()) return;
				window.clearTimeout(timer);
				timer = window.setTimeout(() => {
					const body = JSON.stringify(booksSnapshot(state));
					if (body === last) return;
					last = body;
					setHost({
						phase: "saving",
						note: "Saving…"
					});
					saveHostedBooks({ data: { payload: body } }).then((saved) => {
						if (stop) return;
						if (!saved.ok) {
							last = "";
							setHost({
								phase: "error",
								note: saved.error
							});
							return;
						}
						setHost({
							phase: "saved",
							note: "Saved to your account"
						});
					}).catch(() => {
						if (stop) return;
						last = "";
						setHost({
							phase: "error",
							note: "Could not save. Download a backup from Settings."
						});
					});
				}, 800);
			});
		})();
		return () => {
			stop = true;
			window.clearTimeout(timer);
			unsub();
		};
	}, [setHost]);
	return null;
}
function HostedBackup({ onMessage }) {
	const note = useHost((s) => s.note);
	const [localMsg, setLocalMsg] = (0, import_react.useState)(null);
	const [backup, setBackup] = (0, import_react.useState)(null);
	async function prepare() {
		const body = JSON.stringify(booksSnapshot(useBooks.getState()), null, 2);
		const embedded = window.parent !== window;
		setBackup(embedded ? body : null);
		if (!embedded) {
			const day = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
			const url = URL.createObjectURL(new Blob([body], { type: "application/json" }));
			const link = document.createElement("a");
			link.href = url;
			link.download = `firstlightbooks-backup-${day}.json`;
			document.body.appendChild(link);
			link.click();
			link.remove();
			window.setTimeout(() => URL.revokeObjectURL(url), 1500);
			const text = "Backup file saved.";
			setLocalMsg(text);
			onMessage(text);
			return;
		}
		try {
			await navigator.clipboard.writeText(body);
			const text = "Copied. Paste it into Notes or a text editor and save it as firstlightbooks-backup.json.";
			setLocalMsg(text);
			onMessage(text);
		} catch {
			const text = "This screen cannot save a file. Select the backup below, copy it, and save it as firstlightbooks-backup.json.";
			setLocalMsg(text);
			onMessage(text);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "card space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "font-display text-xl",
				children: "Hosted copy"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted",
				children: [
					"The books are stored with the account that opened them, so the same sign-in brings them back. ",
					note,
					"."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "btn-primary",
					type: "button",
					onClick: () => void prepare(),
					children: "Download a backup"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "btn-ghost inline-flex cursor-pointer items-center",
					children: ["Restore a backup", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "sr-only",
						type: "file",
						accept: "application/json,.json,.txt,text/plain",
						onChange: (event) => {
							const file = event.target.files?.[0];
							event.target.value = "";
							if (!file) return;
							file.text().then((raw) => {
								const result = restoreBackup(raw);
								setLocalMsg(result);
								onMessage(result);
							});
						}
					})]
				})]
			}),
			localMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm",
				children: localMsg
			}),
			backup && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
				className: "field min-h-40 font-mono text-xs",
				readOnly: true,
				value: backup,
				onFocus: (event) => event.currentTarget.select()
			})
		]
	});
}
function restoreBackup(raw) {
	try {
		const parsed = JSON.parse(raw);
		if (!parsed || typeof parsed !== "object" || !parsed.company || !Array.isArray(parsed.users)) return "That file is not a firstlightbooks backup.";
		replaceBooks(parsed);
		return "Backup restored. It will be saved to your account.";
	} catch {
		return "That file could not be read.";
	}
}
var NAV = [
	{
		id: "home",
		label: "Dashboard",
		icon: LayoutDashboard
	},
	{
		id: "sales",
		label: "Sales",
		icon: Receipt
	},
	{
		id: "purchases",
		label: "Purchases",
		icon: FileText
	},
	{
		id: "banking",
		label: "Banking",
		icon: Banknote
	},
	{
		id: "ledger",
		label: "Ledger",
		icon: Scale
	},
	{
		id: "assets",
		label: "Fixed assets",
		icon: Building2
	},
	{
		id: "claims",
		label: "Expense claims",
		icon: Wallet
	},
	{
		id: "payroll",
		label: "Payroll",
		icon: Users
	},
	{
		id: "tax",
		label: "Nigeria tax",
		icon: Landmark
	},
	{
		id: "reports",
		label: "Reports",
		icon: FileText
	},
	{
		id: "inventory",
		label: "Inventory",
		icon: Package
	},
	{
		id: "pos",
		label: "Point of sale",
		icon: Store
	},
	{
		id: "desk",
		label: "Service desk",
		icon: Headset
	},
	{
		id: "notes",
		label: "Notes",
		icon: FileText
	},
	{
		id: "settings",
		label: "Settings",
		icon: Settings
	},
	{
		id: "users",
		label: "Users",
		icon: Shield
	}
];
var VIEW_MODULE = {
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
	desk: "serviceDesk"
};
function moduleAllows(company, view) {
	const id = VIEW_MODULE[view];
	return !id || modulesOf(company)[id];
}
var FONTS = [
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
	"Josefin Sans"
];
function BooksApp() {
	const { user, isPending } = useCurrentUserState();
	if (isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "grid min-h-screen place-items-center text-sm text-muted",
		children: "Opening your books…"
	});
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HostLogin, {});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThemeBridge, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HostedSync, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gate, {})
	] });
}
function Gate() {
	const sessionUserId = useBooks((s) => s.sessionUserId);
	const sessionClientId = useBooks((s) => s.sessionClientId);
	const company = useBooks((s) => s.company);
	const signOut = useBooks((s) => s.signOut);
	if (sessionClientId && !modulesOf(company).serviceDesk) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-lg space-y-4 px-6 py-16",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-display text-4xl",
				children: "Service desk is off"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "This business has not switched on the service desk. Ask them to turn it on in Settings if you should be able to log requests."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "btn-primary",
				onClick: signOut,
				children: "Sign out"
			})
		]
	});
	if (sessionClientId) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClientPortal, {});
	if (!sessionUserId) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Login, {});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shell, {});
}
function ThemeBridge() {
	const company = useBooks((s) => s.company);
	(0, import_react.useEffect)(() => {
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
	const [email, setEmail] = (0, import_react.useState)(users[0]?.email ?? "");
	const [password, setPassword] = (0, import_react.useState)("firstlight");
	const [error, setError] = (0, import_react.useState)(null);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "grid min-h-screen lg:grid-cols-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "flex flex-col justify-between border-r border-line bg-surface px-8 py-10 lg:px-14",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "whitespace-nowrap text-[13px] leading-none tracking-[0.08em] text-muted",
					style: { fontFamily: "\"Bebas Neue\", sans-serif" },
					children: "firstlightbooks"
				}),
				company.logoDataUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: company.logoDataUrl,
					alt: "",
					className: "mt-6 h-16 w-auto max-w-[220px] object-contain"
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-display mt-6 max-w-md text-6xl leading-none text-forest",
					children: "Books that stay in balance."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 max-w-md text-muted",
					children: "Double-entry ledger in Naira, with statements, payroll, fixed assets and the Nigerian tax rules that start on 1 January 2027."
				})
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Staff use a work email. Clients use the email on their retainer. There is no public registration."
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			className: "flex items-center px-6 py-12",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mx-auto w-full max-w-md space-y-4",
				onSubmit: (e) => {
					e.preventDefault();
					setError(signIn(email, password));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-3xl",
						children: "Sign in"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted",
						children: [
							"Demo password for every seeded account is ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-ink",
								children: "firstlight"
							}),
							"."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-sm",
						children: ["Email", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							value: email,
							onChange: (e) => setEmail(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-sm",
						children: ["Password", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							type: "password",
							value: password,
							onChange: (e) => setPassword(e.target.value)
						})]
					}),
					error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-danger",
						children: error
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "btn-primary w-full",
						type: "submit",
						children: "Enter the ledger"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid gap-2 pt-2",
						children: users.filter((u) => u.active).map((u) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "flex items-center justify-between rounded-lg border border-line bg-surface px-3 py-2 text-left text-sm hover:border-forest",
							onClick: () => {
								setEmail(u.email);
								setPassword("firstlight");
							},
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: u.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted",
								children: ROLE_LABEL[u.role]
							})]
						}, u.id))
					})
				]
			})
		})]
	});
}
function Shell() {
	installPrivileges(useBooks((s) => s.privileges));
	const [view, setView] = (0, import_react.useState)("home");
	const [open, setOpen] = (0, import_react.useState)(false);
	const users = useBooks((s) => s.users);
	const sessionUserId = useBooks((s) => s.sessionUserId);
	const signOut = useBooks((s) => s.signOut);
	const me = users.find((u) => u.id === sessionUserId);
	const company = useBooks((s) => s.company);
	const hostNote = useHost((s) => s.note);
	(0, import_react.useEffect)(() => {
		if (!moduleAllows(company, view)) setView("home");
		if (view === "inventory" && !can(me.role, "inventory")) setView("home");
		if (view === "pos" && !can(me.role, "pos")) setView("home");
		if (view === "desk" && !can(me.role, "desk")) setView("home");
	}, [
		company,
		view,
		me.role
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen lg:grid lg:grid-cols-[260px_1fr]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
			className: `${open ? "block" : "hidden"} border-r border-line bg-surface lg:block`,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "border-b border-line px-4 py-6",
				children: [company.logoDataUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: company.logoDataUrl,
					alt: "",
					className: "mb-3 h-12 w-auto max-w-[180px] object-contain"
				}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "whitespace-nowrap text-[13px] leading-none tracking-[0.08em] text-muted",
					style: { fontFamily: "\"Bebas Neue\", sans-serif" },
					children: "firstlightbooks"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
				className: "flex gap-1 overflow-x-auto px-3 pb-4 lg:block lg:space-y-1 lg:px-3",
				children: NAV.filter((item) => {
					if (!moduleAllows(company, item.id)) return false;
					if (item.id === "inventory" && !can(me.role, "inventory")) return false;
					if (item.id === "pos" && !can(me.role, "pos")) return false;
					if (item.id === "desk" && !can(me.role, "desk")) return false;
					return true;
				}).map((item) => {
					const Icon = item.icon;
					const active = view === item.id;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						className: `flex min-h-11 items-center gap-2 rounded-lg px-3 py-2 text-sm whitespace-nowrap ${active ? "bg-bg font-semibold text-forest" : "text-ink hover:bg-bg"}`,
						onClick: () => {
							setView(item.id);
							setOpen(false);
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-4" }), item.label]
					}, item.id);
				})
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-w-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex items-center justify-between gap-3 border-b border-line bg-surface px-4 py-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "btn-ghost lg:hidden",
						onClick: () => setOpen((v) => !v),
						children: "Menu"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "truncate text-sm font-medium",
							children: company.name
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted",
							children: [
								"Base currency ",
								company.currency,
								" · TIN ",
								company.tin || "not set",
								" · ",
								hostNote
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "hidden text-right sm:block",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm",
									children: me.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted",
									children: ROLE_LABEL[me.role]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserButton, {}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: "btn-ghost",
								onClick: signOut,
								"aria-label": "Sign out of these books",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "size-4" })
							})
						]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-4 py-6 sm:px-6",
				children: [
					view === "home" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Home, {}),
					view === "sales" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sales, { role: me.role }),
					view === "purchases" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Purchases, { role: me.role }),
					view === "banking" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Banking, { role: me.role }),
					view === "ledger" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ledger, { role: me.role }),
					view === "assets" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Assets, { role: me.role }),
					view === "claims" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Claims, {
						role: me.role,
						userId: me.id
					}),
					view === "payroll" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Payroll, { role: me.role }),
					view === "tax" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tax, { role: me.role }),
					view === "reports" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reports, { role: me.role }),
					view === "inventory" && modulesOf(company).inventory && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Inventory, { role: me.role }),
					view === "pos" && modulesOf(company).inventory && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PointOfSale, { role: me.role }),
					view === "desk" && modulesOf(company).serviceDesk && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ServiceDesk, {
						role: me.role,
						userName: me.name
					}),
					view === "notes" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Notes, { role: me.role }),
					view === "settings" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingsPage, { role: me.role }),
					view === "users" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UsersPage, { role: me.role })
				]
			})]
		})]
	});
}
function useRows() {
	const journals = useBooks((s) => s.journals);
	const accounts = useBooks((s) => s.accounts);
	const asOf = useBooks((s) => s.asOf);
	return (0, import_react.useMemo)(() => accountTotals(journals, accounts, asOf), [
		journals,
		accounts,
		asOf
	]);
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
		modules.notes && "Notes to the accounts"
	].filter((line) => Boolean(line));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-end justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-3xl",
					children: "Dashboard"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "Position as of the date you pick. Every figure comes from the journal."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "text-sm",
					children: ["As of", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "field ml-2",
						type: "date",
						value: asOf,
						onChange: (e) => setAsOf(e.target.value)
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-2 xl:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Cash and bank",
						value: naira(cash)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Receivables",
						value: naira(ar)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Payables",
						value: naira(ap)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Profit to date",
						value: naira(p)
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "card",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-display text-xl",
					children: "What this ledger covers"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-3 grid gap-2 text-sm text-muted sm:grid-cols-2",
					children: covers.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: line }, line))
				})]
			})
		]
	});
}
function Stat({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "card",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs tracking-wide uppercase text-muted",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "num font-display mt-2 text-2xl",
			children: value
		})]
	});
}
function Sales({ role }) {
	const journals = useBooks((s) => s.journals);
	const invoices = useBooks((s) => s.invoices);
	const parties = useBooks((s) => s.parties);
	const company = useBooks((s) => s.company);
	const banks = useBooks((s) => s.banks);
	const removeParty = useBooks((s) => s.removeParty);
	const allowed = can(role, "sales");
	const customers = parties.filter((p) => p.kind === "customer");
	const [creating, setCreating] = (0, import_react.useState)(false);
	const [msg, setMsg] = (0, import_react.useState)(null);
	const bank = banks.find((b) => b.kind === "bank") ?? banks[0];
	const bankLine = bank ? `Pay into ${bank.name}${bank.bankName ? `, ${bank.bankName}` : ""}${bank.number ? ` ${bank.number}` : ""}.` : "Add a bank account before asking the customer to pay by transfer.";
	function pdfFor(invoice) {
		return buildInvoicePdf(invoiceLines(company, invoice, bankLine));
	}
	if (creating && allowed) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NewInvoice, {
		onCancel: () => setCreating(false),
		onPosted: (note) => {
			setMsg(note);
			setCreating(false);
		}
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-3xl",
					children: "Sales"
				}), allowed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "btn-primary",
					onClick: () => setCreating(true),
					children: "New invoice"
				})]
			}),
			msg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm",
				children: msg
			}),
			!allowed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Locked, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "card",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs tracking-wide uppercase text-muted",
						children: "Customers"
					}),
					customers.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted",
						children: "No customers yet. Add one when you create an invoice."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-2 space-y-1 text-sm",
						children: customers.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex items-center justify-between gap-2 border-t border-line py-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								c.name,
								c.phone ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-muted",
									children: [" · ", c.phone]
								}) : null,
								c.address ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-muted",
									children: [" · ", c.address]
								}) : null,
								c.tin ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-muted",
									children: [" · ", c.tin]
								}) : null
							] }), allowed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: "text-danger",
								onClick: () => removeParty(c.id),
								children: "Remove"
							})]
						}, c.id))
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [invoices.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "No invoices yet."
				}), invoices.map((invoice) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "card flex flex-wrap items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-medium",
							children: [
								invoice.number,
								" · ",
								invoice.customer
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted",
							children: [
								invoice.date,
								invoice.dueDate ? ` · due ${invoice.dueDate}` : "",
								" · ",
								invoice.description
							]
						}),
						invoice.vatClass === "exclusive" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-medium",
							children: "This invoice amount is VAT exclusive."
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "num",
								children: naira((invoice.net || 0) + (invoice.vat || 0))
							}),
							invoice.attachmentData && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								className: "text-sm underline",
								href: invoice.attachmentData,
								target: "_blank",
								rel: "noreferrer",
								children: invoice.attachmentName || "Attachment"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: "btn-ghost",
								onClick: () => downloadPdf(pdfFor(invoice), `${invoice.number}.pdf`),
								children: "PDF"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: "btn-primary",
								onClick: () => {
									emailInvoice(pdfFor(invoice), `${invoice.number}.pdf`, {
										to: invoice.customerEmail,
										subject: `Invoice ${invoice.number} from ${company.name}`,
										body: `Please find invoice ${invoice.number} dated ${invoice.date} for ${naira(invoice.net + invoice.vat).replace("₦", "NGN ")}.\n\n${invoice.description}`
									}).then((note) => setMsg(note)).catch(() => setMsg("Could not open sharing. Download the PDF instead."));
								},
								children: "Email"
							})
						]
					})]
				}, invoice.id))]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(JournalTable, { rows: journals.filter((j) => j.source === "invoice") })
		]
	});
}
function Purchases({ role }) {
	const journals = useBooks((s) => s.journals);
	const parties = useBooks((s) => s.parties);
	const postBill = useBooks((s) => s.postBill);
	const addParty = useBooks((s) => s.addParty);
	const removeParty = useBooks((s) => s.removeParty);
	const allowed = can(role, "purchases");
	const vendors = parties.filter((p) => p.kind === "vendor");
	const [date, setDate] = (0, import_react.useState)((/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
	const [vendorName, setVendorName] = (0, import_react.useState)("");
	const [vendorTin, setVendorTin] = (0, import_react.useState)("");
	const [vendorSmall, setVendorSmall] = (0, import_react.useState)(false);
	const [description, setDescription] = (0, import_react.useState)("");
	const [net, setNet] = (0, import_react.useState)(0);
	const [monthPaid, setMonthPaid] = (0, import_react.useState)(0);
	const [vatClass, setVatClass] = (0, import_react.useState)("standard");
	const [msg, setMsg] = (0, import_react.useState)(null);
	const [vname, setVname] = (0, import_react.useState)("");
	const [vtin, setVtin] = (0, import_react.useState)("");
	const [vsmall, setVsmall] = (0, import_react.useState)(false);
	const threshold = whtMonthlyThreshold(date);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-3xl",
				children: "Purchases"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Use this only for a supplier’s bill, when the company owes the supplier. A receipt you paid yourself, or from the company bank, is an expense, not a purchase."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted",
				children: [
					"On ",
					date >= "2027-01-01" ? "or after" : "before",
					" 1 January 2027 the small-company WHT threshold is ",
					naira(threshold),
					" a month."
				]
			}),
			allowed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "card grid gap-3 sm:grid-cols-2",
				onSubmit: (e) => {
					e.preventDefault();
					const err = postBill({
						date,
						vendorName,
						vendorTin,
						vendorSmall,
						description,
						net: Number(net),
						vatClass,
						monthPaidToVendor: Number(monthPaid)
					});
					setMsg(err ?? "Bill posted.");
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Date", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							type: "date",
							value: date,
							onChange: (e) => setDate(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: [
							"Vendor",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "field mt-1",
								list: "vendors",
								value: vendorName,
								onChange: (e) => {
									const name = e.target.value;
									setVendorName(name);
									const known = vendors.find((v) => v.name === name);
									if (known) {
										setVendorTin(known.tin);
										setVendorSmall(known.smallCompany);
									}
								},
								required: true
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("datalist", {
								id: "vendors",
								children: vendors.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: v.name }, v.id))
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Vendor TIN", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							value: vendorTin,
							onChange: (e) => setVendorTin(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Already paid to this vendor this month (₦)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							type: "number",
							min: 0,
							value: monthPaid,
							onChange: (e) => setMonthPaid(Number(e.target.value))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm sm:col-span-2",
						children: ["Description", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							value: description,
							onChange: (e) => setDescription(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Net (₦)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							type: "number",
							min: 1,
							value: net || "",
							onChange: (e) => setNet(Number(e.target.value))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["VAT", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: "field mt-1",
							value: vatClass,
							onChange: (e) => setVatClass(e.target.value),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "standard",
									children: "Standard 7.5%"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "zero",
									children: "Zero-rated"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "exempt",
									children: "Exempt"
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-2 text-sm sm:col-span-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: vendorSmall,
							onChange: (e) => setVendorSmall(e.target.checked)
						}), "Vendor has declared small-company status"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "btn-primary sm:col-span-2",
						type: "submit",
						children: "Post bill"
					}),
					msg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm sm:col-span-2",
						children: msg
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "card grid gap-3 sm:grid-cols-2",
				onSubmit: (e) => {
					e.preventDefault();
					if (!vname.trim()) return;
					addParty({
						name: vname,
						kind: "vendor",
						tin: vtin,
						phone: "",
						email: "",
						address: "",
						smallCompany: vsmall
					});
					setVendorName(vname);
					setVendorTin(vtin);
					setVendorSmall(vsmall);
					setVname("");
					setVtin("");
					setVsmall(false);
					setMsg("Vendor added.");
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["New vendor", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							value: vname,
							onChange: (e) => setVname(e.target.value),
							required: true
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["TIN", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							value: vtin,
							onChange: (e) => setVtin(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-2 text-sm sm:col-span-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: vsmall,
							onChange: (e) => setVsmall(e.target.checked)
						}), "Small company"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "btn-ghost sm:col-span-2",
						type: "submit",
						children: "Add vendor"
					})
				]
			})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Locked, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "card",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs tracking-wide uppercase text-muted",
					children: "Vendors"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-2 space-y-1 text-sm",
					children: vendors.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex items-center justify-between gap-2 border-t border-line py-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							v.name,
							v.tin ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-muted",
								children: [" · ", v.tin]
							}) : null,
							v.smallCompany ? " · small company" : ""
						] }), allowed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: "text-danger",
							onClick: () => removeParty(v.id),
							children: "Remove"
						})]
					}, v.id))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(JournalTable, { rows: journals.filter((j) => j.source === "bill") })
		]
	});
}
function Banking({ role }) {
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
	const [bankId, setBankId] = (0, import_react.useState)(banks[0]?.id ?? "");
	const bank = banks.find((b) => b.id === bankId) ?? banks[0];
	const [name, setName] = (0, import_react.useState)("");
	const [bankName, setBankName] = (0, import_react.useState)("");
	const [number, setNumber] = (0, import_react.useState)("");
	const [code, setCode] = (0, import_react.useState)("");
	const [opening, setOpening] = (0, import_react.useState)(0);
	const [openingDate, setOpeningDate] = (0, import_react.useState)(asOf);
	const [kind, setKind] = (0, import_react.useState)("bank");
	const [date, setDate] = (0, import_react.useState)(asOf);
	const [narration, setNarration] = (0, import_react.useState)("");
	const [amount, setAmount] = (0, import_react.useState)(1e5);
	const [debit, setDebit] = (0, import_react.useState)(bank?.accountCode ?? "1000");
	const [credit, setCredit] = (0, import_react.useState)("1100");
	const [statementDate, setStatementDate] = (0, import_react.useState)(bank?.statementDate ?? asOf);
	const [statementBalance, setStatementBalance] = (0, import_react.useState)(bank?.statementBalance ?? 0);
	const [cleared, setCleared] = (0, import_react.useState)(bank?.clearedKeys ?? []);
	const [msg, setMsg] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!bank) return;
		setStatementDate(bank.statementDate || asOf);
		setStatementBalance(bank.statementBalance || 0);
		setCleared(bank.clearedKeys ?? []);
		setDebit(bank.accountCode);
	}, [bank, asOf]);
	const accountName = (codeValue) => accounts.find((a) => a.code === codeValue)?.name ?? codeValue;
	const lines = journals.filter((j) => j.date <= statementDate).flatMap((j) => j.lines.map((line, index) => ({
		j,
		line,
		index,
		key: `${j.id}:${index}`
	}))).filter((row) => row.line.account === bank?.accountCode);
	const signed = (line) => line.debit - line.credit;
	const bookBalance = lines.reduce((s, row) => s + signed(row.line), 0);
	const clearedTotal = lines.filter((row) => cleared.includes(row.key)).reduce((s, row) => s + signed(row.line), 0);
	const difference = statementBalance - clearedTotal;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-3xl",
				children: "Banking"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Cash in hand sits beside the bank accounts. Choose which account is debited and which is credited. Reconciliation ticks the lines that appear on the statement or the cash count."
			}),
			allowed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "card grid gap-3 sm:grid-cols-2",
				onSubmit: (e) => {
					e.preventDefault();
					const err = addBank({
						name,
						bankName,
						number,
						code,
						opening: Number(opening),
						openingDate,
						kind
					});
					setMsg(err ?? `${name} added.`);
					if (!err) {
						setName("");
						setNumber("");
						setCode("");
						setOpening(0);
					}
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Type", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: "field mt-1",
							value: kind,
							onChange: (e) => setKind(e.target.value),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "bank",
								children: "Bank account"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "cash",
								children: "Cash account"
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Account name", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							value: name,
							onChange: (e) => setName(e.target.value),
							placeholder: kind === "cash" ? "Petty cash" : "Zenith current",
							required: true
						})]
					}),
					kind === "bank" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Bank", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							value: bankName,
							onChange: (e) => setBankName(e.target.value),
							placeholder: "Zenith Bank"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Account number", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							value: number,
							onChange: (e) => setNumber(e.target.value)
						})]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Ledger code", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							value: code,
							onChange: (e) => setCode(e.target.value),
							placeholder: "Leave blank to assign the next code"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Opening balance (₦)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							type: "number",
							min: 0,
							value: opening,
							onChange: (e) => setOpening(Number(e.target.value))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Opening date", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							type: "date",
							value: openingDate,
							onChange: (e) => setOpeningDate(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "btn-primary sm:col-span-2",
						type: "submit",
						children: kind === "cash" ? "Add cash account" : "Add bank account"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "card overflow-x-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full min-w-[640px] text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "text-left text-muted",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2",
								children: "Account"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Number" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Code" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "text-right",
								children: "Book balance"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {})
						]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: banks.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-t border-line",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								className: "py-2",
								children: [b.name, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xs text-muted",
									children: b.kind === "cash" ? "Cash account" : b.bankName || "Bank"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: b.number || "—" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: b.accountCode }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "num text-right",
								children: naira(rows.find((r) => r.code === b.accountCode)?.balance ?? 0)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								className: "text-right",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									className: "btn-ghost",
									onClick: () => setBankId(b.id),
									children: "Use"
								}), allowed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									className: "ml-2 text-danger",
									onClick: () => setMsg(removeBank(b.id) ?? "Account removed."),
									children: "Remove"
								})]
							})
						]
					}, b.id)) })]
				})
			}),
			allowed && bank && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "card grid gap-3 sm:grid-cols-2",
				onSubmit: (e) => {
					e.preventDefault();
					const err = postMovement({
						date,
						narration,
						amount: Number(amount),
						debit,
						credit
					});
					setMsg(err ?? "Entry posted.");
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm font-medium sm:col-span-2",
						children: ["Post to ", bank.name]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Date", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							type: "date",
							value: date,
							onChange: (e) => setDate(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Amount (₦)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							type: "number",
							min: 1,
							value: amount,
							onChange: (e) => setAmount(Number(e.target.value))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm sm:col-span-2",
						children: ["Narration", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							value: narration,
							onChange: (e) => setNarration(e.target.value),
							placeholder: "Who paid, or what was paid"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Account to debit", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							className: "field mt-1",
							value: debit,
							onChange: (e) => setDebit(e.target.value),
							children: accounts.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: a.code,
								children: [
									a.code,
									" ",
									a.name
								]
							}, a.code))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Account to credit", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							className: "field mt-1",
							value: credit,
							onChange: (e) => setCredit(e.target.value),
							children: accounts.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: a.code,
								children: [
									a.code,
									" ",
									a.name
								]
							}, a.code))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2 sm:col-span-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "btn-ghost",
								onClick: () => {
									setDebit(bank.accountCode);
									setCredit("1100");
									setNarration((n) => n || "Customer receipt");
								},
								children: "Money in — debit this account"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "btn-ghost",
								onClick: () => {
									setDebit("2000");
									setCredit(bank.accountCode);
									setNarration((n) => n || "Supplier payment");
								},
								children: "Money out — credit this account"
							}),
							banks.filter((b) => b.id !== bank.id)[0] && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "btn-ghost",
								onClick: () => {
									setDebit(banks.find((b) => b.id !== bank.id).accountCode);
									setCredit(bank.accountCode);
									setNarration("Transfer between bank accounts");
								},
								children: "Transfer out"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted sm:col-span-2",
						children: [
							"Debit ",
							accountName(debit),
							". Credit ",
							accountName(credit),
							"."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "btn-primary sm:col-span-2",
						type: "submit",
						children: "Post entry"
					})
				]
			}),
			bank && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "card space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "font-display text-2xl",
						children: ["Reconcile ", bank.name]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-sm",
								children: ["Statement date", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "field mt-1",
									type: "date",
									value: statementDate,
									onChange: (e) => setStatementDate(e.target.value)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-sm",
								children: ["Statement balance (₦)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "field mt-1",
									type: "number",
									value: statementBalance,
									onChange: (e) => setStatementBalance(Number(e.target.value))
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-sm",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-muted",
										children: ["Book balance ", naira(bookBalance)]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-muted",
										children: ["Cleared ", naira(clearedTotal)]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: difference === 0 ? "text-ok" : "text-danger",
										children: ["Difference ", naira(difference)]
									})
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "overflow-x-auto",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
							className: "w-full min-w-[720px] text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "text-left text-muted",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-2",
										children: "On statement"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Date" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Ref" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Narration" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "text-right",
										children: "In"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "text-right",
										children: "Out"
									})
								]
							}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: lines.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "border-t border-line",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "checkbox",
											checked: cleared.includes(row.key),
											onChange: (e) => setCleared((keys) => e.target.checked ? [...keys, row.key] : keys.filter((k) => k !== row.key))
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: row.j.date }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: row.j.ref }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: row.j.narration }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "num text-right",
										children: row.line.debit ? naira(row.line.debit) : ""
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "num text-right",
										children: row.line.credit ? naira(row.line.credit) : ""
									})
								]
							}, row.key)) })]
						}), !lines.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "py-3 text-sm text-muted",
							children: "No movements on this account up to the statement date."
						})]
					}),
					allowed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "btn-primary",
						onClick: () => {
							saveReconciliation(bank.id, {
								statementDate,
								statementBalance: Number(statementBalance),
								clearedKeys: cleared
							});
							setMsg(difference === 0 ? "Reconciliation saved. Statement matches the ticked lines." : "Reconciliation saved. The difference is still open.");
						},
						children: "Save reconciliation"
					})
				]
			}),
			msg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm",
				children: msg
			}),
			!allowed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Locked, {})
		]
	});
}
function Ledger({ role }) {
	const accounts = useBooks((s) => s.accounts);
	const journals = useBooks((s) => s.journals);
	const asOf = useBooks((s) => s.asOf);
	const postJournal = useBooks((s) => s.postJournal);
	const addAccount = useBooks((s) => s.addAccount);
	const banks = useBooks((s) => s.banks);
	const rows = useRows();
	const allowed = can(role, "journal");
	const [date, setDate] = (0, import_react.useState)(asOf);
	const [narration, setNarration] = (0, import_react.useState)("Manual journal");
	const [debitAcct, setDebitAcct] = (0, import_react.useState)("5000");
	const [creditAcct, setCreditAcct] = (0, import_react.useState)("1000");
	const [amount, setAmount] = (0, import_react.useState)(1e4);
	const [msg, setMsg] = (0, import_react.useState)(null);
	const [code, setCode] = (0, import_react.useState)("");
	const [acctName, setAcctName] = (0, import_react.useState)("");
	const [acctType, setAcctType] = (0, import_react.useState)("expense");
	const debits = rows.reduce((s, r) => s + r.debit, 0);
	const credits = rows.reduce((s, r) => s + r.credit, 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-3xl",
				children: "Ledger"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted",
				children: [
					"Trial balance to ",
					asOf,
					". Debits ",
					naira(debits),
					" · Credits ",
					naira(credits),
					" · ",
					debits === credits ? "In balance" : "Out of balance",
					"."
				]
			}),
			allowed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "card grid gap-3 sm:grid-cols-2",
				onSubmit: (e) => {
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
						lines: [{
							account: debitAcct,
							debit: Number(amount),
							credit: 0
						}, {
							account: creditAcct,
							debit: 0,
							credit: Number(amount)
						}]
					});
					setMsg(err ?? "Journal posted.");
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Date", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							type: "date",
							value: date,
							onChange: (e) => setDate(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Amount (₦)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							type: "number",
							min: 1,
							value: amount,
							onChange: (e) => setAmount(Number(e.target.value))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm sm:col-span-2",
						children: ["Narration", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							value: narration,
							onChange: (e) => setNarration(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Account to debit", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							className: "field mt-1",
							value: debitAcct,
							onChange: (e) => setDebitAcct(e.target.value),
							children: accounts.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: a.code,
								children: [
									a.code,
									" ",
									a.name
								]
							}, a.code))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Account to credit", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							className: "field mt-1",
							value: creditAcct,
							onChange: (e) => setCreditAcct(e.target.value),
							children: accounts.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: a.code,
								children: [
									a.code,
									" ",
									a.name
								]
							}, a.code))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "btn-primary sm:col-span-2",
						type: "submit",
						children: "Post journal"
					}),
					msg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm",
						children: msg
					})
				]
			}),
			allowed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "card grid gap-3 sm:grid-cols-3",
				onSubmit: (e) => {
					e.preventDefault();
					const err = addAccount({
						code,
						name: acctName,
						type: acctType
					});
					setMsg(err ?? `Account ${code} added.`);
					if (!err) {
						setCode("");
						setAcctName("");
					}
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["New code", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							value: code,
							onChange: (e) => setCode(e.target.value),
							placeholder: "5300"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Account name", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							value: acctName,
							onChange: (e) => setAcctName(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Type", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: "field mt-1",
							value: acctType,
							onChange: (e) => setAcctType(e.target.value),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "asset",
									children: "Asset"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "liability",
									children: "Liability"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "equity",
									children: "Equity"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "income",
									children: "Income"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "expense",
									children: "Expense"
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "btn-ghost sm:col-span-3",
						type: "submit",
						children: "Add account"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "card overflow-x-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full min-w-[640px] text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "text-left text-muted",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2",
								children: "Code"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Account" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Type" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "text-right",
								children: "Debit"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "text-right",
								children: "Credit"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "text-right",
								children: "Balance"
							})
						]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-t border-line",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-2",
								children: r.code
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: r.name }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "capitalize",
								children: r.type
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "num text-right",
								children: naira(r.debit)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "num text-right",
								children: naira(r.credit)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "num text-right",
								children: naira(r.balance)
							})
						]
					}, r.code)) })]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(JournalTable, { rows: [...journals].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 12) })
		]
	});
}
function Assets({ role }) {
	const assets = useBooks((s) => s.assets);
	const asOf = useBooks((s) => s.asOf);
	const postDepreciation = useBooks((s) => s.postDepreciation);
	const addAsset = useBooks((s) => s.addAsset);
	const removeAsset = useBooks((s) => s.removeAsset);
	const [msg, setMsg] = (0, import_react.useState)(null);
	const [name, setName] = (0, import_react.useState)("");
	const [category, setCategory] = (0, import_react.useState)("Equipment");
	const [cost, setCost] = (0, import_react.useState)(5e5);
	const [acquired, setAcquired] = (0, import_react.useState)(asOf);
	const [lifeYears, setLifeYears] = (0, import_react.useState)(4);
	const [residual, setResidual] = (0, import_react.useState)(0);
	const banks = useBooks((s) => s.banks);
	const [payFrom, setPayFrom] = (0, import_react.useState)(banks[0]?.accountCode ?? "1000");
	const allowed = can(role, "assets");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-end justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-3xl",
					children: "Fixed asset schedule"
				}), allowed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					className: "btn-primary",
					onClick: () => setMsg(postDepreciation(asOf) ?? "Depreciation posted."),
					children: ["Post depreciation to ", asOf.slice(0, 7)]
				})]
			}),
			allowed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "card grid gap-3 sm:grid-cols-2",
				onSubmit: (e) => {
					e.preventDefault();
					const err = addAsset({
						name,
						category,
						cost: Number(cost),
						acquired,
						lifeYears: Number(lifeYears),
						residual: Number(residual),
						payFrom
					});
					setMsg(err ?? "Asset added and the purchase journal posted.");
					if (!err) setName("");
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm sm:col-span-2",
						children: ["Asset name", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							value: name,
							onChange: (e) => setName(e.target.value),
							required: true
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Category", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							value: category,
							onChange: (e) => setCategory(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Acquired", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							type: "date",
							value: acquired,
							onChange: (e) => setAcquired(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Cost (₦)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							type: "number",
							min: 1,
							value: cost,
							onChange: (e) => setCost(Number(e.target.value))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Residual (₦)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							type: "number",
							min: 0,
							value: residual,
							onChange: (e) => setResidual(Number(e.target.value))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Useful life (years)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							type: "number",
							min: 1,
							value: lifeYears,
							onChange: (e) => setLifeYears(Number(e.target.value))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Paid from", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: "field mt-1",
							value: payFrom,
							onChange: (e) => setPayFrom(e.target.value),
							children: [banks.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: b.accountCode,
								children: ["Credit ", b.name]
							}, b.id)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "credit",
								children: "On credit (payables)"
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "btn-primary sm:col-span-2",
						type: "submit",
						children: "Add asset"
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Locked, {}),
			msg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm",
				children: msg
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "card overflow-x-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full min-w-[720px] text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "text-left text-muted",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2",
								children: "Asset"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Category" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "text-right",
								children: "Cost"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "text-right",
								children: "Depreciation"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "text-right",
								children: "NBV"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {})
						]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: assets.map((a) => {
						const dep = assetDepreciation(a, asOf);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-t border-line",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "py-2",
									children: [a.name, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-xs text-muted",
										children: [
											"Acquired ",
											a.acquired,
											" · ",
											a.lifeYears,
											" years"
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: a.category }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "num text-right",
									children: naira(a.cost)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "num text-right",
									children: naira(dep)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "num text-right",
									children: naira(a.cost - dep)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "text-right",
									children: allowed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										className: "text-danger",
										onClick: () => {
											removeAsset(a.id);
											setMsg("Removed from the register. The purchase journal stays in the ledger.");
										},
										children: "Remove"
									})
								})
							]
						}, a.id);
					}) })]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Straight-line, monthly, to the as-of date on the dashboard. Adding an asset posts cost to property, plant and equipment."
			})
		]
	});
}
function Claims({ role, userId }) {
	const claims = useBooks((s) => s.claims);
	const users = useBooks((s) => s.users);
	const banks = useBooks((s) => s.banks);
	const accounts = useBooks((s) => s.accounts);
	const addClaim = useBooks((s) => s.addClaim);
	const addAccount = useBooks((s) => s.addAccount);
	const setClaimStatus = useBooks((s) => s.setClaimStatus);
	const [description, setDescription] = (0, import_react.useState)("");
	const [amount, setAmount] = (0, import_react.useState)("");
	const [date, setDate] = (0, import_react.useState)((/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
	const [creditAccount, setCreditAccount] = (0, import_react.useState)(banks.find((b) => b.kind === "cash")?.accountCode ?? banks[0]?.accountCode ?? "1020");
	const [receipt, setReceipt] = (0, import_react.useState)(null);
	const [fileKey, setFileKey] = (0, import_react.useState)(0);
	const [msg, setMsg] = (0, import_react.useState)(null);
	const visible = role === "employee" ? claims.filter((c) => c.employeeId === userId) : claims;
	const payFrom = [...banks.map((b) => ({
		code: b.accountCode,
		label: b.kind === "cash" ? b.name : `${b.name} (company paid)`
	})), {
		code: "2400",
		label: "Due to director — paid personally"
	}];
	async function onReceipt(file) {
		if (!file) return;
		if (file.type.startsWith("image/")) {
			const data = await new Promise((resolve, reject) => {
				const img = new Image();
				const url = URL.createObjectURL(file);
				img.onload = () => {
					const scale = Math.min(1, 1200 / Math.max(img.width, img.height));
					const canvas = document.createElement("canvas");
					canvas.width = Math.max(1, Math.round(img.width * scale));
					canvas.height = Math.max(1, Math.round(img.height * scale));
					canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
					URL.revokeObjectURL(url);
					resolve(canvas.toDataURL("image/jpeg", .72));
				};
				img.onerror = () => reject(/* @__PURE__ */ new Error("Could not read that image."));
				img.src = url;
			});
			setReceipt({
				name: file.name,
				data
			});
			return;
		}
		if (file.type === "application/pdf") {
			if (file.size > 7e5) {
				setMsg("That PDF is too large. Photograph the receipt, or use a PDF under 700 KB.");
				return;
			}
			const data = await file.arrayBuffer().then((buf) => {
				const bytes = new Uint8Array(buf);
				let binary = "";
				for (const byte of bytes) binary += String.fromCharCode(byte);
				return `data:application/pdf;base64,${btoa(binary)}`;
			});
			setReceipt({
				name: file.name,
				data
			});
			return;
		}
		setMsg("Attach a photo or a PDF of the receipt.");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-3xl",
				children: "Expense claims"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Post a receipted cost here. It debits operating expenses. It does not create a supplier payable. Purchases is only for a supplier bill."
			}),
			can(role, "claims-submit") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "card grid gap-3 sm:grid-cols-2",
				onSubmit: (e) => {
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
						const err = addAccount({
							code: "2400",
							name: "Due to director",
							type: "liability"
						});
						if (err) {
							setMsg(err);
							return;
						}
					}
					addClaim({
						employeeId: userId,
						date,
						description: description.trim(),
						amount: Math.round(Number(amount)),
						receiptName: receipt.name,
						receiptData: receipt.data,
						creditAccount
					});
					setDescription("");
					setAmount("");
					setReceipt(null);
					setFileKey((n) => n + 1);
					setMsg("Expense saved with the receipt. Approve and pay to post it.");
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Date", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							type: "date",
							value: date,
							onChange: (e) => setDate(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Amount (₦)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							type: "number",
							min: 1,
							value: amount,
							onChange: (e) => setAmount(e.target.value),
							required: true
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm sm:col-span-2",
						children: ["What was it for?", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							value: description,
							onChange: (e) => setDescription(e.target.value),
							required: true
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm sm:col-span-2",
						children: ["Paid from", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							className: "field mt-1",
							value: creditAccount,
							onChange: (e) => setCreditAccount(e.target.value),
							children: payFrom.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: p.code,
								children: p.label
							}, p.code))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm sm:col-span-2",
						children: ["Receipt", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							type: "file",
							accept: "image/*,application/pdf",
							onChange: (e) => void onReceipt(e.target.files?.[0]).catch((err) => setMsg(err.message))
						}, fileKey)]
					}),
					receipt && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted sm:col-span-2",
						children: ["Attached: ", receipt.name]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "btn-primary sm:col-span-2",
						type: "submit",
						children: "Save expense"
					})
				]
			}),
			msg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm",
				children: msg
			}),
			visible.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "No expenses yet."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-2",
				children: visible.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "card flex flex-wrap items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-medium",
							children: c.description
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted",
							children: [
								c.date,
								" · ",
								users.find((u) => u.id === c.employeeId)?.name ?? "Staff",
								" · ",
								accounts.find((a) => a.code === c.creditAccount)?.name ?? c.creditAccount,
								" · ",
								c.status
							]
						}),
						c.receiptData ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							className: "text-sm underline",
							href: c.receiptData,
							target: "_blank",
							rel: "noreferrer",
							children: c.receiptName || "View receipt"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted",
							children: "No receipt attached"
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "num",
							children: naira(c.amount)
						}), can(role, "claims-approve") && c.status === "submitted" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: "btn-ghost",
							onClick: () => setMsg(setClaimStatus(c.id, "rejected") ?? "Rejected."),
							children: "Reject"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: "btn-primary",
							onClick: () => setMsg(setClaimStatus(c.id, "paid") ?? "Posted to operating expenses."),
							children: "Approve & post"
						})] })]
					})]
				}, c.id))
			})
		]
	});
}
function Tax({ role }) {
	const company = useBooks((s) => s.company);
	const [date, setDate] = (0, import_react.useState)("2027-01-15");
	const [monthSoFar, setMonthSoFar] = (0, import_react.useState)(15e5);
	const [payment, setPayment] = (0, import_react.useState)(3e6);
	const [tin, setTin] = (0, import_react.useState)("55443322-0001");
	const [smallPayee, setSmallPayee] = (0, import_react.useState)(false);
	if (!can(role, "tax")) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
		className: "font-display text-3xl",
		children: "Nigeria tax"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Locked, {})] });
	const threshold = whtMonthlyThreshold(date);
	const payerExempt = company.smallCompany && tin.trim() && monthSoFar + payment <= threshold;
	const payeeExempt = smallPayee && tin.trim() && date >= "2027-01-01";
	const wht = payerExempt || payeeExempt ? 0 : Math.round(payment * .05);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-3xl",
				children: "Nigeria tax"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 lg:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "VAT standard rate",
						value: "7.5%"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "WHT threshold this date",
						value: naira(threshold)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Company status",
						value: company.smallCompany ? "Small company" : "Other"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "card space-y-2 text-sm text-muted",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"From 1 January 2027, a qualifying small company does not deduct withholding tax on payments to a supplier with a valid TIN when the month’s transactions with that supplier stay within ",
						naira(8e6),
						". Before that date the threshold is ",
						naira(2e6),
						"."
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Payments to a small company that holds a TIN and has declared that status are also exempt from withholding tax from 1 January 2027." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Basic food, medicines, educational materials and school tuition stay zero-rated for VAT. ",
						company.tradingName || company.name,
						" is marked ",
						company.smallCompany ? "as a small company" : "as not a small company",
						" in Settings. The modelled ceilings are ",
						naira(company.turnoverCeiling),
						" turnover and ",
						naira(company.assetCeiling),
						" fixed assets. While those apply, company income tax, capital gains tax and the development levy are modelled as not applying."
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Non-resident digital businesses earning ₦100 million or more a year from Nigerian users fall under the significant economic presence order. That does not change these books unless ",
						company.name,
						" itself is the non-resident."
					] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "card grid gap-3 sm:grid-cols-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Payment date", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							type: "date",
							value: date,
							onChange: (e) => setDate(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["This payment (₦)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							type: "number",
							value: payment,
							onChange: (e) => setPayment(Number(e.target.value))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Already paid to them this month", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							type: "number",
							value: monthSoFar,
							onChange: (e) => setMonthSoFar(Number(e.target.value))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Supplier TIN", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							value: tin,
							onChange: (e) => setTin(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-2 text-sm sm:col-span-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: smallPayee,
							onChange: (e) => setSmallPayee(e.target.checked)
						}), "Supplier is a declared small company"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm sm:col-span-2",
						children: [
							"Withholding on this payment: ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "num",
								children: naira(wht)
							}),
							". ",
							wht === 0 ? "Exemption applies." : "Deduct and credit WHT payable."
						]
					})
				]
			})
		]
	});
}
function ReportActions({ title, filename, lines }) {
	const company = useBooks((s) => s.company);
	const [to, setTo] = (0, import_react.useState)("");
	const [note, setNote] = (0, import_react.useState)(null);
	const body = [
		...companyLines(company),
		"",
		title,
		...lines
	];
	const file = () => buildTextPdf(body, PAPER.a4);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-wrap items-center gap-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "btn-ghost",
				type: "button",
				onClick: () => setNote(printDocument(title, body, "a4") ?? "Opening the print dialog."),
				children: "Print"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "btn-ghost",
				type: "button",
				onClick: () => downloadPdf(file(), filename),
				children: "Download"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				className: "field w-56",
				type: "email",
				placeholder: "Send to",
				value: to,
				onChange: (e) => setTo(e.target.value)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "btn-primary",
				type: "button",
				onClick: () => {
					sendDocument(file(), filename, {
						to,
						subject: `${title} from ${company.name}`,
						body: title
					}).then(setNote).catch(() => setNote("Could not open sharing. Download the PDF instead."));
				},
				children: "Send"
			}),
			note && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "w-full text-sm",
				children: note
			})
		]
	});
}
function Reports({ role }) {
	const rows = useRows();
	const journals = useBooks((s) => s.journals);
	const invoices = useBooks((s) => s.invoices);
	const posSales = useBooks((s) => s.posSales);
	const modules = modulesOf(useBooks((s) => s.company));
	const stockOn = modules.inventory;
	const asOf = useBooks((s) => s.asOf);
	const banks = useBooks((s) => s.banks);
	const [which, setWhich] = (0, import_react.useState)("bs");
	const [menu, setMenu] = (0, import_react.useState)("menu");
	if (!can(role, "reports")) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
		className: "font-display text-3xl",
		children: "Reports"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Locked, {})] });
	if (menu.startsWith("retail:")) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RetailReport, {
		id: menu.slice(7),
		onBack: () => setMenu("menu")
	});
	const invoiceNet = invoices.reduce((sum, invoice) => sum + (invoice.net || 0), 0);
	const invoiceVat = invoices.reduce((sum, invoice) => sum + (invoice.vat || 0), 0);
	const posVat = posSales.reduce((sum, sale) => sum + sale.vat, 0);
	const books = [
		{
			id: "statements",
			title: "Financial statements",
			detail: "Balance sheet, profit or loss, cash flow and changes in equity"
		},
		...modules.sales ? [{
			id: "sales",
			title: "Sales",
			detail: "Invoices raised and the amounts still sitting in receivables until paid"
		}] : [],
		...modules.tax ? [{
			id: "vat",
			title: "VAT",
			detail: "Output VAT charged on invoices and till sales"
		}] : []
	];
	if (menu === "menu") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-3xl",
				children: "Reports"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Choose a report. Inventory and the till appear only when that module is switched on. Each report can be printed, downloaded or sent."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs tracking-wide uppercase text-muted",
				children: "Books"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-3 sm:grid-cols-2",
				children: books.map((choice) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					className: "card text-left",
					onClick: () => setMenu(choice.id),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-medium",
						children: choice.title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: choice.detail
					})]
				}, choice.id))
			}),
			stockOn && (can(role, "inventory") || can(role, "pos")) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs tracking-wide uppercase text-muted",
				children: "Inventory and point of sale"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-3 sm:grid-cols-2",
				children: RETAIL_REPORTS.filter((choice) => can(role, [
					"stock-on-hand",
					"retail-value",
					"price-list",
					"reorder",
					"receipts",
					"movement",
					"unsold"
				].includes(choice.id) ? "inventory" : "pos")).map((choice) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					className: "card text-left",
					onClick: () => setMenu(`retail:${choice.id}`),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-medium",
						children: choice.title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: choice.detail
					})]
				}, choice.id))
			})] })
		]
	});
	if (menu === "sales") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "btn-ghost",
				onClick: () => setMenu("menu"),
				children: "All reports"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-3xl",
				children: "Sales report"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportActions, {
				title: "Sales report",
				filename: "sales-report.pdf",
				lines: [
					`Invoiced ${naira(invoiceNet)}`,
					`VAT ${naira(invoiceVat)}`,
					`Total ${naira(invoiceNet + invoiceVat)}`,
					"",
					...invoices.length ? invoices.map((invoice) => `${invoice.number}  ${invoice.date}  ${invoice.customer}  ${invoice.description}  ${naira((invoice.net || 0) + (invoice.vat || 0))}`) : ["No invoices yet."]
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm",
				children: [
					"Invoiced ",
					naira(invoiceNet),
					" · VAT ",
					naira(invoiceVat),
					" · Total ",
					naira(invoiceNet + invoiceVat)
				]
			}),
			invoices.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "No invoices yet."
			}),
			invoices.map((invoice) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "card flex justify-between gap-3 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
					invoice.number,
					" · ",
					invoice.customer,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "block text-xs text-muted",
						children: [
							invoice.date,
							" · ",
							invoice.description
						]
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "num",
					children: naira((invoice.net || 0) + (invoice.vat || 0))
				})]
			}, invoice.id))
		]
	});
	if (menu === "vat") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "btn-ghost",
				onClick: () => setMenu("menu"),
				children: "All reports"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-3xl",
				children: "VAT report"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportActions, {
				title: "VAT report",
				filename: "vat-report.pdf",
				lines: [
					"Output VAT only. Input VAT on bills remains in the VAT control account.",
					`VAT on invoices  ${naira(invoiceVat)}`,
					`VAT on point of sale  ${naira(posVat)}`,
					`Output VAT  ${naira(invoiceVat + posVat)}`
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Output VAT only. Input VAT on bills remains in the VAT control account on the balance sheet."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "card space-y-2 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "VAT on invoices" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "num",
							children: naira(invoiceVat)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "VAT on point of sale" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "num",
							children: naira(posVat)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-between font-medium",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Output VAT" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "num",
							children: naira(invoiceVat + posVat)
						})]
					})
				]
			})
		]
	});
	const p = profit(rows);
	const assets = sumType(rows, "asset");
	const liabilities = sumType(rows, "liability");
	const equity = sumType(rows, "equity") + p;
	const bankCodes = new Set(banks.map((b) => b.accountCode));
	if (!bankCodes.size) bankCodes.add("1000");
	const cashRows = journals.filter((j) => j.date <= asOf);
	const cashMove = (flow) => cashRows.filter((j) => j.cashFlow === flow).reduce((s, j) => {
		return s + j.lines.filter((l) => bankCodes.has(l.account)).reduce((n, l) => n + l.debit - l.credit, 0);
	}, 0);
	const op = cashMove("operating");
	const inv = cashMove("investing");
	const fin = cashMove("financing");
	const money = (name, value) => `${name}  ${naira(value)}`;
	const statementLines = which === "bs" ? [
		`As of ${asOf}`,
		"Assets",
		...rows.filter((r) => r.type === "asset" && r.balance !== 0).map((r) => money(r.name, r.balance)),
		money("Total assets", assets),
		"",
		"Liabilities",
		...rows.filter((r) => r.type === "liability" && r.balance !== 0).map((r) => money(r.name, r.balance)),
		money("Total liabilities", liabilities),
		"",
		"Equity",
		...rows.filter((r) => r.type === "equity").map((r) => money(r.name, r.balance)),
		money("Profit for the period", p),
		money("Total equity", equity),
		"",
		Math.round(assets) === Math.round(liabilities + equity) ? "Assets equal liabilities plus equity." : "Out of balance. Review the journals."
	] : which === "pl" ? [
		`As of ${asOf}`,
		"Income",
		...rows.filter((r) => r.type === "income").map((r) => money(r.name, r.balance)),
		money("Total income", sumType(rows, "income")),
		"",
		"Expenses",
		...rows.filter((r) => r.type === "expense" && r.balance !== 0).map((r) => money(r.name, r.balance)),
		money("Total expenses", sumType(rows, "expense")),
		"",
		money("Profit for the period", p)
	] : which === "cf" ? [
		`As of ${asOf}`,
		money("Operating", op),
		money("Investing", inv),
		money("Financing", fin),
		money("Net increase in cash", op + inv + fin),
		"",
		"Classified from the cash line on each journal. Accruals that do not touch cash are excluded."
	] : [
		`As of ${asOf}`,
		money("Share capital", sumType(rows, "equity")),
		money("Profit for the period", p),
		money("Closing equity", equity),
		"",
		"No dividends or other comprehensive income have been recorded."
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "btn-ghost",
				onClick: () => setMenu("menu"),
				children: "All reports"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-3xl",
				children: "Financial statements"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportActions, {
				title: which === "bs" ? "Statement of financial position" : which === "pl" ? "Profit or loss" : which === "cf" ? "Statement of cash flows" : "Statement of changes in equity",
				filename: `${which}-statement.pdf`,
				lines: statementLines
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted",
				children: [
					"As of ",
					asOf,
					". Profit is closed into equity on the balance sheet for presentation. Notes sit on their own page."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: [
					["bs", "Balance sheet"],
					["pl", "Profit or loss"],
					["cf", "Cash flow"],
					["eq", "Changes in equity"]
				].map(([id, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: which === id ? "btn-primary" : "btn-ghost",
					onClick: () => setWhich(id),
					children: label
				}, id))
			}),
			which === "bs" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Statement, {
				title: "Statement of financial position",
				groups: [
					{
						heading: "Assets",
						lines: rows.filter((r) => r.type === "asset" && r.balance !== 0).map((r) => [r.name, r.balance]),
						total: ["Total assets", assets]
					},
					{
						heading: "Liabilities",
						lines: rows.filter((r) => r.type === "liability" && r.balance !== 0).map((r) => [r.name, r.balance]),
						total: ["Total liabilities", liabilities]
					},
					{
						heading: "Equity",
						lines: [...rows.filter((r) => r.type === "equity").map((r) => [r.name, r.balance]), ["Profit for the period", p]],
						total: ["Total equity", equity]
					}
				],
				footnote: Math.round(assets) === Math.round(liabilities + equity) ? "Assets equal liabilities plus equity." : "Out of balance — review the journals."
			}),
			which === "pl" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Statement, {
				title: "Profit or loss",
				groups: [{
					heading: "Income",
					lines: rows.filter((r) => r.type === "income").map((r) => [r.name, r.balance]),
					total: ["Total income", sumType(rows, "income")]
				}, {
					heading: "Expenses",
					lines: rows.filter((r) => r.type === "expense" && r.balance !== 0).map((r) => [r.name, r.balance]),
					total: ["Total expenses", sumType(rows, "expense")]
				}],
				footnote: `Profit for the period ${naira(p)}.`
			}),
			which === "cf" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Statement, {
				title: "Statement of cash flows",
				groups: [{
					heading: "Cash movements on the bank account",
					lines: [
						["Operating", op],
						["Investing", inv],
						["Financing", fin]
					],
					total: ["Net increase in cash", op + inv + fin]
				}],
				footnote: "Classified from the cash line on each journal. Accruals that do not touch cash (invoices, depreciation) are excluded."
			}),
			which === "eq" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Statement, {
				title: "Statement of changes in equity",
				groups: [{
					heading: "Movement",
					lines: [["Share capital", sumType(rows, "equity")], ["Profit for the period", p]],
					total: ["Closing equity", equity]
				}],
				footnote: "No dividends or other comprehensive income have been recorded."
			})
		]
	});
}
function Statement({ title, groups, footnote }) {
	const company = useBooks((s) => s.company);
	const place = [
		company.address,
		company.city,
		company.state,
		company.country
	].filter(Boolean).join(", ");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "card",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "font-display text-2xl",
				children: title
			}),
			company.logoDataUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: company.logoDataUrl,
				alt: "",
				className: "mt-2 h-10 w-auto object-contain"
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm",
				children: company.name
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted",
				children: [place, company.tin ? ` · TIN ${company.tin}` : ""]
			}),
			groups.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs tracking-wide uppercase text-muted",
						children: g.heading
					}),
					g.lines.map(([name, value]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-between gap-4 border-b border-line py-2 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: name }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "num",
							children: naira(value)
						})]
					}, name)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-between gap-4 py-2 text-sm font-medium",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: g.total[0] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "num",
							children: naira(g.total[1])
						})]
					})
				]
			}, g.heading)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-ok",
				children: footnote
			})
		]
	});
}
function RolesAndPrivileges({ onMessage }) {
	const users = useBooks((s) => s.users);
	const privileges = useBooks((s) => s.privileges);
	const sessionUserId = useBooks((s) => s.sessionUserId);
	const setUserRole = useBooks((s) => s.setUserRole);
	const setPrivilege = useBooks((s) => s.setPrivilege);
	const roles = Object.keys(ROLE_LABEL);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "card space-y-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-display text-2xl",
					children: "User roles"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "Each person has one role. Creating and deleting accounts stays on Users, and only an administrator can do that."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "overflow-x-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full min-w-[520px] text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "text-left text-muted",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-2",
									children: "Name"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Email" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Role" })
							]
						}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: users.map((user) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-t border-line",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "py-2",
									children: [user.name, user.id === sessionUserId ? " (you)" : ""]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: user.email }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									className: "field",
									value: user.role,
									onChange: (e) => onMessage(setUserRole(user.id, e.target.value) ?? `${user.name} is now ${ROLE_LABEL[e.target.value]}.`),
									children: roles.map((role) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: role,
										children: ROLE_LABEL[role]
									}, role))
								}) })
							]
						}, user.id)) })]
					})
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "card overflow-x-auto",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-display text-2xl",
					children: "Privileges"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted",
					children: "Tick what each role may do. Settings and user accounts stay with the administrator. The administrator column cannot be turned off."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "mt-3 w-full min-w-[760px] text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "text-left text-muted",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "py-2",
							children: "Privilege"
						}), roles.map((role) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "text-center",
							children: ROLE_LABEL[role]
						}, role))]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [["Settings", "Create and delete users"].map((label) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-t border-line",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "py-2",
							children: label
						}), roles.map((role) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "text-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: role === "administrator",
								disabled: true,
								"aria-label": `${label} for ${ROLE_LABEL[role]}`
							})
						}, role))]
					}, label)), PRIVILEGES.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-t border-line",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "py-2",
							children: item.label
						}), roles.map((role) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "text-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: role === "administrator" || Boolean(privileges?.[role]?.includes(item.id)),
								disabled: role === "administrator",
								"aria-label": `${item.label} for ${ROLE_LABEL[role]}`,
								onChange: (e) => setPrivilege(role, item.id, e.target.checked)
							})
						}, role))]
					}, item.id))] })]
				})
			]
		})]
	});
}
function SettingsPage({ role }) {
	const saved = useBooks((s) => s.company);
	const updateCompany = useBooks((s) => s.updateCompany);
	const [draft, setDraft] = (0, import_react.useState)({
		...DEFAULT_COMPANY,
		...saved
	});
	const [msg, setMsg] = (0, import_react.useState)(null);
	const editable = can(role, "settings");
	(0, import_react.useEffect)(() => {
		setDraft({
			...DEFAULT_COMPANY,
			...saved
		});
	}, [saved]);
	const set = (key, value) => setDraft((d) => ({
		...d,
		[key]: value
	}));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-3xl",
				children: "Settings"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Legal name, address and tax identity print on the statements. Modules decide which parts of the books this business sees. Only an administrator can change them."
			})] }),
			!editable && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Locked, { text: "You can read these details. Ask an administrator to edit them." }),
			editable && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HostedBackup, { onMessage: setMsg }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "space-y-4",
				onSubmit: (e) => {
					e.preventDefault();
					if (!draft.name.trim()) {
						setMsg("Enter the legal name.");
						return;
					}
					updateCompany({
						...draft,
						modules: modulesOf(draft),
						stockItems: modulesOf(draft).inventory
					});
					setMsg("Business details saved. Statements and the header now use them.");
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
						className: "card grid gap-3 sm:grid-cols-2",
						disabled: !editable,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
								className: "px-1 text-xs tracking-wide uppercase text-muted",
								children: "Business"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-sm sm:col-span-2",
								children: ["Legal name", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "field mt-1",
									value: draft.name,
									onChange: (e) => set("name", e.target.value),
									required: true
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-sm",
								children: ["Trading name", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "field mt-1",
									value: draft.tradingName,
									onChange: (e) => set("tradingName", e.target.value)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-sm",
								children: ["Email", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "field mt-1",
									type: "email",
									value: draft.email,
									onChange: (e) => set("email", e.target.value)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-sm sm:col-span-2",
								children: ["Street address", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "field mt-1",
									value: draft.address,
									onChange: (e) => set("address", e.target.value)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-sm",
								children: ["City", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "field mt-1",
									value: draft.city,
									onChange: (e) => set("city", e.target.value)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-sm",
								children: ["State", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "field mt-1",
									value: draft.state,
									onChange: (e) => set("state", e.target.value)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-sm",
								children: ["Country", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "field mt-1",
									value: draft.country,
									onChange: (e) => set("country", e.target.value)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-sm",
								children: ["Phone", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "field mt-1",
									value: draft.phone,
									onChange: (e) => set("phone", e.target.value)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-sm sm:col-span-2",
								children: ["Website", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "field mt-1",
									value: draft.website,
									onChange: (e) => set("website", e.target.value)
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
						className: "card grid gap-3 sm:grid-cols-2",
						disabled: !editable,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
								className: "px-1 text-xs tracking-wide uppercase text-muted",
								children: "Tax identity"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-sm",
								children: ["TIN", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "field mt-1",
									value: draft.tin,
									onChange: (e) => set("tin", e.target.value)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-sm",
								children: ["VAT TIN", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "field mt-1",
									value: draft.vatTin,
									onChange: (e) => set("vatTin", e.target.value)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-sm",
								children: ["CAC / RC number", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "field mt-1",
									value: draft.rcNumber,
									onChange: (e) => set("rcNumber", e.target.value)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-2 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: draft.smallCompany,
									onChange: (e) => set("smallCompany", e.target.checked)
								}), "Qualifying small company (WHT and CIT model)"]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
						className: "card space-y-3",
						disabled: !editable,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
								className: "px-1 text-xs tracking-wide uppercase text-muted",
								children: "Modules"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted",
								children: "Switch off anything this business does not need before you hand the books over. The dashboard, settings and user accounts stay. Figures already posted are kept."
							}),
							MODULES.map((mod) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-start gap-2 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "mt-1",
									type: "checkbox",
									checked: modulesOf(draft)[mod.id],
									onChange: (e) => {
										const modules = {
											...modulesOf(draft),
											[mod.id]: e.target.checked
										};
										setDraft((current) => ({
											...current,
											modules,
											stockItems: modules.inventory
										}));
									}
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium",
									children: mod.label
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-muted",
									children: mod.detail
								})] })]
							}, mod.id))
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
						className: "card grid gap-3 sm:grid-cols-2",
						disabled: !editable,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
								className: "px-1 text-xs tracking-wide uppercase text-muted",
								children: "Preferences"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-sm",
								children: ["Financial year starts", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									className: "field mt-1",
									value: draft.yearStartMonth,
									onChange: (e) => set("yearStartMonth", Number(e.target.value)),
									children: [
										"January",
										"February",
										"March",
										"April",
										"May",
										"June",
										"July",
										"August",
										"September",
										"October",
										"November",
										"December"
									].map((m, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: i + 1,
										children: m
									}, m))
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-sm",
								children: ["Presentation currency", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "field mt-1",
									value: "Nigerian Naira (NGN)",
									readOnly: true
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-sm",
								children: ["Small-company turnover ceiling (₦)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "field mt-1",
									type: "number",
									min: 0,
									value: draft.turnoverCeiling,
									onChange: (e) => set("turnoverCeiling", Number(e.target.value))
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-sm",
								children: ["Fixed-asset ceiling (₦)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "field mt-1",
									type: "number",
									min: 0,
									value: draft.assetCeiling,
									onChange: (e) => set("assetCeiling", Number(e.target.value))
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
						className: "card grid gap-3 sm:grid-cols-2",
						disabled: !editable,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
								className: "px-1 text-xs tracking-wide uppercase text-muted",
								children: "Look"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-sm",
								children: ["Heading font", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									className: "field mt-1",
									value: draft.headingFont,
									onChange: (e) => set("headingFont", e.target.value),
									children: FONTS.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: f }, f))
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-sm",
								children: ["Body font", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									className: "field mt-1",
									value: draft.bodyFont,
									onChange: (e) => set("bodyFont", e.target.value),
									children: FONTS.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: f }, f))
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-sm",
								children: ["Primary colour", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "field mt-1 h-11",
									type: "color",
									value: draft.accent,
									onChange: (e) => set("accent", e.target.value)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-sm",
								children: ["Secondary colour", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "field mt-1 h-11",
									type: "color",
									value: draft.accentSoft,
									onChange: (e) => set("accentSoft", e.target.value)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-sm",
								children: ["Link colour", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "field mt-1 h-11",
									type: "color",
									value: draft.accentLink,
									onChange: (e) => set("accentLink", e.target.value)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-sm",
								children: ["Line colour", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "field mt-1 h-11",
									type: "color",
									value: draft.lineColor,
									onChange: (e) => set("lineColor", e.target.value)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-sm sm:col-span-2",
								children: [
									"Logo",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: "field mt-1",
										type: "file",
										accept: "image/*",
										disabled: !editable,
										onChange: (e) => {
											const file = e.target.files?.[0];
											if (!file) return;
											resizeLogo(file).then((url) => set("logoDataUrl", url)).catch(() => setMsg("Could not read that image."));
										}
									}),
									draft.logoDataUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-3 flex items-center gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: draft.logoDataUrl,
											alt: "Logo preview",
											className: "h-14 w-auto max-w-[180px] object-contain"
										}), editable && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "btn-ghost",
											onClick: () => set("logoDataUrl", ""),
											children: "Remove logo"
										})]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-2 text-muted",
										children: "PNG or JPG. It is stored with these books and shown in the sidebar."
									})
								]
							})
						]
					}),
					editable && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "btn-primary",
						type: "submit",
						children: "Save business details"
					}),
					msg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm",
						children: msg
					})
				]
			}),
			editable && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RolesAndPrivileges, { onMessage: setMsg })
		]
	});
}
function Notes({ role }) {
	const notes = useBooks((s) => s.notes);
	const updateNote = useBooks((s) => s.updateNote);
	const addNote = useBooks((s) => s.addNote);
	const allowed = can(role, "notes");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-3xl",
				children: "Notes to the accounts"
			}), allowed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "btn-ghost",
				onClick: () => addNote(`${notes.length + 1}. New note`),
				children: "Add note"
			})]
		}), notes.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
			className: "card space-y-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "font-display text-xl",
				children: n.title
			}), allowed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
				className: "field min-h-28",
				value: n.body,
				onChange: (e) => updateNote(n.id, e.target.value)
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm",
				children: n.body
			})]
		}, n.id))]
	});
}
function UsersPage({ role }) {
	const users = useBooks((s) => s.users);
	const addUser = useBooks((s) => s.addUser);
	const removeUser = useBooks((s) => s.removeUser);
	const [name, setName] = (0, import_react.useState)("");
	const [email, setEmail] = (0, import_react.useState)("");
	const [userRole, setUserRole] = (0, import_react.useState)("bookkeeper");
	const [password, setPassword] = (0, import_react.useState)("firstlight");
	const [msg, setMsg] = (0, import_react.useState)(null);
	if (!can(role, "users")) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-3xl",
				children: "Users"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Locked, { text: "Only an administrator can create, view passwords for, or delete staff accounts." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "text-sm text-muted",
				children: users.filter((u) => u.active).map((u) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					u.name,
					" — ",
					ROLE_LABEL[u.role]
				] }, u.id))
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-3xl",
				children: "Users"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Accounts are created here by an administrator. Nobody can register themselves. What each role can open is set under Settings."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "card grid gap-3 sm:grid-cols-2",
				onSubmit: (e) => {
					e.preventDefault();
					const err = addUser({
						name,
						email,
						role: userRole,
						password,
						active: true
					});
					setMsg(err ?? `${name} can now sign in.`);
					if (!err) {
						setName("");
						setEmail("");
					}
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Name", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							required: true,
							value: name,
							onChange: (e) => setName(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Email", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							type: "email",
							required: true,
							value: email,
							onChange: (e) => setEmail(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Role", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							className: "field mt-1",
							value: userRole,
							onChange: (e) => setUserRole(e.target.value),
							children: Object.keys(ROLE_LABEL).map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: r,
								children: ROLE_LABEL[r]
							}, r))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: ["Temporary password", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field mt-1",
							value: password,
							onChange: (e) => setPassword(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "btn-primary sm:col-span-2",
						type: "submit",
						children: "Create user"
					}),
					msg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm sm:col-span-2",
						children: msg
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "card overflow-x-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full min-w-[640px] text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "text-left text-muted",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2",
								children: "Name"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Email" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Role" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {})
						]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: users.map((u) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-t border-line",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-2",
								children: u.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: u.email }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: ROLE_LABEL[u.role] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "text-right",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									className: "btn-ghost text-danger",
									onClick: () => setMsg(removeUser(u.id) ?? "User removed."),
									children: "Delete"
								})
							})
						]
					}, u.id)) })]
				})
			})
		]
	});
}
function JournalTable({ rows }) {
	if (!rows.length) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-muted",
		children: "Nothing posted yet."
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "card overflow-x-auto",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
			className: "w-full min-w-[640px] text-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
				className: "text-left text-muted",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "py-2",
						children: "Date"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Ref" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Narration" })
				]
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
				className: "border-t border-line",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "py-2 whitespace-nowrap",
						children: r.date
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "whitespace-nowrap",
						children: r.ref
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: r.narration })
				]
			}, r.id)) })]
		})
	});
}
function Locked({ text = "Your role cannot change this." }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "card text-sm text-muted",
		children: text
	});
}
function resizeLogo(file) {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onerror = () => reject(/* @__PURE__ */ new Error("read"));
		reader.onload = () => {
			const img = new Image();
			img.onload = () => {
				const scale = Math.min(1, 480 / Math.max(img.width, img.height));
				const canvas = document.createElement("canvas");
				canvas.width = Math.max(1, Math.round(img.width * scale));
				canvas.height = Math.max(1, Math.round(img.height * scale));
				const ctx = canvas.getContext("2d");
				if (!ctx) return reject(/* @__PURE__ */ new Error("canvas"));
				ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
				resolve(canvas.toDataURL("image/png"));
			};
			img.onerror = () => reject(/* @__PURE__ */ new Error("image"));
			img.src = String(reader.result);
		};
		reader.readAsDataURL(file);
	});
}
var SplitComponent = BooksApp;
export { SplitComponent as component };
