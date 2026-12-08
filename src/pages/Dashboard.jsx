import { Link, useNavigate } from 'react-router-dom';
import {
  AlarmClock,
  ArrowRight,
  Boxes,
  CheckCircle2,
  ClipboardList,
  Clock,
  Inbox,
  Laptop,
  Plus,
  RefreshCw,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApi } from '../lib/useApi';
import {
  CATEGORY_META,
  PRIORITY_META,
  STATUS_META,
  STATUS_TABS,
} from '../lib/constants';
import { formatDate, greeting, isOverdue, relativeTime } from '../lib/utils';
import CategoryIcon from '../components/CategoryIcon';
import { PriorityBadge, StatusBadge } from '../components/Badges';
import { BarList, Donut, TrendChart } from '../components/Charts';
import StatCard from '../components/StatCard';
import {
  Avatar,
  Button,
  Card,
  CardHeader,
  EmptyState,
  PageHeader,
  Skeleton,
} from '../components/ui';

function DashboardSkeleton() {
  return (
    <div className="page-shell">
      <Skeleton className="h-9 w-72" />
      <Skeleton className="mt-2 h-4 w-96" />
      <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <Skeleton key={item} className="h-28 rounded-2xl" />
        ))}
      </div>
      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <Skeleton className="h-80 rounded-2xl xl:col-span-2" />
        <Skeleton className="h-80 rounded-2xl" />
      </div>
      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <Skeleton className="h-72 rounded-2xl xl:col-span-2" />
        <Skeleton className="h-72 rounded-2xl" />
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data, loading, error, reload } = useApi('/dashboard/stats');

  if (loading && !data) return <DashboardSkeleton />;

  if (error && !data) {
    return (
      <div className="page-shell">
        <Card>
          <EmptyState
            icon={RefreshCw}
            title="Could not load your dashboard"
            message={error}
            action={<Button onClick={reload}>Try again</Button>}
          />
        </Card>
      </div>
    );
  }

  const stats = data || {};
  const kpis = stats.kpis || {};
  const statusCounts = stats.statusCounts || {};
  const isAdmin = user.role === 'admin';
  const isTechnician = user.role === 'technician';
  const isEmployee = user.role === 'employee';

  const cards = isAdmin
    ? [
        {
          label: 'Open requests',
          value: kpis.openTickets || 0,
          hint: `${kpis.pending || 0} pending · ${kpis.inProgress || 0} in progress`,
          icon: ClipboardList,
          tone: 'brand',
          to: '/requisitions',
        },
        {
          label: 'Overdue requests',
          value: kpis.overdue || 0,
          hint: 'Past their SLA due date',
          icon: AlarmClock,
          tone: 'rose',
          to: '/requisitions',
        },
        {
          label: 'Resolved requests',
          value: kpis.doneTickets || 0,
          hint: `${kpis.resolutionRate || 0}% resolution rate`,
          icon: CheckCircle2,
          tone: 'emerald',
          to: '/requisitions?status=resolved',
        },
        {
          label: 'ICT assets',
          value: kpis.totalAssets || 0,
          hint: `${kpis.warrantyExpiring || 0} warranties expiring in 60 days`,
          icon: Boxes,
          tone: 'sky',
          to: '/assets',
        },
      ]
    : isTechnician
      ? [
          {
            label: 'Assigned open',
            value: kpis.openTickets || 0,
            hint: 'Requests currently assigned to you',
            icon: ClipboardList,
            tone: 'brand',
            to: '/requisitions?assignedTo=me',
          },
          {
            label: 'Overdue',
            value: kpis.overdue || 0,
            hint: 'Your requests past the SLA date',
            icon: AlarmClock,
            tone: 'rose',
            to: '/requisitions?assignedTo=me',
          },
          {
            label: 'Resolved',
            value: kpis.doneTickets || 0,
            hint: `${kpis.resolutionRate || 0}% resolution rate`,
            icon: CheckCircle2,
            tone: 'emerald',
            to: '/requisitions?assignedTo=me',
          },
          {
            label: 'Unassigned queue',
            value: kpis.unassignedPending || 0,
            hint: 'Pending requests waiting to be claimed',
            icon: Inbox,
            tone: 'amber',
            to: '/requisitions?assignedTo=unassigned&status=pending',
          },
        ]
      : [
          {
            label: 'My open requests',
            value: kpis.openTickets || 0,
            hint: `${kpis.pending || 0} pending · ${kpis.inProgress || 0} in progress`,
            icon: ClipboardList,
            tone: 'brand',
            to: '/requisitions',
          },
          {
            label: 'Awaiting action',
            value: kpis.pending || 0,
            hint: 'Requests not yet picked up',
            icon: Clock,
            tone: 'amber',
            to: '/requisitions?status=pending',
          },
          {
            label: 'Resolved',
            value: kpis.doneTickets || 0,
            hint: 'Requests completed by ICT',
            icon: CheckCircle2,
            tone: 'emerald',
            to: '/requisitions?status=resolved',
          },
          {
            label: 'My ICT assets',
            value: kpis.myAssets || 0,
            hint: `${kpis.totalAssets || 0} assets in the organisation`,
            icon: Laptop,
            tone: 'sky',
            to: '/assets',
          },
        ];

  const statusData = STATUS_TABS.filter((item) => item.value !== 'all').map((item) => ({
    label: STATUS_META[item.value].label,
    value: statusCounts[item.value] || 0,
    color: STATUS_META[item.value].color,
  }));

  const priorityData = Object.entries(PRIORITY_META).map(([key, meta]) => ({
    label: meta.label,
    value: stats.priorityCounts?.[key] || 0,
    color: meta.color,
  }));

  const categoryData = Object.entries(stats.ticketCategoryCounts || {})
    .filter(([, value]) => value > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([key, value]) => ({
      label: CATEGORY_META[key]?.label || key,
      value,
      color: CATEGORY_META[key]?.color || '#3b66f5',
    }));

  const recentTickets = stats.recentTickets || [];
  const overdueTickets = stats.overdueTickets || [];
  const firstName = user.name?.split(' ')[0] || 'there';

  return (
    <div className="page-shell">
      <PageHeader
        eyebrow={new Date().toLocaleDateString('en-GB', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        })}
        title={`${greeting()}, ${firstName}`}
        subtitle={
          isEmployee
            ? 'Track your ICT service requests and the assets assigned to you.'
            : 'Here is what is happening across the ICT service desk today.'
        }
        actions={
          <>
            <Link
              to="/requisitions/new"
              className="focus-ring inline-flex h-10 items-center gap-2 rounded-lg bg-brand-600 px-4 text-sm font-medium text-white shadow-sm transition hover:bg-brand-700"
            >
              <Plus className="h-4 w-4" />
              New request
            </Link>
            <Link
              to="/requisitions"
              className="focus-ring inline-flex h-10 items-center gap-2 rounded-lg bg-white px-4 text-sm font-medium text-slate-700 shadow-sm ring-1 ring-inset ring-slate-200 transition hover:bg-slate-50"
            >
              View requests
            </Link>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <StatCard key={card.label} {...card} />
        ))}
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader
            title="Request volume"
            subtitle="Created vs resolved over the last six months"
            action={
              <Link
                to="/reports"
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
              >
                Full report <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          <div className="p-5 sm:p-6">
            <TrendChart data={stats.monthlyTrend || []} />
          </div>
        </Card>

        <Card>
          <CardHeader title="Status overview" subtitle="Current request pipeline" />
          <div className="p-5 sm:p-6">
            <Donut
              data={statusData}
              centerValue={kpis.totalTickets || 0}
              centerLabel="Requests"
            />
          </div>
        </Card>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <Card className="overflow-hidden xl:col-span-2">
          <CardHeader
            title="Recent requests"
            subtitle="Latest service requisitions"
            action={
              <Link
                to="/requisitions"
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
              >
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          {recentTickets.length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px]">
                <thead className="table-head">
                  <tr>
                    <th className="px-5 py-3">Request</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Priority</th>
                    <th className="px-5 py-3">Requester</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentTickets.map((ticket) => (
                    <tr
                      key={ticket._id}
                      onClick={() => navigate(`/requisitions/${ticket._id}`)}
                      className="cursor-pointer transition hover:bg-slate-50/80"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <CategoryIcon category={ticket.category} size="sm" />
                          <div className="min-w-0">
                            <p className="max-w-[280px] truncate text-sm font-medium text-slate-900">
                              {ticket.title}
                            </p>
                            <p className="mt-0.5 font-mono text-[10px] text-slate-400">
                              {ticket.ticketNo} · {relativeTime(ticket.createdAt)}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={ticket.status} />
                      </td>
                      <td className="px-5 py-3.5">
                        <PriorityBadge priority={ticket.priority} />
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <Avatar
                            name={ticket.requester?.name}
                            color={ticket.requester?.avatarColor}
                            size="xs"
                          />
                          <span className="max-w-[110px] truncate text-xs text-slate-600">
                            {ticket.requester?.name}
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              icon={ClipboardList}
              title="No requests yet"
              message="Service requests raised by employees will appear here."
              action={
                <Link to="/requisitions/new">
                  <Button size="sm">
                    <Plus className="h-4 w-4" /> Create request
                  </Button>
                </Link>
              }
            />
          )}
        </Card>

        <div className="space-y-5">
          <Card>
            <CardHeader
              title="Overdue"
              subtitle="Needs attention"
              action={
                <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-rose-50 px-2 text-xs font-semibold text-rose-600">
                  {overdueTickets.length}
                </span>
              }
            />
            <div className="divide-y divide-slate-100">
              {overdueTickets.length ? (
                overdueTickets.map((ticket) => (
                  <Link
                    key={ticket._id}
                    to={`/requisitions/${ticket._id}`}
                    className="block px-5 py-3.5 transition hover:bg-slate-50"
                  >
                    <div className="flex items-start gap-3">
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-rose-500" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-900">
                          {ticket.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          {ticket.requester?.name} · {ticket.wing?.code} ·{' '}
                          <span className="font-medium text-rose-600">
                            due {formatDate(ticket.dueDate)}
                          </span>
                        </p>
                      </div>
                    </div>
                  </Link>
                ))
              ) : (
                <div className="px-5 py-8 text-center">
                  <CheckCircle2 className="mx-auto h-7 w-7 text-emerald-400" />
                  <p className="mt-2 text-sm font-medium text-slate-700">Nothing overdue</p>
                  <p className="mt-0.5 text-xs text-slate-400">All open requests are within SLA.</p>
                </div>
              )}
            </div>
          </Card>

          {isTechnician && (kpis.unassignedPending || 0) > 0 && (
            <Card className="border-amber-200 bg-amber-50/60 p-5">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
                  <Inbox className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-amber-900">
                    {kpis.unassignedPending} unassigned request
                    {kpis.unassignedPending > 1 ? 's' : ''}
                  </p>
                  <p className="mt-1 text-xs text-amber-700">
                    Claim a pending request to add it to your queue.
                  </p>
                  <Link
                    to="/requisitions?assignedTo=unassigned&status=pending"
                    className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-amber-800 hover:text-amber-900"
                  >
                    Open queue <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </Card>
          )}

          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-600 to-brand-900 p-5 text-white shadow-soft">
            <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/10 blur-2xl" />
            <p className="text-sm font-semibold">Need ICT support?</p>
            <p className="mt-1 text-xs leading-5 text-brand-100">
              Raise a service request and the ICT team will be notified instantly.
            </p>
            <Link
              to="/requisitions/new"
              className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg bg-white px-3 text-xs font-semibold text-brand-700 shadow-sm transition hover:bg-brand-50"
            >
              New request <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <Card>
          <CardHeader
            title="Requests by service type"
            subtitle={isEmployee ? 'Your requests by category' : 'Where support is needed most'}
          />
          <div className="p-5 sm:p-6">
            <BarList data={categoryData} emptyLabel="No service requests yet." />
          </div>
        </Card>
        <Card>
          <CardHeader title="Priority mix" subtitle="Urgency of current requests" />
          <div className="p-5 sm:p-6">
            <BarList data={priorityData} />
          </div>
        </Card>
      </div>

      {isAdmin && (
        <div className="mt-5 grid gap-5 xl:grid-cols-3">
          <Card className="overflow-hidden xl:col-span-2">
            <CardHeader
              title="Wing overview"
              subtitle="Assets, people and open requests by wing"
              action={
                <Link
                  to="/wings"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
                >
                  Manage wings <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              }
            />
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px]">
                <thead className="table-head">
                  <tr>
                    <th className="px-5 py-3">Wing</th>
                    <th className="px-5 py-3">Assets</th>
                    <th className="px-5 py-3">Employees</th>
                    <th className="px-5 py-3">Open requests</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(stats.wingBreakdown || []).map((wing) => (
                    <tr key={wing._id} className="transition hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: wing.color }}
                          />
                          <div>
                            <p className="text-sm font-medium text-slate-900">{wing.name}</p>
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                              {wing.code}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-sm text-slate-600">{wing.assets}</td>
                      <td className="px-5 py-3.5 text-sm text-slate-600">{wing.employees}</td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex min-w-7 items-center justify-center rounded-full px-2 py-0.5 text-xs font-semibold ${
                            wing.openTickets > 0
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {wing.openTickets}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card>
            <CardHeader title="Technician workload" subtitle="Active assignments" />
            <div className="space-y-4 p-5">
              {(stats.technicianLoad || []).length ? (
                stats.technicianLoad.map((tech) => (
                  <div key={tech._id} className="flex items-center gap-3">
                    <Avatar name={tech.name} color={tech.avatarColor} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-medium text-slate-800">{tech.name}</p>
                        <span className="shrink-0 text-[11px] text-slate-500">
                          {tech.open} open
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-brand-500"
                          style={{
                            width: `${
                              tech.total ? Math.max(6, (tech.open / tech.total) * 100) : 0
                            }%`,
                          }}
                        />
                      </div>
                      <p className="mt-1 text-[10px] text-slate-400">
                        {tech.resolved} resolved · {tech.total} total
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="py-6 text-center text-sm text-slate-400">
                  No technicians registered yet.
                </p>
              )}
              <Link
                to="/employees"
                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
              >
                <Users className="h-3.5 w-3.5" /> Manage team
              </Link>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
