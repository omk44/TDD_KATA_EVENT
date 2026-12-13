import { Link, NavLink } from 'react-router-dom';
import { Calendar, LogOut, ShieldCheck, Ticket } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive
        ? 'bg-indigo-50 text-indigo-700'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5 text-slate-900 font-bold text-lg">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <Ticket className="w-5 h-5" aria-hidden="true" />
          </span>
          <span>EventPulse</span>
        </Link>

        {user ? (
          <div className="flex items-center gap-2 sm:gap-4">
            <nav aria-label="Main navigation" className="flex items-center gap-1">
              <NavLink to="/" end className={navLinkClass}>
                <Calendar className="w-4 h-4" aria-hidden="true" />
                <span>Events</span>
              </NavLink>
              <NavLink to="/my-bookings" className={navLinkClass}>
                <Ticket className="w-4 h-4" aria-hidden="true" />
                <span>My Bookings</span>
              </NavLink>
              {user.role === 'admin' && (
                <NavLink to="/admin" className={navLinkClass}>
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  <span>Admin</span>
                </NavLink>
              )}
            </nav>

            <div className="flex items-center gap-2 border-l border-slate-200 pl-2 sm:pl-4">
              <div className="hidden sm:block text-right">
                <div className="text-xs font-semibold text-slate-900">{user.name}</div>
                <div className="text-[11px] uppercase tracking-wide text-indigo-600 font-semibold">
                  {user.role}
                </div>
              </div>
              <button
                type="button"
                onClick={logout}
                aria-label="Log out"
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        ) : (
          <nav aria-label="Authentication links" className="flex items-center gap-2">
            <Link
              to="/login"
              className="rounded-xl px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="rounded-xl bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Register
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
