import { useEffect, useRef, useState } from "react";
import { LogOut } from "lucide-react";
import {
  SLA,
  addCycle,
  formatMinutes,
  jobStatusLabel,
  ticketElapsed,
  ticketStatusLabel,
  type Job,
  type JobLine,
  type JobStatus,
  type Retainer,
  type Ticket,
  type TicketPriority,
  type TicketStatus,
} from "@/lib/desk";
import { can, naira, uid, type Role } from "@/lib/ledger";
import { useBooks } from "@/lib/store";
import { signOut as leaveAccount } from "@/lib/auth/client";
import { publishClientPortal, revokeClientPortal } from "@/lib/portal";

const JOB_FLOW: JobStatus[] = ["requested", "survey", "quoted", "accepted", "scheduled", "on-site", "completed"];

export function ClientPortal() {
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
  const [kind, setKind] = useState<"problem" | "work">("problem");
  const [title, setTitle] = useState("");
  const [detail, setDetail] = useState("");
  const [site, setSite] = useState("");
  const [priority, setPriority] = useState<TicketPriority>("P3");
  const [msg, setMsg] = useState<string | null>(null);
  if (!retainer || !party) {
    return (
      <main className="mx-auto max-w-lg px-6 py-16">
        <p>This retainer is no longer active.</p>
        <button className="btn-primary mt-4" onClick={signOut}>Sign out</button>
      </main>
    );
  }
  const mineTickets = tickets.filter((row) => row.retainerId === retainer.id);
  const mineJobs = jobs.filter((row) => row.partyId === party.id);
  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-6">
      <header className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[13px] tracking-[0.08em] text-muted" style={{ fontFamily: '"Bebas Neue", sans-serif' }}>firstlightbooks</p>
          <h1 className="font-display text-4xl leading-none">{company.tradingName || company.name}</h1>
          <p className="mt-1 text-sm text-muted">{party.name} · {retainer.number} · {retainer.cycle}</p>
        </div>
        <button className="btn-ghost" onClick={() => { signOut(); void leaveAccount("/"); }} aria-label="Sign out"><LogOut className="size-4" /></button>
      </header>
      <section className="card space-y-3">
        <div className="flex gap-2">
          <button className={kind === "problem" ? "btn-primary" : "btn-ghost"} type="button" onClick={() => setKind("problem")}>Something is broken</button>
          <button className={kind === "work" ? "btn-primary" : "btn-ghost"} type="button" onClick={() => setKind("work")}>I need new work</button>
        </div>
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            const err = kind === "problem"
              ? addTicket({ retainerId: retainer.id, title, detail, priority, channel: "portal", inside: true, by: party.name })
              : addJob({ partyId: party.id, title, detail, site, by: party.name });
            setMsg(err ?? (kind === "problem" ? "Request logged. Firstlight can see it." : "Job requested. Firstlight will quote it."));
            if (!err) { setTitle(""); setDetail(""); setSite(""); }
          }}
        >
          <input className="field" placeholder={kind === "problem" ? "What is wrong?" : "What do you need done?"} value={title} onChange={(e) => setTitle(e.target.value)} />
          <textarea className="field min-h-24" placeholder="Add the site, the system, and what you have already tried." value={detail} onChange={(e) => setDetail(e.target.value)} />
          {kind === "problem" ? (
            <label className="block text-sm">How badly is the business affected?
              <select className="field mt-1" value={priority} onChange={(e) => setPriority(e.target.value as TicketPriority)}>
                {(Object.keys(SLA) as TicketPriority[]).map((key) => <option key={key} value={key}>{key} · {SLA[key].label}</option>)}
              </select>
            </label>
          ) : (
            <input className="field" placeholder="Site or office" value={site} onChange={(e) => setSite(e.target.value)} />
          )}
          <button className="btn-primary" type="submit">{kind === "problem" ? "Log request" : "Request the job"}</button>
          {msg && <p className="text-sm">{msg}</p>}
        </form>
      </section>
      <section className="space-y-3">
        <h2 className="font-display text-2xl">Your requests</h2>
        {mineTickets.length === 0 && mineJobs.length === 0 && <p className="text-sm text-muted">Nothing open yet.</p>}
        {mineTickets.map((ticket) => <ClientTicket key={ticket.id} ticket={ticket} />)}
        {mineJobs.map((job) => (
          <article key={job.id} className="card space-y-2 text-sm">
            <p className="font-medium">{job.number} · {job.title}</p>
            <p className="text-muted">{jobStatusLabel(job.status)}{job.site ? ` · ${job.site}` : ""}{job.scheduledFor ? ` · ${job.scheduledFor}` : ""}</p>
            {job.lines.length > 0 && <p>Quotation {naira(job.lines.reduce((sum, line) => sum + Math.round(line.quantity * line.price), 0))}</p>}
            <NoteList notes={job.notes} />
          </article>
        ))}
      </section>
    </main>
  );
}

