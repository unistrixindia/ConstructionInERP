// In-browser data store for the demo. Starts from the dummy data in data.js,
// keeps every change in localStorage so it survives a page refresh.
import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import * as seed from './data.js';

const KEY = 'unistrix-demo-v1';
const SITE_COLORS = ['#0d9488', '#2563eb', '#7c3aed', '#d97706', '#db2777', '#0891b2', '#16a34a', '#dc2626'];
const CATEGORY_SPLIT = [
  ['Foundation & Structure', 0.34],
  ['Masonry', 0.13],
  ['Labour', 0.2],
  ['Electrical', 0.08],
  ['Plumbing', 0.07],
  ['Finishing', 0.14],
  ['Contingency', 0.04],
];
const MILESTONE_TEMPLATE = [
  'Site clearing & marking', 'Foundation & footing', 'Plinth beam', 'Walls & lintel',
  'Roof slab', 'Plastering & electrical', 'Flooring, painting & handover',
];

const userOf = (role) => seed.roles[role].user.name;

export const todayLabel = seed.today;
const nowLabel = () => {
  const d = new Date();
  return `${seed.today.slice(0, 6)}, ${d.toTimeString().slice(0, 5)}`;
};

function splitBudget(budget, spent) {
  return CATEGORY_SPLIT.map(([name, pct]) => ({
    name,
    estimate: Math.round(budget * pct),
    actual: Math.round(spent * pct),
  }));
}

