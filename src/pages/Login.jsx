import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Boxes,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  Mail,
  ShieldCheck,
  UserRound,
  Wrench,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiError } from '../lib/api';
import { classNames } from '../lib/utils';

const DEMO_ACCOUNTS = [
  {
    role: 'Administrator',
    email: 'admin@ictinv.com',
    password: 'Admin@123',
    icon: ShieldCheck,
    tone: 'bg-brand-50 text-brand-700 ring-brand-200',
    description: 'Full access',
  },
  {
    role: 'Technician',
    email: 'tech@ictinv.com',
    password: 'Tech@123',
    icon: Wrench,
    tone: 'bg-sky-50 text-sky-700 ring-sky-200',
    description: 'Service queue',
  },
  {
    role: 'Employee',
    email: 'employee@ictinv.com',
    password: 'Emp@123',
    icon: UserRound,
    tone: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    description: 'Raise requests',
  },
];

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email.trim(), password);
      navigate(location.state?.from || '/', { replace: true });
    } catch (err) {
      setError(apiError(err, 'Unable to sign in. Please check your credentials.'));
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (account) => {
    setEmail(account.email);
    setPassword(account.password);
    setError('');
  };

  return (
    <div className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-[1.05fr_1fr]">
      <section className="relative hidden overflow-hidden bg-gradient-to-br from-slate-950 via-brand-950 to-brand-900 px-12 py-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -left-24 top-20 h-72 w-72 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -right-20 bottom-10 h-80 w-80 rounded-full bg-emerald-400/10 blur-3xl" />
        <div className="pointer-events-none absolute right-16 top-32 h-24 w-24 rounded-2xl border border-white/10 bg-white/5 backdrop-blur" />

        <div className="relative">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20 backdrop-blur">
              <Boxes className="h-6 w-6" />
            </span>
            <div>
              <p className="text-sm font-bold tracking-tight">ICT Inventory</p>
              <p className="text-[11px] uppercase tracking-[0.2em] text-slate-400">
                Service Desk
              </p>
            </div>
          </div>

          <div className="mt-16 max-w-xl">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-brand-100 ring-1 ring-white/10">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              One connected ICT workspace
            </p>
            <h1 className="text-4xl font-bold leading-[1.15] tracking-tight xl:text-[44px]">
              Every ICT asset.
              <br />
              Every service request.
              <br />
              <span className="text-brand-300">One place to manage it all.</span>
            </h1>
            <p className="mt-6 max-w-md text-[15px] leading-7 text-slate-300">
              Track equipment room-wise, wing-wise and employee-wise. Let staff raise service
              requests online, assign technicians and follow every job from pending to resolved.
            </p>
          </div>

          <div className="mt-10 space-y-3.5">
            {[
              '7-wing asset register with room-level visibility',
              'Printer, CPU, scanner and internet service requisitions',
              'Technician assignment, SLA tracking and feedback',
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 text-sm text-slate-200">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                {item}
              </div>
            ))}
          </div>
        </div>

        <div className="relative mt-16 grid grid-cols-3 gap-3 border-t border-white/10 pt-6">
          {[
            ['7', 'Wings covered'],
            ['Room', 'Level tracking'],
            ['SLA', 'Based service'],
          ].map(([value, label]) => (
            <div key={label}>
              <p className="text-xl font-bold text-white">{value}</p>
              <p className="text-[11px] text-slate-400">{label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-brand-900 text-white shadow-lg shadow-brand-600/20">
              <Boxes className="h-6 w-6" />
            </span>
            <div>
              <p className="text-sm font-bold text-slate-900">ICT Inventory</p>
              <p className="text-[11px] uppercase tracking-[0.16em] text-slate-400">
                Service Desk
              </p>
            </div>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Welcome back
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Sign in to manage assets, requests and technician workflows.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label htmlFor="email" className="label">
                Email address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@ictinv.com"
                  className="input pl-10"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="label">
                Password
              </label>
              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  className="input pl-10 pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="focus-ring inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand-600 text-sm font-semibold text-white shadow-lg shadow-brand-600/20 transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in…
                </>
              ) : (
                <>
                  Sign in
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-8">
            <div className="mb-4 flex items-center gap-3">
              <span className="h-px flex-1 bg-slate-200" />
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Demo accounts
              </span>
              <span className="h-px flex-1 bg-slate-200" />
            </div>
            <div className="grid gap-2 sm:grid-cols-3">
              {DEMO_ACCOUNTS.map((account) => (
                <button
                  key={account.role}
                  type="button"
                  onClick={() => fillDemo(account)}
                  className="group rounded-xl border border-slate-200 bg-white p-3 text-left transition hover:border-brand-300 hover:shadow-sm"
                >
                  <span
                    className={classNames(
                      'mb-2 flex h-8 w-8 items-center justify-center rounded-lg ring-1 ring-inset',
                      account.tone
                    )}
                  >
                    <account.icon className="h-4 w-4" />
                  </span>
                  <span className="block text-xs font-semibold text-slate-800">
                    {account.role}
                  </span>
                  <span className="mt-0.5 block text-[10px] text-slate-400">
                    {account.description} · click to fill
                  </span>
                </button>
              ))}
            </div>
          </div>

          <p className="mt-8 text-center text-xs text-slate-400">
            Need an account? Contact the ICT administrator.
          </p>
        </div>
      </section>
    </div>
  );
}
