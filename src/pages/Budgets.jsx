import { useState } from 'react';
import { AlertTriangle, TrendingUp, Target, Download } from 'lucide-react';
import { formatINR, formatLakh } from '../data.js';
import { useStore, downloadCSV } from '../store.jsx';
import { PageHead, Stat, Pill } from '../components.jsx';

export default function Budgets() {
  const { sites, budgetCategories } = useStore();
  const withCats = sites.filter((s) => budgetCategories[s.id]);
  const [siteId, setSiteId] = useState('S-103');
  const site = sites.find((s) => s.id === siteId) ?? withCats[0];
  const cats = budgetCategories[site.id];
  const est = cats.reduce((a, c) => a + c.estimate, 0);
  const act = site.spent;
  // naive projection: spend so far scaled by progress
  const projected = site.progress > 0 ? Math.round(site.spent / (site.progress / 100)) : site.budget;
  const over = projected - site.budget;
  const max = Math.max(1, ...cats.map((c) => Math.max(c.estimate, c.actual)));
  const overCats = cats.filter((c) => c.actual > c.estimate).map((c) => c.name);

  const exportReport = () =>
    downloadCSV(`unistrix-budget-${site.id}.csv`, [
      ['Site', site.name],
      ['Approved budget (₹)', site.budget],
      ['Spent so far (₹)', site.spent],
      ['Projected final cost (₹)', projected],
      [],
      ['Category', 'Estimate (₹)', 'Actual (₹)', 'Variance (₹)'],
      ...cats.map((c) => [c.name, c.estimate, c.actual, c.actual - c.estimate]),
    ]);

  return (
    <>
      <PageHead title="Budget Management" sub="Estimated vs. actual, by category">
        <select className="role-select" value={site.id} onChange={(e) => setSiteId(e.target.value)}>
          {withCats.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <button className="btn" onClick={exportReport}><Download size={15} /> Budget report</button>
      </PageHead>

      <div className="grid g-4">
        <Stat icon={Target} tint="tint-teal" label="Approved budget" value={formatLakh(site.budget)} note={`${site.progress}% construction done`} />
        <Stat icon={TrendingUp} tint="tint-violet" label="Spent so far" value={formatLakh(act)} note={`${Math.round((act / est) * 100)}% of estimate`} />
        <Stat icon={AlertTriangle} tint={over > 0 ? 'tint-red' : 'tint-green'} label="Projected final cost" value={formatLakh(projected)}
          note={over > 0 ? <span className="down">{formatLakh(over)} over budget</span> : <span className="up">Within budget</span>} />
        <Stat icon={Target} tint="tint-amber" label="Remaining" value={formatLakh(Math.max(site.budget - act, 0))} note="Before contingency" />
      </div>

      {over > 0 && (
        <div className="card card-pad mt" style={{ display: 'flex', gap: 12, alignItems: 'center', background: 'var(--red-soft)', borderColor: '#f8d0d0' }}>
          <AlertTriangle size={20} color="var(--red)" />
          <div>
            <strong>Budget alert:</strong> {overCats.length ? `${overCats.join(', ')} ${overCats.length > 1 ? 'are' : 'is'} already above estimate. ` : ''}
            At the current rate, {site.name} may finish about <strong>{formatLakh(over)}</strong> over budget.
          </div>
        </div>
      )}

      <div className="card mt">
        <div className="card-head">
          <div>
            <h3>Category breakdown · {site.name}</h3>
            <div className="sub">Light bar = estimate (BOQ) · dark bar = actual spend</div>
          </div>
        </div>
        <div className="card-pad">
          {cats.map((c) => {
            const isOver = c.actual > c.estimate;
            return (
              <div className="hbar-row" key={c.name}>
                <div>{c.name}</div>
                <div className="hbar-track">
                  <div className="hbar-est" style={{ width: `${(c.estimate / max) * 100}%` }} />
                  <div className="hbar-act" style={{ width: `${(c.actual / max) * 100}%`, background: isOver ? 'var(--red)' : 'var(--teal)' }} />
                </div>
                <div className="num">
                  {isOver ? <Pill tint="tint-red" plain>+{Math.round(((c.actual - c.estimate) / c.estimate) * 100)}%</Pill>
                    : <span className="muted">{Math.round((c.actual / c.estimate) * 100)}%</span>}
                </div>
              </div>
            );
          })}
        </div>
        <div className="table-wrap" style={{ borderTop: '1px solid var(--line)' }}>
          <table>
            <thead><tr><th>Category</th><th className="num">Estimate</th><th className="num">Actual</th><th className="num">Variance</th></tr></thead>
            <tbody>
              {cats.map((c) => (
                <tr key={c.name}>
                  <td>{c.name}</td>
                  <td className="num">{formatINR(c.estimate)}</td>
                  <td className="num">{formatINR(c.actual)}</td>
                  <td className="num strong" style={{ color: c.actual > c.estimate ? 'var(--red)' : 'var(--green)' }}>
                    {c.actual > c.estimate ? '+' : '–'}{formatINR(Math.abs(c.actual - c.estimate))}
                  </td>
                </tr>
              ))}
              <tr>
                <td className="strong">Total</td>
                <td className="num strong">{formatINR(est)}</td>
                <td className="num strong">{formatINR(act)}</td>
                <td className="num strong">{formatINR(est - act)} left</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