function ClientTicket({ ticket }: { ticket: Ticket }) {
  const [now, setNow] = useState(() => new Date().toISOString());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date().toISOString()), 30000);
    return () => window.clearInterval(timer);
  }, []);
  const clock = ticketElapsed(ticket, now);
  return (
    <article className="card space-y-2 text-sm">
      <p className="font-medium">{ticket.number} · {ticket.title}</p>
      <p className="text-muted">{ticketStatusLabel(ticket.status)} · {ticket.priority} {clock.rule.label}{ticket.assignee ? ` · ${ticket.assignee}` : ""}</p>
      <p className="text-muted">{slaSentence(ticket, now)}</p>
      <NoteList notes={ticket.notes} />
    </article>
  );
}

function NoteList({ notes }: { notes: { at: string; by: string; text: string }[] }) {
  return (
    <ul className="space-y-1 border-t border-line pt-2 text-xs text-muted">
      {notes.map((note) => <li key={note.at + note.text}>{note.at.slice(0, 16).replace("T", " ")} · {note.by}: {note.text}</li>)}
    </ul>
  );
}

export function ServiceDesk({ role, userName }: { role: Role; userName: string }) {
  const [tab, setTab] = useState<"queue" | "retainers" | "log">("queue");
  if (!can(role, "desk")) {
    return <section><h2 className="font-display text-3xl">Service desk</h2><p className="text-sm text-muted">You do not have access to the service desk.</p></section>;
  }
  return (
    <section className="space-y-4">
      <div>
        <h2 className="font-display text-3xl">Service desk</h2>
        <p className="text-sm text-muted">Retainer requests are timed against the agreement. New jobs are quoted, then invoiced into the books. A client signs in on the first page with the email and password saved on their retainer.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <button className={tab === "queue" ? "btn-primary" : "btn-ghost"} type="button" onClick={() => setTab("queue")}>Queue</button>
        <button className={tab === "retainers" ? "btn-primary" : "btn-ghost"} type="button" onClick={() => setTab("retainers")}>Retainers</button>
        <button className={tab === "log" ? "btn-primary" : "btn-ghost"} type="button" onClick={() => setTab("log")}>Log for a client</button>
      </div>
      {tab === "queue" && <Queue userName={userName} />}
      {tab === "retainers" && <Retainers />}
      {tab === "log" && <LogForClient userName={userName} />}
    </section>
  );
}

function Queue({ userName }: { userName: string }) {
  const tickets = useBooks((s) => s.tickets);
  const jobs = useBooks((s) => s.jobs);
  const parties = useBooks((s) => s.parties);
  const name = (id: string) => parties.find((party) => party.id === id)?.name ?? "Client";
  return (
    <div className="space-y-3">
      {tickets.length === 0 && jobs.length === 0 && <p className="text-sm text-muted">No requests yet. Open a retainer, then log one, or wait for the client to sign in.</p>}
      {tickets.map((ticket) => <TicketCard key={ticket.id} ticket={ticket} client={name(ticket.partyId)} userName={userName} />)}
      {jobs.map((job) => <JobCard key={job.id} job={job} client={name(job.partyId)} userName={userName} />)}
    </div>
  );
}

function slaSentence(ticket: Ticket, now: string) {
  const { response, restore, rule } = ticketElapsed(ticket, now);
  if (ticket.status === "waiting") return `Clock paused — waiting on the ${ticket.waitingOn || "client"}.`;
  if (ticket.status === "closed" || ticket.status === "restored") return `Restored in ${formatMinutes(restore)}. Response took ${formatMinutes(response)}.`;
  const responseLeft = rule.response - response;
  const restoreLeft = rule.restore - restore;
  const responseText = ticket.acknowledgedAt ? "Seen" : responseLeft >= 0 ? `Response due in ${formatMinutes(responseLeft)}` : `Response missed by ${formatMinutes(-responseLeft)}`;
  const restoreText = restoreLeft >= 0 ? `restore due in ${formatMinutes(restoreLeft)}` : `restore missed by ${formatMinutes(-restoreLeft)}`;
  return `${responseText}. ${restoreText}.`;
}

