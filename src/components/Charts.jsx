import { useId } from 'react';
import { classNames } from '../lib/utils';

export function TrendChart({ data = [] }) {
  const gradientId = useId().replace(/:/g, '');
  const width = 640;
  const height = 240;
  const pad = { top: 20, right: 14, bottom: 34, left: 36 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const maxValue = Math.max(1, ...data.flatMap((item) => [item.created, item.resolved]));
  const step = data.length > 1 ? innerW / (data.length - 1) : 0;
  const x = (index) => pad.left + index * step;
  const y = (value) => pad.top + innerH - (value / maxValue) * innerH;

  const linePath = (key) =>
    data
      .map(
        (item, index) =>
          `${index === 0 ? 'M' : 'L'} ${x(index).toFixed(1)} ${y(item[key]).toFixed(1)}`
      )
      .join(' ');
  const areaPath = (key) =>
    data.length
      ? `${linePath(key)} L ${x(data.length - 1)} ${pad.top + innerH} L ${x(0)} ${
          pad.top + innerH
        } Z`
      : '';

  if (!data.length) {
    return (
      <div className="flex h-56 items-center justify-center text-sm text-slate-400">
        No trend data available yet.
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4 flex items-center gap-5 text-xs font-medium text-slate-500">
        <span className="inline-flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-brand-600" /> Created
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-500" /> Resolved
        </span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full overflow-visible"
        role="img"
        aria-label="Request trend chart"
      >
        <defs>
          <linearGradient id={`${gradientId}-fill`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3b66f5" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#3b66f5" stopOpacity="0" />
          </linearGradient>
        </defs>

        {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
          const lineY = pad.top + innerH * ratio;
          const label = Math.round(maxValue * (1 - ratio));
          return (
            <g key={ratio}>
              <line
                x1={pad.left}
                x2={width - pad.right}
                y1={lineY}
                y2={lineY}
                stroke="#e2e8f0"
                strokeDasharray="4 5"
                strokeWidth="1"
              />
              <text
                x={pad.left - 8}
                y={lineY + 4}
                textAnchor="end"
                fontSize="10"
                fill="#94a3b8"
              >
                {label}
              </text>
            </g>
          );
        })}

        <path d={areaPath('created')} fill={`url(#${gradientId}-fill)`} />
        <path
          d={linePath('created')}
          fill="none"
          stroke="#2547e0"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={linePath('resolved')}
          fill="none"
          stroke="#10b981"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="6 5"
        />

        {data.map((item, index) => (
          <g key={item.key || item.month}>
            <circle cx={x(index)} cy={y(item.created)} r="3.5" fill="#2547e0" stroke="#fff" strokeWidth="2" />
            <circle cx={x(index)} cy={y(item.resolved)} r="3.5" fill="#10b981" stroke="#fff" strokeWidth="2" />
            <text
              x={x(index)}
              y={height - 10}
              textAnchor="middle"
              fontSize="11"
              fill="#94a3b8"
            >
              {item.month}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export function Donut({ data = [], centerValue, centerLabel = 'Total', size = 176 }) {
  const items = data.filter((item) => Number(item.value) > 0);
  const total = items.reduce((sum, item) => sum + Number(item.value), 0);
  let cursor = 0;
  const stops = items
    .map((item) => {
      const start = (cursor / total) * 100;
      cursor += Number(item.value);
      const end = (cursor / total) * 100;
      return `${item.color} ${start}% ${end}%`;
    })
    .join(', ');

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <div
          className="h-full w-full rounded-full"
          style={{ background: total ? `conic-gradient(${stops})` : '#f1f5f9' }}
        />
        <div className="absolute inset-[22px] flex flex-col items-center justify-center rounded-full bg-white shadow-inner">
          <span className="text-2xl font-bold tracking-tight text-slate-900">
            {centerValue ?? total}
          </span>
          <span className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
            {centerLabel}
          </span>
        </div>
      </div>
      <div className="w-full space-y-2.5">
        {data.map((item) => (
          <div key={item.label} className="flex items-center gap-2.5 text-sm">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            <span className="flex-1 truncate text-slate-600">{item.label}</span>
            <span className="font-semibold text-slate-900">{item.value}</span>
            <span className="w-10 text-right text-xs text-slate-400">
              {total ? Math.round((Number(item.value) / total) * 100) : 0}%
            </span>
          </div>
        ))}
        {!data.length && <p className="text-sm text-slate-400">No data available.</p>}
      </div>
    </div>
  );
}

export function BarList({ data = [], emptyLabel = 'No data available yet.', valueSuffix = '' }) {
  const max = Math.max(1, ...data.map((item) => Number(item.value) || 0));

  if (!data.length) {
    return <p className="py-6 text-center text-sm text-slate-400">{emptyLabel}</p>;
  }

  return (
    <div className="space-y-4">
      {data.map((item) => (
        <div key={item.label}>
          <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
            <span className="truncate text-slate-600">{item.label}</span>
            <span className="shrink-0 font-semibold text-slate-900">
              {item.value}
              {valueSuffix}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className={classNames('h-full rounded-full transition-all duration-500', !item.color && 'bg-brand-500')}
              style={{
                width: `${Math.max(3, (Number(item.value) / max) * 100)}%`,
                backgroundColor: item.color,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
