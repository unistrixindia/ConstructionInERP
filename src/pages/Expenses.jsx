import { useState } from 'react';
import { Plus, Paperclip, Download, Search, Check, X } from 'lucide-react';
import { formatINR, inScope } from '../data.js';
import { useStore, downloadCSV } from '../store.jsx';
import { PageHead, Pill } from '../components.jsx';
import { ExpenseModal } from '../modals.jsx';

const CAT_COLORS = {
  Material: '#0d9488',
  Labour: '#7c3aed',
  Equipment: '#2563eb',
  Transport: '#f59e0b',
  Misc: '#94a3b8',
};

function Donut({ data }) {
  const total = data.reduce((a, d) => a + d.value, 0);
  if (!total) return <div className="muted">No expenses yet.</div>;
  const r = 54;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <svg width="150" height="150" viewBox="0 0 150 150">
      <circle cx="75" cy="75" r={r} fill="none" stroke="#f1f4f6" strokeWidth="18" />
      {data.map((d) => {
        const len = (d.value / total) * c;
        const el = (
          <circle
            key={d.name}
            cx="75" cy="75" r={r} fill="none"
            stroke={CAT_COLORS[d.name]} strokeWidth="18"
            strokeDasharray={`${len - 2} ${c - len + 2}`}
            strokeDashoffset={-offset}
            transform="rotate(-90 75 75)"
          />
        );
        offset += len;
        return el;
      })}
      <text x="75" y="71" textAnchor="middle" fontSize="11" fill="#8696a0">This week</text>
      <text x="75" y="90" textAnchor="middle" fontSize="16" fontWeight="700" fill="#0f1f24">
        ₹{(total / 100000).toFixed(2)}L
      </text>
    </svg>
  );
}

export default function Expenses({ siteIds, role }) {
  const { expenses: allExpenses, sites, siteName, decideExpense } = useStore();
  const expenses = allExpenses.filter((e) => inScope(siteIds, e.site));
  const siteOptions = sites.filter((s) => inScope(siteIds, s.id));
  const [status, setStatus] = useState('All');
  const [q, setQ] = useState('');
  const [adding, setAdding] = useState(false);
  const isEngineer = role === 'Engineer';
  const list = expenses.filter(
    (e) =>
      (status === 'All' || e.status === status) &&
      (e.item + e.supplier).toLowerCase().includes(q.toLowerCase())
  );

  const byCat = Object.keys(CAT_COLORS)
    .map((name) => ({ name, value: expenses.filter((e) => e.category === name).reduce((a, e) => a + e.amount, 0) }))
    .filter((d) => d.value > 0);
  const total = byCat.reduce((a, d) => a + d.value, 0);

  return (
    <>
      <PageHead
        title={role === 'Supervisor' ? 'Purchases & Expenses' : 'Expenses & Purchases'}
        sub={role === 'Supervisor' ? 'Record bills for your sites. Each new entry goes to the engineer for approval.' : 'Every bill, supplier and payment — with invoice proof'}
      >
        <button className="btn" onClick={() => downloadCSV('unistrix-expenses.csv', [
          ['Expense ID', 'Date', 'Site', 'Category', 'Item', 'Supplier', 'Amount (₹)', 'Payment mode', 'Status', 'Recorded by'],
          ...list.map((e) => [e.id, e.date, siteName(e.site), e.category, e.item, e.supplier, e.amount, e.mode, e.status, e.by]),
        ])}><Download size={15} /> Export</button>
        <button className="btn primary" onClick={() => setAdding(true)}><Plus size={15} /> {isEngineer ? 'Record expense' : 'Add purchase'}</button>
      </PageHead>
      {adding && <ExpenseModal role={role} siteOptions={siteOptions} onClose={() => setAdding(false)} />}

      <div className="grid g-main">
        <div className="card">
          <div className="toolbar">
            {['All', 'Approved', 'Pending', 'Rejected'].map((s) => (
              <button key={s} className={`chip ${status === s ? 'active' : ''}`} onClick={() => setStatus(s)}>{s}</button>
            ))}
            <div className="mini-search">
              <Search size={14} />
              <input placeholder="Item or supplier" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Item / Supplier</th><th>Site</th><th>Category</th><th className="num">Amount</th><th>Status</th></tr>
              </thead>
              <tbody>
                {list.map((e) => (
                  <tr key={e.id}>
                    <td>
                      <div className="strong">{e.item}</div>
                      <div className="muted" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                        {e.supplier} · {e.date} · {e.mode}
                        {e.invoice !== null && <Paperclip size={11} title={e.invoice || 'Invoice attached'} />}
                      </div>
                      <div className="muted">{e.id} · by {e.by}</div>
                    </td>
                    <td className="muted">{siteName(e.site)}</td>
                    <td>
                      <span className="pill plain" style={{ background: CAT_COLORS[e.category] + '1a', color: CAT_COLORS[e.category] }}>
                        {e.category}
                      </span>
                    </td>
                    <td className="num strong">{formatINR(e.amount)}</td>
                    <td>
                      {isEngineer && e.status === 'Pending' ? (
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn sm ghost-red" title="Reject" onClick={() => decideExpense(e.id, 'Rejected')}><X size={13} /></button>
                          <button className="btn sm primary" title="Approve" onClick={() => decideExpense(e.id, 'Approved')}><Check size={13} /> Approve</button>
                        </div>
                      ) : (
                        <Pill>{e.status}</Pill>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {list.length === 0 && <div className="empty-note">No expenses match.</div>}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="card card-pad">
            <h3 style={{ margin: '0 0 12px', fontSize: 15 }}>Spend by category</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <Donut data={byCat} />
              <div style={{ flex: 1 }}>
                {byCat.map((d) => (
                  <div key={d.name} className="row-between" style={{ marginBottom: 9 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                      <i style={{ width: 10, height: 10, borderRadius: 3, background: CAT_COLORS[d.name], display: 'inline-block' }} />
                      {d.name}
                    </span>
                    <span className="muted">{Math.round((d.value / total) * 100)}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="card card-pad">
            <h3 style={{ margin: '0 0 12px', fontSize: 15 }}>Material price history · Cement (per bag)</h3>
            {[
              ['Sri Balaji Traders', 'Dec', 410],
              ['Sri Balaji Traders', 'Nov', 390],
              ['Ramco Depot', 'Nov', 398],
              ['Sri Balaji Traders', 'Oct', 385],
            ].map(([s, m, p], i) => (
              <div key={i} className="row-between" style={{ padding: '7px 0', borderTop: i ? '1px solid #f0f3f5' : 0 }}>
                <span>{s} <span className="muted">· {m}</span></span>
                <span className="strong">₹{p}</span>
              </div>
            ))}
            <div className="muted" style={{ marginTop: 8 }}>▲ 5.1% since October</div>
          </div>
        </div>
      </div>
    </>
  );
}