function TicketCard({ ticket, client, userName }: { ticket: Ticket; client: string; userName: string }) {
  const users = useBooks((s) => s.users);
  const setTicketStatus = useBooks((s) => s.setTicketStatus);
  const addTicketNote = useBooks((s) => s.addTicketNote);
  const billTicket = useBooks((s) => s.billTicket);
  const creditTicket = useBooks((s) => s.creditTicket);
  const [now, setNow] = useState(() => new Date().toISOString());
  const [note, setNote] = useState("");
  const [amount, setAmount] = useState("");
  const [percent, setPercent] = useState("10");
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date().toISOString()), 30000);
    return () => window.clearInterval(timer);
  }, []);
  const today = now.slice(0, 10);
  const clock = ticketElapsed(ticket, now);
  const missed = (!ticket.acknowledgedAt && clock.response > clock.rule.response) || (!ticket.restoredAt && clock.restore > clock.rule.restore);
  const move = (status: TicketStatus, waitingOn?: Ticket["waitingOn"]) => {
    setMsg(setTicketStatus(ticket.id, status, { waitingOn }));
  };
  return (
    <article className="card space-y-3 text-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-medium">{ticket.number} · {ticket.title}</p>
          <p className="text-xs text-muted">{client} · {ticket.channel} · {ticket.priority} {clock.rule.label} · {ticket.inside ? "Inside retainer" : "Outside retainer"}</p>
        </div>
        <span className="text-xs">{ticketStatusLabel(ticket.status)}</span>
      </div>
      {ticket.detail && <p>{ticket.detail}</p>}
      <p className={missed ? "text-danger" : "text-muted"}>{slaSentence(ticket, now)}</p>
      <div className="flex flex-wrap gap-2">
        {ticket.status === "open" && <button className="btn-ghost" type="button" onClick={() => move("acknowledged")}>Acknowledge</button>}
        {(ticket.status === "acknowledged" || ticket.status === "waiting") && <button className="btn-ghost" type="button" onClick={() => move("in-progress")}>Start work</button>}
        {ticket.status !== "waiting" && ticket.status !== "closed" && ticket.status !== "restored" && (
          <>
            <button className="btn-ghost" type="button" onClick={() => move("waiting", "client")}>Wait on client</button>
            <button className="btn-ghost" type="button" onClick={() => move("waiting", "parts")}>Wait on parts</button>
            <button className="btn-ghost" type="button" onClick={() => move("waiting", "isp")}>Wait on ISP or power</button>
          </>
        )}
        {ticket.status !== "restored" && ticket.status !== "closed" && <button className="btn-primary" type="button" onClick={() => move("restored")}>Mark restored</button>}
        {ticket.status === "restored" && <button className="btn-ghost" type="button" onClick={() => move("closed")}>Close</button>}
      </div>
      <label className="block text-xs">Assignee
        <select className="field mt-1" value={ticket.assignee} onChange={(e) => setTicketStatus(ticket.id, ticket.status, { assignee: e.target.value })}>
          <option value="">Unassigned</option>
          {users.filter((user) => user.active).map((user) => <option key={user.id} value={user.name}>{user.name}</option>)}
        </select>
      </label>
      <NoteList notes={ticket.notes} />
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); addTicketNote(ticket.id, userName, note); setNote(""); }}>
        <input className="field" placeholder="Update the client will see" value={note} onChange={(e) => setNote(e.target.value)} />
        <button className="btn-ghost" type="submit">Add</button>
      </form>
      {!ticket.inside && !ticket.invoiceId && (
        <div className="flex flex-wrap items-end gap-2">
          <label className="text-xs">Invoice amount
            <input className="field mt-1" inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value)} />
          </label>
          <button className="btn-primary" type="button" onClick={() => setMsg(billTicket(ticket.id, today, Number(amount) || 0) ?? "Invoiced in the books.")}>Invoice this request</button>
        </div>
      )}
      {missed && !ticket.creditInvoiceId && (
        <div className="flex flex-wrap items-end gap-2">
          <label className="text-xs">Credit % of the retainer fee
            <input className="field mt-1 w-24" inputMode="numeric" value={percent} onChange={(e) => setPercent(e.target.value)} />
          </label>
          <button className="btn-ghost" type="button" onClick={() => setMsg(creditTicket(ticket.id, today, Number(percent) || 10) ?? "Credit note posted against the client.")}>Issue SLA credit</button>
        </div>
      )}
      {ticket.invoiceId && <p className="text-xs text-muted">Invoiced.</p>}
      {ticket.creditInvoiceId && <p className="text-xs text-muted">SLA credit issued.</p>}
      {msg && <p className="text-sm">{msg}</p>}
    </article>
  );
}

