import { useState } from 'react';
import { Upload, Download, Printer, FileSpreadsheet, Paperclip, RotateCcw } from 'lucide-react';
import { Modal } from './components.jsx';
import { useStore, downloadCSV, parseCSV } from './store.jsx';
import { supervisors, engineer } from './data.js';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const fmtDate = (iso) => {
  if (!iso) return '';
  const [y, m, d] = iso.split('-');
  return `${d} ${MONTHS[Number(m) - 1]} ${y}`;
};

const CATEGORIES = ['Mason', 'Helper', 'Carpenter', 'Bar Bender', 'Electrician', 'Plumber', 'Painter', 'Site Engineer'];
const WAGE_TYPES = ['Daily', 'Monthly', 'Hourly', 'Contract'];
const EXPENSE_CATS = ['Material', 'Labour', 'Equipment', 'Transport', 'Misc'];
const PAY_MODES = ['UPI', 'Cash', 'Bank Transfer', 'Cheque'];

function useForm(initial) {
  const [form, setForm] = useState(initial);
  const bind = (key) => ({ value: form[key], onChange: (e) => setForm((f) => ({ ...f, [key]: e.target.value })) });
  return [form, bind, setForm];
}

// ---------------- Add site ----------------
export function AddSiteModal({ onClose, role }) {
  const { addSite, sites } = useStore();
  const [form, bind] = useForm({
    name: '', type: 'Independent House', location: '', owner: '', supervisor: supervisors[0].name,
    start: '2026-12-15', end: '2027-09-30', budget: '',
  });
  const [error, setError] = useState('');
  const overLimit = sites.length >= 10;

  const submit = (e) => {
    e.preventDefault();
    if (!form.name || !form.location || !form.owner || !form.budget) return setError('Please fill all required fields.');
    if (Number(form.budget) <= 0) return setError('Budget must be more than zero.');
    if (form.end < form.start) return setError('End date must be after the start date.');
    addSite({ ...form, start: fmtDate(form.start), end: fmtDate(form.end) }, role);
    onClose();
  };

  return (
    <Modal
      title="Add a new site"
      sub="Creates the project with a budget split and a milestone plan you can edit later."
      onClose={onClose}
      footer={<><button className="btn" onClick={onClose}>Cancel</button><button className="btn primary" form="site-form">Create site</button></>}
    >
      <form id="site-form" className="form" onSubmit={submit}>
        <label><span className="req">Site / project name</span><input autoFocus placeholder="e.g. Rajan Residence" {...bind('name')} /></label>
        <div className="form-row">
          <label>Building type
            <select {...bind('type')}>
              {['Independent House', 'G+1 Independent House', 'Duplex Villa', 'G+2 Rental Units', 'Apartment', 'Commercial'].map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
          <label><span className="req">Location</span><input placeholder="Area, City" {...bind('location')} /></label>
        </div>
        <div className="form-row">
          <label><span className="req">House owner</span><input placeholder="Owner name" {...bind('owner')} /></label>
          <label>Supervisor
            <select {...bind('supervisor')}>{supervisors.map((s) => <option key={s.name}>{s.name}</option>)}</select>
          </label>
        </div>
        <div className="form-row">
          <label>Start date<input type="date" {...bind('start')} /></label>
          <label>Target completion<input type="date" {...bind('end')} /></label>
        </div>
        <label><span className="req">Approved budget (₹)</span><input type="number" min="0" placeholder="e.g. 3500000" {...bind('budget')} /></label>
        {overLimit && (
          <div className="note-box">You are using all 10 sites in your plan. This site will be billed at ₹79/month as an extra active site.</div>
        )}
        {error && <div className="form-error">{error}</div>}
      </form>
    </Modal>
  );
}

// ---------------- Add worker ----------------
export function AddWorkerModal({ onClose, role, siteOptions }) {
  const { addWorkers } = useStore();
  const [form, bind] = useForm({
    name: '', phone: '', category: 'Mason', site: siteOptions[0]?.id, wageType: 'Daily', rate: '',
  });
  const [error, setError] = useState('');
  const submit = (e) => {
    e.preventDefault();
    if (!form.name || !form.rate) return setError('Name and wage rate are required.');
    addWorkers([form], role);
    onClose();
  };
  return (
    <Modal
      title="Add worker"
      onClose={onClose}
      footer={<><button className="btn" onClick={onClose}>Cancel</button><button className="btn primary" form="worker-form">Add worker</button></>}
    >
      <form id="worker-form" className="form" onSubmit={submit}>
        <div className="form-row">
          <label><span className="req">Full name</span><input autoFocus {...bind('name')} /></label>
          <label>Phone<input placeholder="98xxx xxxxx" {...bind('phone')} /></label>
        </div>
        <div className="form-row">
          <label>Category<select {...bind('category')}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
          <label>Site<select {...bind('site')}>{siteOptions.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
        </div>
        <div className="form-row">
          <label>Wage type<select {...bind('wageType')}>{WAGE_TYPES.map((c) => <option key={c}>{c}</option>)}</select></label>
          <label><span className="req">Rate (₹ per {form.wageType === 'Daily' ? 'day' : form.wageType === 'Monthly' ? 'month' : form.wageType === 'Hourly' ? 'hour' : 'contract'})</span><input type="number" min="0" {...bind('rate')} /></label>
        </div>
        {error && <div className="form-error">{error}</div>}
      </form>
    </Modal>
  );
}

// ---------------- Import workers ----------------
const TEMPLATE = [
  ['Name', 'Phone', 'Category', 'Site ID', 'Wage Type', 'Rate'],
  ['Arumugam K', '98400 11111', 'Mason', 'S-101', 'Daily', '1100'],
  ['Revathi P', '98400 22222', 'Helper', 'S-102', 'Daily', '650'],
  ['Sathish V', '98400 33333', 'Carpenter', 'S-103', 'Daily', '1200'],
];

export function ImportWorkersModal({ onClose, role, siteOptions }) {
  const { addWorkers } = useStore();
  const [rows, setRows] = useState(null);
  const [fileName, setFileName] = useState('');
  const [error, setError] = useState('');
  const validIds = siteOptions.map((s) => s.id);

  const toWorkers = (objs) =>
    objs
      .map((o) => ({
        name: o.name,
        phone: o.phone,
        category: o.category || 'Helper',
        site: validIds.includes(o.siteid) ? o.siteid : validIds[0],
        wageType: WAGE_TYPES.includes(o.wagetype) ? o.wagetype : 'Daily',
        rate: Number(o.rate) || 0,
      }))
      .filter((w) => w.name);

  const onFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setError('');
    file.text().then((text) => {
      try {
        const list = toWorkers(parseCSV(text));
        if (!list.length) throw new Error('empty');
        setRows(list);
      } catch {
        setRows(null);
        setError('Could not read any workers from this file. Use the template columns.');
      }
    });
  };

  const useSample = () => {
    const [head, ...body] = TEMPLATE;
    const keys = head.map((h) => h.toLowerCase().replace(/[^a-z]/g, ''));
    setRows(toWorkers(body.map((r) => Object.fromEntries(keys.map((k, i) => [k, r[i]])))));
    setFileName('sample-workers.csv');
  };

  return (
    <Modal
      title="Import workers"
      sub="Upload a CSV (save your Excel sheet as CSV) with one worker per row."
      onClose={onClose}
      wide
      footer={<>
        <button className="btn" onClick={onClose}>Cancel</button>
        <button className="btn primary" disabled={!rows} style={!rows ? { opacity: 0.5 } : undefined}
          onClick={() => { addWorkers(rows, role); onClose(); }}>
          <Upload size={14} /> Import {rows ? rows.length : ''} workers
        </button>
      </>}
    >
      <div className="form">
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button className="btn sm" type="button" onClick={() => downloadCSV('unistrix-worker-template.csv', TEMPLATE)}>
            <Download size={13} /> Download template
          </button>
          <button className="btn sm" type="button" onClick={useSample}><FileSpreadsheet size={13} /> Use sample data</button>
        </div>
        <label className="drop">
          <Upload size={22} />
          <div style={{ marginTop: 6 }}>{fileName || 'Click to choose a .csv file'}</div>
          <input type="file" accept=".csv,text/csv" onChange={onFile} style={{ display: 'none' }} />
        </label>
        {error && <div className="form-error">{error}</div>}
        {rows && (
          <div className="card" style={{ boxShadow: 'none' }}>
            <table>
              <thead><tr><th>Name</th><th>Category</th><th>Site</th><th>Wage</th></tr></thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i}><td>{r.name}</td><td>{r.category}</td><td>{siteOptions.find((s) => s.id === r.site)?.name}</td><td>{r.wageType} · ₹{r.rate}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Modal>
  );
}

// ---------------- Record expense ----------------
export function ExpenseModal({ onClose, role, siteOptions }) {
  const { addExpense } = useStore();
  const [form, bind, setForm] = useForm({
    site: siteOptions[0]?.id, date: '2026-12-13', category: 'Material', item: '', supplier: '', amount: '', mode: 'UPI', invoice: '',
  });
  const [error, setError] = useState('');
  const submit = (e) => {
    e.preventDefault();
    if (!form.item || !form.supplier || !form.amount) return setError('Item, supplier and amount are required.');
    addExpense({ ...form, date: fmtDate(form.date) }, role);
    onClose();
  };
  return (
    <Modal
      title="Record expense / purchase"
      onClose={onClose}
      footer={<><button className="btn" onClick={onClose}>Cancel</button><button className="btn primary" form="exp-form">{role === 'Engineer' ? 'Save expense' : 'Send for approval'}</button></>}
    >
      <form id="exp-form" className="form" onSubmit={submit}>
        <div className="form-row">
          <label>Site<select {...bind('site')}>{siteOptions.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
          <label>Date<input type="date" {...bind('date')} /></label>
        </div>
        <label><span className="req">Item / description</span><input autoFocus placeholder="e.g. Cement – 50 bags" {...bind('item')} /></label>
        <div className="form-row">
          <label><span className="req">Supplier</span><input {...bind('supplier')} /></label>
          <label>Category<select {...bind('category')}>{EXPENSE_CATS.map((c) => <option key={c}>{c}</option>)}</select></label>
        </div>
        <div className="form-row">
          <label><span className="req">Amount (₹)</span><input type="number" min="0" {...bind('amount')} /></label>
          <label>Payment mode<select {...bind('mode')}>{PAY_MODES.map((c) => <option key={c}>{c}</option>)}</select></label>
        </div>
        <label className="drop" style={{ padding: 14 }}>
          <Paperclip size={16} /> {form.invoice || 'Attach invoice / bill photo (optional)'}
          <input type="file" accept="image/*,.pdf" style={{ display: 'none' }}
            onChange={(e) => setForm((f) => ({ ...f, invoice: e.target.files?.[0]?.name || '' }))} />
        </label>
        {role !== 'Engineer' && <div className="note-box info">This bill will show as Pending until {engineer.name} approves it.</div>}
        {error && <div className="form-error">{error}</div>}
      </form>
    </Modal>
  );
}

// ---------------- Print site QR ----------------
const QR = '111101111100100001101101101100100001111101111000010000101111011010010110101111001001011111101000010101111011'.slice(0, 81);

export function QrModal({ onClose, siteOptions }) {
  const [site, setSite] = useState(siteOptions[0]?.id);
  const name = siteOptions.find((s) => s.id === site)?.name;
  return (
    <Modal
      title="Site attendance QR"
      sub="Print and stick this at the site entrance. Workers scan it to check in."
      onClose={onClose}
      footer={<><button className="btn" onClick={onClose}>Close</button><button className="btn primary" onClick={() => window.print()}><Printer size={14} /> Print</button></>}
    >
      <div className="form no-print" style={{ marginBottom: 12 }}>
        <label>Site<select value={site} onChange={(e) => setSite(e.target.value)}>{siteOptions.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
      </div>
      <div style={{ textAlign: 'center', padding: '10px 0 4px' }}>
        <div style={{ fontWeight: 700, fontSize: 20 }}>{name}</div>
        <div className="muted">{site} · Scan to mark attendance</div>
        <div className="qr-big">{QR.split('').map((b, i) => <i key={i} className={b === '1' ? '' : 'o'} />)}</div>
        <div className="muted" style={{ marginTop: 10 }}>UNISTRIX Construction Management</div>
      </div>
    </Modal>
  );
}

// ---------------- Owner question ----------------
export function AskQuestionModal({ onClose }) {
  const { askQuestion } = useStore();
  const [text, setText] = useState('');
  return (
    <Modal
      title="Ask your engineer"
      sub={`Your question goes to ${engineer.name}.`}
      onClose={onClose}
      footer={<><button className="btn" onClick={onClose}>Cancel</button>
        <button className="btn primary" disabled={!text.trim()} style={!text.trim() ? { opacity: 0.5 } : undefined}
          onClick={() => { askQuestion(text.trim()); onClose(); }}>Send question</button></>}
    >
      <div className="form">
        <label>Question
          <textarea autoFocus rows={4} value={text} onChange={(e) => setText(e.target.value)}
            placeholder="e.g. Can we move the kitchen window 1 ft to the left before the lintel is cast?" />
        </label>
      </div>
    </Modal>
  );
}

// ---------------- Help ----------------
const HELP = {
  Engineer: [
    'Add a site from Sites → "Add site" (or "New site" on the dashboard).',
    'Add workers one by one, or use Workers → Import with the CSV template.',
    'Bills from supervisors wait in Approvals & Audit. Approving one adds it to the site\'s spending.',
    'Export buttons download CSV files that open in Excel.',
  ],
  Supervisor: [
    'Mark attendance on the Attendance page and press "Submit attendance".',
    'Record each purchase with "Add purchase". It stays Pending until the engineer approves.',
    'Submit the daily diary from the Today page before 7 PM.',
  ],
  'House Owner': [
    'Progress shows the current stage and timeline of your home.',
    'Photos & Updates has site photos. Use "Ask a question" to message your engineer.',
    'Download reports and drawings from Reports & Drawings.',
  ],
};

export function HelpModal({ onClose, role }) {
  const { reset } = useStore();
  return (
    <Modal
      title="How to use this demo"
      sub={`You are viewing as ${role}.`}
      onClose={onClose}
      footer={<>
        <button className="btn ghost-red" onClick={() => { if (window.confirm('Reset all demo data to the original sample data?')) { reset(); onClose(); } }}>
          <RotateCcw size={14} /> Reset demo data
        </button>
        <button className="btn primary" onClick={onClose}>Got it</button>
      </>}
    >
      <ol style={{ margin: 0, paddingLeft: 18, lineHeight: 1.7 }}>
        {HELP[role].map((h) => <li key={h}>{h}</li>)}
      </ol>
      <div className="note-box info" style={{ marginTop: 14 }}>
        Changes are saved in this browser only. "Reset demo data" brings back the original sample data.
      </div>
    </Modal>
  );
}
