import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock,
  Hand,
  MessageSquare,
  Pencil,
  PlusCircle,
  RefreshCw,
  Send,
  Star,
  Trash2,
  UserPlus,
  Wrench,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api, { apiError } from '../lib/api';
import { useApi } from '../lib/useApi';
import {
  CATEGORY_META,
  CATEGORY_OPTIONS,
  PRIORITY_META,
  PRIORITY_OPTIONS,
  STATUS_META,
  allowedNextStatuses,
} from '../lib/constants';
import {
  classNames,
  formatDate,
  formatDateTime,
  isOverdue,
  relativeTime,
  toDateInput,
} from '../lib/utils';
import CategoryIcon from '../components/CategoryIcon';
import { PriorityBadge, StatusBadge } from '../components/Badges';
import ConfirmDialog from '../components/ConfirmDialog';
import Modal from '../components/Modal';
import {
  Avatar,
  Button,
  Card,
  CardHeader,
  EmptyState,
  Field,
  Input,
  Select,
  Skeleton,
  Textarea,
} from '../components/ui';

const ACTIVITY_META = {
  created: { icon: PlusCircle, tone: 'bg-brand-50 text-brand-600 ring-brand-100' },
  assigned: { icon: UserPlus, tone: 'bg-sky-50 text-sky-600 ring-sky-100' },
  claimed: { icon: Hand, tone: 'bg-sky-50 text-sky-600 ring-sky-100' },
  status: { icon: RefreshCw, tone: 'bg-violet-50 text-violet-600 ring-violet-100' },
  comment: { icon: MessageSquare, tone: 'bg-slate-100 text-slate-600 ring-slate-200' },
  feedback: { icon: Star, tone: 'bg-amber-50 text-amber-600 ring-amber-100' },
  updated: { icon: Pencil, tone: 'bg-slate-100 text-slate-600 ring-slate-200' },
  system: { icon: ClipboardList, tone: 'bg-slate-100 text-slate-600 ring-slate-200' },
};

function toDateTimeLocal(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000).toISOString().slice(0, 16);
}

function Stars({ value = 0, size = 'h-4 w-4' }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((item) => (
        <Star
          key={item}
          className={classNames(
            size,
            item <= value ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
          )}
        />
      ))}
    </div>
  );
}

function DetailRow({ label, children }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5">
      <span className="text-xs text-slate-500">{label}</span>
      <span className="text-right text-xs font-medium text-slate-800">{children}</span>
    </div>
  );
}

function AssignModal({ open, onClose, ticket, technicians, onSubmit, loading }) {
  const [technicianId, setTechnicianId] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!open) return;
    setTechnicianId(ticket.assignedTo?._id || '');
    setDueDate(toDateTimeLocal(ticket.dueDate));
    setNote('');
  }, [open, ticket]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={ticket.assignedTo ? 'Reassign technician' : 'Assign technician'}
      subtitle={`${ticket.ticketNo} · ${ticket.title}`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            onClick={() => onSubmit({ technicianId, dueDate, note })}
            loading={loading}
            disabled={!technicianId}
          >
            <UserPlus className="h-4 w-4" />
            {ticket.assignedTo ? 'Reassign' : 'Assign'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="Technician" htmlFor="technician" required>
          <Select
            id="technician"
            value={technicianId}
            onChange={(event) => setTechnicianId(event.target.value)}
          >
            <option value="">Select a technician</option>
            {technicians.map((tech) => (
              <option key={tech._id} value={tech._id}>
                {tech.name} — {tech.designation || 'Technician'}
              </option>
            ))}
          </Select>
        </Field>
        <Field
          label="SLA due date"
          htmlFor="dueDate"
          hint="Leave as-is to keep the due date calculated from priority."
        >
          <Input
            id="dueDate"
            type="datetime-local"
            value={dueDate}
            onChange={(event) => setDueDate(event.target.value)}
          />
        </Field>
        <Field label="Assignment note" htmlFor="assignNote" hint="Optional note shown in the timeline.">
          <Textarea
            id="assignNote"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Example: Please check the network point first."
            rows={3}
          />
        </Field>
      </div>
    </Modal>
  );
}

