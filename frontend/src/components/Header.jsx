import { Link, NavLink, useNavigate } from 'react-router-dom';
import { MapPin, PhoneCall, Menu, X, LogOut } from 'lucide-react';
import { useState } from 'react';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';

const CITIES = ['Jaipur', 'Udaipur', 'Jodhpur', 'Kota', 'Delhi NCR'];

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Cycle Tracker' },
  { to: '/gym', label: 'Micro Gym' },
  { to: '/pcod', label: 'PCOD Guard' },
  { to: '/assistant', label: 'Cycle Care' },
];

export default function Header() {
  const { user, city, setCity, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-surface-line">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-5 min-w-0">
          <Link to="/" className="shrink-0">
            <Logo />
          </Link>

          <div className="hidden md:flex items-center gap-1.5 pl-4 border-l border-surface-line text-sm">
            <MapPin className="w-4 h-4 text-brand shrink-0" />
            <label htmlFor="city-select" className="sr-only">Select location</label>
            <select
              id="city-select"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="bg-transparent font-medium text-ink focus:outline-none cursor-pointer pr-1"
            >
              {CITIES.map((c) => (
                <option key={c} value={c}>{c}</option>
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
                    ? 'bg-brand-soft text-brand'
                    : 'text-ink-muted hover:text-ink hover:bg-surface-paper'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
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
                className="text-sm font-medium text-ink px-2.5 py-1.5 rounded-md border border-surface-line hover:bg-surface-paper"
              >
                {user.fullName.split(' ')[0]}
              </Link>
              <button
                onClick={handleLogout}
                title="Sign out"
                className="p-2 text-ink-muted hover:text-ink border border-surface-line rounded-md"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/auth"
              className="hidden sm:inline-flex items-center px-3.5 py-1.5 text-sm font-medium text-ink border border-surface-line rounded-md hover:bg-surface-paper transition-colors"
            >
              Login / Sign Up
            </Link>
          )}

          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="lg:hidden p-2 border border-surface-line rounded-md text-ink"
            aria-label="Toggle menu"
          >
            {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="lg:hidden border-t border-surface-line bg-white px-4 py-4 space-y-3">
          <div className="flex items-center gap-2 pb-3 border-b border-surface-line text-sm">
            <MapPin className="w-4 h-4 text-brand" />
            <span className="text-ink-muted">Location:</span>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="bg-surface-paper border border-surface-line rounded px-2 py-1 text-ink font-medium"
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
                className="px-3 py-2 text-sm font-medium text-ink hover:bg-surface-paper rounded-md"
              >
                {item.label}
              </Link>
            ))}
          </div>
          <div className="pt-2 border-t border-surface-line flex gap-2">
            {user ? (
              <button
                onClick={() => { setMenuOpen(false); handleLogout(); }}
                className="w-full py-2 text-sm font-medium border border-surface-line rounded-md text-ink"
              >
                Sign Out ({user.fullName.split(' ')[0]})
              </button>
            ) : (
              <Link
                to="/auth"
                onClick={() => setMenuOpen(false)}
                className="w-full text-center py-2 text-sm font-medium border border-surface-line rounded-md text-ink"
              >
                Login / Sign Up
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
