export type BillingCycle = "monthly" | "quarterly" | "yearly";
export type TicketPriority = "P1" | "P2" | "P3" | "P4";
export type TicketChannel = "portal" | "phone" | "whatsapp" | "email";
export type TicketStatus = "open" | "acknowledged" | "in-progress" | "waiting" | "restored" | "closed";
export type WaitingOn = "" | "client" | "parts" | "isp" | "vendor";
export type JobStatus = "requested" | "survey" | "quoted" | "accepted" | "scheduled" | "on-site" | "completed" | "invoiced";

export interface DeskNote {
  at: string;
  by: string;
  text: string;
}

export interface Retainer {
  id: string;
  number: string;
  partyId: string;
  fee: number;
  cycle: BillingCycle;
  start: string;
  nextBill: string;
  hours: string;
  scope: string;
  userCap: number;
  status: "active" | "paused" | "ended";
  portalEmail: string;
  portalPassword: string;
}

export interface Ticket {
  id: string;
  number: string;
  retainerId: string;
  partyId: string;
  title: string;
  detail: string;
  priority: TicketPriority;
  channel: TicketChannel;
  status: TicketStatus;
  waitingOn: WaitingOn;
  inside: boolean;
  assignee: string;
  openedAt: string;
  acknowledgedAt: string;
  restoredAt: string;
  pauseMs: number;
  pauseStartedAt: string;
  notes: DeskNote[];
  invoiceId: string;
  creditInvoiceId: string;
}

export interface JobLine {
  id: string;
  description: string;
  quantity: number;
  price: number;
  itemId: string;
}

export interface Job {
  id: string;
  number: string;
  partyId: string;
  title: string;
  detail: string;
  site: string;
  status: JobStatus;
  lines: JobLine[];
  assignee: string;
  openedAt: string;
  scheduledFor: string;
  notes: DeskNote[];
  invoiceId: string;
}

export const SLA: Record<TicketPriority, { response: number; restore: number; calendar: boolean; label: string }> = {
  P1: { response: 30, restore: 240, calendar: true, label: "Critical" },
  P2: { response: 60, restore: 480, calendar: false, label: "High" },
  P3: { response: 240, restore: 16 * 60, calendar: false, label: "Medium" },
  P4: { response: 8 * 60, restore: 40 * 60, calendar: false, label: "Low" },
};

const STATUS_LABEL: Record<TicketStatus, string> = {
  open: "Logged",
  acknowledged: "Seen",
  "in-progress": "In progress",
  waiting: "Waiting",
  restored: "Restored",
  closed: "Closed",
};

const JOB_LABEL: Record<JobStatus, string> = {
  requested: "Requested",
  survey: "Survey",
  quoted: "Quoted",
  accepted: "Accepted",
  scheduled: "Scheduled",
  "on-site": "On site",
  completed: "Completed",
  invoiced: "Invoiced",
};

export function ticketStatusLabel(status: TicketStatus) {
  return STATUS_LABEL[status];
}

export function jobStatusLabel(status: JobStatus) {
  return JOB_LABEL[status];
}

export function addCycle(date: string, cycle: BillingCycle) {
  const next = new Date(`${date}T00:00:00`);
  const months = cycle === "monthly" ? 1 : cycle === "quarterly" ? 3 : 12;
  next.setMonth(next.getMonth() + months);
  return next.toISOString().slice(0, 10);
}

export function plusDays(date: string, days: number) {
  const next = new Date(`${date}T00:00:00`);
  next.setDate(next.getDate() + days);
  return next.toISOString().slice(0, 10);
}

function watParts(ms: number) {
  const shifted = new Date(ms + 60 * 60 * 1000);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth(),
    day: shifted.getUTCDate(),
    weekday: shifted.getUTCDay(),
  };
}

/** Minutes inside Monday–Friday 08:00–17:00 WAT. */
export function businessMinutes(fromIso: string, toIso: string) {
  const start = new Date(fromIso).getTime();
  const end = new Date(toIso).getTime();
  if (!(end > start)) return 0;
  let cursor = watParts(start);
  let minutes = 0;
  for (let guard = 0; guard < 800; guard += 1) {
    const dayStart = Date.UTC(cursor.year, cursor.month, cursor.day) - 60 * 60 * 1000;
    const open = dayStart + 8 * 60 * 60 * 1000;
    const close = dayStart + 17 * 60 * 60 * 1000;
    if (cursor.weekday !== 0 && cursor.weekday !== 6) {
      const from = Math.max(start, open);
      const to = Math.min(end, close);
      if (to > from) minutes += Math.round((to - from) / 60000);
    }
    if (close >= end) break;
    const next = new Date(Date.UTC(cursor.year, cursor.month, cursor.day + 1));
    cursor = { year: next.getUTCFullYear(), month: next.getUTCMonth(), day: next.getUTCDate(), weekday: next.getUTCDay() };
  }
  return minutes;
}

export function clockMinutes(fromIso: string, toIso: string, calendar: boolean) {
  if (!fromIso || !toIso) return 0;
  if (calendar) return Math.max(0, Math.round((new Date(toIso).getTime() - new Date(fromIso).getTime()) / 60000));
  return businessMinutes(fromIso, toIso);
}

export function ticketElapsed(ticket: Ticket, nowIso: string) {
  const rule = SLA[ticket.priority];
  const pauseNow = ticket.pauseStartedAt ? clockMinutes(ticket.pauseStartedAt, nowIso, rule.calendar) : 0;
  const paused = ticket.pauseMs + pauseNow;
  const responseEnd = ticket.acknowledgedAt || nowIso;
  const restoreEnd = ticket.restoredAt || (ticket.status === "closed" ? ticket.restoredAt || nowIso : nowIso);
  return {
    response: Math.max(0, clockMinutes(ticket.openedAt, responseEnd, rule.calendar) - paused),
    restore: Math.max(0, clockMinutes(ticket.openedAt, restoreEnd, rule.calendar) - paused),
    rule,
  };
}

export function formatMinutes(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours < 48) return rest ? `${hours}h ${rest}m` : `${hours}h`;
  const days = Math.round(hours / 24);
  return `${days} days`;
}
