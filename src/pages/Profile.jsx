import { useEffect, useState } from 'react';
import {
  BadgeCheck,
  Briefcase,
  Building2,
  CalendarDays,
  Clock,
  DoorOpen,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  Phone,
  Save,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api, { apiError } from '../lib/api';
import { AVATAR_COLORS, ROLE_META } from '../lib/constants';
import { classNames, formatDateTime, initials } from '../lib/utils';
import { RoleBadge } from '../components/Badges';
import {
  Avatar,
  Button,
  Card,
  CardHeader,
  Field,
  Input,
  PageHeader,
} from '../components/ui';

export default function Profile() {
  const { user, setUser } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState({});
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState('');

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordError, setPasswordError] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [showPasswords, setShowPasswords] = useState(false);

  useEffect(() => {
    if (!user) return;
    setForm({
      name: user.name || '',
      phone: user.phone || '',
      room: user.room || '',
      designation: user.designation || '',
      avatarColor: user.avatarColor || AVATAR_COLORS[0],
    });
  }, [user]);

  const update = (field) => (event) =>
    setForm((prev) => ({ ...prev, [field]: event.target.value }));

  const updatePassword = (field) => (event) =>
    setPasswordForm((prev) => ({ ...prev, [field]: event.target.value }));

  const handleProfileSubmit = async (event) => {
    event.preventDefault();
    setProfileError('');
    if (!form.name?.trim()) {
      setProfileError('Your name cannot be empty.');
      return;
    }
    setProfileLoading(true);
    try {
      const { data } = await api.patch('/auth/me', {
        name: form.name.trim(),
        phone: form.phone.trim(),
        room: form.room.trim(),
        designation: form.designation.trim(),
        avatarColor: form.avatarColor,
      });
      setUser(data.user);
      toast.success('Your profile has been updated.');
    } catch (err) {
      setProfileError(apiError(err));
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();
    setPasswordError('');
    if (!passwordForm.currentPassword || !passwordForm.newPassword) {
      setPasswordError('Enter your current password and a new password.');
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      setPasswordError('The new password must be at least 6 characters.');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('The new passwords do not match.');
      return;
    }
    setPasswordLoading(true);
    try {
      await api.patch('/auth/me/password', {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast.success('Password changed successfully.');
    } catch (err) {
      setPasswordError(apiError(err));
    } finally {
      setPasswordLoading(false);
    }
  };

  if (!user) return null;

  const roleMeta = ROLE_META[user.role];
  const details = [
    { label: 'Email address', value: user.email, icon: Mail },
    { label: 'Employee ID', value: user.employeeId || 'Not set', icon: BadgeCheck },
    { label: 'Wing', value: user.wing?.name || 'Unassigned', icon: Building2 },
    { label: 'Room', value: user.room || 'Not set', icon: DoorOpen },
    { label: 'Designation', value: user.designation || 'Not set', icon: Briefcase },
    { label: 'Phone', value: user.phone || 'Not set', icon: Phone },
    { label: 'Last sign-in', value: formatDateTime(user.lastLoginAt), icon: Clock },
    { label: 'Member since', value: formatDateTime(user.createdAt), icon: CalendarDays },
  ];

  return (
    <div className="page-shell">
      <PageHeader
        title="My Profile"
        subtitle="Update your contact details, avatar colour and account password."
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5">
          <Card className="overflow-hidden">
            <div className="h-24 bg-gradient-to-br from-brand-600 via-brand-700 to-brand-950" />
            <div className="-mt-12 px-5 pb-5 text-center">
              <span
                className="mx-auto flex h-24 w-24 items-center justify-center rounded-full text-2xl font-bold text-white shadow-lg ring-4 ring-white"
                style={{ backgroundColor: user.avatarColor || '#4f46e5' }}
              >
                {initials(user.name) || '?'}
              </span>
              <h2 className="mt-3 text-lg font-bold text-slate-900">{user.name}</h2>
              <p className="text-sm text-slate-500">{user.designation || roleMeta?.label}</p>
              <div className="mt-2 flex justify-center">
                <RoleBadge role={user.role} />
              </div>
              <p className="mt-3 text-xs text-slate-400">
                {user.wing?.name ? `${user.wing.name} · ${user.room || 'No room'}` : 'No wing assigned'}
              </p>
            </div>
          </Card>

          <Card>
            <CardHeader title="Account details" subtitle="Managed by the ICT administrator" />
            <div className="divide-y divide-slate-100">
              {details.map((item) => (
                <div key={item.label} className="flex items-start gap-3 px-5 py-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                    <item.icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      {item.label}
                    </p>
                    <p className="truncate text-sm font-medium text-slate-700">{item.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <div className="flex items-start gap-2.5 rounded-xl border border-brand-100 bg-brand-50/60 px-4 py-3 text-xs leading-5 text-brand-700">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
            Roles, wings and employee IDs are controlled by an administrator. Contact the ICT team
            if any of these details need to change.
          </div>
        </div>

        <div className="space-y-5 lg:col-span-2">
          <Card>
            <CardHeader
              title="Personal information"
              subtitle="These details appear on requests you raise and assets assigned to you."
            />
            <form onSubmit={handleProfileSubmit} className="space-y-4 p-5 sm:p-6">
              {profileError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  {profileError}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Full name" htmlFor="profileName" required className="sm:col-span-2">
                  <Input
                    id="profileName"
                    value={form.name || ''}
                    onChange={update('name')}
                    placeholder="Your full name"
                  />
                </Field>
                <Field label="Phone" htmlFor="profilePhone">
                  <Input
                    id="profilePhone"
                    value={form.phone || ''}
                    onChange={update('phone')}
                    placeholder="+880 1711 000000"
                  />
                </Field>
                <Field label="Room" htmlFor="profileRoom">
                  <Input
                    id="profileRoom"
                    value={form.room || ''}
                    onChange={update('room')}
                    placeholder="ADM-101"
                  />
                </Field>
                <Field label="Designation" htmlFor="profileDesignation" className="sm:col-span-2">
                  <Input
                    id="profileDesignation"
                    value={form.designation || ''}
                    onChange={update('designation')}
                    placeholder="Assistant Accounts Officer"
                  />
                </Field>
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
                  <span className="ml-2 flex items-center gap-2 text-xs text-slate-500">
                    Preview
                    <Avatar name={form.name || user.name} color={form.avatarColor} size="sm" />
                  </span>
                </div>
              </div>

              <div className="flex justify-end border-t border-slate-100 pt-4">
                <Button type="submit" loading={profileLoading}>
                  <Save className="h-4 w-4" />
                  Save changes
                </Button>
              </div>
            </form>
          </Card>

          <Card>
            <CardHeader
              title="Change password"
              subtitle="Use at least 6 characters. You will stay signed in on this device."
              action={
                <button
                  type="button"
                  onClick={() => setShowPasswords((value) => !value)}
                  className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
                >
                  {showPasswords ? (
                    <EyeOff className="h-3.5 w-3.5" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" />
                  )}
                  {showPasswords ? 'Hide' : 'Show'}
                </button>
              }
            />
            <form onSubmit={handlePasswordSubmit} className="space-y-4 p-5 sm:p-6">
              {passwordError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  {passwordError}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Current password"
                  htmlFor="currentPassword"
                  required
                  className="sm:col-span-2"
                >
                  <Input
                    id="currentPassword"
                    type={showPasswords ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={passwordForm.currentPassword}
                    onChange={updatePassword('currentPassword')}
                    placeholder="Enter your current password"
                  />
                </Field>
                <Field label="New password" htmlFor="newPassword" required>
                  <Input
                    id="newPassword"
                    type={showPasswords ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={passwordForm.newPassword}
                    onChange={updatePassword('newPassword')}
                    placeholder="Minimum 6 characters"
                  />
                </Field>
                <Field label="Confirm new password" htmlFor="confirmPassword" required>
                  <Input
                    id="confirmPassword"
                    type={showPasswords ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={passwordForm.confirmPassword}
                    onChange={updatePassword('confirmPassword')}
                    placeholder="Repeat the new password"
                  />
                </Field>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <p className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <KeyRound className="h-3.5 w-3.5" />
                  Passwords are stored as salted hashes.
                </p>
                <Button type="submit" variant="dark" loading={passwordLoading}>
                  Update password
                </Button>
              </div>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
