import { useEffect, useRef, useState } from 'react';
import {
  LayoutDashboard, Building2, HardHat, CalendarCheck, Wallet, Receipt,
  PieChart, ShieldCheck, Search, Bell, HelpCircle, Hammer, Home, Images,
  IndianRupee, FileText, Phone, Lock, History,
} from 'lucide-react';
import { engineer, roles, ownerDocuments, ownerUpdates } from './data.js';
import { useStore } from './store.jsx';
import { Avatar } from './components.jsx';
import { HelpModal } from './modals.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Sites from './pages/Sites.jsx';
import Workers from './pages/Workers.jsx';
import Attendance from './pages/Attendance.jsx';
import Wages from './pages/Wages.jsx';
import Expenses from './pages/Expenses.jsx';
import Budgets from './pages/Budgets.jsx';
import Approvals from './pages/Approvals.jsx';
import SupervisorHome from './pages/SupervisorHome.jsx';
import { OwnerOverview, OwnerPhotos, OwnerPayments, OwnerDocuments } from './pages/OwnerPortal.jsx';

const NAV = {
  Engineer: [
    { section: 'Overview' },
    { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, page: Dashboard },
    { key: 'sites', label: 'Sites', icon: Building2, page: Sites },
    { section: 'Workforce' },
    { key: 'workers', label: 'Workers', icon: HardHat, page: Workers },
    { key: 'attendance', label: 'Attendance', icon: CalendarCheck, page: Attendance },
    { key: 'wages', label: 'Wages', icon: Wallet, page: Wages },
    { section: 'Finance' },
    { key: 'expenses', label: 'Expenses & Purchases', icon: Receipt, page: Expenses },
    { key: 'budgets', label: 'Budgets', icon: PieChart, page: Budgets },
    { key: 'approvals', label: 'Approvals & Audit', icon: ShieldCheck, page: Approvals, badge: true },
  ],
  Supervisor: [
    { section: 'My work' },
    { key: 'home', label: 'Today', icon: LayoutDashboard, page: SupervisorHome },
    { key: 'sites', label: 'My Sites', icon: Building2, page: Sites },
    { section: 'Workforce' },
    { key: 'attendance', label: 'Attendance', icon: CalendarCheck, page: Attendance },
    { key: 'workers', label: 'Workers', icon: HardHat, page: Workers },
    { key: 'wages', label: 'Wages', icon: Wallet, page: Wages },
    { section: 'Site spending' },
    { key: 'expenses', label: 'Purchases & Expenses', icon: Receipt, page: Expenses },
  ],
  'House Owner': [
    { section: 'My home' },
    { key: 'overview', label: 'Progress', icon: Home, page: OwnerOverview },
    { key: 'photos', label: 'Photos & Updates', icon: Images, page: OwnerPhotos },
    { key: 'payments', label: 'Payments & Expenses', icon: IndianRupee, page: OwnerPayments },
    { key: 'documents', label: 'Reports & Drawings', icon: FileText, page: OwnerDocuments },
  ],
};

const firstPage = (role) => NAV[role].find((n) => n.key).key;

// Close a popover when clicking outside it
function useOutside(onOutside) {
  const ref = useRef(null);
  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) onOutside(); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [onOutside]);
  return ref;
}

