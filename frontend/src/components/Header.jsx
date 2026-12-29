import { Link, NavLink, useNavigate } from 'react-router-dom';
import { MapPin, PhoneCall, Menu, X, LogOut, Sun, Moon, UserCheck } from 'lucide-react';
import { useState } from 'react';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const CITIES = ['Jaipur', 'Udaipur', 'Jodhpur', 'Kota', 'Delhi NCR'];

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Cycle Tracker' },
  { to: '/gym', label: 'Micro Gym' },
  { to: '/pcod', label: 'PCOD Guard' },
  { to: '/doctors', label: 'Doctors' },
  { to: '/assistant', label: 'Cycle Care' },
];

export default function Header() {
  const { user, city, setCity, logout, loginDemo } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleDemo = () => {
    loginDemo();
    setMenuOpen(false);
    navigate('/dashboard');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#11161D]/95 backdrop-blur border-b border-surface-line dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-4 min-w-0">
          <Link to="/" className="shrink-0">
            <Logo onDark={isDark} />
          </Link>

          <div className="hidden md:flex items-center gap-1.5 pl-4 border-l border-surface-line dark:border-slate-700 text-sm">
            <MapPin className="w-4 h-4 text-brand shrink-0" />
            <label htmlFor="city-select" className="sr-only">Select location</label>
            <select
              id="city-select"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="bg-transparent font-medium text-ink dark:text-slate-100 focus:outline-none cursor-pointer pr-1"
            >
              {CITIES.map((c) => (
                <option key={c} value={c} className="text-ink bg-white">{c}</option>
              ))}
            </select>
          </div>
        </div>

        <nav className="hidden lg:flex items-center gap-1">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                  isActive
                    ? 'bg-brand-soft text-brand dark:bg-brand/20 dark:text-[#F3A8B2]'
                    : 'text-ink-muted dark:text-slate-300 hover:text-ink dark:hover:text-white hover:bg-surface-paper dark:hover:bg-slate-800'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {/* Light / Dark Mode Toggle */}
          <button
            onClick={toggleTheme}
            type="button"
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Light mode' : 'Dark mode'}
            className="p-2 rounded-md border border-surface-line dark:border-slate-700 text-ink dark:text-slate-200 hover:bg-surface-paper dark:hover:bg-slate-800 transition-colors"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>

          <Link
            to="/sos"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-semibold bg-brand text-white rounded-md hover:bg-brand-dark transition-colors"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>24/7 SOS</span>
          </Link>

          {user ? (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                to="/dashboard"
                className="text-sm font-medium text-ink dark:text-slate-100 px-2.5 py-1.5 rounded-md border border-surface-line dark:border-slate-700 hover:bg-surface-paper dark:hover:bg-slate-800 inline-flex items-center gap-1.5"
              >
                <UserCheck className="w-3.5 h-3.5 text-clinical dark:text-teal-400" />
                <span>{user.fullName.split(' ')[0]}</span>
              </Link>
              <button
                onClick={handleLogout}
                title="Sign out"
                className="p-2 text-ink-muted dark:text-slate-300 hover:text-ink dark:hover:text-white border border-surface-line dark:border-slate-700 rounded-md"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <button
                onClick={handleDemo}
                className="px-3 py-1.5 text-sm font-medium rounded-md border border-clinical-border dark:border-teal-700 bg-clinical-soft dark:bg-teal-950/60 text-clinical dark:text-teal-300 hover:opacity-90 transition-opacity"
              >
                Demo
              </button>
              <Link
                to="/auth"
                className="inline-flex items-center px-3.5 py-1.5 text-sm font-medium text-ink dark:text-slate-100 border border-surface-line dark:border-slate-700 rounded-md hover:bg-surface-paper dark:hover:bg-slate-800 transition-colors"
              >
                Login
              </Link>
            </div>
          )}

          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="lg:hidden p-2 border border-surface-line dark:border-slate-700 rounded-md text-ink dark:text-slate-100"
            aria-label="Toggle menu"
          >
            {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="lg:hidden border-t border-surface-line dark:border-slate-800 bg-white dark:bg-[#11161D] px-4 py-4 space-y-3">
          <div className="flex items-center gap-2 pb-3 border-b border-surface-line dark:border-slate-800 text-sm">
            <MapPin className="w-4 h-4 text-brand" />
            <span className="text-ink-muted dark:text-slate-400">Location:</span>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="bg-surface-paper dark:bg-slate-800 border border-surface-line dark:border-slate-700 rounded px-2 py-1 text-ink dark:text-white font-medium"
            >
              {CITIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMenuOpen(false)}
                className="px-3 py-2 text-sm font-medium text-ink dark:text-slate-200 hover:bg-surface-paper dark:hover:bg-slate-800 rounded-md"
              >
                {item.label}
              </Link>
            ))}
          </div>
          <div className="pt-2 border-t border-surface-line dark:border-slate-800 flex gap-2">
            {user ? (
              <button
                onClick={() => { setMenuOpen(false); handleLogout(); }}
                className="w-full py-2 text-sm font-medium border border-surface-line dark:border-slate-700 rounded-md text-ink dark:text-white"
              >
                Sign Out ({user.fullName.split(' ')[0]})
              </button>
            ) : (
              <>
                <button
                  onClick={handleDemo}
                  className="flex-1 py-2 text-sm font-semibold rounded-md bg-clinical text-white"
                >
                  Try Demo
                </button>
                <Link
                  to="/auth"
                  onClick={() => setMenuOpen(false)}
                  className="flex-1 text-center py-2 text-sm font-medium border border-surface-line dark:border-slate-700 rounded-md text-ink dark:text-white"
                >
                  Login / Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