function StatusModal({ open, onClose, ticket, user, onSubmit, loading }) {
  const targets = allowedNextStatuses(user.role, ticket.status);
  const [target, setTarget] = useState(targets[0] || '');
  const [note, setNote] = useState('');
  const [resolution, setResolution] = useState(ticket.resolution || '');

  useEffect(() => {
    if (!open) return;
    setTarget(targets[0] || '');
    setNote('');
    setResolution(ticket.resolution || '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Update request status"
      subtitle={`${ticket.ticketNo} · current status: ${STATUS_META[ticket.status]?.label}`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            onClick={() => onSubmit({ status: target, note, resolution })}
            loading={loading}
            disabled={!target}
          >
            Update status
          </Button>
        </>
      }
    >
      {targets.length === 0 ? (
        <p className="text-sm text-slate-500">
          No status changes are available for your role at this stage.
        </p>
      ) : (
        <div className="space-y-4">
          <Field label="New status" htmlFor="status" required>
            <Select id="status" value={target} onChange={(event) => setTarget(event.target.value)}>
              {targets.map((status) => (
                <option key={status} value={status}>
                  {STATUS_META[status]?.label || status}
                </option>
              ))}
            </Select>
          </Field>
          {target === 'resolved' && (
            <Field
              label="Resolution note"
              htmlFor="resolution"
              required
              hint="Explain what was done so the requester knows the outcome."
            >
              <Textarea
                id="resolution"
                value={resolution}
                onChange={(event) => setResolution(event.target.value)}
                placeholder="Example: Replaced the faulty patch cable and tested the connection."
                rows={4}
              />
            </Field>
          )}
          <Field label="Note" htmlFor="statusNote" hint="Optional context added to the activity timeline.">
            <Textarea
              id="statusNote"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Add a short note for the requester or team…"
              rows={3}
            />
          </Field>
        </div>
      )}
    </Modal>
  );
}

function EditModal({ open, onClose, ticket, onSubmit, loading }) {
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: '',
    priority: '',
    contactPhone: '',
  });

  useEffect(() => {
    if (!open) return;
    setForm({
      title: ticket.title || '',
      description: ticket.description || '',
      category: ticket.category || '',
      priority: ticket.priority || 'medium',
      contactPhone: ticket.contactPhone || '',
    });
  }, [open, ticket]);

  const update = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }));

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Edit request details"
      subtitle={ticket.ticketNo}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={() => onSubmit(form)} loading={loading}>
            Save changes
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="Title" htmlFor="editTitle" required>
          <Input id="editTitle" value={form.title} onChange={update('title')} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Service category" htmlFor="editCategory" required>
            <Select id="editCategory" value={form.category} onChange={update('category')}>
              {CATEGORY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Priority" htmlFor="editPriority" required>
            <Select id="editPriority" value={form.priority} onChange={update('priority')}>
              {PRIORITY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <Field label="Description" htmlFor="editDescription" required>
          <Textarea
            id="editDescription"
            value={form.description}
            onChange={update('description')}
            rows={5}
          />
        </Field>
        <Field label="Contact phone" htmlFor="editPhone">
          <Input id="editPhone" value={form.contactPhone} onChange={update('contactPhone')} />
        </Field>
      </div>
    </Modal>
  );
}

