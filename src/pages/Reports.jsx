import { useMemo, useState } from 'react';
import {
  AlarmClock,
  Boxes,
  CalendarRange,
  CheckCircle2,
  ClipboardList,
  Download,
  FilterX,
  Gauge,
  Printer,
  RefreshCw,
  Timer,
  Users,
  Wrench,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApi } from '../lib/useApi';
import {
  ASSET_CATEGORY_META,
  ASSET_STATUS_META,
  CATEGORY_META,
  PRIORITY_META,
  STATUS_META,
  STATUS_TABS,
} from '../lib/constants';
import { downloadCsv, fileStamp, formatDate } from '../lib/utils';
import { BarList, Donut, TrendChart } from '../components/Charts';
import StatCard from '../components/StatCard';
import {
  Avatar,
  Button,
  Card,
  CardHeader,
  EmptyState,
  Field,
  Input,
  PageHeader,
  Select,
  Skeleton,
} from '../components/ui';

function ReportsSkeleton() {
  return (
    <div className="page-shell">
      <Skeleton className="h-9 w-64" />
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
    </div>
  );
}

export default function Reports() {
  const { user } = useAuth();
  const [wing, setWing] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [exporting, setExporting] = useState(false);

  const query = useMemo(() => {
    const params = new URLSearchParams();
    if (wing) params.set('wing', wing);
    if (from) params.set('from', from);
    if (to) params.set('to', to);
    const suffix = params.toString();
    return `/reports/summary${suffix ? `?${suffix}` : ''}`;
  }, [wing, from, to]);

  const { data, loading, error, reload } = useApi(query);
  const { data: wingData } = useApi('/wings');

  const wings = wingData?.items || [];

  if (loading && !data) return <ReportsSkeleton />;

  if (error && !data) {
    return (
      <div className="page-shell">
        <PageHeader
          title="Reports & Analytics"
          subtitle="Operational insight across assets, people and service requests."
        />
        <Card>
          <EmptyState
            icon={RefreshCw}
            title="Could not load the report"
            message={error}
            action={<Button onClick={reload}>Try again</Button>}
          />
        </Card>
      </div>
    );
  }

  const totals = data?.totals || {};
  const ticketStatus = data?.ticketStatus || {};
  const ticketPriority = data?.ticketPriority || {};
  const ticketCategory = data?.ticketCategory || {};
  const assetStatus = data?.assetStatus || {};
  const assetCategory = data?.assetCategory || {};
  const monthlyTrend = data?.monthlyTrend || [];
  const wingPerformance = data?.wingPerformance || [];
  const technicianPerformance = data?.technicianPerformance || [];

  const activeFilters = Boolean(wing || from || to);

  const statusData = STATUS_TABS.filter((item) => item.value !== 'all').map((item) => ({
    label: STATUS_META[item.value].label,
    value: ticketStatus[item.value] || 0,
    color: STATUS_META[item.value].color,
  }));

  const priorityData = Object.entries(PRIORITY_META).map(([key, meta]) => ({
    label: meta.label,
    value: ticketPriority[key] || 0,
    color: meta.color,
  }));

  const categoryData = Object.entries(ticketCategory)
    .filter(([, value]) => value > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([key, value]) => ({
      label: CATEGORY_META[key]?.label || key,
      value,
      color: CATEGORY_META[key]?.color || '#3b66f5',
    }));

  const assetStatusData = Object.entries(assetStatus)
    .filter(([, value]) => value > 0)
    .map(([key, value]) => ({
      label: ASSET_STATUS_META[key]?.label || key,
      value,
      color: ASSET_STATUS_META[key]?.color || '#94a3b8',
    }));

  const assetCategoryData = Object.entries(assetCategory)
    .filter(([, value]) => value > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 7)
    .map(([key, value]) => ({
      label: ASSET_CATEGORY_META[key]?.label || key,
      value,
      color: '#3b66f5',
    }));

  const resetFilters = () => {
    setWing('');
    setFrom('');
    setTo('');
  };

  const handleExport = () => {
    setExporting(true);
    try {
      const rows = [
        ['Summary'],
        ['Generated', formatDate(data?.generatedAt || new Date())],
        ['Wing filter', wings.find((item) => item._id === wing)?.name || 'All wings'],
        ['From', from || 'Any'],
        ['To', to || 'Any'],
        ['Total assets', totals.assets || 0],
        ['Total employees', totals.employees || 0],
        ['Total requests', totals.tickets || 0],
        ['Open requests', totals.openTickets || 0],
        ['Resolved / closed', totals.doneTickets || 0],
        ['Overdue', totals.overdue || 0],
        ['Resolution rate (%)', totals.resolutionRate || 0],
        ['Average resolution (hours)', totals.avgResolutionHours || 0],
        [],
        ['Wing performance'],
        ['Wing', 'Code', 'Assets', 'Employees', 'Requests'],
        ...wingPerformance.map((item) => [item.name, item.code, item.assets, item.employees, item.tickets]),
        [],
        ['Technician performance'],
        ['Technician', 'Assigned', 'Open', 'Resolved', 'Average hours'],
        ...technicianPerformance.map((item) => [
          item.name,
          item.assigned,
          item.open,
          item.resolved,
          item.avgHours,
        ]),
      ];
      downloadCsv(`ict-report-${fileStamp()}.csv`, ['ICT service report'], rows);
    } finally {
      setExporting(false);
    }
  };

  const reportSubtitle =
    user.role === 'technician'
      ? 'Your operational performance and the organisation-wide service picture.'
      : 'Assets, people and service delivery across all seven wings.';

  return (
    <div className="page-shell">
      <PageHeader
        title="Reports & Analytics"
        subtitle={reportSubtitle}
        actions={
          <>
            <Button variant="secondary" onClick={() => window.print()}>
              <Printer className="h-4 w-4" />
              Print
            </Button>
            <Button onClick={handleExport} loading={exporting} disabled={!data}>
              <Download className="h-4 w-4" />
              Export CSV
            </Button>
          </>
        }
      />

      <Card className="no-print mb-5">
        <div className="flex flex-col gap-3 p-4 lg:flex-row lg:items-end">
          <div className="grid flex-1 gap-3 sm:grid-cols-3">
            <Field label="Wing" htmlFor="reportWing">
              <Select
                id="reportWing"
                value={wing}
                onChange={(event) => setWing(event.target.value)}
              >
                <option value="">All wings</option>
                {wings.map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="From date" htmlFor="reportFrom">
              <Input
                id="reportFrom"
                type="date"
                value={from}
                onChange={(event) => setFrom(event.target.value)}
              />
            </Field>
            <Field label="To date" htmlFor="reportTo">
              <Input
                id="reportTo"
                type="date"
                value={to}
                onChange={(event) => setTo(event.target.value)}
              />
            </Field>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 text-[11px] text-slate-400 sm:flex">
              <CalendarRange className="h-3.5 w-3.5" />
              {data?.generatedAt ? `Generated ${formatDate(data.generatedAt)}` : 'Live data'}
            </span>
            {activeFilters && (
              <Button variant="ghost" size="sm" onClick={resetFilters}>
                <FilterX className="h-4 w-4" /> Reset
              </Button>
            )}
          </div>
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total requests"
          value={totals.tickets || 0}
          hint={`${totals.openTickets || 0} currently open`}
          icon={ClipboardList}
          tone="brand"
        />
        <StatCard
          label="Resolved"
          value={totals.doneTickets || 0}
          hint={`${totals.resolutionRate || 0}% resolution rate`}
          icon={CheckCircle2}
          tone="emerald"
        />
        <StatCard
          label="Overdue"
          value={totals.overdue || 0}
          hint="Past the SLA due date"
          icon={AlarmClock}
          tone="rose"
        />
        <StatCard
          label="Avg. resolution"
          value={`${totals.avgResolutionHours || 0}h`}
          hint="From request to resolution"
          icon={Timer}
          tone="amber"
        />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="ICT assets"
          value={totals.assets || 0}
          hint={`${totals.warrantyExpiring || 0} warranties expiring soon`}
          icon={Boxes}
          tone="sky"
        />
        <StatCard
          label="Employees"
          value={totals.employees || 0}
          hint="Active staff accounts"
          icon={Users}
          tone="violet"
        />
        <StatCard
          label="Open workload"
          value={totals.openTickets || 0}
          hint="Pending, assigned and in progress"
          icon={Wrench}
          tone="brand"
        />
        <StatCard
          label="Resolution rate"
          value={`${totals.resolutionRate || 0}%`}
          hint="Resolved or closed requests"
          icon={Gauge}
          tone="emerald"
        />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader
            title="Request volume"
            subtitle="Created vs resolved over the last six months"
          />
          <div className="p-5 sm:p-6">
            <TrendChart data={monthlyTrend} />
          </div>
        </Card>

        <Card>
          <CardHeader title="Status pipeline" subtitle="Where requests currently sit" />
          <div className="p-5 sm:p-6">
            <Donut
              data={statusData}
              centerValue={totals.tickets || 0}
              centerLabel="Requests"
            />
          </div>
        </Card>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <Card>
          <CardHeader title="Priority mix" subtitle="Urgency of all requests" />
          <div className="p-5 sm:p-6">
            <BarList data={priorityData} />
          </div>
        </Card>
        <Card>
          <CardHeader title="Service categories" subtitle="Requests by support type" />
          <div className="p-5 sm:p-6">
            <BarList data={categoryData} emptyLabel="No requests in this period." />
          </div>
        </Card>
        <Card>
          <CardHeader title="Asset status" subtitle="Condition of tracked equipment" />
          <div className="p-5 sm:p-6">
            <Donut
              data={assetStatusData}
              centerValue={totals.assets || 0}
              centerLabel="Assets"
              size={148}
            />
          </div>
        </Card>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <Card className="overflow-hidden xl:col-span-2">
          <CardHeader
            title="Wing performance"
            subtitle="Assets, employees and requests by wing"
          />
          {wingPerformance.length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px]">
                <thead className="table-head">
                  <tr>
                    <th className="px-5 py-3">Wing</th>
                    <th className="px-5 py-3 text-right">Assets</th>
                    <th className="px-5 py-3 text-right">Employees</th>
                    <th className="px-5 py-3 text-right">Requests</th>
                    <th className="px-5 py-3">Share of requests</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {wingPerformance.map((item) => {
                    const share = totals.tickets
                      ? Math.round((item.tickets / totals.tickets) * 100)
                      : 0;
                    return (
                      <tr key={item._id} className="transition hover:bg-slate-50/70">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <span
                              className="h-2.5 w-2.5 shrink-0 rounded-full"
                              style={{ backgroundColor: item.color }}
                            />
                            <div>
                              <p className="text-sm font-medium text-slate-900">{item.name}</p>
                              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                                {item.code}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-right text-sm text-slate-600">
                          {item.assets}
                        </td>
                        <td className="px-5 py-3.5 text-right text-sm text-slate-600">
                          {item.employees}
                        </td>
                        <td className="px-5 py-3.5 text-right text-sm font-semibold text-slate-900">
                          {item.tickets}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2">
                            <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-100">
                              <div
                                className="h-full rounded-full"
                                style={{
                                  width: `${Math.max(2, share)}%`,
                                  backgroundColor: item.color,
                                }}
                              />
                            </div>
                            <span className="text-[11px] text-slate-400">{share}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              icon={Boxes}
              title="No wing data"
              message="Adjust the filters to see wing performance."
            />
          )}
        </Card>

        <Card>
          <CardHeader title="Asset categories" subtitle="Top equipment types" />
          <div className="p-5 sm:p-6">
            <BarList
              data={assetCategoryData}
              emptyLabel="No assets match the selected filters."
            />
          </div>
        </Card>
      </div>

      <Card className="mt-5 overflow-hidden">
        <CardHeader
          title="Technician performance"
          subtitle="Assignments, open workload and average resolution time"
        />
        {technicianPerformance.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px]">
              <thead className="table-head">
                <tr>
                  <th className="px-5 py-3">Technician</th>
                  <th className="px-5 py-3 text-right">Assigned</th>
                  <th className="px-5 py-3 text-right">Open</th>
                  <th className="px-5 py-3 text-right">Resolved</th>
                  <th className="px-5 py-3 text-right">Avg. hours</th>
                  <th className="px-5 py-3">Completion</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {technicianPerformance.map((tech) => {
                  const completion = tech.assigned
                    ? Math.round((tech.resolved / tech.assigned) * 100)
                    : 0;
                  return (
                    <tr key={tech._id} className="transition hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <Avatar name={tech.name} color={tech.avatarColor} size="sm" />
                          <span className="text-sm font-medium text-slate-900">{tech.name}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-right text-sm text-slate-600">
                        {tech.assigned}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <span
                          className={`inline-flex min-w-7 items-center justify-center rounded-full px-2 py-0.5 text-xs font-semibold ${
                            tech.open > 0
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {tech.open}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right text-sm text-slate-600">
                        {tech.resolved}
                      </td>
                      <td className="px-5 py-3.5 text-right text-sm text-slate-600">
                        {tech.avgHours ? `${tech.avgHours}h` : '—'}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-emerald-500"
                              style={{ width: `${Math.max(2, completion)}%` }}
                            />
                          </div>
                          <span className="text-[11px] text-slate-400">{completion}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icon={Wrench}
            title="No technician activity"
            message="Technician performance appears once requests are assigned."
          />
        )}
      </Card>

      <p className="mt-4 text-center text-[11px] text-slate-400">
        Report generated {data?.generatedAt ? formatDate(data.generatedAt) : 'just now'} · SLA
        targets: critical 4h, high 24h, medium 72h, low 120h
      </p>
    </div>
  );
}
