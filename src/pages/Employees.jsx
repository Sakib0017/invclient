import { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  FilterX,
  Mail,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  UserCheck,
  UserX,
  Users,
  Wrench,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api, { apiError } from '../lib/api';
import { useApi, useDebounce } from '../lib/useApi';
import { AVATAR_COLORS, ROLE_META } from '../lib/constants';
import { classNames, formatDate } from '../lib/utils';
import { RoleBadge } from '../components/Badges';
import ConfirmDialog from '../components/ConfirmDialog';
import Modal from '../components/Modal';
import Pagination from '../components/Pagination';
import StatCard from '../components/StatCard';
import {
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  Field,
  Input,
  PageHeader,
  Select,
  Skeleton,
} from '../components/ui';

const ROLE_OPTIONS = Object.entries(ROLE_META).map(([value, meta]) => ({
  value,
  label: meta.label,
}));

const ROOM_SUGGESTIONS = ['ICT-301', 'ICT-302', 'ICT-303'];

function EmployeeFormModal({ open, onClose, member, wings, onSaved }) {
  const toast = useToast();
  const isEdit = Boolean(member);
  const [form, setForm] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError('');
    setForm({
      name: member?.name || '',
      email: member?.email || '',
      password: '',
      role: member?.role || 'employee',
      employeeId: member?.employeeId || '',
      designation: member?.designation || '',
      phone: member?.phone || '',
      wing: member?.wing?._id || member?.wing || '',
      room: member?.room || '',
      avatarColor: member?.avatarColor || AVATAR_COLORS[0],
      isActive: member?.isActive ?? true,
    });
  }, [open, member]);

  const update = (field) => (event) =>
    setForm((prev) => ({ ...prev, [field]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!form.name?.trim() || !form.email?.trim()) {
      setError('Name and email address are required.');
      return;
    }
    if (!isEdit && (!form.password || form.password.length < 6)) {
      setError('Set an initial password of at least 6 characters.');
      return;
    }
    if (isEdit && form.password && form.password.length < 6) {
      setError('The new password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        role: form.role,
        employeeId: form.employeeId.trim() || undefined,
        designation: form.designation.trim(),
        phone: form.phone.trim(),
        wing: form.wing || null,
        room: form.room.trim(),
        avatarColor: form.avatarColor,
      };
      if (form.password) payload.password = form.password;
      if (isEdit) payload.isActive = Boolean(form.isActive);

      if (isEdit) {
        await api.patch(`/users/${member._id}`, payload);
        toast.success('Employee record updated.');
      } else {
        await api.post('/users', payload);
        toast.success('Employee account created.');
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Edit employee' : 'Add employee'}
      subtitle={
        isEdit ? member.name : 'Create an account for a staff member or technician'
      }
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} loading={loading}>
            {isEdit ? 'Save changes' : 'Create account'}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name" htmlFor="empName" required>
            <Input
              id="empName"
              value={form.name || ''}
              onChange={update('name')}
              placeholder="Example: Farhana Akter"
            />
          </Field>
          <Field label="Email address" htmlFor="empEmail" required>
            <Input
              id="empEmail"
              type="email"
              value={form.email || ''}
              onChange={update('email')}
              placeholder="name@ictinv.com"
            />
          </Field>

          <Field
            label={isEdit ? 'Reset password' : 'Initial password'}
            htmlFor="empPassword"
            required={!isEdit}
            hint={isEdit ? 'Leave blank to keep the current password.' : 'At least 6 characters.'}
          >
            <Input
              id="empPassword"
              type="password"
              autoComplete="new-password"
              value={form.password || ''}
              onChange={update('password')}
              placeholder={isEdit ? 'Unchanged' : 'Minimum 6 characters'}
            />
          </Field>
          <Field label="Role" htmlFor="empRole" required>
            <Select id="empRole" value={form.role || ''} onChange={update('role')}>
              {ROLE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Employee ID" htmlFor="empId">
            <Input
              id="empId"
              value={form.employeeId || ''}
              onChange={update('employeeId')}
              placeholder="EMP-018"
              className="font-mono uppercase"
            />
          </Field>
          <Field label="Designation" htmlFor="empDesignation">
            <Input
              id="empDesignation"
              value={form.designation || ''}
              onChange={update('designation')}
              placeholder="Assistant Accounts Officer"
            />
          </Field>

          <Field label="Phone" htmlFor="empPhone">
            <Input
              id="empPhone"
              value={form.phone || ''}
              onChange={update('phone')}
              placeholder="+880 1711 000000"
            />
          </Field>
          <Field label="Wing" htmlFor="empWing">
            <Select id="empWing" value={form.wing || ''} onChange={update('wing')}>
              <option value="">Unassigned wing</option>
              {wings.map((wing) => (
                <option key={wing._id} value={wing._id}>
                  {wing.name}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Room" htmlFor="empRoom" hint="Room number such as FIN-201.">
            <Input
              id="empRoom"
              value={form.room || ''}
              onChange={update('room')}
              placeholder="FIN-201"
              list="employee-room-suggestions"
            />
            <datalist id="employee-room-suggestions">
              {ROOM_SUGGESTIONS.map((room) => (
                <option key={room} value={room} />
              ))}
            </datalist>
          </Field>
          {isEdit && (
            <Field label="Account status" htmlFor="empActive">
              <Select
                id="empActive"
                value={form.isActive ? 'active' : 'inactive'}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    isActive: event.target.value === 'active',
                  }))
                }
              >
                <option value="active">Active</option>
                <option value="inactive">Deactivated</option>
              </Select>
            </Field>
          )}
        </div>

        <div>
          <p className="label">Avatar colour</p>
          <div className="flex flex-wrap items-center gap-2">
            {AVATAR_COLORS.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, avatarColor: color }))}
                className={classNames(
                  'h-8 w-8 rounded-full ring-2 ring-offset-2 transition',
                  form.avatarColor === color ? 'ring-slate-900' : 'ring-transparent'
                )}
                style={{ backgroundColor: color }}
                aria-label={`Select colour ${color}`}
              />
            ))}
            <input
              type="color"
              value={form.avatarColor || AVATAR_COLORS[0]}
              onChange={update('avatarColor')}
              className="h-8 w-10 cursor-pointer rounded border border-slate-200 bg-white p-0.5"
              title="Custom colour"
            />
            <Avatar
              name={form.name || 'New user'}
              color={form.avatarColor}
              size="sm"
              className="ml-1 ring-slate-100"
            />
          </div>
        </div>
      </form>
    </Modal>
  );
}

