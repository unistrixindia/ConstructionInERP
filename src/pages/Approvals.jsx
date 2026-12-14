import { ShieldCheck, Check, X, History, Pencil, Trash2, HandCoins, CalendarCheck, Receipt, Download } from 'lucide-react';
import { formatINR } from '../data.js';
import { useStore, downloadCSV } from '../store.jsx';
import { PageHead, Pill, Avatar } from '../components.jsx';

const typeIcon = {
  'Expense Edit': [Pencil, 'tint-violet'],
  'New Expense': [Receipt, 'tint-violet'],
  'Wage Advance': [HandCoins, 'tint-teal'],
  'Attendance Correction': [CalendarCheck, 'tint-blue'],
  'Delete Record': [Trash2, 'tint-red'],
};

export default function Approvals() {
  const { approvals, auditTrail: log, siteName, decideApproval } = useStore();
  const pending = approvals.filter((a) => a.status === 'Pending');
  const decisions = Object.fromEntries(approvals.filter((a) => a.status !== 'Pending').map((a) => [a.id, a.status]));
  const decide = (a, verdict) => decideApproval(a.id, verdict);
  const exportLog = () =>
    downloadCSV('unistrix-audit-trail.csv', [['Time', 'User', 'Action', 'Details'], ...log.map((e) => [e.time, e.user, e.action, e.note])]);

  return (
    <>
      <PageHead title="Approvals & Audit Trail" sub="Sensitive edits and deletions need your sign-off. Every change is logged." />

      <div className="grid g-main">
        <div className="card">
          <div className="card-head">
            <h3>Pending approvals <span className="muted">({pending.length})</span></h3>
          </div>
          <div style={{ marginTop: 10 }}>
            {approvals.map((a) => {
              const [Icon, tint] = typeIcon[a.type] ?? [ShieldCheck, 'tint-blue'];
              const verdict = decisions[a.id];
              return (
                <div className="approval" key={a.id}>
                  <div className={`li-icon ${tint}`}><Icon size={16} /></div>
                  <div className="approval-body">
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                      <strong>{a.type}</strong>
                      <span className="muted">{a.id} · {siteName(a.site)}</span>
                    </div>
                    <div style={{ margin: '5px 0', fontSize: 13 }}>{a.detail}</div>
                    <div className="muted">Requested by {a.by} · {a.time}{a.amount ? ` · ${formatINR(a.amount)}` : ''}</div>
                  </div>
                  <div className="approval-actions">
                    {verdict ? (
                      <Pill>{verdict}</Pill>
                    ) : (
                      <>
                        <button className="btn sm ghost-red" onClick={() => decide(a, 'Rejected')}><X size={14} /> Reject</button>
                        <button className="btn sm primary" onClick={() => decide(a, 'Approved')}><Check size={14} /> Approve</button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
            {pending.length === 0 && (
              <div className="empty-note" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                <ShieldCheck size={15} /> All caught up — nothing waiting for you.
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}><History size={16} /> Audit trail</h3>
            <button className="link" onClick={exportLog} style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Download size={13} /> Export</button>
          </div>
          <div style={{ marginTop: 8 }}>
            {log.map((e, i) => (
              <div className="list-item" key={i}>
                <Avatar name={e.user} sm color={e.user.startsWith('Er.') ? 'var(--amber)' : undefined} />
                <div>
                  <div className="li-title">{e.user} <span className="muted">· {e.action}</span></div>
                  <div className="li-sub">{e.note}</div>
                  <div className="li-sub">{e.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