function JobCard({ job, client, userName }: { job: Job; client: string; userName: string }) {
  const items = useBooks((s) => s.items);
  const stockOn = useBooks((s) => s.company.stockItems);
  const setJobStatus = useBooks((s) => s.setJobStatus);
  const saveJobLines = useBooks((s) => s.saveJobLines);
  const addJobNote = useBooks((s) => s.addJobNote);
  const invoiceJob = useBooks((s) => s.invoiceJob);
  const [lines, setLines] = useState<JobLine[]>(job.lines);
  const [note, setNote] = useState("");
  const [when, setWhen] = useState(job.scheduledFor);
  const [msg, setMsg] = useState<string | null>(null);
  const next = JOB_FLOW[JOB_FLOW.indexOf(job.status) + 1];
  return (
    <article className="card space-y-3 text-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-medium">{job.number} · {job.title}</p>
          <p className="text-xs text-muted">{client}{job.site ? ` · ${job.site}` : ""} · {jobStatusLabel(job.status)}</p>
        </div>
      </div>
      {job.detail && <p>{job.detail}</p>}
      {!job.invoiceId && next && <button className="btn-ghost" type="button" onClick={() => setJobStatus(job.id, next)}>{`Move to ${jobStatusLabel(next)}`}</button>}
      {!job.invoiceId && (
        <div className="space-y-2">
          {lines.map((line) => (
            <div key={line.id} className="grid gap-2 sm:grid-cols-4">
              <input className="field sm:col-span-2" value={line.description} placeholder="Description" onChange={(e) => setLines(lines.map((row) => row.id === line.id ? { ...row, description: e.target.value } : row))} />
              <input className="field" inputMode="numeric" value={line.quantity} onChange={(e) => setLines(lines.map((row) => row.id === line.id ? { ...row, quantity: Number(e.target.value) || 0 } : row))} />
              <input className="field" inputMode="numeric" value={line.price} onChange={(e) => setLines(lines.map((row) => row.id === line.id ? { ...row, price: Number(e.target.value) || 0 } : row))} />
              {stockOn && (
                <select className="field sm:col-span-4" value={line.itemId} onChange={(e) => setLines(lines.map((row) => row.id === line.id ? { ...row, itemId: e.target.value } : row))}>
                  <option value="">Labour or service, not a stock item</option>
                  {items.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.quantity} on hand</option>)}
                </select>
              )}
            </div>
          ))}
          <div className="flex flex-wrap gap-2">
            <button className="btn-ghost" type="button" onClick={() => setLines([...lines, { id: uid("jl"), description: "", quantity: 1, price: 0, itemId: "" }])}>Add line</button>
            <button className="btn-ghost" type="button" onClick={() => { saveJobLines(job.id, lines); setMsg("Quotation saved."); }}>Save quotation</button>
          </div>
        </div>
      )}
      {job.invoiceId && job.lines.map((line) => (
        <p key={line.id} className="flex justify-between gap-3"><span>{line.description} × {line.quantity}</span><span className="num">{naira(line.quantity * line.price)}</span></p>
      ))}
      <label className="block text-xs">Visit date
        <input className="field mt-1" type="date" value={when} onChange={(e) => { setWhen(e.target.value); setJobStatus(job.id, job.status, e.target.value); }} />
      </label>
      <NoteList notes={job.notes} />
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); addJobNote(job.id, userName, note); setNote(""); }}>
        <input className="field" placeholder="Update the client will see" value={note} onChange={(e) => setNote(e.target.value)} />
        <button className="btn-ghost" type="submit">Add</button>
      </form>
      {!job.invoiceId && job.lines.length > 0 && (
        <button className="btn-primary" type="button" onClick={() => setMsg(invoiceJob(job.id, new Date().toISOString().slice(0, 10)) ?? "Invoice posted, and any parts have left stock.")}>Raise invoice</button>
      )}
      {msg && <p className="text-sm">{msg}</p>}
    </article>
  );
}

