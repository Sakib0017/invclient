import {
  ASSET_STATUS_META,
  CONDITION_META,
  PRIORITY_META,
  ROLE_META,
  STATUS_META,
} from '../lib/constants';
import { classNames } from '../lib/utils';

function Pill({ meta, children, className = '' }) {
  if (!meta) return null;
  return (
    <span
      className={classNames(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset',
        meta.className,
        className
      )}
    >
      {meta.dot && <span className={classNames('h-1.5 w-1.5 rounded-full', meta.dot)} />}
      {children || meta.label}
    </span>
  );
}

export function StatusBadge({ status, className }) {
  return <Pill meta={STATUS_META[status]} className={className} />;
}

export function PriorityBadge({ priority, className }) {
  return <Pill meta={PRIORITY_META[priority]} className={className} />;
}

export function AssetStatusBadge({ status, className }) {
  return <Pill meta={ASSET_STATUS_META[status]} className={className} />;
}

export function ConditionBadge({ condition, className }) {
  const meta = CONDITION_META[condition];
  if (!meta) return <span className="text-slate-400">—</span>;
  return (
    <span
      className={classNames(
        'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset',
        meta.className,
        className
      )}
    >
      {meta.label}
    </span>
  );
}

export function RoleBadge({ role, className }) {
  return <Pill meta={ROLE_META[role]} className={className} />;
}
