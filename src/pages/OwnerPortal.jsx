import { useState } from 'react';
import {
  Check, Camera, Calendar, HardHat, IndianRupee, FileText, Download,
  Image as ImageIcon, MessageSquare, Flag, Ruler, FileSignature,
} from 'lucide-react';
import {
  sites, milestones, ownerContract, ownerUpdates, ownerPhotos, ownerDocuments,
  budgetCategories, engineer, formatINR, formatLakh,
} from '../data.js';
import { PageHead, Pill, Stat, Bar, Modal } from '../components.jsx';
import { useStore, downloadText, downloadCSV } from '../store.jsx';
import { AskQuestionModal } from '../modals.jsx';

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

function downloadDoc(d) {
  if (d.name.startsWith('Approved expense summary')) {
    downloadCSV(`${slug(d.name)}.csv`, [
      ['Category', 'Approved spend (₹)'],
      ...budgetCategories[SITE_ID].map((c) => [c.name, c.actual]),
    ]);
    return;
  }
  const lines = [
    'UNISTRIX Construction Management',
    `${d.name}`,
    `Project: ${site.name}, ${site.location}`,
    `Owner: ${site.owner} · Engineer: ${engineer.name}`,
    `Shared on: ${d.date}`,
    '',
  ];
  if (d.type === 'Report') {
    lines.push(
      `Overall progress: ${site.progress}%`,
      `Current stage: ${site.stage}`,
      '',
      'Milestones:',
      ...milestones[SITE_ID].map((m) => `  - ${m.name}: ${m.status === 'done' ? 'Completed' : m.status === 'current' ? 'In progress' : 'Planned'} (${m.date})`),
      '',
      'Recent updates:',
      ...ownerUpdates.map((u) => `  - ${u.date}: ${u.title}`)
    );
  } else {
    lines.push(`This is a demo placeholder for the ${d.type.toLowerCase()} file (${d.size}).`, 'In the real product the original PDF/DWG uploaded by the engineer or architect downloads here.');
  }
  downloadText(`${slug(d.name)}.txt`, lines.join('\n'));
}

const SITE_ID = 'S-101';
const site = sites.find((s) => s.id === SITE_ID);
const paid = ownerContract.payments.filter((p) => p.status === 'Paid').reduce((a, p) => a + p.amount, 0);
const due = ownerContract.payments.find((p) => p.status === 'Due');

const payTint = { Paid: 'tint-green', Due: 'tint-amber', Upcoming: 'tint-blue' };

function Ring({ value }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <svg width="132" height="132" viewBox="0 0 132 132" style={{ flexShrink: 0 }}>
      <circle cx="66" cy="66" r={r} fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="12" />
      <circle
        cx="66" cy="66" r={r} fill="none" stroke="#fff" strokeWidth="12" strokeLinecap="round"
        strokeDasharray={`${(value / 100) * c} ${c}`} transform="rotate(-90 66 66)"
      />
      <text x="66" y="66" textAnchor="middle" fontSize="28" fontWeight="700" fill="#fff">{value}%</text>
      <text x="66" y="86" textAnchor="middle" fontSize="11" fill="rgba(255,255,255,0.8)">complete</text>
    </svg>
  );
}

