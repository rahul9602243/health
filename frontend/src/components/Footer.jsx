import { Link } from 'react-router-dom';
import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="bg-ink text-white border-t border-ink">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2 space-y-4">
          <Logo onDark />
          <p className="text-sm text-slate-300 max-w-md leading-relaxed">
            Calm, privacy-first menstrual wellness and rapid support built in Jaipur.
            Encrypted cycle records, certified female guides, and verified 24/7 pharmacy access.
          </p>
          <p className="text-xs text-slate-400">
            Medical notice: Nari Vita provides wellness guidance and pattern alerts. It does not replace diagnosis or emergency medical treatment from a licensed physician.
          </p>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">Platform</h3>
          <ul className="space-y-2 text-sm text-slate-300">
            <li><Link to="/dashboard" className="hover:text-white">Phase-Aware Cycle Tracker</Link></li>
            <li><Link to="/gym" className="hover:text-white">Period-Day Micro Gym</Link></li>
            <li><Link to="/sos" className="hover:text-white">24/7 Emergency SOS Map</Link></li>
            <li><Link to="/pcod" className="hover:text-white">PCOD/PCOS Guard</Link></li>
            <li><Link to="/assistant" className="hover:text-white">Hindi + English Cycle Care</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">Jaipur Support</h3>
          <ul className="space-y-2 text-sm text-slate-300">
            <li>Emergency Line: <a href="tel:+911412550911" className="text-white underline">+91 141 255 0911</a></li>
            <li>Service Areas: Malviya Nagar, C-Scheme, Vaishali Nagar, Mansarovar, Raja Park</li>
            <li>Care Hours: 24/7 SOS · 11 AM–3 PM Gym Slots</li>
            <li><Link to="/auth" className="hover:text-white">Account & Teen Consent</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-slate-400">
          <span>© {new Date().getFullYear()} Nari Vita — Period Care First. All rights reserved.</span>
          <span>AES-256-GCM Encrypted Health Records · Jaipur, Rajasthan</span>
        </div>
      </div>
    </footer>
  );
}
