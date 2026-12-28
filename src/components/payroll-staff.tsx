import { useState, type ReactNode } from "react";
import {
  allowanceTotal,
  can,
  employeeDisplayName,
  emptyEmployeeDraft,
  monthlyFromPay,
  naira,
  normalizeEmployee,
  payrollSplit,
  uid,
  validateEmployee,
  type Allowance,
  type Employee,
  type EmployeeDraft,
  type EmploymentType,
  type PayFrequency,
  type Role,
  type SalaryAdvance,
  type StaffLoan,
} from "@/lib/ledger";
import { NIGERIAN_BANKS, NIGERIAN_STATES, PENSION_ADMINISTRATORS } from "@/lib/ng-lists";
import { useBooks } from "@/lib/store";

const FREQUENCIES: { value: PayFrequency; label: string }[] = [
  { value: "monthly", label: "Monthly" },
  { value: "weekly", label: "Weekly" },
  { value: "biweekly", label: "Every two weeks" },
];

function Field({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={`text-sm ${className}`}>
      {label}
      {children}
    </label>
  );
}

async function readEvidence(file: File): Promise<{ name: string; data: string }> {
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
    return { name: file.name, data };
  }
  if (file.type === "application/pdf") {
    if (file.size > 700_000) throw new Error("That PDF is too large. Photograph the document, or use a PDF under 700 KB.");
    const buf = await file.arrayBuffer();
    let binary = "";
    for (const byte of new Uint8Array(buf)) binary += String.fromCharCode(byte);
    return { name: file.name, data: `data:application/pdf;base64,${btoa(binary)}` };
  }
  throw new Error("Attach a photo or a PDF.");
}

function AllowanceFields({ items, onChange }: { items: Allowance[]; onChange: (items: Allowance[]) => void }) {
  return (
    <div className="space-y-2 sm:col-span-2">
      <p className="text-sm">Allowances</p>
      {items.map((item) => (
        <div key={item.id} className="grid grid-cols-[1fr_120px_auto] gap-2">
          <input className="field" value={item.name} placeholder="Housing, transport…" onChange={(e) => onChange(items.map((row) => (row.id === item.id ? { ...row, name: e.target.value } : row)))} />
          <input className="field" type="number" min={0} value={item.amount || ""} placeholder="Amount" onChange={(e) => onChange(items.map((row) => (row.id === item.id ? { ...row, amount: Number(e.target.value) } : row)))} />
          <button type="button" className="text-danger" onClick={() => onChange(items.filter((row) => row.id !== item.id))}>Remove</button>
        </div>
      ))}
      <button type="button" className="btn-ghost" onClick={() => onChange([...items, { id: uid("alw"), name: "", amount: 0 }])}>Add allowance</button>
    </div>
  );
}

