export function classNames(...values) {
  return values.filter(Boolean).join(' ');
}

export function initials(name = '') {
  return String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] || '')
    .join('')
    .toUpperCase();
}

export function formatDate(value, options = {}) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...options,
  });
}

export function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatTime(value) {
  if (!value) return '—';
  return new Date(value).toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function relativeTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  const diff = date.getTime() - Date.now();
  const abs = Math.abs(diff);
  const minute = 60000;
  const hour = 3600000;
  const day = 86400000;

  const formatter = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  if (abs < minute) return 'just now';
  if (abs < hour) return formatter.format(Math.round(diff / minute), 'minute');
  if (abs < day) return formatter.format(Math.round(diff / hour), 'hour');
  if (abs < day * 30) return formatter.format(Math.round(diff / day), 'day');
  if (abs < day * 365) return formatter.format(Math.round(diff / (day * 30)), 'month');
  return formatter.format(Math.round(diff / (day * 365)), 'year');
}

export function currency(value) {
  const number = Number(value || 0);
  return `৳${number.toLocaleString('en-US')}`;
}

export function titleCase(value = '') {
  return String(value)
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function toDateInput(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000).toISOString().slice(0, 10);
}

export function isOverdue(ticket) {
  if (!ticket?.dueDate) return false;
  if (['resolved', 'closed', 'rejected'].includes(ticket.status)) return false;
  return new Date(ticket.dueDate).getTime() < Date.now();
}

export function dueLabel(ticket) {
  if (!ticket?.dueDate) return 'No due date';
  if (['resolved', 'closed', 'rejected'].includes(ticket.status)) {
    return ticket.resolvedAt ? `Resolved ${formatDate(ticket.resolvedAt)}` : 'Completed';
  }
  return isOverdue(ticket) ? `Overdue · ${formatDate(ticket.dueDate)}` : `Due ${formatDate(ticket.dueDate)}`;
}

export function downloadCsv(filename, headers, rows) {
  const escape = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;
  const lines = [headers.map(escape).join(','), ...rows.map((row) => row.map(escape).join(','))];
  const blob = new Blob([`\uFEFF${lines.join('\r\n')}`], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function fileStamp() {
  const now = new Date();
  return `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
    now.getDate()
  ).padStart(2, '0')}`;
}

export function percentage(value, total) {
  if (!total) return 0;
  return Math.round((Number(value) / Number(total)) * 100);
}

export function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}
