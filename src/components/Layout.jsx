import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Boxes,
  Building2,
  ChevronDown,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Search,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ROLE_META } from '../lib/constants';
import { classNames } from '../lib/utils';
import { Avatar } from './ui';

const NAV_GROUPS = [
  {
    label: 'Workspace',
    items: [
      { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
      { to: '/requisitions', label: 'Service Requests', icon: ClipboardList },
      { to: '/assets', label: 'Asset Register', icon: Boxes },
    ],
  },
  {
    label: 'Organisation',
    items: [
      { to: '/wings', label: 'Wings & Rooms', icon: Building2 },
      { to: '/employees', label: 'Employees', icon: Users, roles: ['admin'] },
    ],
  },
  {
    label: 'Insights',
    items: [
      { to: '/reports', label: 'Reports & Analytics', icon: BarChart3, roles: ['admin', 'technician'] },
    ],
  },
];

const PAGE_TITLES = [
  { match: (path) => path === '/', title: 'Dashboard' },
  { match: (path) => path === '/requisitions/new', title: 'New Service Request' },
  { match: (path) => /^\/requisitions\/[^/]+$/.test(path), title: 'Request Details' },
  { match: (path) => path === '/requisitions', title: 'Service Requests' },
  { match: (path) => path === '/assets', title: 'Asset Register' },
  { match: (path) => path === '/wings', title: 'Wings & Rooms' },
  { match: (path) => path === '/employees', title: 'Employees' },
  { match: (path) => path === '/reports', title: 'Reports & Analytics' },
  { match: (path) => path === '/profile', title: 'My Profile' },
];

function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 animate-fade-in bg-slate-950/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={classNames(
          'fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-gradient-to-b from-slate-950 via-slate-950 to-brand-950 text-slate-300 transition-transform duration-300 lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex h-20 items-center justify-between px-5">
          <Link to="/" className="flex items-center gap-3" onClick={onClose}>
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg shadow-brand-900/40 ring-1 ring-white/20">
              <Boxes className="h-6 w-6" />
            </span>
            <span>
              <span className="block text-[15px] font-bold tracking-tight text-white">
                ICT Inventory
              </span>
              <span className="block text-[11px] font-medium uppercase tracking-wider text-slate-400">
                Service Desk
              </span>
            </span>
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-7 overflow-y-auto px-3 py-4">
          {NAV_GROUPS.map((group) => {
            const items = group.items.filter(
              (item) => !item.roles || (user && item.roles.includes(user.role))
            );
            if (!items.length) return null;
            return (
              <div key={group.label}>
                <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                  {group.label}
                </p>
                <div className="space-y-1">
                  {items.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      onClick={onClose}
                      className={({ isActive }) =>
                        classNames(
                          'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
                          isActive
                            ? 'bg-white/10 text-white shadow-inner ring-1 ring-white/10'
                            : 'text-slate-400 hover:bg-white/5 hover:text-white'
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {isActive && (
                            <span className="absolute inset-y-2 left-0 w-0.5 rounded-r-full bg-brand-400" />
                          )}
                          <item.icon
                            className={classNames(
                              'h-[18px] w-[18px] shrink-0',
                              isActive ? 'text-brand-300' : 'text-slate-500 group-hover:text-slate-300'
                            )}
                          />
                          <span className="flex-1">{item.label}</span>
                        </>
                      )}
                    </NavLink>
                  ))}
                </div>
              </div>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-3">
          <div className="flex items-center gap-3 rounded-xl bg-white/5 p-3 ring-1 ring-white/5">
            <Avatar
              name={user?.name}
              color={user?.avatarColor}
              size="sm"
              className="ring-slate-900"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">{user?.name}</p>
              <p className="truncate text-[11px] text-slate-400">
                {ROLE_META[user?.role]?.label} · {user?.wing?.code || 'ICT'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
              title="Sign out"
              aria-label="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

function Topbar({ onMenu }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState('');
  const menuRef = useRef(null);

  const title = PAGE_TITLES.find((item) => item.match(location.pathname))?.title || 'Workspace';

  useEffect(() => {
    if (!menuOpen) return undefined;
    const handler = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [menuOpen]);

  const handleSearch = (event) => {
    event.preventDefault();
    const query = search.trim();
    navigate(query ? `/requisitions?search=${encodeURIComponent(query)}` : '/requisitions');
    setSearch('');
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onMenu}
          className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-slate-900">{title}</p>
          <p className="hidden text-[11px] text-slate-400 sm:block">
            ICT Asset Inventory & Service Desk
          </p>
        </div>

        <form onSubmit={handleSearch} className="relative hidden w-64 lg:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search requests…"
            className="h-9 w-full rounded-lg border-0 bg-slate-100/80 pl-9 pr-3 text-sm text-slate-700 placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-brand-500"
            aria-label="Search service requests"
          />
        </form>

        <Link
          to="/requisitions/new"
          className="focus-ring inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand-600 px-3 text-sm font-medium text-white shadow-sm transition hover:bg-brand-700"
        >
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">New Request</span>
        </Link>

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((value) => !value)}
            className="flex items-center gap-2 rounded-lg p-1 pr-2 transition hover:bg-slate-100"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
          >
            <Avatar name={user?.name} color={user?.avatarColor} size="sm" />
            <span className="hidden text-left sm:block">
              <span className="block max-w-[120px] truncate text-xs font-semibold text-slate-800">
                {user?.name}
              </span>
              <span className="block text-[10px] text-slate-400">
                {ROLE_META[user?.role]?.label}
              </span>
            </span>
            <ChevronDown className="hidden h-3.5 w-3.5 text-slate-400 sm:block" />
          </button>

          {menuOpen && (
            <div
              className="absolute right-0 mt-2 w-60 origin-top-right animate-scale-in rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl"
              role="menu"
            >
              <div className="border-b border-slate-100 px-3 py-2.5">
                <p className="truncate text-sm font-semibold text-slate-900">{user?.name}</p>
                <p className="truncate text-xs text-slate-500">{user?.email}</p>
                <p className="mt-1 text-[11px] text-slate-400">
                  {user?.designation}
                  {user?.wing?.name ? ` · ${user.wing.name}` : ''}
                </p>
              </div>
              <Link
                to="/profile"
                onClick={() => setMenuOpen(false)}
                className="mt-1 flex items-center rounded-lg px-3 py-2 text-sm text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
                role="menuitem"
              >
                My profile
              </Link>
              <Link
                to="/requisitions?assignedTo=me"
                onClick={() => setMenuOpen(false)}
                className="flex items-center rounded-lg px-3 py-2 text-sm text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
                role="menuitem"
              >
                My requests
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-rose-600 transition hover:bg-rose-50"
                role="menuitem"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="lg:pl-72">
        <Topbar onMenu={() => setSidebarOpen(true)} />
        <main className="min-h-[calc(100vh-9rem)]">
          <Outlet />
        </main>
        <footer className="border-t border-slate-200/70 px-4 py-5 text-center text-[11px] text-slate-400 sm:px-6 lg:px-8">
          ICT Asset Inventory & Service Desk · {new Date().getFullYear()} · Built with MERN and
          Tailwind CSS
        </footer>
      </div>
    </div>
  );
}