export function Payroll({ role }: { role: Role }) {
  const employees = useBooks((s) => s.employees).map((employee) => normalizeEmployee(employee));
  const runPayroll = useBooks((s) => s.runPayroll);
  const addEmployee = useBooks((s) => s.addEmployee);
  const updateEmployee = useBooks((s) => s.updateEmployee);
  const reassignEmployee = useBooks((s) => s.reassignEmployee);
  const changeSalary = useBooks((s) => s.changeSalary);
  const removeEmployee = useBooks((s) => s.removeEmployee);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [msg, setMsg] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | "new" | null>(null);
  if (!can(role, "payroll-view")) return <section><h2 className="font-display text-3xl">Payroll</h2><p className="text-sm text-muted">You do not have access to payroll.</p></section>;
  const editable = can(role, "payroll-edit");
  const open = openId && openId !== "new" ? employees.find((employee) => employee.id === openId) ?? null : null;

  return (
    <section className="space-y-4">
      <h2 className="font-display text-3xl">Payroll</h2>
      <p className="text-sm text-muted">Employee numbers are assigned in order, starting at EMP-0001. Pension is optional: 8% employee and 10% employer only when the employee is enrolled. Health insurance is optional. PAYE uses the working annual bands. A salary change or reassignment keeps the earlier record.</p>
      {editable && openId !== "new" && (
        <button className="btn-primary" onClick={() => { setOpenId("new"); setMsg(null); }}>Add employee</button>
      )}
      {msg && <p className="text-sm">{msg}</p>}
      {editable && openId === "new" && (
        <EmployeeForm
          title="New employee"
          employeeNo="Assigned on save"
          draft={emptyEmployeeDraft()}
          onCancel={() => setOpenId(null)}
          onSave={(draft) => {
            const err = addEmployee(draft);
            setMsg(err ?? "Employee saved.");
            if (!err) setOpenId(null);
          }}
        />
      )}
      {editable && open && (
        <EmployeeEditor employee={open} onClose={() => setOpenId(null)} onMessage={setMsg} updateEmployee={updateEmployee} reassignEmployee={reassignEmployee} changeSalary={changeSalary} />
      )}
      <div className="space-y-2">
        {employees.length === 0 && <p className="text-sm text-muted">No employees yet.</p>}
        {employees.map((employee) => (
          <article key={employee.id} className="card flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-medium">{employee.employeeNo} · {employeeDisplayName(employee)}</p>
              <p className="text-xs text-muted">
                {employee.department || "No department"} · {employee.roleTitle || "No job title"} · {employee.employmentType} · {employee.status}
                {employee.status === "exited" && employee.exitDate ? ` ${employee.exitDate}` : ""}
              </p>
              <p className="num text-sm">{naira(employee.monthlyGross)} a month · {employee.payFrequency}</p>
            </div>
            <div className="flex gap-2">
              {editable && <button className="btn-ghost" onClick={() => { setOpenId(employee.id); setMsg(null); }}>Edit</button>}
              {editable && <button className="text-danger" onClick={() => removeEmployee(employee.id)}>Remove</button>}
            </div>
          </article>
        ))}
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="text-left text-muted">
              <th className="py-2">Employee</th><th className="text-right">Monthly gross</th><th className="text-right">Pension</th><th className="text-right">PAYE</th><th className="text-right">Net</th>
            </tr>
          </thead>
          <tbody>
            {employees.filter((employee) => employee.status === "active" && employee.monthlyGross > 0).map((employee) => {
              const pay = payrollSplit(employee.monthlyGross, employee.pensionEnrolled);
              return (
                <tr key={employee.id} className="border-t border-line">
                  <td className="py-2">{employee.employeeNo} {employeeDisplayName(employee)}</td>
                  <td className="num text-right">{naira(employee.monthlyGross)}</td>
                  <td className="num text-right">{naira(pay.pensionEe)}</td>
                  <td className="num text-right">{naira(pay.paye)}</td>
                  <td className="num text-right">{naira(pay.net)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {can(role, "payroll-run") && (
        <form className="card flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); setMsg(runPayroll(date) ?? "Payroll journal posted for active employees."); }}>
          <Field label="Pay date"><input className="field mt-1" type="date" value={date} onChange={(e) => setDate(e.target.value)} /></Field>
          <button className="btn-primary" type="submit">Run payroll</button>
        </form>
      )}
    </section>
  );
}

function EmployeeForm({ title, employeeNo, draft, lockJobPay = false, onCancel, onSave }: { title: string; employeeNo: string; draft: EmployeeDraft; lockJobPay?: boolean; onCancel: () => void; onSave: (draft: EmployeeDraft) => void }) {
  const [form, setForm] = useState(draft);
  const [msg, setMsg] = useState<string | null>(null);
  const [bankOther, setBankOther] = useState(form.bankName && !NIGERIAN_BANKS.includes(form.bankName) ? form.bankName : "");
  const [pfaOther, setPfaOther] = useState(form.pfa && !PENSION_ADMINISTRATORS.includes(form.pfa) ? form.pfa : "");
  const gross = monthlyFromPay(form.basic, allowanceTotal(form.allowances), form.payFrequency);
  const patch = (next: Partial<EmployeeDraft>) => setForm({ ...form, ...next });

  return (
    <form
      className="card grid gap-3 sm:grid-cols-2"
      onSubmit={(e) => {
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
          accountNumber: form.accountNumber.trim(),
        };
        const err = validateEmployee(next);
        if (err) { setMsg(err); return; }
        onSave(next);
      }}
    >
      <h3 className="font-display text-2xl sm:col-span-2">{title}</h3>
      <p className="text-sm text-muted sm:col-span-2">Employee ID {employeeNo}</p>
      <Field label="Surname"><input className="field mt-1" value={form.surname} onChange={(e) => patch({ surname: e.target.value })} required /></Field>
      <Field label="First name"><input className="field mt-1" value={form.firstName} onChange={(e) => patch({ firstName: e.target.value })} required /></Field>
      <Field label="Middle name"><input className="field mt-1" value={form.middleName} onChange={(e) => patch({ middleName: e.target.value })} /></Field>
      <Field label="Sex">
        <select className="field mt-1" value={form.sex} onChange={(e) => patch({ sex: e.target.value as EmployeeDraft["sex"] })}>
          <option value="">Select</option>
          <option value="female">Female</option>
          <option value="male">Male</option>
        </select>
      </Field>
      <Field label="Date of birth"><input className="field mt-1" type="date" value={form.dateOfBirth} onChange={(e) => patch({ dateOfBirth: e.target.value })} /></Field>
      <Field label="Phone"><input className="field mt-1" value={form.phone} onChange={(e) => patch({ phone: e.target.value })} /></Field>
      <Field label="Email"><input className="field mt-1" type="email" value={form.email} onChange={(e) => patch({ email: e.target.value })} /></Field>
      <Field label="TIN"><input className="field mt-1" value={form.tin} onChange={(e) => patch({ tin: e.target.value })} /></Field>
      <Field label="Home address" className="sm:col-span-2"><input className="field mt-1" value={form.address} onChange={(e) => patch({ address: e.target.value })} /></Field>
      <Field label="State of residence">
        <select className="field mt-1" value={form.state} onChange={(e) => patch({ state: e.target.value })}>
          <option value="">Select</option>
          {NIGERIAN_STATES.map((state) => <option key={state}>{state}</option>)}
        </select>
      </Field>
      <Field label="Hire date"><input className="field mt-1" type="date" value={form.hireDate} onChange={(e) => patch({ hireDate: e.target.value })} /></Field>
      <Field label="Department"><input className="field mt-1" value={form.department} disabled={lockJobPay} onChange={(e) => patch({ department: e.target.value })} /></Field>
      <Field label="Job title"><input className="field mt-1" value={form.roleTitle} disabled={lockJobPay} onChange={(e) => patch({ roleTitle: e.target.value })} /></Field>
      <Field label="Employment type">
        <select className="field mt-1" value={form.employmentType} disabled={lockJobPay} onChange={(e) => patch({ employmentType: e.target.value as EmploymentType })}>
          <option value="permanent">Permanent</option>
          <option value="contract">Contract</option>
          <option value="intern">Intern</option>
        </select>
      </Field>
      <Field label="Status">
        <select className="field mt-1" value={form.status} onChange={(e) => patch({ status: e.target.value as EmployeeDraft["status"] })}>
          <option value="active">Active</option>
          <option value="exited">Exited</option>
        </select>
      </Field>
      {form.status === "exited" && (
        <Field label="Exit date"><input className="field mt-1" type="date" value={form.exitDate} onChange={(e) => patch({ exitDate: e.target.value })} required /></Field>
      )}
      {lockJobPay && <p className="text-sm text-muted sm:col-span-2">Department, job title, employment type and salary are changed in the sections below, so the old role and the old pay stay on record.</p>}
      <Field label="Basic salary (₦)"><input className="field mt-1" type="number" min={0} value={form.basic || ""} disabled={lockJobPay} onChange={(e) => patch({ basic: Number(e.target.value) })} /></Field>
      <Field label="Pay frequency">
        <select className="field mt-1" value={form.payFrequency} disabled={lockJobPay} onChange={(e) => patch({ payFrequency: e.target.value as PayFrequency })}>
          {FREQUENCIES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
        </select>
      </Field>
      {lockJobPay ? <p className="text-sm sm:col-span-2">Allowances: {form.allowances.length ? form.allowances.map((item) => `${item.name || "Allowance"} ${naira(item.amount)}`).join(", ") : "none"}</p> : <AllowanceFields items={form.allowances} onChange={(allowances) => patch({ allowances })} />}
      <Field label="Effective date of this salary"><input className="field mt-1" type="date" value={form.salaryEffective} disabled={lockJobPay} onChange={(e) => patch({ salaryEffective: e.target.value })} /></Field>
      <p className="text-sm text-muted sm:col-span-2">Monthly equivalent for payroll {naira(gross)}. Weekly and two-weekly pay is converted to a month before PAYE.</p>
      <Field label="Bank">
        <select className="field mt-1" value={NIGERIAN_BANKS.includes(form.bankName) || form.bankName === "" ? form.bankName : "Other"} onChange={(e) => patch({ bankName: e.target.value })}>
          <option value="">Select</option>
          {NIGERIAN_BANKS.map((bank) => <option key={bank}>{bank}</option>)}
          <option>Other</option>
        </select>
      </Field>
      {(form.bankName === "Other" || (form.bankName && !NIGERIAN_BANKS.includes(form.bankName))) && (
        <Field label="Bank name"><input className="field mt-1" value={bankOther} onChange={(e) => setBankOther(e.target.value)} /></Field>
      )}
      <Field label="Account name"><input className="field mt-1" value={form.accountName} onChange={(e) => patch({ accountName: e.target.value })} /></Field>
      <Field label="Account number"><input className="field mt-1" inputMode="numeric" value={form.accountNumber} onChange={(e) => patch({ accountNumber: e.target.value })} /></Field>
      <label className="flex items-center gap-2 text-sm sm:col-span-2">
        <input type="checkbox" checked={form.pensionEnrolled} onChange={(e) => patch({ pensionEnrolled: e.target.checked })} />
        Enrolled in pension (optional). Leave this off if no contribution is due.
      </label>
      {form.pensionEnrolled && (
        <>
          <Field label="Pension fund administrator">
            <select className="field mt-1" value={PENSION_ADMINISTRATORS.includes(form.pfa) || form.pfa === "" ? form.pfa : "Other"} onChange={(e) => patch({ pfa: e.target.value })}>
              <option value="">Select</option>
              {PENSION_ADMINISTRATORS.map((pfa) => <option key={pfa}>{pfa}</option>)}
              <option>Other</option>
            </select>
          </Field>
          {(form.pfa === "Other" || (form.pfa && !PENSION_ADMINISTRATORS.includes(form.pfa))) && (
            <Field label="PFA name"><input className="field mt-1" value={pfaOther} onChange={(e) => setPfaOther(e.target.value)} /></Field>
          )}
          <Field label="RSA PIN (optional)"><input className="field mt-1" value={form.rsaPin} onChange={(e) => patch({ rsaPin: e.target.value })} /></Field>
        </>
      )}
      <Field label="Health insurance number (optional)" className="sm:col-span-2"><input className="field mt-1" value={form.healthInsurance} onChange={(e) => patch({ healthInsurance: e.target.value })} /></Field>
      <Field label="Annual rent paid (₦)"><input className="field mt-1" type="number" min={0} value={form.annualRent || ""} onChange={(e) => patch({ annualRent: Number(e.target.value) })} /></Field>
      <Field label="Rent relief evidence">
        <input className="field mt-1" type="file" accept="image/*,application/pdf" onChange={(e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          void readEvidence(file).then((evidence) => patch({ rentEvidenceName: evidence.name, rentEvidenceData: evidence.data })).catch((err: Error) => setMsg(err.message));
        }} />
      </Field>
      {form.rentEvidenceData && <a className="text-sm underline sm:col-span-2" href={form.rentEvidenceData} target="_blank" rel="noreferrer">{form.rentEvidenceName || "View rent evidence"}</a>}
      <LoanFields loans={form.loans} advances={form.advances} onLoans={(loans) => patch({ loans })} onAdvances={(advances) => patch({ advances })} />
      {msg && <p className="text-sm sm:col-span-2">{msg}</p>}
      <div className="flex gap-2 sm:col-span-2">
        <button className="btn-primary" type="submit">Save employee</button>
        <button className="btn-ghost" type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

function EmployeeEditor({
  employee,
  onClose,
  onMessage,
  updateEmployee,
  reassignEmployee,
  changeSalary,
}: {
  employee: Employee;
  onClose: () => void;
  onMessage: (message: string | null) => void;
  updateEmployee: (id: string, patch: Partial<Employee>) => void;
  reassignEmployee: (id: string, input: { department: string; roleTitle: string; employmentType: EmploymentType; effectiveDate: string; note: string }) => string | null;
  changeSalary: (id: string, input: { basic: number; allowances: Allowance[]; frequency: PayFrequency; effectiveDate: string; note: string }) => string | null;
}) {
  const [job, setJob] = useState({ department: employee.department, roleTitle: employee.roleTitle, employmentType: employee.employmentType, effectiveDate: new Date().toISOString().slice(0, 10), note: "" });
  const [pay, setPay] = useState({ basic: employee.basic, allowances: employee.allowances, frequency: employee.payFrequency, effectiveDate: new Date().toISOString().slice(0, 10), note: "" });
  return (
    <div className="space-y-4">
        <EmployeeForm
          title={`Edit ${employee.employeeNo}`}
          employeeNo={employee.employeeNo}
          draft={employee}
          lockJobPay
          onCancel={onClose}
          onSave={(draft) => {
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
              pensionEnrolled: draft.pensionEnrolled,
              annualRent: draft.annualRent,
              rentEvidenceName: draft.rentEvidenceName,
              rentEvidenceData: draft.rentEvidenceData,
              loans: draft.loans,
              advances: draft.advances,
            });
            onMessage("Employee details saved. Job and salary changes are saved in the sections below.");
          }}
        />
      <form
        className="card grid gap-3 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          onMessage(reassignEmployee(employee.id, job) ?? "Reassignment saved. The previous role stays in the history.");
        }}
      >
        <h3 className="font-display text-2xl sm:col-span-2">Reassignment</h3>
        <Field label="New department"><input className="field mt-1" value={job.department} onChange={(e) => setJob({ ...job, department: e.target.value })} /></Field>
        <Field label="New job title"><input className="field mt-1" value={job.roleTitle} onChange={(e) => setJob({ ...job, roleTitle: e.target.value })} /></Field>
        <Field label="Employment type">
          <select className="field mt-1" value={job.employmentType} onChange={(e) => setJob({ ...job, employmentType: e.target.value as EmploymentType })}>
            <option value="permanent">Permanent</option>
            <option value="contract">Contract</option>
            <option value="intern">Intern</option>
          </select>
        </Field>
        <Field label="Effective date"><input className="field mt-1" type="date" value={job.effectiveDate} onChange={(e) => setJob({ ...job, effectiveDate: e.target.value })} /></Field>
        <Field label="Note" className="sm:col-span-2"><input className="field mt-1" value={job.note} onChange={(e) => setJob({ ...job, note: e.target.value })} placeholder="Redesignation, transfer, correction" /></Field>
        <button className="btn-primary sm:col-span-2" type="submit">Save reassignment</button>
        <ul className="space-y-1 text-xs text-muted sm:col-span-2">
          {employee.assignmentHistory.map((item) => (
            <li key={item.id}>{item.effectiveDate}: {item.department || "—"} · {item.roleTitle || "—"} · {item.employmentType}{item.note ? ` · ${item.note}` : ""}</li>
          ))}
        </ul>
      </form>
      <form
        className="card grid gap-3 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          const err = changeSalary(employee.id, pay);
          onMessage(err ?? (monthlyFromPay(pay.basic, allowanceTotal(pay.allowances), pay.frequency) > employee.monthlyGross ? "Salary upgrade saved." : "Salary downgrade saved."));
        }}
      >
        <h3 className="font-display text-2xl sm:col-span-2">Salary upgrade or downgrade</h3>
        <Field label="New basic salary (₦)"><input className="field mt-1" type="number" min={0} value={pay.basic || ""} onChange={(e) => setPay({ ...pay, basic: Number(e.target.value) })} /></Field>
        <Field label="Pay frequency">
          <select className="field mt-1" value={pay.frequency} onChange={(e) => setPay({ ...pay, frequency: e.target.value as PayFrequency })}>
            {FREQUENCIES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </Field>
        <AllowanceFields items={pay.allowances} onChange={(allowances) => setPay({ ...pay, allowances })} />
        <Field label="Effective date"><input className="field mt-1" type="date" value={pay.effectiveDate} onChange={(e) => setPay({ ...pay, effectiveDate: e.target.value })} /></Field>
        <Field label="Note"><input className="field mt-1" value={pay.note} onChange={(e) => setPay({ ...pay, note: e.target.value })} placeholder="Annual review, promotion, reduction" /></Field>
        <p className="text-sm text-muted sm:col-span-2">New monthly equivalent {naira(monthlyFromPay(pay.basic, allowanceTotal(pay.allowances), pay.frequency))}. Current {naira(employee.monthlyGross)}.</p>
        <button className="btn-primary sm:col-span-2" type="submit">Save salary change</button>
        <ul className="space-y-1 text-xs text-muted sm:col-span-2">
          {employee.salaryHistory.map((item) => (
            <li key={item.id}>{item.effectiveDate}: {item.change} · basic {naira(item.basic)} · {item.frequency}{item.note ? ` · ${item.note}` : ""}</li>
          ))}
        </ul>
      </form>
    </div>
  );
}

function LoanFields({ loans, advances, onLoans, onAdvances }: { loans: StaffLoan[]; advances: SalaryAdvance[]; onLoans: (loans: StaffLoan[]) => void; onAdvances: (advances: SalaryAdvance[]) => void }) {
  return (
    <>
      <div className="space-y-2 sm:col-span-2">
        <p className="text-sm">Loans</p>
        {loans.map((loan) => (
          <div key={loan.id} className="grid gap-2 sm:grid-cols-4">
            <input className="field" type="date" value={loan.date} onChange={(e) => onLoans(loans.map((row) => (row.id === loan.id ? { ...row, date: e.target.value } : row)))} />
            <input className="field" placeholder="What the loan is for" value={loan.description} onChange={(e) => onLoans(loans.map((row) => (row.id === loan.id ? { ...row, description: e.target.value } : row)))} />
            <input className="field" type="number" min={0} placeholder="Principal" value={loan.principal || ""} onChange={(e) => onLoans(loans.map((row) => (row.id === loan.id ? { ...row, principal: Number(e.target.value) } : row)))} />
            <input className="field" type="number" min={0} placeholder="Balance" value={loan.balance || ""} onChange={(e) => onLoans(loans.map((row) => (row.id === loan.id ? { ...row, balance: Number(e.target.value) } : row)))} />
          </div>
        ))}
        <button type="button" className="btn-ghost" onClick={() => onLoans([...loans, { id: uid("lon"), date: new Date().toISOString().slice(0, 10), description: "", principal: 0, balance: 0 }])}>Add loan</button>
      </div>
      <div className="space-y-2 sm:col-span-2">
        <p className="text-sm">Salary advances</p>
        {advances.map((advance) => (
          <div key={advance.id} className="grid gap-2 sm:grid-cols-4">
            <input className="field" type="date" value={advance.date} onChange={(e) => onAdvances(advances.map((row) => (row.id === advance.id ? { ...row, date: e.target.value } : row)))} />
            <input className="field" type="number" min={0} placeholder="Amount" value={advance.amount || ""} onChange={(e) => onAdvances(advances.map((row) => (row.id === advance.id ? { ...row, amount: Number(e.target.value) } : row)))} />
            <input className="field" type="number" min={0} placeholder="Balance" value={advance.balance || ""} onChange={(e) => onAdvances(advances.map((row) => (row.id === advance.id ? { ...row, balance: Number(e.target.value) } : row)))} />
            <input className="field" placeholder="Note" value={advance.note} onChange={(e) => onAdvances(advances.map((row) => (row.id === advance.id ? { ...row, note: e.target.value } : row)))} />
          </div>
        ))}
        <button type="button" className="btn-ghost" onClick={() => onAdvances([...advances, { id: uid("adv"), date: new Date().toISOString().slice(0, 10), amount: 0, balance: 0, note: "" }])}>Add salary advance</button>
      </div>
    </>
  );
}