export default function Employees() {
  const { user } = useAuth();
  const toast = useToast();

  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [wing, setWing] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState(null);
  const [statusTarget, setStatusTarget] = useState(null);
  const [savingStatus, setSavingStatus] = useState(false);

  const debouncedSearch = useDebounce(search, 300);

  const query = useMemo(() => {
    const params = new URLSearchParams({ page: String(page), limit: '10' });
    if (debouncedSearch.trim()) params.set('search', debouncedSearch.trim());
    if (role) params.set('role', role);
    if (wing) params.set('wing', wing);
    if (status) params.set('status', status);
    return `/users?${params.toString()}`;
  }, [page, debouncedSearch, role, wing, status]);

  const { data, loading, error, reload } = useApi(query);
  const { data: allData, reload: reloadAll } = useApi('/users?limit=200');
  const { data: wingData } = useApi('/wings');

  const items = data?.items || [];
  const allStaff = allData?.items || [];
  const wings = wingData?.items || [];

  const summary = useMemo(() => {
    const active = allStaff.filter((member) => member.isActive);
    return {
      total: allData?.total ?? allStaff.length,
      active: active.length,
      technicians: allStaff.filter((member) => member.role === 'technician').length,
      admins: allStaff.filter((member) => member.role === 'admin').length,
      wingsCovered: new Set(
        allStaff.map((member) => String(member.wing?._id || member.wing)).filter((value) => value !== 'undefined' && value !== 'null' && value !== '')
      ).size,
    };
  }, [allStaff, allData?.total]);

  const activeFilters = Boolean(search || role || wing || status);

  const refreshAll = () => {
    reload();
    reloadAll();
  };

  const setFilter = (setter, value) => {
    setter(value);
    setPage(1);
  };

  const resetFilters = () => {
    setSearch('');
    setRole('');
    setWing('');
    setStatus('');
    setPage(1);
  };

  const openCreate = () => {
    setSelected(null);
    setModal('create');
  };

  const openEdit = (member) => {
    setSelected(member);
    setModal('edit');
  };

  const handleStatusChange = async () => {
    if (!statusTarget) return;
    setSavingStatus(true);
    try {
      await api.patch(`/users/${statusTarget._id}`, {
        isActive: !statusTarget.isActive,
      });
      toast.success(
        statusTarget.isActive
          ? `${statusTarget.name}'s account has been deactivated.`
          : `${statusTarget.name}'s account has been reactivated.`
      );
      setStatusTarget(null);
      refreshAll();
    } catch (err) {
      toast.error(apiError(err));
    } finally {
      setSavingStatus(false);
    }
  };

  return (
    <div className="page-shell">
      <PageHeader
        title="Employees"
        subtitle="Manage staff accounts, roles, wings and room allocations across the organisation."
        actions={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Add employee
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total staff"
          value={summary.total}
          hint="All registered accounts"
          icon={Users}
          tone="brand"
        />
        <StatCard
          label="Active accounts"
          value={summary.active}
          hint={`${summary.admins} administrator${summary.admins === 1 ? '' : 's'}`}
          icon={UserCheck}
          tone="emerald"
        />
        <StatCard
          label="Technicians"
          value={summary.technicians}
          hint="Handle assigned requests"
          icon={Wrench}
          tone="sky"
        />
        <StatCard
          label="Wings covered"
          value={summary.wingsCovered}
          hint="Wings with at least one member"
          icon={Building2}
          tone="violet"
        />
      </div>

      <Card className="mt-5 overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center">
          <div className="relative lg:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(event) => setFilter(setSearch, event.target.value)}
              placeholder="Search name, email, ID or phone…"
              className="pl-9"
              aria-label="Search employees"
            />
          </div>
          <div className="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-3">
            <Select
              value={role}
              onChange={(event) => setFilter(setRole, event.target.value)}
              aria-label="Filter employees by role"
            >
              <option value="">All roles</option>
              {ROLE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
            <Select
              value={wing}
              onChange={(event) => setFilter(setWing, event.target.value)}
              aria-label="Filter employees by wing"
            >
              <option value="">All wings</option>
              {wings.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.name}
                </option>
              ))}
            </Select>
            <Select
              value={status}
              onChange={(event) => setFilter(setStatus, event.target.value)}
              aria-label="Filter employees by status"
            >
              <option value="">Any status</option>
              <option value="active">Active</option>
              <option value="inactive">Deactivated</option>
            </Select>
          </div>
          {activeFilters && (
            <Button variant="ghost" size="sm" onClick={resetFilters}>
              <FilterX className="h-4 w-4" /> Reset
            </Button>
          )}
        </div>

        {error ? (
          <EmptyState
            icon={RefreshCw}
            title="Could not load employees"
            message={error}
            action={<Button onClick={reload}>Try again</Button>}
          />
        ) : loading && !data ? (
          <div className="space-y-4 p-5">
            {[1, 2, 3, 4, 5].map((item) => (
              <div key={item} className="flex items-center gap-4">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="flex-1">
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="mt-2 h-3 w-1/4" />
                </div>
                <Skeleton className="h-6 w-24 rounded-full" />
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No employees found"
            message={
              activeFilters
                ? 'No staff members match the selected filters.'
                : 'Create the first staff account to get started.'
            }
            action={
              activeFilters ? (
                <Button variant="secondary" onClick={resetFilters}>
                  Clear filters
                </Button>
              ) : (
                <Button onClick={openCreate}>
                  <Plus className="h-4 w-4" /> Add employee
                </Button>
              )
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px]">
                <thead className="table-head">
                  <tr>
                    <th className="px-5 py-3">Employee</th>
                    <th className="px-5 py-3">Role</th>
                    <th className="px-5 py-3">Wing / Room</th>
                    <th className="px-5 py-3">Designation</th>
                    <th className="px-5 py-3">Contact</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((member) => (
                    <tr key={member._id} className="transition hover:bg-slate-50/80">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <Avatar
                            name={member.name}
                            color={member.avatarColor}
                            size="md"
                            className="ring-slate-100"
                          />
                          <div className="min-w-0">
                            <p className="flex items-center gap-1.5 text-sm font-medium text-slate-900">
                              {member.name}
                              {member._id === user._id && (
                                <span className="rounded bg-brand-50 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-brand-600">
                                  You
                                </span>
                              )}
                            </p>
                            <p className="mt-0.5 font-mono text-[10px] text-slate-400">
                              {member.employeeId || 'No employee ID'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <RoleBadge role={member.role} />
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-xs font-medium text-slate-700">
                          {member.wing?.name || 'Unassigned'}
                        </p>
                        <p className="mt-0.5 text-[10px] text-slate-400">
                          {member.room || 'No room'}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-600">
                        {member.designation || '—'}
                      </td>
                      <td className="px-5 py-4">
                        <p className="flex items-center gap-1.5 text-xs text-slate-600">
                          <Mail className="h-3 w-3 text-slate-400" />
                          <span className="max-w-[180px] truncate">{member.email}</span>
                        </p>
                        {member.phone && (
                          <p className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-400">
                            <Phone className="h-3 w-3" />
                            {member.phone}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <Badge tone={member.isActive ? 'emerald' : 'slate'}>
                          <span
                            className={classNames(
                              'h-1.5 w-1.5 rounded-full',
                              member.isActive ? 'bg-emerald-500' : 'bg-slate-400'
                            )}
                          />
                          {member.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => openEdit(member)}
                            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-brand-50 hover:text-brand-600"
                            title="Edit employee"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setStatusTarget(member)}
                            className={classNames(
                              'rounded-lg p-1.5 transition',
                              member.isActive
                                ? 'text-slate-400 hover:bg-rose-50 hover:text-rose-600'
                                : 'text-slate-400 hover:bg-emerald-50 hover:text-emerald-600'
                            )}
                            title={member.isActive ? 'Deactivate account' : 'Reactivate account'}
                          >
                            {member.isActive ? (
                              <UserX className="h-4 w-4" />
                            ) : (
                              <UserCheck className="h-4 w-4" />
                            )}
                          </button>
                        </div>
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

      <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
        <ShieldCheck className="h-3.5 w-3.5" />
        Administrators can manage accounts. Technicians can view the staff directory from the API
        but cannot change roles or credentials.
        <span className="inline-flex items-center gap-1">
          Last synced {formatDate(new Date())}
        </span>
      </div>

      <EmployeeFormModal
        open={modal === 'create' || modal === 'edit'}
        onClose={() => setModal(null)}
        member={modal === 'edit' ? selected : null}
        wings={wings}
        onSaved={refreshAll}
      />

      <ConfirmDialog
        open={Boolean(statusTarget)}
        onClose={() => setStatusTarget(null)}
        onConfirm={handleStatusChange}
        title={statusTarget?.isActive ? 'Deactivate this account?' : 'Reactivate this account?'}
        message={
          statusTarget?.isActive
            ? `${statusTarget?.name || 'This employee'} will no longer be able to sign in. Their assets and request history are kept.`
            : `${statusTarget?.name || 'This employee'} will be able to sign in again with their existing password.`
        }
        confirmLabel={statusTarget?.isActive ? 'Deactivate' : 'Reactivate'}
        danger={Boolean(statusTarget?.isActive)}
        loading={savingStatus}
      />
    </div>
  );
}