function initialState() {
  const budgetCategories = { ...seed.budgetCategories };
  seed.sites.forEach((s) => {
    if (!budgetCategories[s.id]) budgetCategories[s.id] = splitBudget(s.budget, s.spent);
  });
  return {
    sites: seed.sites,
    workers: seed.workers,
    attendance: seed.attendanceToday,
    expenses: seed.expenses,
    approvals: seed.approvals.map((a) => ({
      ...a,
      status: 'Pending',
      expenseId: a.id === 'AP-118' ? 'EX-2291' : undefined,
    })),
    auditTrail: seed.auditTrail,
    diary: seed.diary,
    milestones: seed.milestones,
    budgetCategories,
    wagePaid: {},
    ownerQuestions: [],
    counters: { site: 106, worker: 17, expense: 2292, approval: 119 },
  };
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* ignore broken storage */
  }
  return initialState();
}

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [state, setState] = useState(load);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state));
  }, [state]);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const notify = useCallback((msg) => setToast({ msg, id: Date.now() }), []);

  const actions = useMemo(() => {
    const log = (s, user, action, note) => ({
      ...s,
      auditTrail: [{ time: nowLabel(), user, action, note }, ...s.auditTrail],
    });

    return {
      addSite(form, role) {
        setState((s) => {
          const id = `S-${s.counters.site}`;
          const site = {
            id,
            name: form.name,
            type: form.type,
            location: form.location,
            owner: form.owner,
            supervisor: form.supervisor,
            start: form.start,
            end: form.end,
            budget: Number(form.budget),
            spent: 0,
            progress: 0,
            stage: MILESTONE_TEMPLATE[0],
            status: 'On Track',
            workersToday: 0,
            color: SITE_COLORS[s.sites.length % SITE_COLORS.length],
          };
          const next = {
            ...s,
            sites: [...s.sites, site],
            budgetCategories: { ...s.budgetCategories, [id]: splitBudget(site.budget, 0) },
            milestones: {
              ...s.milestones,
              [id]: MILESTONE_TEMPLATE.map((name, i) => ({
                name,
                date: i === 0 ? form.start : i === MILESTONE_TEMPLATE.length - 1 ? form.end : 'To be planned',
                status: i === 0 ? 'current' : 'upcoming',
              })),
            },
            counters: { ...s.counters, site: s.counters.site + 1 },
          };
          return log(next, userOf(role), `Created site ${id}`, `${site.name} · budget ₹${site.budget.toLocaleString('en-IN')}`);
        });
        notify(`Site "${form.name}" created`);
      },

      addWorkers(list, role) {
        setState((s) => {
          let n = s.counters.worker;
          const created = list.map((w) => ({
            id: `W-${String(n++).padStart(3, '0')}`,
            name: w.name,
            category: w.category,
            site: w.site,
            wageType: w.wageType,
            rate: Number(w.rate),
            phone: w.phone || '—',
            daysThisMonth: 0,
            advance: 0,
            paid: 0,
            pending: 0,
          }));
          const next = {
            ...s,
            workers: [...s.workers, ...created],
            attendance: [
              ...s.attendance,
              ...created.map((w) => ({ workerId: w.id, status: 'Absent', inTime: '—', outTime: '—', ot: 0, via: '—' })),
            ],
            counters: { ...s.counters, worker: n },
          };
          return log(next, userOf(role), created.length > 1 ? `Imported ${created.length} workers` : `Added worker ${created[0].id}`, created.map((w) => w.name).join(', '));
        });
        notify(list.length > 1 ? `${list.length} workers imported` : `${list[0].name} added`);
      },

      setAttendance(workerId, status) {
        setState((s) => ({
          ...s,
          attendance: s.attendance.map((r) =>
            r.workerId === workerId
              ? {
                  ...r,
                  status,
                  inTime: status === 'Absent' ? '—' : r.inTime === '—' ? new Date().toTimeString().slice(0, 5) : r.inTime,
                  via: status === 'Absent' ? '—' : r.via === '—' ? 'Supervisor' : r.via,
                }
              : r
          ),
        }));
      },

      submitAttendance(role, count) {
        setState((s) => log(s, userOf(role), 'Submitted attendance', `${count} workers · ${seed.today}`));
        notify(role === 'Supervisor' ? 'Attendance sent to the engineer' : 'Attendance saved');
      },

      markPaid(ids, role) {
        setState((s) => {
          const paid = { ...s.wagePaid };
          let total = 0;
          ids.forEach((id) => {
            if (!paid[id]) {
              paid[id] = true;
              total += s.workers.find((w) => w.id === id)?.pending ?? 0;
            }
          });
          return log({ ...s, wagePaid: paid }, userOf(role), 'Paid wages', `${ids.length} worker(s) · ₹${total.toLocaleString('en-IN')}`);
        });
        notify(ids.length > 1 ? 'All pending wages marked as paid' : 'Wage marked as paid');
      },

      addExpense(form, role) {
        setState((s) => {
          const id = `EX-${s.counters.expense}`;
          const needsApproval = role !== 'Engineer';
          const expense = {
            id,
            date: form.date,
            site: form.site,
            category: form.category,
            item: form.item,
            supplier: form.supplier,
            amount: Number(form.amount),
            mode: form.mode,
            status: needsApproval ? 'Pending' : 'Approved',
            by: userOf(role),
            invoice: form.invoice || null,
          };
          let next = {
            ...s,
            expenses: [expense, ...s.expenses],
            counters: { ...s.counters, expense: s.counters.expense + 1 },
          };
          if (needsApproval) {
            next = {
              ...next,
              approvals: [
                {
                  id: `AP-${s.counters.approval}`,
                  type: 'New Expense',
                  site: form.site,
                  by: userOf(role),
                  time: 'Just now',
                  detail: `${form.item} – ${form.supplier}`,
                  amount: expense.amount,
                  status: 'Pending',
                  expenseId: id,
                },
                ...s.approvals,
              ],
              counters: { ...next.counters, approval: s.counters.approval + 1 },
            };
          } else {
            next = {
              ...next,
              sites: s.sites.map((x) => (x.id === form.site ? { ...x, spent: x.spent + expense.amount } : x)),
            };
          }
          return log(next, userOf(role), `Recorded expense ${id}`, `${form.item} · ₹${expense.amount.toLocaleString('en-IN')}`);
        });
        notify(role === 'Engineer' ? 'Expense recorded' : 'Expense sent to the engineer for approval');
      },

      decideExpense(expenseId, verdict) {
        setState((s) => {
          const exp = s.expenses.find((e) => e.id === expenseId);
          const next = {
            ...s,
            expenses: s.expenses.map((e) => (e.id === expenseId ? { ...e, status: verdict } : e)),
            approvals: s.approvals.map((a) => (a.expenseId === expenseId && a.status === 'Pending' ? { ...a, status: verdict } : a)),
            sites:
              verdict === 'Approved' && exp
                ? s.sites.map((x) => (x.id === exp.site ? { ...x, spent: x.spent + exp.amount } : x))
                : s.sites,
          };
          return log(next, userOf('Engineer'), `${verdict} expense ${expenseId}`, exp ? `${exp.item} · ₹${exp.amount.toLocaleString('en-IN')}` : '');
        });
        notify(`Expense ${verdict.toLowerCase()}`);
      },

      decideApproval(approvalId, verdict) {
        setState((s) => {
          const a = s.approvals.find((x) => x.id === approvalId);
          let next = { ...s, approvals: s.approvals.map((x) => (x.id === approvalId ? { ...x, status: verdict } : x)) };
          if (a?.expenseId) {
            const exp = s.expenses.find((e) => e.id === a.expenseId);
            next = {
              ...next,
              expenses: next.expenses.map((e) => (e.id === a.expenseId ? { ...e, status: verdict } : e)),
              sites:
                verdict === 'Approved' && exp && exp.status !== 'Approved'
                  ? next.sites.map((x) => (x.id === exp.site ? { ...x, spent: x.spent + exp.amount } : x))
                  : next.sites,
            };
          }
          return log(next, userOf('Engineer'), `${verdict} ${a.type.toLowerCase()} ${a.id}`, a.detail);
        });
        notify(`Request ${verdict.toLowerCase()}`);
      },

      addDiary(entry, role) {
        setState((s) =>
          log({ ...s, diary: [{ ...entry, date: seed.today }, ...s.diary] }, userOf(role), 'Submitted daily diary', `${s.sites.find((x) => x.id === entry.site)?.name} · ${entry.labour} workers`)
        );
        notify('Daily diary submitted');
      },

      askQuestion(text) {
        setState((s) =>
          log(
            { ...s, ownerQuestions: [{ text, time: nowLabel(), status: 'Sent to engineer' }, ...s.ownerQuestions] },
            userOf('House Owner'),
            'Asked a question',
            text
          )
        );
        notify('Question sent to Er. Karthik Raman');
      },

      reset() {
        localStorage.removeItem(KEY);
        setState(initialState());
        notify('Demo data reset');
      },
    };
  }, [notify]);

  const helpers = useMemo(
    () => ({
      siteName: (id) => state.sites.find((s) => s.id === id)?.name ?? id,
      workerById: (id) => state.workers.find((w) => w.id === id),
    }),
    [state.sites, state.workers]
  );

  const value = useMemo(() => ({ ...state, ...actions, ...helpers, notify }), [state, actions, helpers, notify]);

  return (
    <StoreContext.Provider value={value}>
      {children}
      {toast && <div className="toast" key={toast.id}>{toast.msg}</div>}
    </StoreContext.Provider>
  );
}

export const useStore = () => useContext(StoreContext);

// ---------- downloads ----------

function save(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadCSV(filename, rows) {
  const esc = (v) => {
    const t = v == null ? '' : String(v);
    return /[",\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
  };
  // BOM so Excel reads the ₹ sign and Tamil names correctly
  save(filename, '﻿' + rows.map((r) => r.map(esc).join(',')).join('\n'), 'text/csv;charset=utf-8');
}

export function downloadText(filename, text) {
  save(filename, text, 'text/plain;charset=utf-8');
}

export function parseCSV(text) {
  const lines = text.replace(/^﻿/, '').split(/\r?\n/).filter((l) => l.trim());
  const split = (line) => {
    const out = [];
    let cur = '';
    let q = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (q) {
        if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
        else if (ch === '"') q = false;
        else cur += ch;
      } else if (ch === '"') q = true;
      else if (ch === ',') { out.push(cur.trim()); cur = ''; }
      else cur += ch;
    }
    out.push(cur.trim());
    return out;
  };
  const [head, ...body] = lines.map(split);
  const keys = head.map((h) => h.toLowerCase().replace(/[^a-z]/g, ''));
  return body.map((cells) => Object.fromEntries(keys.map((k, i) => [k, cells[i] ?? ''])));
}
