import { useState } from 'react';
import { QrCode, Save, UserCheck, UserX, Clock, Timer, Printer } from 'lucide-react';
import { today, inScope } from '../data.js';
import { useStore } from '../store.jsx';
import { PageHead, Avatar, Stat } from '../components.jsx';
import { QrModal } from '../modals.jsx';

// a fixed pseudo-QR pattern (decorative)
const QR = '111101111100100001101101101100100001111101111000010000101111011010010110101111001001011111101000010101111011'.slice(0, 81);

export default function Attendance({ siteIds, role }) {
  const { sites, attendance, workerById, siteName, setAttendance, submitAttendance } = useStore();
  const [siteFilter, setSiteFilter] = useState('all');
  const [saved, setSaved] = useState(false);
  const [qr, setQr] = useState(false);
  const isSup = role === 'Supervisor';

  const mySites = sites.filter((s) => inScope(siteIds, s.id));
  const scoped = attendance.filter((r) => {
    const w = workerById(r.workerId);
    return w && inScope(siteIds, w.site);
  });
  const rows = siteFilter === 'all' ? scoped : scoped.filter((r) => workerById(r.workerId).site === siteFilter);

  const setStatus = (id, status) => {
    setAttendance(id, status);
    setSaved(false);
  };
  const n = (s) => rows.filter((r) => r.status === s).length;
  const ot = rows.reduce((a, r) => a + r.ot, 0);

  const bySite = mySites
    .map((s) => {
      const list = scoped.filter((r) => workerById(r.workerId).site === s.id);
      return { id: s.id, name: s.name, present: list.filter((r) => r.status !== 'Absent').length, total: list.length };
    })
    .filter((s) => s.total > 0);

  return (
    <>
      <PageHead title="Labour Attendance" sub={`${today} · ${siteFilter === 'all' ? (isSup ? 'Your sites' : 'All sites') : siteName(siteFilter)}`}>
        <select className="role-select" value={siteFilter} onChange={(e) => setSiteFilter(e.target.value)}>
          <option value="all">{isSup ? 'All my sites' : 'All sites'}</option>
          {mySites.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <button className="btn primary" onClick={() => { setSaved(true); submitAttendance(role, rows.length); }}>
          <Save size={15} />
          {saved ? (isSup ? 'Submitted ✓' : 'Saved ✓') : isSup ? 'Submit attendance' : 'Save attendance'}
        </button>
      </PageHead>
      {saved && isSup && (
        <div className="card card-pad" style={{ marginBottom: 18, background: 'var(--green-soft)', color: '#166534' }}>
          Today's attendance was sent to Er. Karthik Raman. Any change you make from now on will need his approval.
        </div>
      )}

      <div className="grid g-4">
        <Stat icon={UserCheck} tint="tint-green" label="Present" value={n('Present')} note={`of ${rows.length} workers`} />
        <Stat icon={Clock} tint="tint-amber" label="Half day" value={n('Half Day')} note="Counted as 0.5 day" />
        <Stat icon={UserX} tint="tint-red" label="Absent" value={n('Absent')} note="No check-in recorded" />
        <Stat icon={Timer} tint="tint-blue" label="Overtime" value={`${ot} hrs`} note="Approved by supervisor" />
      </div>

      <div className="grid g-main mt">
        <div className="card">
          <div className="card-head">
            <div>
              <h3>Today's register</h3>
              <div className="sub">Tap P / ½ / A to change a worker's status</div>
            </div>
          </div>
          <div className="table-wrap" style={{ marginTop: 12 }}>
            <table>
              <thead>
                <tr><th>Worker</th><th>Site</th><th>In</th><th>OT</th><th>Via</th><th>Status</th></tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const w = workerById(r.workerId);
                  return (
                    <tr key={r.workerId}>
                      <td>
                        <div className="cell-user">
                          <Avatar name={w.name} sm />
                          <div><div className="strong">{w.name}</div><div className="muted">{w.category}</div></div>
                        </div>
                      </td>
                      <td className="muted">{siteName(w.site)}</td>
                      <td>{r.inTime}</td>
                      <td>{r.ot ? `${r.ot} h` : '—'}</td>
                      <td>{r.via === 'QR' ? <span className="pill plain tint-teal"><QrCode size={11} /> QR</span> : <span className="muted">{r.via}</span>}</td>
                      <td>
                        <div className="seg">
                          <button className={r.status === 'Present' ? 'on-p' : ''} onClick={() => setStatus(r.workerId, 'Present')}>P</button>
                          <button className={r.status === 'Half Day' ? 'on-h' : ''} onClick={() => setStatus(r.workerId, 'Half Day')}>½</button>
                          <button className={r.status === 'Absent' ? 'on-a' : ''} onClick={() => setStatus(r.workerId, 'Absent')}>A</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {rows.length === 0 && <div className="empty-note">No workers registered on this site yet. Add them from the Workers page.</div>}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="qr-box">
            <div className="qr-art">
              {QR.split('').map((b, i) => <i key={i} className={b === '1' ? '' : 'o'} />)}
            </div>
            <div>
              <div style={{ color: '#fff', fontWeight: 700, fontSize: 15 }}>QR Site Attendance</div>
              <div style={{ fontSize: 12.5, marginTop: 6, lineHeight: 1.5 }}>
                Workers scan the site QR at the gate. The supervisor verifies before it counts.
              </div>
              <button className="btn sm" style={{ marginTop: 10 }} onClick={() => setQr(true)}><Printer size={13} /> Print site QR</button>
            </div>
          </div>

          <div className="card card-pad">
            <h3 style={{ margin: '0 0 12px', fontSize: 15 }}>Registered workers by site</h3>
            {bySite.map((s) => (
              <div key={s.id} style={{ marginBottom: 12, cursor: 'pointer' }} onClick={() => setSiteFilter(s.id)}>
                <div className="row-between"><span>{s.name}</span><span className="muted">{s.present} / {s.total} present</span></div>
                <div className="bar thin"><span style={{ width: `${(s.present / s.total) * 100}%`, background: 'var(--teal)' }} /></div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {qr && <QrModal siteOptions={mySites} onClose={() => setQr(false)} />}
    </>
  );
}
