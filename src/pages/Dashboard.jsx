import { useState } from 'react';
import {
  Building2, IndianRupee, Users, ShieldAlert, Plus, Download, MapPin, History,
} from 'lucide-react';
import { weeklyAttendance, formatLakh, today } from '../data.js';
import { useStore, downloadCSV } from '../store.jsx';
import { Stat, Pill, Bar, PageHead, Avatar } from '../components.jsx';
import { AddSiteModal } from '../modals.jsx';

export default function Dashboard({ goTo, role }) {
  const { sites, approvals, auditTrail, siteName } = useStore();
  const [adding, setAdding] = useState(false);
  const pending = approvals.filter((a) => a.status === 'Pending');
  const totalBudget = sites.reduce((a, s) => a + s.budget, 0);
  const totalSpent = sites.reduce((a, s) => a + s.spent, 0);
  const workersToday = sites.reduce((a, s) => a + s.workersToday, 0);
  const count = (st) => sites.filter((s) => s.status === st).length;
  const maxDay = Math.max(...weeklyAttendance.map((d) => d.present + d.half + d.absent));

  const exportReport = () =>
    downloadCSV(`unistrix-sites-report-${today.replace(/ /g, '-')}.csv`, [
      ['Site ID', 'Site', 'Location', 'Owner', 'Supervisor', 'Stage', 'Progress %', 'Budget (₹)', 'Spent (₹)', 'Budget used %', 'Status'],
      ...sites.map((s) => [s.id, s.name, s.location, s.owner, s.supervisor, s.stage, s.progress, s.budget, s.spent, Math.round((s.spent / s.budget) * 100), s.status]),
    ]);

  return (
    <>
      <PageHead title="Good morning, Karthik 👋" sub={`Here's what's happening across your sites · ${today}`}>
        <button className="btn" onClick={exportReport}><Download size={15} /> Export report</button>
        <button className="btn primary" onClick={() => setAdding(true)}><Plus size={15} /> New site</button>
      </PageHead>

      <div className="grid g-4">
        <Stat icon={Building2} tint="tint-teal" label="Active sites" value={sites.length}
          note={<><span className="up">{count('On Track')} on track</span> · {count('Delayed')} delayed · {count('Over Budget')} over budget</>} />
        <Stat icon={IndianRupee} tint="tint-violet" label="Total spent / budget" value={formatLakh(totalSpent)}
          note={<>of {formatLakh(totalBudget)} · {Math.round((totalSpent / totalBudget) * 100)}% used</>} />
        <Stat icon={Users} tint="tint-blue" label="Workers on site today" value={workersToday}
          note={<><span className="up">▲ 6</span> vs yesterday</>} />
        <Stat icon={ShieldAlert} tint="tint-amber" label="Pending approvals" value={pending.length}
          note={<button className="link" onClick={() => goTo('approvals')}>Review now →</button>} />
      </div>

      <div className="grid g-main mt">
        <div className="card">
          <div className="card-head">
            <div>
              <h3>Site progress & budget</h3>
              <div className="sub">Construction progress vs. money spent</div>
            </div>
            <button className="link" onClick={() => goTo('sites')}>View all sites</button>
          </div>
          <div className="table-wrap" style={{ marginTop: 12 }}>
            <table>
              <thead>
                <tr>
                  <th>Site</th><th>Stage</th><th style={{ width: 150 }}>Progress</th><th style={{ width: 150 }}>Budget used</th><th>Status</th>
                </tr>
              </thead>
              <tbody>
                {sites.map((s) => {
                  const used = Math.round((s.spent / s.budget) * 100);
                  const hot = used > s.progress + 15;
                  return (
                    <tr key={s.id} style={{ cursor: 'pointer' }} onClick={() => goTo('sites')}>
                      <td>
                        <div className="strong">{s.name}</div>
                        <div className="muted" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <MapPin size={12} /> {s.location.split(',')[0]}
                        </div>
                      </td>
                      <td className="muted">{s.stage}</td>
                      <td>
                        <div className="row-between"><span>{s.progress}%</span></div>
                        <Bar value={s.progress} thin color="var(--teal)" />
                      </td>
                      <td>
                        <div className="row-between">
                          <span className={hot ? 'down' : ''}>{used}%</span>
                          <span className="muted">{formatLakh(s.spent)}</span>
                        </div>
                        <Bar value={used} thin color={hot ? 'var(--red)' : 'var(--violet)'} />
                      </td>
                      <td><Pill>{s.status}</Pill></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <h3>Recent activity</h3>
            <button className="link" onClick={() => goTo('approvals')}>Full audit trail</button>
          </div>
          <div style={{ marginTop: 8 }}>
            {auditTrail.slice(0, 6).map((a, i) => (
              <div className="list-item" key={i}>
                <Avatar name={a.user} sm color={a.user.startsWith('Er.') ? 'var(--amber)' : a.user.startsWith('Mr.') ? '#d97706' : undefined} />
                <div>
                  <div className="li-title">{a.user} <span className="muted">· {a.action}</span></div>
                  <div className="li-sub">{a.note}</div>
                  <div className="li-sub" style={{ display: 'flex', alignItems: 'center', gap: 4 }}><History size={11} /> {a.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid g-2 mt">
        <div className="card">
          <div className="card-head">
            <div>
              <h3>Labour attendance – this week</h3>
              <div className="sub">Headcount across all sites</div>
            </div>
            <button className="link" onClick={() => goTo('attendance')}>Open attendance</button>
          </div>
          <div className="chart-bars">
            {weeklyAttendance.map((d) => (
              <div className="chart-col" key={d.day}>
                <div className="stack" style={{ height: `${((d.present + d.half + d.absent) / maxDay) * 100}%` }}>
                  <div style={{ flex: d.present, background: 'var(--teal)' }} title={`${d.present} present`} />
                  <div style={{ flex: d.half, background: 'var(--amber)' }} title={`${d.half} half day`} />
                  <div style={{ flex: d.absent, background: '#f3b4b4' }} title={`${d.absent} absent`} />
                </div>
                <div className="chart-x">{d.day}</div>
              </div>
            ))}
          </div>
          <div className="legend">
            <span><i style={{ background: 'var(--teal)' }} /> Present</span>
            <span><i style={{ background: 'var(--amber)' }} /> Half day</span>
            <span><i style={{ background: '#f3b4b4' }} /> Absent</span>
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <div>
              <h3>Waiting for your approval</h3>
              <div className="sub">Sensitive edits and new bills from supervisors</div>
            </div>
            <button className="link" onClick={() => goTo('approvals')}>See all</button>
          </div>
          <div style={{ marginTop: 8 }}>
            {pending.slice(0, 3).map((a) => (
              <div className="list-item" key={a.id}>
                <div className="li-icon tint-amber"><ShieldAlert size={16} /></div>
                <div style={{ flex: 1 }}>
                  <div className="li-title">{a.type} · <span className="muted">{siteName(a.site)}</span></div>
                  <div className="li-sub">{a.detail}</div>
                  <div className="li-sub">by {a.by} · {a.time}</div>
                </div>
              </div>
            ))}
            {pending.length === 0 && <div className="empty-note">Nothing waiting for you.</div>}
          </div>
        </div>
      </div>

      {adding && <AddSiteModal role={role} onClose={() => setAdding(false)} />}
    </>
  );
}