function Retainers() {
  const retainers = useBooks((s) => s.retainers);
  const parties = useBooks((s) => s.parties);
  const addParty = useBooks((s) => s.addParty);
  const updateParty = useBooks((s) => s.updateParty);
  const saveRetainer = useBooks((s) => s.saveRetainer);
  const removeRetainer = useBooks((s) => s.removeRetainer);
  const billRetainer = useBooks((s) => s.billRetainer);
  const customers = parties.filter((party) => party.kind === "customer");
  const [editing, setEditing] = useState<string | null>(null);
  const [partyId, setPartyId] = useState("");
  const [newName, setNewName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [fee, setFee] = useState("");
  const [cycle, setCycle] = useState<Retainer["cycle"]>("monthly");
  const [start, setStart] = useState(new Date().toISOString().slice(0, 10));
  const [scope, setScope] = useState("Helpdesk, network and CCTV already installed, and the software Firstlight looks after.");
  const [hours, setHours] = useState("Monday to Friday, 08:00–17:00 WAT. Public holidays excluded.");
  const [cap, setCap] = useState("25");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<Retainer["status"]>("active");
  const [msg, setMsg] = useState<string | null>(null);
  const published = useRef(new Set<string>());

  useEffect(() => {
    for (const retainer of retainers) {
      if (retainer.status === "ended" || retainer.portalPassword.length < 8) continue;
      const key = `${retainer.id}:${retainer.portalEmail}:${retainer.portalPassword}`;
      if (published.current.has(key)) continue;
      published.current.add(key);
      const party = parties.find((row) => row.id === retainer.partyId);
      void publishClientPortal({
        data: { email: retainer.portalEmail, password: retainer.portalPassword, retainerId: retainer.id, name: party?.name || "Client" },
      }).then((result) => {
        if (!result.ok) published.current.delete(key);
      });
    }
  }, [parties, retainers]);

  function resetForm() {
    setEditing(null);
    setPartyId("");
    setNewName("");
    setPhone("");
    setAddress("");
    setFee("");
    setPassword("");
    setStatus("active");
    setStart(new Date().toISOString().slice(0, 10));
  }

  function edit(retainer: Retainer) {
    const party = parties.find((row) => row.id === retainer.partyId);
    setEditing(retainer.id);
    setPartyId(retainer.partyId);
    setNewName(party?.name ?? "");
    setPhone(party?.phone ?? "");
    setAddress(party?.address ?? "");
    setFee(String(retainer.fee));
    setCycle(retainer.cycle);
    setStart(retainer.start);
    setScope(retainer.scope);
    setHours(retainer.hours);
    setCap(String(retainer.userCap || ""));
    setEmail(retainer.portalEmail);
    setPassword(retainer.portalPassword);
    setStatus(retainer.status);
    setMsg(null);
  }

  return (
    <div className="space-y-4">
      <form
        className="card grid gap-3 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          let id = partyId;
          const clientName = newName.trim();
          if (editing) {
            if (!clientName) { setMsg("Enter the client name."); return; }
            updateParty(id, { name: clientName, phone, email, address });
          } else if (!id) {
            if (!clientName) { setMsg("Choose a client, or enter a new name."); return; }
            id = addParty({ name: clientName, kind: "customer", tin: "", phone, email, address, smallCompany: false });
          }
          const existing = editing ? retainers.find((row) => row.id === editing) : undefined;
          const err = saveRetainer({
            id: editing ?? undefined,
            partyId: id,
            fee: Number(fee) || 0,
            cycle,
            start,
            nextBill: existing?.nextBill ?? start,
            hours,
            scope,
            userCap: Number(cap) || 0,
            status,
            portalEmail: email,
            portalPassword: password,
          });
          if (err) { setMsg(err); return; }
          const saved = useBooks.getState().retainers.find((row) => row.portalEmail.toLowerCase() === email.trim().toLowerCase());
          if (!saved) { setMsg("Retainer saved."); return; }
          if (password.length < 8) {
            setMsg("Saved. The client password needs at least 8 characters before they can sign in.");
            resetForm();
            return;
          }
          void publishClientPortal({ data: { email, password, retainerId: saved.id, name: clientName || parties.find((row) => row.id === id)?.name || "Client" } }).then((result) => {
            setMsg(result.ok ? "Saved. The client signs in on the first page with that email and password." : result.error);
          });
          resetForm();
        }}
      >
        <h3 className="font-display text-2xl sm:col-span-2">{editing ? "Edit client" : "Open a retainer"}</h3>
        {!editing && (
          <label className="text-sm sm:col-span-2">Client
            <select className="field mt-1" value={partyId} onChange={(e) => setPartyId(e.target.value)}>
              <option value="">New client</option>
              {customers.map((party) => <option key={party.id} value={party.id}>{party.name}</option>)}
            </select>
          </label>
        )}
        {(editing || !partyId) && (
          <>
            <input className="field" placeholder="Client name" value={newName} onChange={(e) => setNewName(e.target.value)} />
            <input className="field" placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
            <input className="field sm:col-span-2" placeholder="Address" value={address} onChange={(e) => setAddress(e.target.value)} />
          </>
        )}
        <label className="text-sm">Fee per cycle, before VAT
          <input className="field mt-1" inputMode="numeric" value={fee} onChange={(e) => setFee(e.target.value)} />
        </label>
        <label className="text-sm">Billed
          <select className="field mt-1" value={cycle} onChange={(e) => setCycle(e.target.value as Retainer["cycle"])}>
            <option value="monthly">Monthly</option>
            <option value="quarterly">Quarterly</option>
            <option value="yearly">Yearly</option>
          </select>
        </label>
        <label className="text-sm">First period starts
          <input className="field mt-1" type="date" value={start} onChange={(e) => setStart(e.target.value)} />
        </label>
        <label className="text-sm">People covered
          <input className="field mt-1" inputMode="numeric" value={cap} onChange={(e) => setCap(e.target.value)} />
          <span className="mt-1 block text-xs text-muted">How many of the client's own staff this retainer covers. It does not create logins.</span>
        </label>
        {editing && (
          <label className="text-sm">Status
            <select className="field mt-1" value={status} onChange={(e) => setStatus(e.target.value as Retainer["status"])}>
              <option value="active">Active</option>
              <option value="paused">Paused</option>
              <option value="ended">Ended</option>
            </select>
          </label>
        )}
        <textarea className="field min-h-20 sm:col-span-2" value={scope} onChange={(e) => setScope(e.target.value)} />
        <input className="field sm:col-span-2" value={hours} onChange={(e) => setHours(e.target.value)} />
        <input className="field" type="email" placeholder="Client sign-in email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className="field" type="text" placeholder="Client password, at least 8 characters" value={password} onChange={(e) => setPassword(e.target.value)} />
        <div className="flex flex-wrap gap-2 sm:col-span-2">
          <button className="btn-primary" type="submit">{editing ? "Save client" : "Open retainer"}</button>
          {editing && <button className="btn-ghost" type="button" onClick={resetForm}>Cancel</button>}
        </div>
        {msg && <p className="text-sm sm:col-span-2">{msg}</p>}
      </form>
      {retainers.map((retainer) => {
        const party = parties.find((row) => row.id === retainer.partyId);
        return (
          <article key={retainer.id} className="card flex flex-wrap items-center justify-between gap-3 text-sm">
            <div>
              <p className="font-medium">{retainer.number} · {party?.name ?? "Client"}</p>
              <p className="text-xs text-muted">{retainer.cycle} · {naira(retainer.fee)} before VAT · next invoice {retainer.nextBill} · covers {retainer.userCap || 0} people</p>
              <p className="text-xs text-muted">Sign-in {retainer.portalEmail}{retainer.portalPassword.length < 8 ? " · password needs at least 8 characters" : ""}</p>
              <p className="text-xs text-muted">{[party?.phone, party?.address].filter(Boolean).join(" · ")}</p>
              <p className="text-xs text-muted">{retainer.scope}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button className="btn-ghost" type="button" onClick={() => edit(retainer)}>Edit</button>
              <button
                className="btn-ghost"
                type="button"
                onClick={() => {
                  const label = party?.name ?? retainer.number;
                  if (!window.confirm(`Remove ${label}? The retainer and its client sign-in will be deleted.`)) return;
                  const err = removeRetainer(retainer.id);
                  if (err) {
                    setMsg(err);
                    return;
                  }
                  if (editing === retainer.id) resetForm();
                  void revokeClientPortal({ data: { retainerId: retainer.id } });
                  setMsg(`${label} was removed.`);
                }}
              >
                Remove
              </button>
              {retainer.status === "active" && (
                <button className="btn-primary" type="button" onClick={() => setMsg(billRetainer(retainer.id, new Date().toISOString().slice(0, 10)) ?? `Invoiced. Next period starts ${addCycle(retainer.nextBill, retainer.cycle)}.`)}>Raise this period</button>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}

function LogForClient({ userName }: { userName: string }) {
  const retainers = useBooks((s) => s.retainers);
  const parties = useBooks((s) => s.parties);
  const addTicket = useBooks((s) => s.addTicket);
  const addJob = useBooks((s) => s.addJob);
  const addParty = useBooks((s) => s.addParty);
  const [retainerId, setRetainerId] = useState(retainers[0]?.id ?? "");
  const [kind, setKind] = useState<"problem" | "work">("problem");
  const [channel, setChannel] = useState<Ticket["channel"]>("phone");
  const [priority, setPriority] = useState<TicketPriority>("P2");
  const [inside, setInside] = useState(true);
  const [title, setTitle] = useState("");
  const [detail, setDetail] = useState("");
  const [site, setSite] = useState("");
  const [newName, setNewName] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const customers = parties.filter((party) => party.kind === "customer");
  const [partyId, setPartyId] = useState(customers[0]?.id ?? "");
  return (
    <form
      className="card space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (kind === "problem") {
          setMsg(addTicket({ retainerId, title, detail, priority, channel, inside, by: userName }) ?? "Request logged.");
        } else {
          let id = partyId;
          if (!id) {
            if (!newName.trim()) { setMsg("Choose a client, or enter a new name."); return; }
            id = addParty({ name: newName.trim(), kind: "customer", tin: "", phone: "", email: "", address: "", smallCompany: false });
          }
          setMsg(addJob({ partyId: id, title, detail, site, by: userName }) ?? "Job opened.");
        }
        setTitle("");
        setDetail("");
      }}
    >
      <div className="flex gap-2">
        <button className={kind === "problem" ? "btn-primary" : "btn-ghost"} type="button" onClick={() => setKind("problem")}>Retainer request</button>
        <button className={kind === "work" ? "btn-primary" : "btn-ghost"} type="button" onClick={() => setKind("work")}>New job</button>
      </div>
      {kind === "problem" ? (
        <label className="block text-sm">Retainer
          <select className="field mt-1" value={retainerId} onChange={(e) => setRetainerId(e.target.value)}>
            {retainers.filter((row) => row.status === "active").map((row) => {
              const party = parties.find((item) => item.id === row.partyId);
              return <option key={row.id} value={row.id}>{party?.name ?? row.number}</option>;
            })}
          </select>
        </label>
      ) : (
        <>
          <label className="block text-sm">Client
            <select className="field mt-1" value={partyId} onChange={(e) => setPartyId(e.target.value)}>
              <option value="">New client</option>
              {customers.map((party) => <option key={party.id} value={party.id}>{party.name}</option>)}
            </select>
          </label>
          {!partyId && <input className="field" placeholder="Client name" value={newName} onChange={(e) => setNewName(e.target.value)} />}
          <input className="field" placeholder="Site" value={site} onChange={(e) => setSite(e.target.value)} />
        </>
      )}
      <input className="field" placeholder="Summary" value={title} onChange={(e) => setTitle(e.target.value)} />
      <textarea className="field min-h-24" placeholder="What the client said" value={detail} onChange={(e) => setDetail(e.target.value)} />
      {kind === "problem" && (
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="text-sm">Priority
            <select className="field mt-1" value={priority} onChange={(e) => setPriority(e.target.value as TicketPriority)}>
              {(Object.keys(SLA) as TicketPriority[]).map((key) => <option key={key} value={key}>{key} · {SLA[key].label}</option>)}
            </select>
          </label>
          <label className="text-sm">Came in by
            <select className="field mt-1" value={channel} onChange={(e) => setChannel(e.target.value as Ticket["channel"])}>
              <option value="phone">Phone</option>
              <option value="whatsapp">WhatsApp</option>
              <option value="email">Email</option>
              <option value="portal">Portal</option>
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm sm:mt-6">
            <input type="checkbox" checked={inside} onChange={(e) => setInside(e.target.checked)} />
            Inside the retainer
          </label>
        </div>
      )}
      <button className="btn-primary" type="submit">Save</button>
      {msg && <p className="text-sm">{msg}</p>}
    </form>
  );
}
