import { ChevronLeft, ChevronRight } from 'lucide-react';
import { classNames } from '../lib/utils';

function pageList(current, pages) {
  if (pages <= 7) return Array.from({ length: pages }, (_, index) => index + 1);
  const set = new Set([1, pages, current - 1, current, current + 1]);
  if (current <= 3) [2, 3, 4].forEach((page) => set.add(page));
  if (current >= pages - 2) [pages - 1, pages - 2, pages - 3].forEach((page) => set.add(page));
  return [...set].filter((page) => page >= 1 && page <= pages).sort((a, b) => a - b);
}

export default function Pagination({ page = 1, pages = 1, total = 0, limit = 0, onPage, className = '' }) {
  if (!total) return null;
  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);
  const items = pageList(page, pages);

  return (
    <div
      className={classNames(
        'flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between',
        className
      )}
    >
      <p className="text-xs text-slate-500">
        Showing <span className="font-semibold text-slate-700">{from}</span>–
        <span className="font-semibold text-slate-700">{to}</span> of{' '}
        <span className="font-semibold text-slate-700">{total}</span> results
      </p>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onPage(page - 1)}
          disabled={page <= 1}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        {items.map((item, index) => {
          const previous = items[index - 1];
          return (
            <span key={item} className="flex items-center">
              {previous && item - previous > 1 && (
                <span className="px-1 text-xs text-slate-400">…</span>
              )}
              <button
                type="button"
                onClick={() => onPage(item)}
                className={classNames(
                  'inline-flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-xs font-medium transition',
                  item === page
                    ? 'bg-brand-600 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                )}
                aria-current={item === page ? 'page' : undefined}
              >
                {item}
              </button>
            </span>
          );
        })}
        <button
          type="button"
          onClick={() => onPage(page + 1)}
          disabled={page >= pages}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="Next page"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