export default function App() {
  const { sites, approvals } = useStore();
  const [role, setRole] = useState('Engineer');
  const [page, setPage] = useState('dashboard');
  const [help, setHelp] = useState(false);

  const nav = NAV[role];
  const current = nav.find((n) => n.key === page) ?? nav.find((n) => n.key);
  const Page = current.page;
  const { user } = roles[role];
  // Supervisor sees every site where they are the assigned supervisor (new ones too)
  const siteIds =
    role === 'Supervisor' ? sites.filter((s) => s.supervisor === user.name).map((s) => s.id)
      : roles[role].siteIds;
  const pendingCount = approvals.filter((a) => a.status === 'Pending').length;

  const switchRole = (r) => {
    setRole(r);
    setPage(firstPage(r));
  };

  // Pages only know about keys that exist for this role
  const goTo = (key) => setPage(nav.some((n) => n.key === key) ? key : firstPage(role));

  return (
    <div className="app">
      <aside className={`sidebar ${role === 'House Owner' ? 'owner' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><Hammer size={19} /></div>
          <div>
            <div className="brand-name">UNISTRIX</div>
            <div className="brand-sub">
              {role === 'House Owner' ? 'Owner Portal' : role === 'Supervisor' ? 'Supervisor App' : 'Construction Management'}
            </div>
          </div>
        </div>

        <nav>
          {nav.map((n, i) =>
            n.section ? (
              <div key={i} className="nav-label">{n.section}</div>
            ) : (
              <button
                key={n.key}
                className={`nav-item ${current.key === n.key ? 'active' : ''}`}
                onClick={() => setPage(n.key)}
              >
                <n.icon size={17} />
                {n.label}
                {n.badge && pendingCount ? <span className="badge-count">{pendingCount}</span> : null}
              </button>
            )
          )}
        </nav>

        <SidebarFoot role={role} siteCount={sites.length} />
      </aside>

      <div className="main">
        <header className="topbar">
          <GlobalSearch role={role} siteIds={siteIds} goTo={goTo} />
          <div className="topbar-right">
            <label className="role-switch" title="Demo: view the app as another role">
              <span>View as</span>
              <select className="role-select" value={role} onChange={(e) => switchRole(e.target.value)}>
                {Object.keys(roles).map((r) => <option key={r}>{r}</option>)}
                <option disabled>Architect (coming soon)</option>
              </select>
            </label>
            <button className="icon-btn" aria-label="Help" onClick={() => setHelp(true)}><HelpCircle size={18} /></button>
            <Notifications role={role} goTo={goTo} />
            <div className="user">
              <Avatar name={user.name} color={role === 'Engineer' ? undefined : role === 'Supervisor' ? '#2563eb' : '#d97706'} />
              <div>
                <div className="user-name">{user.name}</div>
                <div className="user-sub">{user.sub}</div>
              </div>
            </div>
          </div>
        </header>

        {role !== 'Engineer' && (
          <div className={`role-banner ${role === 'Supervisor' ? 'sup' : 'own'}`}>
            <Lock size={14} />
            {role === 'Supervisor'
              ? <>Supervisor view: you see only your {siteIds.length} assigned sites. Budgets and approvals are managed by {engineer.name}.</>
              : <>Owner view: you see the progress, photos and approved expenses that {engineer.name} has shared with you.</>}
          </div>
        )}

        <main className="content" key={role}>
          <Page goTo={goTo} role={role} siteIds={siteIds} />
        </main>
      </div>

      {help && <HelpModal role={role} onClose={() => setHelp(false)} />}
    </div>
  );
}

function GlobalSearch({ role, siteIds, goTo }) {
  const { sites, workers, expenses, siteName } = useStore();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const ref = useOutside(() => setOpen(false));
  const term = q.trim().toLowerCase();
  const inScope = (id) => !siteIds || siteIds.includes(id);

  let results = [];
  if (term.length >= 2) {
    if (role === 'House Owner') {
      results = [
        ...ownerDocuments.filter((d) => d.name.toLowerCase().includes(term)).map((d) => ({ label: d.name, tag: d.type, page: 'documents' })),
        ...ownerUpdates.filter((u) => (u.title + u.text).toLowerCase().includes(term)).map((u) => ({ label: u.title, tag: 'Update', page: 'photos' })),
      ];
    } else {
      results = [
        ...sites.filter((s) => inScope(s.id) && (s.name + s.location + s.owner).toLowerCase().includes(term))
          .map((s) => ({ label: s.name, sub: s.location, tag: 'Site', page: 'sites' })),
        ...workers.filter((w) => inScope(w.site) && (w.name + w.category + w.id).toLowerCase().includes(term))
          .map((w) => ({ label: w.name, sub: `${w.category} · ${siteName(w.site)}`, tag: 'Worker', page: 'workers' })),
        ...expenses.filter((e) => inScope(e.site) && (e.item + e.supplier + e.id).toLowerCase().includes(term))
          .map((e) => ({ label: e.item, sub: `${e.supplier} · ₹${e.amount.toLocaleString('en-IN')}`, tag: 'Expense', page: 'expenses' })),
      ];
    }
  }

  return (
    <div className="pop-wrap" ref={ref}>
      <div className="search">
        <Search size={16} />
        <input
          value={q}
          onChange={(e) => { setQ(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false); }}
          placeholder={role === 'House Owner' ? 'Search updates, documents…' : 'Search sites, workers, bills…'}
        />
      </div>
      {open && term.length >= 2 && (
        <div className="popover left">
          <div className="popover-head">{results.length ? `${results.length} results` : 'No results'}</div>
          {results.slice(0, 8).map((r, i) => (
            <button key={i} className="result" onClick={() => { goTo(r.page); setOpen(false); setQ(''); }}>
              <div>
                <div className="strong">{r.label}</div>
                {r.sub && <div className="muted">{r.sub}</div>}
              </div>
              <span className="tag">{r.tag}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Notifications({ role, goTo }) {
  const { auditTrail, approvals } = useStore();
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState(0);
  const ref = useOutside(() => setOpen(false));

  const items =
    role === 'House Owner'
      ? ownerUpdates.map((u) => ({ title: u.title, sub: u.date, page: 'photos' }))
      : role === 'Supervisor'
        ? approvals.filter((a) => a.by === roles.Supervisor.user.name)
          .map((a) => ({ title: `${a.type}: ${a.status}`, sub: a.detail, page: 'home' }))
        : auditTrail.map((a) => ({ title: `${a.user} · ${a.action}`, sub: `${a.note} · ${a.time}`, page: 'approvals' }));
  const unread = Math.max(items.length - seen, 0) > 0 && seen < items.length;

  return (
    <div className="pop-wrap" ref={ref}>
      <button className="icon-btn" aria-label="Notifications" onClick={() => { setOpen((o) => !o); setSeen(items.length); }}>
        <Bell size={18} />{unread && <span className="dot" />}
      </button>
      {open && (
        <div className="popover">
          <div className="popover-head">Notifications</div>
          {items.slice(0, 6).map((n, i) => (
            <button key={i} className="result" onClick={() => { goTo(n.page); setOpen(false); }}>
              <History size={15} color="var(--ink-3)" style={{ flexShrink: 0 }} />
              <div>
                <div className="strong" style={{ fontSize: 12.5 }}>{n.title}</div>
                <div className="muted" style={{ fontSize: 12 }}>{n.sub}</div>
              </div>
            </button>
          ))}
          {items.length === 0 && <div className="empty-note">Nothing new.</div>}
        </div>
      )}
    </div>
  );
}

function SidebarFoot({ role, siteCount }) {
  if (role === 'Supervisor') {
    return (
      <div className="sidebar-foot">
        <strong>Your permissions</strong>
        {roles.Supervisor.permissions.join(' · ')}
        <div style={{ marginTop: 8 }}>Edits and deletions go to the engineer for approval.</div>
      </div>
    );
  }
  if (role === 'House Owner') {
    return (
      <div className="sidebar-foot">
        <strong>Your engineer</strong>
        {engineer.name}
        <a href="tel:+919843055001" style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6, color: 'inherit' }}>
          <Phone size={12} /> 98430 55001
        </a>
      </div>
    );
  }
  const extra = Math.max(siteCount - 10, 0);
  return (
    <div className="sidebar-foot">
      <strong>{engineer.plan}</strong>
      {Math.min(siteCount, 10)} of 10 active sites used{extra ? ` + ${extra} extra` : ''}
      <div className="meter"><span style={{ width: `${Math.min(siteCount * 10, 100)}%` }} /></div>
      {extra ? `Extra sites: ₹${extra * 79}/month` : 'Renews 05 Jan 2027'}
    </div>
  );
}
