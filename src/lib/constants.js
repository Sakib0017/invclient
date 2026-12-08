export const STATUS_META = {
  pending: {
    label: 'Pending',
    className: 'bg-amber-50 text-amber-700 ring-amber-200',
    dot: 'bg-amber-500',
    color: '#f59e0b',
  },
  assigned: {
    label: 'Assigned',
    className: 'bg-sky-50 text-sky-700 ring-sky-200',
    dot: 'bg-sky-500',
    color: '#0ea5e9',
  },
  in_progress: {
    label: 'In Progress',
    className: 'bg-violet-50 text-violet-700 ring-violet-200',
    dot: 'bg-violet-500',
    color: '#8b5cf6',
  },
  resolved: {
    label: 'Resolved',
    className: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    dot: 'bg-emerald-500',
    color: '#10b981',
  },
  closed: {
    label: 'Closed',
    className: 'bg-slate-100 text-slate-600 ring-slate-200',
    dot: 'bg-slate-400',
    color: '#94a3b8',
  },
  rejected: {
    label: 'Rejected',
    className: 'bg-rose-50 text-rose-700 ring-rose-200',
    dot: 'bg-rose-500',
    color: '#ef4444',
  },
};

export const STATUS_TABS = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'assigned', label: 'Assigned' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'closed', label: 'Closed' },
  { value: 'rejected', label: 'Rejected' },
];

export const PRIORITY_META = {
  low: {
    label: 'Low',
    className: 'bg-slate-100 text-slate-600 ring-slate-200',
    dot: 'bg-slate-400',
    color: '#94a3b8',
  },
  medium: {
    label: 'Medium',
    className: 'bg-sky-50 text-sky-700 ring-sky-200',
    dot: 'bg-sky-500',
    color: '#0ea5e9',
  },
  high: {
    label: 'High',
    className: 'bg-amber-50 text-amber-700 ring-amber-200',
    dot: 'bg-amber-500',
    color: '#f59e0b',
  },
  critical: {
    label: 'Critical',
    className: 'bg-rose-50 text-rose-700 ring-rose-200',
    dot: 'bg-rose-500',
    color: '#ef4444',
  },
};

export const ASSET_STATUS_META = {
  in_use: {
    label: 'In Use',
    className: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    dot: 'bg-emerald-500',
    color: '#10b981',
  },
  in_stock: {
    label: 'In Stock',
    className: 'bg-sky-50 text-sky-700 ring-sky-200',
    dot: 'bg-sky-500',
    color: '#0ea5e9',
  },
  under_repair: {
    label: 'Under Repair',
    className: 'bg-amber-50 text-amber-700 ring-amber-200',
    dot: 'bg-amber-500',
    color: '#f59e0b',
  },
  retired: {
    label: 'Retired',
    className: 'bg-slate-100 text-slate-600 ring-slate-200',
    dot: 'bg-slate-400',
    color: '#94a3b8',
  },
  lost: {
    label: 'Lost',
    className: 'bg-rose-50 text-rose-700 ring-rose-200',
    dot: 'bg-rose-500',
    color: '#ef4444',
  },
};