export function OwnerOverview({ goTo }) {
  return (
    <>
      <div className="hero">
        <Ring value={site.progress} />
        <div>
          <h2>{site.name}</h2>
          <p>{site.type} · {site.location}</p>
          <div className="hero-stats">
            <div><div className="k">Current stage</div><div className="v">{site.stage}</div></div>
            <div><div className="k">Started</div><div className="v">{site.start}</div></div>
            <div><div className="k">Expected handover</div><div className="v">{site.end}</div></div>
            <div><div className="k">Site supervisor</div><div className="v">{site.supervisor}</div></div>
          </div>
        </div>
      </div>

      <div className="grid g-3 mt">
        <Stat icon={Flag} tint="tint-teal" label="Milestones done" value="4 of 7" note="Next: first floor roof slab" />
        <Stat icon={IndianRupee} tint="tint-green" label="You've paid" value={formatLakh(paid)} note={`of ${formatLakh(ownerContract.value)} contract`} />
        <Stat icon={Calendar} tint="tint-amber" label="Next payment" value={formatLakh(due.amount)} note={`${due.stage} · due ${due.date}`} />
      </div>

      <div className="grid g-main mt">
        <div className="card">
          <div className="card-head">
            <h3>Latest updates from site</h3>
            <button className="link" onClick={() => goTo('photos')}>All updates & photos</button>
          </div>
          <div style={{ marginTop: 8 }}>
            {ownerUpdates.slice(0, 3).map((u) => (
              <div className="update" key={u.date}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <strong>{u.title}</strong>
                  {u.milestone && <Pill tint="tint-green">Milestone</Pill>}
                </div>
                <div style={{ color: 'var(--ink-2)', fontSize: 13 }}>{u.text}</div>
                <div className="li-sub" style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6 }}>
                  {u.date} · <Camera size={12} /> {u.photos} photos
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-head"><h3>Construction stages</h3></div>
          <div className="timeline" style={{ marginTop: 12 }}>
            {milestones[SITE_ID].map((m) => (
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
      </div>
    </>
  );
}

export function OwnerPhotos() {
  const { ownerQuestions } = useStore();
  const [selected, setSelected] = useState(null);
  const [asking, setAsking] = useState(false);
  const photo = selected != null ? ownerPhotos[selected] : null;
  return (
    <>
      <PageHead title="Photos & Updates" sub={`Shared by ${engineer.name} and ${site.supervisor}`}>
        <button className="btn primary" onClick={() => setAsking(true)}><MessageSquare size={15} /> Ask a question</button>
      </PageHead>
      {asking && <AskQuestionModal onClose={() => setAsking(false)} />}
      {photo && (
        <Modal title={photo.caption} sub={`${photo.date} 2026 · Lakshmi Residence`} onClose={() => setSelected(null)} wide
          footer={<>
            <button className="btn" disabled={selected === 0} onClick={() => setSelected((i) => i - 1)}>← Previous</button>
            <button className="btn" disabled={selected === ownerPhotos.length - 1} onClick={() => setSelected((i) => i + 1)}>Next →</button>
          </>}>
          <div className="photo" style={{ background: `linear-gradient(135deg, ${photo.tone[0]}, ${photo.tone[1]})`, aspectRatio: '16 / 9' }}>
            <HardHat size={120} style={{ position: 'absolute', top: '25%', left: '50%', transform: 'translateX(-50%)', opacity: 0.22 }} />
            <div className="cap">Placeholder image — the real site photo will appear here.</div>
          </div>
        </Modal>
      )}

      {ownerQuestions.length > 0 && (
        <div className="card" style={{ marginBottom: 18 }}>
          <div className="card-head"><h3>Your questions</h3><span className="sub">Your engineer replies by phone or here</span></div>
          <div style={{ marginTop: 8 }}>
            {ownerQuestions.map((q, i) => (
              <div className="list-item" key={i}>
                <div className="li-icon tint-amber"><MessageSquare size={16} /></div>
                <div style={{ flex: 1 }}>
                  <div className="li-title">{q.text}</div>
                  <div className="li-sub">{q.time}</div>
                </div>
                <Pill tint="tint-blue">{q.status}</Pill>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="photo-grid">
        {ownerPhotos.map((p, i) => (
          <div
            key={i}
            className="photo"
            style={{ background: `linear-gradient(135deg, ${p.tone[0]}, ${p.tone[1]})`, cursor: 'pointer' }}
            onClick={() => setSelected(i)}
          >
            <HardHat size={64} style={{ position: 'absolute', top: '22%', left: '50%', transform: 'translateX(-50%)', opacity: 0.22 }} />
            <div className="cap">{p.caption}<span>{p.date} · Lakshmi Residence</span></div>
          </div>
        ))}
      </div>
      <div className="muted" style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
        <ImageIcon size={13} /> Photo placeholders for the demo. Real site photos appear here once the supervisor uploads them.
      </div>

      <div className="card mt">
        <div className="card-head"><h3>All updates</h3><span className="sub">Newest first</span></div>
        <div style={{ marginTop: 8 }}>
          {ownerUpdates.map((u) => (
            <div className="update" key={u.date}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <strong>{u.title}</strong>
                {u.milestone && <Pill tint="tint-green">Milestone</Pill>}
              </div>
              <div style={{ color: 'var(--ink-2)', fontSize: 13 }}>{u.text}</div>
              <div className="li-sub" style={{ marginTop: 6 }}>{u.date} · {u.photos} photos</div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

export function OwnerPayments() {
  const cats = budgetCategories[SITE_ID].filter((c) => c.actual > 0);
  const spent = cats.reduce((a, c) => a + c.actual, 0);
  return (
    <>
      <PageHead title="Payments & Expenses" sub="Your payment schedule and the expenses your engineer has approved" />

      <div className="grid g-3">
        <Stat icon={FileSignature} tint="tint-blue" label="Contract value" value={formatLakh(ownerContract.value)} note="As per agreement, 04 Jun 2026" />
        <Stat icon={Check} tint="tint-green" label="Paid so far" value={formatLakh(paid)} note={`${Math.round((paid / ownerContract.value) * 100)}% of contract`} />
        <Stat icon={Calendar} tint="tint-amber" label="Due now" value={formatINR(due.amount)} note={`${due.stage} · ${due.date}`} />
      </div>

      <div className="grid g-main mt">
        <div className="card">
          <div className="card-head"><h3>Stage-wise payment schedule</h3></div>
          <div className="table-wrap" style={{ marginTop: 12 }}>
            <table>
              <thead><tr><th>Stage</th><th>Date</th><th className="num">Amount</th><th>Status</th></tr></thead>
              <tbody>
                {ownerContract.payments.map((p) => (
                  <tr key={p.stage}>
                    <td className="strong">{p.stage}</td>
                    <td className="muted">{p.date}</td>
                    <td className="num">{formatINR(p.amount)}</td>
                    <td><Pill tint={payTint[p.status]}>{p.status}</Pill></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card card-pad">
          <h3 style={{ margin: '0 0 4px', fontSize: 15 }}>Approved expenses</h3>
          <div className="muted" style={{ marginBottom: 14 }}>Where the money has gone so far · {formatLakh(spent)}</div>
          {cats.map((c) => (
            <div key={c.name} style={{ marginBottom: 12 }}>
              <div className="row-between"><span>{c.name}</span><span className="strong">{formatINR(c.actual)}</span></div>
              <Bar value={(c.actual / spent) * 100} thin color="#d97706" />
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

const docIcon = { Report: [FileText, 'tint-teal'], Drawing: [Ruler, 'tint-blue'], Contract: [FileSignature, 'tint-violet'] };

export function OwnerDocuments() {
  return (
    <>
      <PageHead title="Reports & Drawings" sub="Documents shared with you for Lakshmi Residence" />
      <div className="card">
        {ownerDocuments.map((d) => {
          const [Icon, tint] = docIcon[d.type];
          return (
            <div className="list-item" key={d.name} style={{ alignItems: 'center' }}>
              <div className={`li-icon ${tint}`}><Icon size={16} /></div>
              <div style={{ flex: 1 }}>
                <div className="li-title">{d.name}</div>
                <div className="li-sub">{d.type} · {d.size} · shared {d.date}</div>
              </div>
              <button className="btn sm" onClick={() => downloadDoc(d)}><Download size={13} /> Download</button>
            </div>
          );
        })}
      </div>
    </>
  );
}
