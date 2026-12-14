import { X } from 'lucide-react';
import { createPortal } from 'react-dom';

export function Modal({ title, sub, onClose, children, footer, wide }) {
  return createPortal(
    <div className="modal-overlay no-print-bg" onMouseDown={onClose}>
      <div className={`modal ${wide ? 'wide' : ''}`} onMouseDown={(e) => e.stopPropagation()}>
        <div className="modal-head no-print">
          <div>
            <h3>{title}</h3>
            {sub && <div className="muted" style={{ marginTop: 3 }}>{sub}</div>}
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot no-print">{footer}</div>}
      </div>
    </div>,
    document.body
  );
}

export const statusTint = {
  'On Track': 'tint-green',
  'Over Budget': 'tint-red',
  Delayed: 'tint-amber',
  Approved: 'tint-green',
  Pending: 'tint-amber',
  Rejected: 'tint-red',
  Present: 'tint-green',
  'Half Day': 'tint-amber',
  Absent: 'tint-red',
};

export function Pill({ children, tint, plain }) {
  return (
    <span className={`pill ${tint ?? statusTint[children] ?? 'tint-blue'} ${plain ? 'plain' : ''}`}>
      {children}
    </span>
  );
}

export function Stat({ icon: Icon, tint, label, value, note }) {
  return (
    <div className="card stat">
      <div className={`stat-icon ${tint}`}>
        <Icon size={20} />
      </div>
      <div>
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
        <div className="stat-note">{note}</div>
      </div>
    </div>
  );
}

export function Bar({ value, color = 'var(--teal)', thin }) {
  return (
    <div className={`bar ${thin ? 'thin' : ''}`}>
      <span style={{ width: `${Math.min(value, 100)}%`, background: color }} />
    </div>
  );
}

export function PageHead({ title, sub, children }) {
  return (
    <div className="page-head">
      <div>
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
      </div>
      <div className="actions">{children}</div>
    </div>
  );
}

export function Avatar({ name, sm, color }) {
  const initials = name
    .replace(/^(Er\.|Mr\.|Mrs\.|Dr\.)\s*/, '')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('');
  return (
    <div className={`avatar ${sm ? 'sm' : ''}`} style={color ? { background: color } : undefined}>
      {initials}
    </div>
  );
}

export function Drawer({ onClose, title, sub, children }) {
  return (
    <div className="overlay" onClick={onClose}>
      <div className="drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-head">
          <div>{title}{sub}</div>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <div className="drawer-body">{children}</div>
      </div>
    </div>
  );
}
