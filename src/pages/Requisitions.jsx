import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ChevronRight,
  ClipboardList,
  Download,
  FilterX,
  Plus,
  RefreshCw,
  Search,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api, { apiError } from '../lib/api';
import { useApi, useDebounce } from '../lib/useApi';
import {
  CATEGORY_META,
  CATEGORY_OPTIONS,
  PRIORITY_OPTIONS,
  STATUS_META,
  STATUS_TABS,
} from '../lib/constants';
import { downloadCsv, dueLabel, fileStamp, isOverdue, relativeTime } from '../lib/utils';
import CategoryIcon from '../components/CategoryIcon';
import { PriorityBadge, StatusBadge } from '../components/Badges';
import Pagination from '../components/Pagination';
import {
  Avatar,
  Button,
  Card,
  EmptyState,
  Input,
  PageHeader,
  Select,
  Skeleton,
} from '../components/ui';

export default function Requisitions() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [status, setStatus] = useState(searchParams.get('status') || 'all');
  const [priority, setPriority] = useState(searchParams.get('priority') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [wing, setWing] = useState(searchParams.get('wing') || '');
  const [assignedTo, setAssignedTo] = useState(searchParams.get('assignedTo') || '');
  const [page, setPage] = useState(1);
  const [exporting, setExporting] = useState(false);

  const urlKey = searchParams.toString();

  useEffect(() => {
    setSearch(searchParams.get('search') || '');
    setStatus(searchParams.get('status') || 'all');
    setPriority(searchParams.get('priority') || '');
    setCategory(searchParams.get('category') || '');
    setWing(searchParams.get('wing') || '');
    setAssignedTo(searchParams.get('assignedTo') || '');
    setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlKey]);

  const debouncedSearch = useDebounce(search, 300);
  const isAdmin = user.role === 'admin';

  const query = useMemo(() => {
    const params = new URLSearchParams({
      page: String(page),
      limit: '12',
      sort: '-createdAt',
    });
    if (debouncedSearch.trim()) params.set('search', debouncedSearch.trim());
    if (status && status !== 'all') params.set('status', status);
    if (priority) params.set('priority', priority);
    if (category) params.set('category', category);
    if (wing) params.set('wing', wing);
    if (assignedTo) params.set('assignedTo', assignedTo);
    return `/requisitions?${params.toString()}`;
  }, [page, debouncedSearch, status, priority, category, wing, assignedTo]);

  const { data, loading, error, reload } = useApi(query);
  const { data: wingData } = useApi('/wings');
  const { data: techData } = useApi('/users/technicians', { enabled: isAdmin });

  const items = data?.items || [];
  const counts = data?.counts || {};
  const wings = wingData?.items || [];
  const technicians = techData?.items || [];
  const activeFilters = Boolean(
    search || (status && status !== 'all') || priority || category || wing || assignedTo
  );

  const resetFilters = () => {
    setSearch('');
    setStatus('all');
    setPriority('');
    setCategory('');
    setWing('');
    setAssignedTo('');
    setPage(1);
  };

  const setFilter = (setter, value) => {
    setter(value);
    setPage(1);
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const params = new URLSearchParams({ limit: '500', sort: '-createdAt' });
      if (debouncedSearch.trim()) params.set('search', debouncedSearch.trim());
      if (status && status !== 'all') params.set('status', status);
      if (priority) params.set('priority', priority);
      if (category) params.set('category', category);
      if (wing) params.set('wing', wing);
      if (assignedTo) params.set('assignedTo', assignedTo);
      const { data: result } = await api.get(`/requisitions?${params.toString()}`);
      downloadCsv(
        `service-requests-${fileStamp()}.csv`,
        [
          'Ticket No',
          'Title',
          'Category',
          'Priority',
          'Status',
          'Requester',
          'Wing',
          'Room',
          'Assigned To',
          'Created',
          'Due Date',
          'Resolved',
        ],
        result.items.map((ticket) => [
          ticket.ticketNo,
          ticket.title,
          CATEGORY_META[ticket.category]?.label || ticket.category,
          ticket.priority,
          ticket.status,
          ticket.requester?.name,
          ticket.wing?.name,
          ticket.room,
          ticket.assignedTo?.name || 'Unassigned',
          ticket.createdAt ? new Date(ticket.createdAt).toISOString() : '',
          ticket.dueDate ? new Date(ticket.dueDate).toISOString() : '',
          ticket.resolvedAt ? new Date(ticket.resolvedAt).toISOString() : '',
        ])
      );
      toast.success(`${result.items.length} requests exported.`);
    } catch (err) {
      toast.error(apiError(err));
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="page-shell">
      <PageHeader
        title="Service Requests"
        subtitle={
          user.role === 'employee'
            ? 'Raise ICT service requests and follow their progress from pending to resolved.'
            : 'Track, assign and resolve every ICT service requisition in one queue.'
        }
        actions={
          <>
            <Button variant="secondary" onClick={handleExport} loading={exporting}>
              <Download className="h-4 w-4" />
              Export
            </Button>
            <Link
              to="/requisitions/new"
              className="focus-ring inline-flex h-10 items-center gap-2 rounded-lg bg-brand-600 px-4 text-sm font-medium text-white shadow-sm transition hover:bg-brand-700"
            >
              <Plus className="h-4 w-4" />
              New request
            </Link>
          </>
        }
      />

      <Card className="mb-5 overflow-hidden">
        <div className="border-b border-slate-100 px-3 pt-3">
          <div className="flex gap-1 overflow-x-auto pb-1">
            {STATUS_TABS.map((tab) => {
              const active = status === tab.value;
              const count = counts[tab.value] ?? 0;
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setFilter(setStatus, tab.value)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition ${
                    active
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700'
                  }`}
                >
                  {tab.label}
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                      active ? 'bg-brand-100 text-brand-700' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center">
          <div className="relative lg:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(event) => setFilter(setSearch, event.target.value)}
              placeholder="Search ticket, title or room…"
              className="pl-9"
              aria-label="Search service requests"
            />
          </div>

          <div className="grid flex-1 grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            <Select
              value={category}
              onChange={(event) => setFilter(setCategory, event.target.value)}
              aria-label="Filter by category"
            >
              <option value="">All categories</option>
              {CATEGORY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
            <Select
              value={priority}
              onChange={(event) => setFilter(setPriority, event.target.value)}
              aria-label="Filter by priority"
            >
              <option value="">All priorities</option>
              {PRIORITY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
            {isAdmin && (
              <Select
                value={wing}
                onChange={(event) => setFilter(setWing, event.target.value)}
                aria-label="Filter by wing"
              >
                <option value="">All wings</option>
                {wings.map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.name}
                  </option>
                ))}
              </Select>
            )}
            {isAdmin && (
              <Select
                value={assignedTo}
                onChange={(event) => setFilter(setAssignedTo, event.target.value)}
                aria-label="Filter by assignment"
              >
                <option value="">Any assignment</option>
                <option value="me">Assigned to me</option>
                <option value="unassigned">Unassigned</option>
                {technicians.map((tech) => (
                  <option key={tech._id} value={tech._id}>
                    {tech.name}
                  </option>
                ))}
              </Select>
            )}
          </div>

          {activeFilters && (
            <Button variant="ghost" size="sm" onClick={resetFilters} className="shrink-0">
              <FilterX className="h-4 w-4" />
              Reset
            </Button>
          )}
        </div>
      </Card>

      <Card className="overflow-hidden">
        {error ? (
          <EmptyState
            icon={RefreshCw}
            title="Could not load requests"
            message={error}
            action={<Button onClick={reload}>Try again</Button>}
          />
        ) : loading && !data ? (
          <div className="space-y-4 p-5">
            {[1, 2, 3, 4, 5].map((item) => (
              <div key={item} className="flex items-center gap-4">
                <Skeleton className="h-10 w-10 rounded-xl" />
                <div className="flex-1">
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="mt-2 h-3 w-1/3" />
                </div>
                <Skeleton className="h-6 w-20 rounded-full" />
                <Skeleton className="h-6 w-16 rounded-full" />
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="No requests found"
            message={
              activeFilters
                ? 'No service requests match your filters. Try widening your search.'
                : 'No service requests have been raised yet. Create the first one.'
            }
            action={
              activeFilters ? (
                <Button variant="secondary" onClick={resetFilters}>
                  Clear filters
                </Button>
              ) : (
                <Link to="/requisitions/new">
                  <Button>
                    <Plus className="h-4 w-4" /> New request
                  </Button>
                </Link>
              )
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px]">
                <thead className="table-head">
                  <tr>
                    <th className="px-5 py-3">Request</th>
                    <th className="px-5 py-3">Requester</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Priority</th>
                    <th className="px-5 py-3">Due</th>
                    <th className="px-5 py-3">Assigned to</th>
                    <th className="w-10 px-3 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((ticket) => (
                    <tr
                      key={ticket._id}
                      tabIndex={0}
                      onClick={() => navigate(`/requisitions/${ticket._id}`)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter') navigate(`/requisitions/${ticket._id}`);
                      }}
                      className="cursor-pointer transition hover:bg-slate-50/80 focus:bg-slate-50 focus:outline-none"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <CategoryIcon category={ticket.category} size="sm" />
                          <div className="min-w-0">
                            <p className="max-w-[320px] truncate text-sm font-medium text-slate-900">
                              {ticket.title}
                            </p>
                            <p className="mt-0.5 font-mono text-[10px] text-slate-400">
                              {ticket.ticketNo} · {relativeTime(ticket.createdAt)}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <Avatar
                            name={ticket.requester?.name}
                            color={ticket.requester?.avatarColor}
                            size="xs"
                          />
                          <div className="min-w-0">
                            <p className="max-w-[130px] truncate text-xs font-medium text-slate-700">
                              {ticket.requester?.name}
                            </p>
                            <p className="text-[10px] text-slate-400">
                              {ticket.wing?.code} · {ticket.room || '—'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={ticket.status} />
                      </td>
                      <td className="px-5 py-4">
                        <PriorityBadge priority={ticket.priority} />
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`text-xs ${
                            isOverdue(ticket) ? 'font-semibold text-rose-600' : 'text-slate-500'
                          }`}
                        >
                          {dueLabel(ticket)}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        {ticket.assignedTo ? (
                          <div className="flex items-center gap-2">
                            <Avatar
                              name={ticket.assignedTo.name}
                              color={ticket.assignedTo.avatarColor}
                              size="xs"
                            />
                            <span className="max-w-[110px] truncate text-xs text-slate-600">
                              {ticket.assignedTo.name}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">Unassigned</span>
                        )}
                      </td>
                      <td className="px-3 py-4 text-slate-300">
                        <ChevronRight className="h-4 w-4" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              page={data.page}
              pages={data.pages}
              total={data.total}
              limit={data.limit}
              onPage={setPage}
            />
          </>
        )}
      </Card>

      <div className="mt-4 flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" /> Pending
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-sky-500" /> Assigned
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-violet-500" /> In progress
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Resolved
        </span>
        <span className="ml-auto">SLA is calculated automatically from priority.</span>
      </div>
    </div>
  );
}