export default function RequisitionDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const { data, loading, error, reload } = useApi(`/requisitions/${id}`);
  const { data: techData } = useApi('/users/technicians', {
    enabled: user.role === 'admin',
  });

  const [modal, setModal] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [comment, setComment] = useState('');
  const [commentLoading, setCommentLoading] = useState(false);
  const [rating, setRating] = useState(0);
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackLoading, setFeedbackLoading] = useState(false);

  const ticket = data?.item;
  const technicians = techData?.items || [];

  useEffect(() => {
    if (!ticket) return;
    setRating(ticket.feedback?.rating || 0);
    setFeedbackText(ticket.feedback?.comment || '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ticket?._id]);

  if (loading && !ticket) {
    return (
      <div className="page-shell">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="mt-4 h-8 w-2/3" />
        <Skeleton className="mt-2 h-4 w-1/3" />
        <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_360px]">
          <div className="space-y-5">
            <Skeleton className="h-40 rounded-2xl" />
            <Skeleton className="h-72 rounded-2xl" />
          </div>
          <div className="space-y-5">
            <Skeleton className="h-64 rounded-2xl" />
            <Skeleton className="h-40 rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <div className="page-shell">
        <Card>
          <EmptyState
            icon={AlertTriangle}
            title="Request not found"
            message={error || 'This requisition may have been removed or you do not have access to it.'}
            action={
              <Link to="/requisitions">
                <Button>Back to requests</Button>
              </Link>
            }
          />
        </Card>
      </div>
    );
  }

  const isRequester = String(ticket.requester?._id) === String(user._id);
  const isAssignedTech =
    user.role === 'technician' && String(ticket.assignedTo?._id) === String(user._id);
  const canEdit = user.role === 'admin' || (isRequester && ticket.status === 'pending');
  const canComment =
    user.role === 'admin' || isRequester || (user.role === 'technician' && ticket.assignedTo);
  const isDone = ['resolved', 'closed'].includes(ticket.status);
  const overdue = isOverdue(ticket);
  const activity = ticket.activity || [];

  const statusTargets = allowedNextStatuses(user.role, ticket.status);
  const showAdminStatus = user.role === 'admin' && statusTargets.length > 0;

  const quickAction = async (path, body, message, closeConfirm = true) => {
    setActionLoading(true);
    try {
      await api.post(`/requisitions/${ticket._id}${path}`, body);
      toast.success(message);
      if (closeConfirm) setConfirm(null);
      reload();
    } catch (err) {
      toast.error(apiError(err));
    } finally {
      setActionLoading(false);
    }
  };

  const handleAssign = async (payload) => {
    setActionLoading(true);
    try {
      await api.post(`/requisitions/${ticket._id}/assign`, payload);
      toast.success('Technician assigned and requester timeline updated.');
      setModal(null);
      reload();
    } catch (err) {
      toast.error(apiError(err));
    } finally {
      setActionLoading(false);
    }
  };

  const handleStatus = async (payload) => {
    setActionLoading(true);
    try {
      await api.post(`/requisitions/${ticket._id}/status`, payload);
      toast.success(`Status updated to ${STATUS_META[payload.status]?.label}.`);
      setModal(null);
      reload();
    } catch (err) {
      toast.error(apiError(err));
    } finally {
      setActionLoading(false);
    }
  };

  const handleEdit = async (form) => {
    setActionLoading(true);
    try {
      await api.patch(`/requisitions/${ticket._id}`, form);
      toast.success('Request details updated.');
      setModal(null);
      reload();
    } catch (err) {
      toast.error(apiError(err));
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    setActionLoading(true);
    try {
      await api.delete(`/requisitions/${ticket._id}`);
      toast.success('Requisition deleted.');
      navigate('/requisitions');
    } catch (err) {
      toast.error(apiError(err));
      setActionLoading(false);
    }
  };

  const handleComment = async (event) => {
    event.preventDefault();
    if (!comment.trim()) return;
    setCommentLoading(true);
    try {
      await api.post(`/requisitions/${ticket._id}/comments`, { message: comment });
      setComment('');
      toast.success('Comment added.');
      reload();
    } catch (err) {
      toast.error(apiError(err));
    } finally {
      setCommentLoading(false);
    }
  };

  const handleFeedback = async (event) => {
    event.preventDefault();
    if (!rating) {
      toast.error('Please select a star rating.');
      return;
    }
    setFeedbackLoading(true);
    try {
      await api.post(`/requisitions/${ticket._id}/feedback`, {
        rating,
        comment: feedbackText,
      });
      toast.success('Thank you for your feedback.');
      reload();
    } catch (err) {
      toast.error(apiError(err));
    } finally {
      setFeedbackLoading(false);
    }
  };

  const dueProgress = (() => {
    if (isDone) return 100;
    if (!ticket.dueDate || !ticket.createdAt) return 0;
    const start = new Date(ticket.createdAt).getTime();
    const end = new Date(ticket.dueDate).getTime();
    const now = Date.now();
    if (end <= start) return 100;
    return Math.min(100, Math.max(0, ((now - start) / (end - start)) * 100));
  })();

  return (
    <div className="page-shell">
      <Link
        to="/requisitions"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-slate-700"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to service requests
      </Link>

      <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-semibold text-slate-400">
              {ticket.ticketNo}
            </span>
            <StatusBadge status={ticket.status} />
            <PriorityBadge priority={ticket.priority} />
            {overdue && (
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 ring-1 ring-inset ring-rose-200">
                <AlertTriangle className="h-3 w-3" /> Overdue
              </span>
            )}
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            {ticket.title}
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Submitted by{' '}
            <span className="font-medium text-slate-700">{ticket.requester?.name}</span> ·{' '}
            {relativeTime(ticket.createdAt)} · {ticket.wing?.name}
            {ticket.room ? ` / ${ticket.room}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {user.role === 'admin' && !['resolved', 'closed', 'rejected'].includes(ticket.status) && (
            <Button onClick={() => setModal('assign')}>
              <UserPlus className="h-4 w-4" />
              {ticket.assignedTo ? 'Reassign' : 'Assign'}
            </Button>
          )}
          {user.role === 'technician' &&
            ticket.status === 'pending' &&
            !ticket.assignedTo && (
              <Button
                onClick={() =>
                  quickAction('/claim', {}, 'Request claimed and added to your queue.')
                }
                loading={actionLoading}
              >
                <Hand className="h-4 w-4" /> Claim request
              </Button>
            )}
          {isAssignedTech && ticket.status === 'assigned' && (
            <Button
              onClick={() =>
                quickAction(
                  '/status',
                  { status: 'in_progress', note: 'Work started.' },
                  'Work started on this request.'
                )
              }
              loading={actionLoading}
            >
              <Wrench className="h-4 w-4" /> Start work
            </Button>
          )}
          {isAssignedTech && ticket.status === 'in_progress' && (
            <Button onClick={() => setModal('status')}>
              <CheckCircle2 className="h-4 w-4" /> Mark resolved
            </Button>
          )}
          {isRequester && ticket.status === 'pending' && (
            <Button variant="danger" onClick={() => setConfirm('cancel')}>
              <XCircle className="h-4 w-4" /> Cancel
            </Button>
          )}
          {isRequester && ticket.status === 'resolved' && (
            <Button
              onClick={() =>
                quickAction('/status', { status: 'closed' }, 'Request closed. Thank you.')
              }
              loading={actionLoading}
            >
              <CheckCircle2 className="h-4 w-4" /> Close request
            </Button>
          )}
          {canEdit && (
            <Button variant="secondary" size="icon" onClick={() => setModal('edit')} title="Edit request">
              <Pencil className="h-4 w-4" />
            </Button>
          )}
          {showAdminStatus && (
            <Button variant="secondary" onClick={() => setModal('status')}>
              <RefreshCw className="h-4 w-4" /> Update status
            </Button>
          )}
          {user.role === 'admin' && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setConfirm('delete')}
              title="Delete request"
              className="text-rose-500 hover:bg-rose-50"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_360px]">
        <div className="space-y-5">
          <Card>
            <CardHeader
              title="Issue description"
              action={
                <span className="inline-flex items-center gap-2 rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs text-slate-600 ring-1 ring-inset ring-slate-200">
                  <CategoryIcon category={ticket.category} size="sm" className="h-6 w-6 rounded-md" />
                  {CATEGORY_META[ticket.category]?.label || ticket.category}
                </span>
              }
            />
            <div className="px-5 py-5 sm:px-6">
              <p className="whitespace-pre-wrap text-sm leading-7 text-slate-600">
                {ticket.description}
              </p>
            </div>
          </Card>

          {ticket.asset && (
            <Card>
              <CardHeader title="Related asset" subtitle="Equipment linked to this request" />
              <div className="flex flex-wrap items-center gap-4 px-5 py-5 sm:px-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-inset ring-brand-100">
                  <ClipboardList className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-900">{ticket.asset.name}</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    <span className="font-mono">{ticket.asset.assetTag}</span>
                    {ticket.asset.brand ? ` · ${ticket.asset.brand}` : ''}
                    {ticket.asset.model ? ` ${ticket.asset.model}` : ''}
                  </p>
                </div>
                <div className="text-right text-xs text-slate-500">
                  <p>
                    {ticket.asset.room || ticket.room || '—'} · {ticket.wing?.code}
                  </p>
                  <p className="mt-0.5 capitalize">{ticket.asset.status?.replace('_', ' ')}</p>
                </div>
              </div>
            </Card>
          )}

          <Card>
            <CardHeader
              title="Activity timeline"
              subtitle="Every update, comment and status change"
              action={
                <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                  <Clock className="h-3.5 w-3.5" />
                  {activity.length} events
                </span>
              }
            />
            <div className="px-5 py-5 sm:px-6">
              <ol className="relative">
                {activity.map((item, index) => {
                  const meta = ACTIVITY_META[item.type] || ACTIVITY_META.system;
                  const Icon = meta.icon;
                  return (
                    <li key={item._id || index} className="relative flex gap-3 pb-6 last:pb-0">
                      {index !== activity.length - 1 && (
                        <span className="absolute left-[15px] top-9 h-[calc(100%-1.75rem)] w-px bg-slate-200" />
                      )}
                      <span
                        className={classNames(
                          'z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset',
                          meta.tone
                        )}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1 pt-0.5">
                        {item.type === 'comment' ? (
                          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3">
                            <p className="whitespace-pre-wrap text-sm leading-6 text-slate-700">
                              {item.message}
                            </p>
                          </div>
                        ) : (
                          <p className="text-sm leading-6 text-slate-700">{item.message}</p>
                        )}
                        <p className="mt-1 text-[10px] text-slate-400">
                          {item.by?.name ? `${item.by.name} · ` : ''}
                          {formatDateTime(item.at)}
                        </p>
                      </div>
                    </li>
                  );
                })}
                {!activity.length && (
                  <p className="py-4 text-sm text-slate-400">No activity recorded yet.</p>
                )}
              </ol>

              {canComment && (
                <form onSubmit={handleComment} className="mt-5 border-t border-slate-100 pt-5">
                  <div className="flex items-start gap-3">
                    <Avatar
                      name={user.name}
                      color={user.avatarColor}
                      size="sm"
                      className="mt-0.5"
                    />
                    <div className="flex-1">
                      <Textarea
                        value={comment}
                        onChange={(event) => setComment(event.target.value)}
                        placeholder="Add a comment or ask for an update…"
                        rows={3}
                        maxLength={2000}
                      />
                      <div className="mt-2 flex justify-end">
                        <Button
                          type="submit"
                          size="sm"
                          loading={commentLoading}
                          disabled={!comment.trim()}
                        >
                          {!commentLoading && <Send className="h-3.5 w-3.5" />}
                          Post comment
                        </Button>
                      </div>
                    </div>
                  </div>
                </form>
              )}
            </div>
          </Card>
        </div>

        <aside className="space-y-5">
          <Card>
            <CardHeader title="Request details" />
            <div className="divide-y divide-slate-100 px-5 py-2 sm:px-6">
              <DetailRow label="Requester">
                <span className="inline-flex items-center gap-2">
                  <Avatar
                    name={ticket.requester?.name}
                    color={ticket.requester?.avatarColor}
                    size="xs"
                  />
                  <span>
                    <span className="block">{ticket.requester?.name}</span>
                    <span className="block text-[10px] font-normal text-slate-400">
                      {ticket.requester?.designation || ticket.requester?.email}
                    </span>
                  </span>
                </span>
              </DetailRow>
              <DetailRow label="Wing / Room">
                {ticket.wing?.name}
                <span className="block text-[10px] font-normal text-slate-400">
                  {ticket.room || 'Room not specified'}
                </span>
              </DetailRow>
              <DetailRow label="Category">
                {CATEGORY_META[ticket.category]?.label || ticket.category}
              </DetailRow>
              <DetailRow label="Priority">
                <PriorityBadge priority={ticket.priority} />
              </DetailRow>
              <DetailRow label="Assigned technician">
                {ticket.assignedTo ? (
                  <span className="inline-flex items-center gap-2">
                    <Avatar
                      name={ticket.assignedTo.name}
                      color={ticket.assignedTo.avatarColor}
                      size="xs"
                    />
                    {ticket.assignedTo.name}
                  </span>
                ) : (
                  <span className="text-slate-400">Not assigned yet</span>
                )}
              </DetailRow>
              <DetailRow label="Created">{formatDateTime(ticket.createdAt)}</DetailRow>
              <DetailRow label="Contact phone">{ticket.contactPhone || '—'}</DetailRow>
              {ticket.resolvedAt && (
                <DetailRow label="Resolved">{formatDateTime(ticket.resolvedAt)}</DetailRow>
              )}
              {ticket.closedAt && (
                <DetailRow label="Closed">{formatDateTime(ticket.closedAt)}</DetailRow>
              )}
            </div>
            {ticket.resolution && (
              <div className="border-t border-slate-100 bg-emerald-50/50 px-5 py-4 sm:px-6">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-700">
                  Resolution
                </p>
                <p className="mt-1.5 text-xs leading-5 text-emerald-900/80">{ticket.resolution}</p>
              </div>
            )}
          </Card>

          <Card className={overdue ? 'border-rose-200' : ''}>
            <CardHeader title="SLA tracker" subtitle="Response target for this request" />
            <div className="px-5 py-5 sm:px-6">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">Due date</span>
                <span
                  className={classNames(
                    'font-semibold',
                    overdue ? 'text-rose-600' : 'text-slate-800'
                  )}
                >
                  {formatDateTime(ticket.dueDate)}
                </span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className={classNames(
                    'h-full rounded-full transition-all duration-500',
                    isDone ? 'bg-emerald-500' : overdue ? 'bg-rose-500' : 'bg-brand-500'
                  )}
                  style={{ width: `${dueProgress}%` }}
                />
              </div>
              <p className="mt-2 text-[11px] text-slate-500">
                {isDone
                  ? 'This request has been completed.'
                  : overdue
                    ? `Overdue by ${relativeTime(ticket.dueDate)}`
                    : `Due ${relativeTime(ticket.dueDate)}`}
              </p>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <div className="rounded-lg bg-slate-50 px-3 py-2">
                  <p className="text-[10px] uppercase tracking-wider text-slate-400">Created</p>
                  <p className="mt-0.5 text-xs font-medium text-slate-700">
                    {formatDate(ticket.createdAt)}
                  </p>
                </div>
                <div className="rounded-lg bg-slate-50 px-3 py-2">
                  <p className="text-[10px] uppercase tracking-wider text-slate-400">Priority</p>
                  <p className="mt-0.5 text-xs font-medium capitalize text-slate-700">
                    {ticket.priority}
                  </p>
                </div>
              </div>
            </div>
          </Card>

          {(isRequester || ticket.feedback) && (
            <Card>
              <CardHeader
                title="Service feedback"
                subtitle={isRequester ? 'Rate the support you received' : 'Requester feedback'}
              />
              <div className="px-5 py-5 sm:px-6">
                {ticket.feedback && !isRequester && (
                  <div>
                    <Stars value={ticket.feedback.rating} size="h-5 w-5" />
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {ticket.feedback.comment || 'No comment provided.'}
                    </p>
                    <p className="mt-2 text-[10px] text-slate-400">
                      {ticket.requester?.name} · {formatDateTime(ticket.feedback.at)}
                    </p>
                  </div>
                )}

                {isRequester && isDone && (
                  <form onSubmit={handleFeedback} className="space-y-3">
                    <div>
                      <p className="mb-1.5 text-xs font-medium text-slate-600">
                        {ticket.feedback ? 'Your rating' : 'How was the service?'}
                      </p>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((value) => (
                          <button
                            key={value}
                            type="button"
                            onClick={() => setRating(value)}
                            className="rounded p-0.5 transition hover:scale-110"
                            aria-label={`Rate ${value} out of 5`}
                          >
                            <Star
                              className={classNames(
                                'h-7 w-7',
                                value <= rating
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-slate-200'
                              )}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                    <Textarea
                      value={feedbackText}
                      onChange={(event) => setFeedbackText(event.target.value)}
                      placeholder="Tell us how the service went (optional)…"
                      rows={3}
                      maxLength={500}
                    />
                    <Button type="submit" size="sm" loading={feedbackLoading}>
                      {ticket.feedback ? 'Update feedback' : 'Submit feedback'}
                    </Button>
                  </form>
                )}

                {isRequester && !isDone && (
                  <p className="text-xs leading-5 text-slate-500">
                    You can rate the service once the ICT team marks this request as resolved.
                  </p>
                )}
              </div>
            </Card>
          )}

          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-start gap-2.5">
              <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <p className="text-[11px] leading-5 text-slate-500">
                Ticket numbers and the full activity timeline are kept for audit. SLA targets are
                based on the priority selected when the request was created.
              </p>
            </div>
          </div>
        </aside>
      </div>

      <AssignModal
        open={modal === 'assign'}
        onClose={() => setModal(null)}
        ticket={ticket}
        technicians={technicians}
        onSubmit={handleAssign}
        loading={actionLoading}
      />

      <StatusModal
        open={modal === 'status'}
        onClose={() => setModal(null)}
        ticket={ticket}
        user={user}
        onSubmit={handleStatus}
        loading={actionLoading}
      />

      <EditModal
        open={modal === 'edit'}
        onClose={() => setModal(null)}
        ticket={ticket}
        onSubmit={handleEdit}
        loading={actionLoading}
      />

      <ConfirmDialog
        open={confirm === 'cancel'}
        onClose={() => setConfirm(null)}
        onConfirm={() =>
          quickAction(
            '/status',
            { status: 'rejected', note: 'Cancelled by the requester.' },
            'Request cancelled.'
          )
        }
        title="Cancel this request?"
        message="The ICT team will stop working on this request. You can still view it in your request history."
        confirmLabel="Cancel request"
        danger
        loading={actionLoading}
      />

      <ConfirmDialog
        open={confirm === 'close'}
        onClose={() => setConfirm(null)}
        onConfirm={() => quickAction('/status', { status: 'closed' }, 'Request closed.')}
        title="Close this request?"
        message="Confirm that the issue has been resolved to your satisfaction. You can still submit feedback afterwards."
        confirmLabel="Close request"
        loading={actionLoading}
      />

      <ConfirmDialog
        open={confirm === 'delete'}
        onClose={() => setConfirm(null)}
        onConfirm={handleDelete}
        title="Delete this requisition?"
        message="This permanently removes the ticket, its comments and history. This action cannot be undone."
        confirmLabel="Delete permanently"
        danger
        loading={actionLoading}
      />
    </div>
  );
}
