import { useState } from 'react';
import {
  Building2, UserCheck, Receipt, Clock, Check, MapPin, Camera, Send,
  CalendarCheck, BookOpen, ShoppingCart, ChevronRight,
} from 'lucide-react';
import { supervisorRequests, formatINR, inScope, today, roles } from '../data.js';
import { useStore } from '../store.jsx';
import { PageHead, Stat, Bar, Pill } from '../components.jsx';
import { ExpenseModal } from '../modals.jsx';

const ME = roles.Supervisor.user.name;

const TASKS = [
  { key: 'attendance', label: 'Mark morning attendance', sub: 'All your sites · before 9:30 AM', icon: CalendarCheck, done: true },
  { key: 'photos', label: 'Upload site photos', sub: 'At least 3 per site', icon: Camera, done: true },
  { key: 'expenses', label: "Record today's purchases", sub: 'Add bill photo for each', icon: ShoppingCart, done: false },
  { key: 'diary', label: 'Submit daily site diary', sub: 'Before 7:00 PM', icon: BookOpen, done: false },
];

export default function SupervisorHome({ siteIds, goTo, role }) {
  const { sites, attendance, workerById, expenses, approvals, siteName, addDiary } = useStore();
  const mySites = sites.filter((s) => inScope(siteIds, s.id));
  const rows = attendance.filter((r) => {
    const w = workerById(r.workerId);
    return w && inScope(siteIds, w.site);
  });
  const present = rows.filter((r) => r.status !== 'Absent').length;
  const myExpenses = expenses.filter((e) => inScope(siteIds, e.site));
  const weekSpend = myExpenses.reduce((a, e) => a + e.amount, 0);

  const live = approvals.filter((a) => a.by === ME);
  const requests = [...live, ...supervisorRequests.filter((r) => !live.some((l) => l.id === r.id))];
  const waiting = live.filter((a) => a.status === 'Pending').length;

  const [tasks, setTasks] = useState(TASKS);
  const [diarySent, setDiarySent] = useState(false);
  const [adding, setAdding] = useState(false);
  const [diary, setDiary] = useState({
    site: mySites[0]?.id,
    work: 'First floor brickwork on south wall. Lintel shuttering started on west side.',
    labour: '14',
    materials: 'Bricks 1,800 · Cement 15 bags',
    delay: 'None',
    next: 'Finish south wall, cure lintel',
  });
  const bind = (k) => ({ value: diary[k], onChange: (e) => setDiary((d) => ({ ...d, [k]: e.target.value })) });

  const doneCount = tasks.filter((t) => t.done).length;
  const toggle = (k) => setTasks((ts) => ts.map((t) => (t.key === k ? { ...t, done: !t.done } : t)));
  const complete = (k) => setTasks((ts) => ts.map((t) => (t.key === k ? { ...t, done: true } : t)));

  const submitDiary = (e) => {
    e.preventDefault();
    addDiary(diary, role);
    setDiarySent(true);
    complete('diary');
  };

  return (
    <>
      <PageHead title="Good morning, Murugan 👷" sub={`${today} · ${mySites.length} sites assigned to you`}>
        <button className="btn" onClick={() => setAdding(true)}><Receipt size={15} /> Add purchase</button>
        <button className="btn primary" onClick={() => goTo('attendance')}><UserCheck size={15} /> Mark attendance</button>
      </PageHead>
      {adding && (
        <ExpenseModal role={role} siteOptions={mySites} onClose={() => { setAdding(false); complete('expenses'); }} />
      )}

      <div className="grid g-4">
        <Stat icon={Building2} tint="tint-teal" label="My sites" value={mySites.length} note={mySites.map((s) => s.name).join(' · ')} />
        <Stat icon={UserCheck} tint="tint-green" label="Your crew present" value={`${present} / ${rows.length}`} note="Registered workers · QR + manual" />
        <Stat icon={Receipt} tint="tint-violet" label="Spent this week" value={formatINR(weekSpend)} note={`${myExpenses.length} bills recorded`} />
        <Stat icon={Clock} tint="tint-amber" label="Waiting for engineer" value={waiting} note="Your requests and bills" />
      </div>

      <div className="grid g-main mt">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="card">
            <div className="card-head">
              <div>
                <h3>Today's checklist</h3>
                <div className="sub">{doneCount} of {tasks.length} done · tap to tick</div>
              </div>
              <div style={{ width: 140 }}><Bar value={(doneCount / tasks.length) * 100} thin /></div>
            </div>
            <div style={{ marginTop: 10 }}>
              {tasks.map((t) => (
                <div key={t.key} className={`checklist-item ${t.done ? 'done' : ''}`} onClick={() => toggle(t.key)}>
                  <div className={`check ${t.done ? 'on' : ''}`}>{t.done && <Check size={14} />}</div>
                  <div className="li-icon tint-blue"><t.icon size={16} /></div>
                  <div style={{ flex: 1 }}>
                    <div className="li-title">{t.label}</div>
                    <div className="li-sub">{t.sub}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid g-2">
            {mySites.map((s) => (
              <div key={s.id} className="card site-card" onClick={() => goTo('sites')}>
                <div className="site-banner" style={{ background: s.color }} />
                <div className="site-body">
                  <div className="site-top">
                    <div>
                      <div className="site-title">{s.name}</div>
                      <div className="site-meta"><MapPin size={13} /> {s.location.split(',')[0]}</div>
                    </div>
                    <Pill>{s.status}</Pill>
                  </div>
                  <div className="kv">
                    <div><div className="k">Current stage</div><div className="v">{s.stage}</div></div>
                    <div><div className="k">Workers today</div><div className="v">{s.workersToday}</div></div>
                  </div>
                  <div className="row-between"><span className="muted">Progress</span><strong>{s.progress}%</strong></div>
                  <Bar value={s.progress} color={s.color} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="card">
            <div className="card-head">
              <h3>Daily site diary</h3>
              {diarySent && <Pill tint="tint-green">Submitted</Pill>}
            </div>
            {diarySent ? (
              <div className="card-pad" style={{ color: 'var(--ink-2)' }}>
                Today's diary for {siteName(diary.site)} was sent to Er. Karthik Raman. You can see it in the site's details under My Sites.
                <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
                  <button className="btn sm" onClick={() => setDiarySent(false)}>Write another entry</button>
                  <button className="btn sm" onClick={() => goTo('sites')}>Open My Sites</button>
                </div>
              </div>
            ) : (
              <form className="form" onSubmit={submitDiary}>
                <label>Site
                  <select {...bind('site')}>
                    {mySites.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </label>
                <label>Work completed today<textarea required {...bind('work')} /></label>
                <div className="form-row">
                  <label>Labour present<input {...bind('labour')} /></label>
                  <label>Delays<input {...bind('delay')} /></label>
                </div>
                <label>Materials used<input {...bind('materials')} /></label>
                <label>Plan for tomorrow<input {...bind('next')} /></label>
                <button className="btn primary" type="submit" style={{ justifySelf: 'start' }}>
                  <Send size={14} /> Submit diary
                </button>
              </form>
            )}
          </div>

          <div className="card">
            <div className="card-head">
              <h3>My requests to engineer</h3>
              <span className="sub">Edits, deletions & bills</span>
            </div>
            <div style={{ marginTop: 8 }}>
              {requests.map((r) => (
                <div className="list-item" key={r.id}>
                  <div style={{ flex: 1 }}>
                    <div className="li-title">{r.type} <span className="muted">· {siteName(r.site)}</span></div>
                    <div className="li-sub">{r.detail}</div>
                    <div className="li-sub">{r.id} · {r.time}</div>
                  </div>
                  <Pill>{r.status}</Pill>
                </div>
              ))}
            </div>
            <button className="link" style={{ padding: '4px 20px 16px', display: 'flex', alignItems: 'center', gap: 4 }} onClick={() => goTo('expenses')}>
              See all my bills <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