export const CONDITION_META = {
  excellent: { label: 'Excellent', className: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
  good: { label: 'Good', className: 'bg-sky-50 text-sky-700 ring-sky-200' },
  fair: { label: 'Fair', className: 'bg-amber-50 text-amber-700 ring-amber-200' },
  poor: { label: 'Poor', className: 'bg-rose-50 text-rose-700 ring-rose-200' },
};

export const ROLE_META = {
  admin: { label: 'Administrator', className: 'bg-brand-50 text-brand-700 ring-brand-200' },
  technician: { label: 'Technician', className: 'bg-sky-50 text-sky-700 ring-sky-200' },
  employee: { label: 'Employee', className: 'bg-slate-100 text-slate-600 ring-slate-200' },
};

export const CATEGORY_META = {
  printer_servicing: {
    label: 'Printer Servicing',
    description: 'Jams, toner, drivers, network printing',
    tone: 'bg-sky-50 text-sky-600 ring-sky-100',
    color: '#0ea5e9',
  },
  cpu_servicing: {
    label: 'CPU / Desktop Servicing',
    description: 'Slow performance, overheating, startup',
    tone: 'bg-brand-50 text-brand-600 ring-brand-100',
    color: '#3b66f5',
  },
  scanner_servicing: {
    label: 'Scanner Servicing',
    description: 'Not detected, blank scans, drivers',
    tone: 'bg-violet-50 text-violet-600 ring-violet-100',
    color: '#8b5cf6',
  },
  internet_issue: {
    label: 'Internet Issue',
    description: 'No connection, slow browsing, unstable link',
    tone: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
    color: '#10b981',
  },
  network_issue: {
    label: 'Network Issue',
    description: 'Switch, router, LAN port, cabling',
    tone: 'bg-teal-50 text-teal-600 ring-teal-100',
    color: '#14b8a6',
  },
  software_issue: {
    label: 'Software Issue',
    description: 'Installation, licensing, application errors',
    tone: 'bg-amber-50 text-amber-600 ring-amber-100',
    color: '#f59e0b',
  },
  hardware_failure: {
    label: 'Hardware Failure',
    description: 'Power, boot, battery, component failure',
    tone: 'bg-rose-50 text-rose-600 ring-rose-100',
    color: '#ef4444',
  },
  projector_issue: {
    label: 'Projector Issue',
    description: 'Display, signal, lamp or focus problem',
    tone: 'bg-orange-50 text-orange-600 ring-orange-100',
    color: '#f97316',
  },
  other: {
    label: 'Other Request',
    description: 'Anything else the ICT team should look at',
    tone: 'bg-slate-100 text-slate-600 ring-slate-200',
    color: '#64748b',
  },
};

export const CATEGORY_OPTIONS = Object.entries(CATEGORY_META).map(([value, meta]) => ({
  value,
  ...meta,
}));

export const ASSET_CATEGORY_META = {
  desktop: { label: 'Desktop / CPU', tone: 'bg-brand-50 text-brand-600 ring-brand-100' },
  laptop: { label: 'Laptop', tone: 'bg-violet-50 text-violet-600 ring-violet-100' },
  printer: { label: 'Printer', tone: 'bg-sky-50 text-sky-600 ring-sky-100' },
  scanner: { label: 'Scanner', tone: 'bg-teal-50 text-teal-600 ring-teal-100' },
  monitor: { label: 'Monitor', tone: 'bg-emerald-50 text-emerald-600 ring-emerald-100' },
  ups: { label: 'UPS', tone: 'bg-amber-50 text-amber-600 ring-amber-100' },
  router: { label: 'Router', tone: 'bg-orange-50 text-orange-600 ring-orange-100' },
  switch: { label: 'Switch', tone: 'bg-cyan-50 text-cyan-600 ring-cyan-100' },
  projector: { label: 'Projector', tone: 'bg-rose-50 text-rose-600 ring-rose-100' },
  photocopier: { label: 'Photocopier', tone: 'bg-slate-100 text-slate-600 ring-slate-200' },
  server: { label: 'Server', tone: 'bg-indigo-50 text-indigo-600 ring-indigo-100' },
  accessory: { label: 'Accessory', tone: 'bg-slate-100 text-slate-600 ring-slate-200' },
  other: { label: 'Other', tone: 'bg-slate-100 text-slate-600 ring-slate-200' },
};

export const ASSET_CATEGORY_OPTIONS = Object.entries(ASSET_CATEGORY_META).map(
  ([value, meta]) => ({ value, ...meta })
);

export const ASSET_STATUS_OPTIONS = Object.entries(ASSET_STATUS_META).map(([value, meta]) => ({
  value,
  label: meta.label,
}));

export const CONDITION_OPTIONS = Object.entries(CONDITION_META).map(([value, meta]) => ({
  value,
  label: meta.label,
}));

export const PRIORITY_OPTIONS = Object.entries(PRIORITY_META).map(([value, meta]) => ({
  value,
  ...meta,
}));

export const ROOM_TYPES = [
  { value: 'office', label: 'Office' },
  { value: 'lab', label: 'Computer Lab' },
  { value: 'server_room', label: 'Server Room' },
  { value: 'storage', label: 'Storage' },
  { value: 'reception', label: 'Reception' },
  { value: 'meeting_room', label: 'Meeting Room' },
];

export const ROOM_TYPE_LABELS = ROOM_TYPES.reduce((acc, item) => {
  acc[item.value] = item.label;
  return acc;
}, {});

export const SLA_INFO = [
  { priority: 'Critical', hours: '4 hours', tone: 'text-rose-600' },
  { priority: 'High', hours: '24 hours', tone: 'text-amber-600' },
  { priority: 'Medium', hours: '3 days', tone: 'text-sky-600' },
  { priority: 'Low', hours: '5 days', tone: 'text-slate-600' },
];

export const AVATAR_COLORS = [
  '#4f46e5',
  '#0ea5e9',
  '#10b981',
  '#f59e0b',
  '#ef4444',
  '#8b5cf6',
  '#ec4899',
  '#14b8a6',
  '#f97316',
  '#64748b',
];

export const WING_COLORS = [
  '#4f46e5',
  '#0ea5e9',
  '#8b5cf6',
  '#10b981',
  '#f59e0b',
  '#ef4444',
  '#64748b',
  '#ec4899',
  '#14b8a6',
];

export const TRANSITIONS = {
  pending: ['assigned', 'in_progress', 'rejected'],
  assigned: ['in_progress', 'pending', 'rejected'],
  in_progress: ['resolved', 'assigned', 'rejected'],
  resolved: ['closed', 'in_progress'],
  closed: ['in_progress'],
  rejected: ['pending'],
};

export const ROLE_TARGETS = {
  admin: ['pending', 'assigned', 'in_progress', 'resolved', 'closed', 'rejected'],
  technician: ['in_progress', 'resolved'],
  employee: ['closed', 'rejected'],
};

export function allowedNextStatuses(role, status) {
  const transitions = TRANSITIONS[status] || [];
  const targets = ROLE_TARGETS[role] || [];
  return transitions.filter((item) => targets.includes(item));
}
