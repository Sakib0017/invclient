import { Link } from 'react-router-dom';
import { classNames } from '../lib/utils';

const TONES = {
  brand: 'bg-brand-50 text-brand-600 ring-brand-100',
  rose: 'bg-rose-50 text-rose-600 ring-rose-100',
  emerald: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
  sky: 'bg-sky-50 text-sky-600 ring-sky-100',
  amber: 'bg-amber-50 text-amber-600 ring-amber-100',
  violet: 'bg-violet-50 text-violet-600 ring-violet-100',
  slate: 'bg-slate-100 text-slate-600 ring-slate-200',
};

export default function StatCard({ label, value, hint, icon: Icon, tone = 'brand', to, className = '' }) {
  const content = (
    <div
      className={classNames(
        'group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card transition',
        to && 'hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-soft',
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[13px] font-medium text-slate-500">{label}</p>
          <p className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900">{value}</p>
        </div>
        {Icon && (
          <span
            className={classNames(
              'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset',
              TONES[tone] || TONES.brand
            )}
          >
            <Icon className="h-5 w-5" />
          </span>
        )}
      </div>
      {hint && <p className="mt-3 text-xs text-slate-500">{hint}</p>}
    </div>
  );

  return to ? (
    <Link to={to} className="block focus-ring rounded-2xl">
      {content}
    </Link>
  ) : (
    content
  );
}
