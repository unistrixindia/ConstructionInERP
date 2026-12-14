import { useState } from 'react';
import { Plus, Search, Phone, Upload } from 'lucide-react';
import { formatINR, inScope } from '../data.js';
import { useStore } from '../store.jsx';
import { PageHead, Avatar, Pill, Stat } from '../components.jsx';
import { HardHat, Hammer, Zap, Wrench } from 'lucide-react';
import { AddWorkerModal, ImportWorkersModal } from '../modals.jsx';

const palette = ['#0d9488', '#2563eb', '#7c3aed', '#d97706', '#db2777', '#0891b2'];

export default function Workers({ siteIds, role }) {
  const { workers: allWorkers, sites, siteName } = useStore();
  const [cat, setCat] = useState('All');
  const [q, setQ] = useState('');
  const [modal, setModal] = useState(null);
  const siteOptions = sites.filter((s) => inScope(siteIds, s.id));
  const workers = allWorkers.filter((w) => inScope(siteIds, w.site));
  const categories = ['All', ...new Set(workers.map((w) => w.category))];
  const list = workers.filter(
    (w) => (cat === 'All' || w.category === cat) && w.name.toLowerCase().includes(q.toLowerCase())
  );
  const of = (c) => workers.filter((w) => w.category === c);
  const avg = (ws) => {
    const daily = ws.filter((w) => w.wageType === 'Daily');
    return daily.length ? formatINR(daily.reduce((a, w) => a + w.rate, 0) / daily.length) : '—';
  };
  const siteCount = new Set(workers.map((w) => w.site)).size;

  return (
    <>
      <PageHead title="Workers" sub={role === 'Engineer' ? 'Central worker records across all your sites' : 'Workers on your assigned sites'}>
        {role === 'Engineer' && <button className="btn" onClick={() => setModal('import')}><Upload size={15} /> Import</button>}
        <button className="btn primary" onClick={() => setModal('add')}><Plus size={15} /> Add worker</button>
      </PageHead>
      {modal === 'add' && <AddWorkerModal role={role} siteOptions={siteOptions} onClose={() => setModal(null)} />}
      {modal === 'import' && <ImportWorkersModal role={role} siteOptions={siteOptions} onClose={() => setModal(null)} />}

      <div className="grid g-4">
        <Stat icon={HardHat} tint="tint-teal" label="Total workers" value={workers.length} note={`Across ${siteCount} sites`} />
        <Stat icon={Hammer} tint="tint-blue" label="Masons" value={of('Mason').length} note={`Avg ${avg(of('Mason'))} / day`} />
        <Stat icon={Wrench} tint="tint-violet" label="Helpers" value={of('Helper').length} note={`Avg ${avg(of('Helper'))} / day`} />
        <Stat icon={Zap} tint="tint-amber" label="Specialists" value={workers.length - of('Mason').length - of('Helper').length} note="Carpenter, electrician, plumber…" />
      </div>

      <div className="card mt">
        <div className="toolbar">
          {categories.map((c) => (
            <button key={c} className={`chip ${cat === c ? 'active' : ''}`} onClick={() => setCat(c)}>{c}</button>
          ))}
          <div className="mini-search">
            <Search size={14} />
            <input placeholder="Search worker" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Worker</th>
                <th>Category</th>
                <th>Current site</th>
                <th>Wage</th>
                <th className="num">Days (Dec)</th>
                <th className="num">Advance</th>
                <th className="num">Pending</th>
              </tr>
            </thead>
            <tbody>
              {list.map((w, i) => (
                <tr key={w.id}>
                  <td>
                    <div className="cell-user">
                      <Avatar name={w.name} sm color={palette[i % palette.length]} />
                      <div>
                        <div className="strong">{w.name}</div>
                        <div className="muted" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <Phone size={11} /> {w.phone} · {w.id}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td><Pill plain tint="tint-blue">{w.category}</Pill></td>
                  <td>{siteName(w.site)}</td>
                  <td>
                    <div className="strong">{formatINR(w.rate)}</div>
                    <div className="muted">{w.wageType === 'Daily' ? 'per day' : w.wageType === 'Monthly' ? 'per month' : 'contract'}</div>
                  </td>
                  <td className="num">{w.daysThisMonth}</td>
                  <td className="num">{w.advance ? formatINR(w.advance) : '—'}</td>
                  <td className="num strong" style={{ color: w.pending > 5000 ? 'var(--red)' : undefined }}>{formatINR(w.pending)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {list.length === 0 && <div className="empty-note">No workers match this filter.</div>}
        </div>
      </div>
    </>
  );
}
