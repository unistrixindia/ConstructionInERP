import { useState } from 'react';
import { Plus, MapPin, Users, Calendar, User, Check, Archive, ArrowLeft } from 'lucide-react';
import { formatLakh, formatINR, inScope } from '../data.js';
import { useStore } from '../store.jsx';
import { Pill, Bar, PageHead, Drawer } from '../components.jsx';
import { AddSiteModal } from '../modals.jsx';

const FILTERS = ['All', 'On Track', 'Over Budget', 'Delayed'];

const ARCHIVED = [
  { id: 'S-091', name: 'Vasantham House', location: 'Thudiyalur, Coimbatore', owner: 'Mr. Ravi Shankar', budget: 3100000, spent: 3240000, end: 'Completed 14 Aug 2026' },
  { id: 'S-087', name: 'Kumaran Complex', location: 'RS Puram, Coimbatore', owner: 'Kumaran Textiles', budget: 9800000, spent: 9420000, end: 'Completed 02 Mar 2026' },
];

export default function Sites({ siteIds, role }) {
  const { sites } = useStore();
  const [filter, setFilter] = useState('All');
  const [open, setOpen] = useState(null);
  const [adding, setAdding] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const isEngineer = role === 'Engineer';
  const mine = sites.filter((s) => inScope(siteIds, s.id));
  const list = filter === 'All' ? mine : mine.filter((s) => s.status === filter);

  if (showArchived) {
    return (
      <>
        <PageHead title="Archived sites" sub="Completed projects. They don't use any of your 10 active-site slots.">
          <button className="btn" onClick={() => setShowArchived(false)}><ArrowLeft size={15} /> Back to active sites</button>
        </PageHead>
        <div className="grid g-3">
          {ARCHIVED.map((s) => (
            <div key={s.id} className="card card-pad archived">
              <div className="site-top">
                <div>
                  <div className="site-title">{s.name}</div>
                  <div className="site-meta"><MapPin size={13} /> {s.location}</div>
                </div>
                <Pill tint="tint-blue" plain>Archived</Pill>
              </div>
              <div className="kv">
                <div><div className="k">Owner</div><div className="v">{s.owner}</div></div>
                <div><div className="k">Status</div><div className="v">{s.end}</div></div>
                <div><div className="k">Budget</div><div className="v">{formatLakh(s.budget)}</div></div>
                <div><div className="k">Final cost</div><div className="v">{formatLakh(s.spent)}</div></div>
              </div>
            </div>
          ))}
        </div>
      </>
    );
  }

  return (
    <>
      <PageHead
        title={isEngineer ? 'Sites' : 'My Sites'}
        sub={isEngineer ? `${sites.length} active projects · click a site for details` : `${mine.length} sites assigned to you · click a site for details`}
      >
        {isEngineer && <button className="btn" onClick={() => setShowArchived(true)}><Archive size={15} /> Archived ({ARCHIVED.length})</button>}
        {isEngineer && <button className="btn primary" onClick={() => setAdding(true)}><Plus size={15} /> Add site</button>}
      </PageHead>
      {adding && <AddSiteModal role={role} onClose={() => setAdding(false)} />}

      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {FILTERS.map((f) => (
          <button key={f} className={`chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
            {f}
          </button>
        ))}
      </div>

      <div className="grid g-3">
        {list.map((s) => {
          const used = Math.round((s.spent / s.budget) * 100);
          return (
            <div key={s.id} className="card site-card" onClick={() => setOpen(s)}>
              <div className="site-banner" style={{ background: s.color }} />
              <div className="site-body">
                <div className="site-top">
                  <div>
                    <div className="site-title">{s.name}</div>
                    <div className="site-meta"><MapPin size={13} /> {s.location}</div>
                  </div>
                  <Pill>{s.status}</Pill>
                </div>

                <div className="kv">
                  <div><div className="k">Type</div><div className="v">{s.type}</div></div>
                  <div><div className="k">Supervisor</div><div className="v">{s.supervisor}</div></div>
                  <div><div className="k">Owner</div><div className="v">{s.owner}</div></div>
                  <div><div className="k">Workers today</div><div className="v">{s.workersToday}</div></div>
                </div>

                <div className="row-between"><span className="muted">Progress · {s.stage}</span><strong>{s.progress}%</strong></div>
                <Bar value={s.progress} color={s.color} />

                {isEngineer && (
                  <>
                    <div className="row-between" style={{ marginTop: 12 }}>
                      <span className="muted">Budget {formatLakh(s.spent)} / {formatLakh(s.budget)}</span>
                      <strong className={used > 90 ? 'down' : ''}>{used}%</strong>
                    </div>
                    <Bar value={used} thin color={used > 90 ? 'var(--red)' : 'var(--violet)'} />
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {open && <SiteDrawer site={open} showBudget={isEngineer} onClose={() => setOpen(null)} />}
    </>
  );
}

const GENERIC_MILESTONES = [
  { name: 'Foundation & footing', date: 'Completed', status: 'done' },
  { name: 'Structure & slabs', date: 'In progress', status: 'current' },
  { name: 'Finishing & handover', date: 'Planned', status: 'upcoming' },
];

function SiteDrawer({ site, onClose, showBudget }) {
  const { milestones, budgetCategories, diary } = useStore();
  const ms = milestones[site.id] ?? GENERIC_MILESTONES;
  const cats = budgetCategories[site.id] ?? [];
  const entries = diary.filter((d) => d.site === site.id);

  return (
    <Drawer
      onClose={onClose}
      title={<div style={{ fontSize: 18, fontWeight: 700 }}>{site.name}</div>}
      sub={<div className="muted" style={{ marginTop: 4 }}>{site.id} · {site.type} · {site.location}</div>}
    >
      <div className="grid g-3" style={{ gap: 12 }}>
        <div className="card card-pad"><div className="muted"><Calendar size={12} /> Timeline</div><div className="strong" style={{ marginTop: 4 }}>{site.start} → {site.end}</div></div>
        <div className="card card-pad"><div className="muted"><User size={12} /> Owner</div><div className="strong" style={{ marginTop: 4 }}>{site.owner}</div></div>
        <div className="card card-pad"><div className="muted"><Users size={12} /> Workers today</div><div className="strong" style={{ marginTop: 4 }}>{site.workersToday} on site</div></div>
      </div>

      <div className="card">
        <div className="card-head"><h3>Milestones</h3><Pill>{site.status}</Pill></div>
        <div className="timeline" style={{ marginTop: 12 }}>
          {ms.map((m) => (
            <div className="tl-item" key={m.name}>
              <div className={`tl-dot ${m.status}`}>{m.status === 'done' && <Check size={13} />}</div>
              <div>
                <div className="strong" style={{ fontSize: 13 }}>{m.name}</div>
                <div className="muted">{m.status === 'done' ? 'Completed' : m.status === 'current' ? 'In progress · target' : 'Planned'} {m.date}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {showBudget && <div className="card card-pad">
        <h3 style={{ margin: '0 0 10px', fontSize: 15 }}>Budget by category</h3>
        {cats.map((c) => (
          <div key={c.name} style={{ marginBottom: 10 }}>
            <div className="row-between">
              <span>{c.name}</span>
              <span className={c.actual > c.estimate ? 'down' : 'muted'}>
                {formatINR(c.actual)} / {formatINR(c.estimate)}
              </span>
            </div>
            <Bar value={(c.actual / c.estimate) * 100} thin color={c.actual > c.estimate ? 'var(--red)' : 'var(--teal)'} />
          </div>
        ))}
      </div>}

      <div className="card">
        <div className="card-head"><h3>Daily site diary</h3><span className="sub">by {site.supervisor}</span></div>
        {entries.length === 0 && <div className="empty-note">No diary entries yet. The supervisor adds one each day.</div>}
        {entries.map((d, i) => (
          <div key={i} className="card-pad" style={{ borderTop: '1px solid #f0f3f5', marginTop: 10 }}>
            <div className="strong" style={{ marginBottom: 8 }}>{d.date}</div>
            <div className="diary-grid">
              <div className="k">Work done</div><div>{d.work}</div>
              <div className="k">Labour</div><div>{d.labour}</div>
              <div className="k">Materials</div><div>{d.materials}</div>
              <div className="k">Delays</div><div>{d.delay}</div>
              <div className="k">Next day</div><div>{d.next}</div>
            </div>
          </div>
        ))}
      </div>
    </Drawer>
  );
}
