import { Wallet, HandCoins, Clock4, CheckCircle2, Download, Send } from 'lucide-react';
import { formatINR, inScope } from '../data.js';
import { useStore, downloadCSV } from '../store.jsx';
import { PageHead, Stat, Avatar, Pill } from '../components.jsx';

export default function Wages({ siteIds, role }) {
  const { workers: allWorkers, wagePaid, markPaid, siteName } = useStore();
  const workers = allWorkers.filter((w) => inScope(siteIds, w.site));
  const paidIds = workers.filter((w) => wagePaid[w.id]).map((w) => w.id);

  const earned = (w) =>
    w.wageType === 'Daily' ? w.rate * w.daysThisMonth : w.wageType === 'Monthly' ? w.rate : w.paid + w.pending + w.advance;
  const totalPending = workers.filter((w) => !paidIds.includes(w.id)).reduce((a, w) => a + w.pending, 0);
  const totalAdvance = workers.reduce((a, w) => a + w.advance, 0);
  const totalPaid = workers.reduce((a, w) => a + w.paid, 0) + workers.filter((w) => paidIds.includes(w.id)).reduce((a, w) => a + w.pending, 0);
  const unpaid = workers.filter((w) => !paidIds.includes(w.id) && w.pending > 0);

  const exportSheet = () =>
    downloadCSV('unistrix-wage-sheet-07-13-Dec-2026.csv', [
      ['Worker ID', 'Name', 'Category', 'Site', 'Wage type', 'Rate (₹)', 'Days', 'Earned (₹)', 'Advance (₹)', 'Paid (₹)', 'Pending (₹)'],
      ...workers.map((w) => {
        const isPaid = paidIds.includes(w.id);
        return [w.id, w.name, w.category, siteName(w.site), w.wageType, w.rate, w.daysThisMonth, earned(w), w.advance, w.paid + (isPaid ? w.pending : 0), isPaid ? 0 : w.pending];
      }),
    ]);

  return (
    <>
      <PageHead title="Wage Management" sub="Week of 07 – 13 Dec 2026 · daily, monthly & contract wages">
        <button className="btn" onClick={exportSheet}><Download size={15} /> Wage sheet (Excel)</button>
        <button
          className="btn primary"
          disabled={!unpaid.length}
          style={!unpaid.length ? { opacity: 0.5 } : undefined}
          onClick={() => {
            if (window.confirm(`Mark ${unpaid.length} workers as paid, total ${formatINR(totalPending)}?`)) markPaid(unpaid.map((w) => w.id), role);
          }}
        >
          <Send size={15} /> Pay all pending
        </button>
      </PageHead>

      <div className="grid g-4">
        <Stat icon={Wallet} tint="tint-teal" label="Paid this month" value={formatINR(totalPaid)} note="Cash + UPI + bank" />
        <Stat icon={Clock4} tint="tint-red" label="Pending balance" value={formatINR(totalPending)} note="Due Saturday" />
        <Stat icon={HandCoins} tint="tint-amber" label="Advances given" value={formatINR(totalAdvance)} note="Adjusted against wages" />
        <Stat icon={CheckCircle2} tint="tint-green" label="Workers settled" value={`${paidIds.length} / ${workers.length}`} note="This week" />
      </div>

      <div className="card mt">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Worker</th>
                <th>Site</th>
                <th>Wage type</th>
                <th className="num">Days</th>
                <th className="num">Earned</th>
                <th className="num">Advance</th>
                <th className="num">Paid</th>
                <th className="num">Pending</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {workers.map((w) => {
                const isPaid = paidIds.includes(w.id);
                return (
                  <tr key={w.id}>
                    <td>
                      <div className="cell-user">
                        <Avatar name={w.name} sm />
                        <div><div className="strong">{w.name}</div><div className="muted">{w.category}</div></div>
                      </div>
                    </td>
                    <td className="muted">{siteName(w.site)}</td>
                    <td><Pill plain tint={w.wageType === 'Daily' ? 'tint-teal' : w.wageType === 'Monthly' ? 'tint-blue' : 'tint-violet'}>{w.wageType} · {formatINR(w.rate)}</Pill></td>
                    <td className="num">{w.daysThisMonth}</td>
                    <td className="num">{formatINR(earned(w))}</td>
                    <td className="num">{w.advance ? `– ${formatINR(w.advance)}` : '—'}</td>
                    <td className="num">{formatINR(w.paid + (isPaid ? w.pending : 0))}</td>
                    <td className="num strong" style={{ color: isPaid ? 'var(--green)' : 'var(--red)' }}>
                      {isPaid ? '₹0' : formatINR(w.pending)}
                    </td>
                    <td>
                      {isPaid ? (
                        <Pill tint="tint-green">Paid</Pill>
                      ) : (
                        <button className="btn sm" disabled={!w.pending} onClick={() => markPaid([w.id], role)}>Mark paid</button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
