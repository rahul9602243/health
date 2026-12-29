import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';

const GOALS = [
  { id: 'cramp_relief', label: 'Cramp relief' },
  { id: 'cycle_tracking', label: 'Cycle tracking' },
  { id: 'pcod_guard', label: 'PCOD/PCOS guard' },
  { id: 'nutrition', label: 'Phase-wise nutrition' },
  { id: 'irregular_cycles', label: 'Irregular cycle support' },
  { id: 'gentle_fitness', label: 'Period-day movement' },
];

export default function AuthOnboardingPage() {
  const { user, login, loginDemo, signup, updateUser, city } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [step, setStep] = useState(user && !user.onboardingCompleted ? 'onboarding' : 'auth');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const [authForm, setAuthForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    ageGroup: 'working_woman',
    preferredLanguage: 'en',
  });

  const [onboardingForm, setOnboardingForm] = useState({
    ageGroup: user?.ageGroup || 'working_woman',
    locality: 'Malviya Nagar',
    preferredLanguage: user?.preferredLanguage || 'en',
    averageCycleLength: user?.averageCycleLength || 28,
    averagePeriodLength: user?.averagePeriodLength || 5,
    lastPeriodDate: new Date(Date.now() - 86400000).toISOString().slice(0, 10),
    wellnessGoals: ['cramp_relief', 'cycle_tracking'],
    medicalNotes: '',
  });

  const [consentForm, setConsentForm] = useState({
    guardianName: '',
    guardianRelationship: 'Mother',
    guardianPhone: '',
    guardianEmail: '',
  });

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'login') {
        const loggedIn = await login(authForm.email, authForm.password);
        if (loggedIn.isMinor && !loggedIn.parentConsentVerified) {
          setStep('consent');
        } else if (!loggedIn.onboardingCompleted) {
          setStep('onboarding');
        } else {
          navigate('/dashboard');
        }
      } else {
        const created = await signup({ ...authForm, city });
        setOnboardingForm((prev) => ({
          ...prev,
          ageGroup: created.ageGroup,
          preferredLanguage: created.preferredLanguage,
        }));
        setStep('onboarding');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const toggleGoal = (goalId) => {
    setOnboardingForm((prev) => {
      const exists = prev.wellnessGoals.includes(goalId);
      const next = exists
        ? prev.wellnessGoals.filter((g) => g !== goalId)
        : [...prev.wellnessGoals, goalId];
      return { ...prev, wellnessGoals: next.length ? next : [goalId] };
    });
  };

  const handleOnboardingSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await apiFetch('/api/auth/onboarding', {
        method: 'PUT',
        body: JSON.stringify({
          ...onboardingForm,
          city,
          averageCycleLength: Number(onboardingForm.averageCycleLength),
          averagePeriodLength: Number(onboardingForm.averagePeriodLength),
        }),
      });
      updateUser(res.user);
      if (res.user.isMinor && !res.user.parentConsentVerified) {
        setStep('consent');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleConsentSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await apiFetch('/api/auth/parent-consent', {
        method: 'POST',
        body: JSON.stringify(consentForm),
      });
      updateUser(res.user);
      setMessage(res.message);
      setTimeout(() => navigate('/dashboard'), 900);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-12">
      <div className="bg-white border border-surface-line rounded-xl p-6 sm:p-8 shadow-[0_12px_30px_-18px_rgba(20,25,31,0.12)]">
        {step === 'auth' && (
          <>
            <div className="flex border border-surface-line rounded-md p-1 mb-6 bg-surface-paper">
              <button
                type="button"
                onClick={() => { setMode('login'); setError(''); }}
                className={`flex-1 py-2 text-sm font-semibold rounded transition-colors ${
                  mode === 'login' ? 'bg-white text-ink border border-surface-line' : 'text-ink-muted'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => { setMode('signup'); setError(''); }}
                className={`flex-1 py-2 text-sm font-semibold rounded transition-colors ${
                  mode === 'signup' ? 'bg-white text-ink border border-surface-line' : 'text-ink-muted'
                }`}
              >
                Create Account
              </button>
            </div>

                        <button
              type="button"
              onClick={() => { loginDemo(); navigate('/dashboard'); }}
              className="w-full mb-4 py-2.5 px-4 text-sm font-semibold rounded-md bg-clinical-soft border border-clinical-border text-clinical hover:opacity-90 transition-opacity"
            >
              Try Demo Account (Ananya Sharma — Day 2)
            </button>

            <h1 className="text-2xl font-bold text-ink">
              {mode === 'login' ? 'Sign in to Nari Vita' : 'Create your private care profile'}
            </h1>
            <p className="text-sm text-ink-muted mt-1 mb-6">
              Sensitive cycle and symptom logs are encrypted with AES-256-GCM at rest.
            </p>

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {mode === 'signup' && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-ink mb-1">Full Name</label>
                    <input
                      required
                      type="text"
                      value={authForm.fullName}
                      onChange={(e) => setAuthForm({ ...authForm, fullName: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-surface-line rounded-md focus:outline-none focus:border-ink"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-ink mb-1">Age Group</label>
                      <select
                        value={authForm.ageGroup}
                        onChange={(e) => setAuthForm({ ...authForm, ageGroup: e.target.value })}
                        className="w-full px-3 py-2 text-sm border border-surface-line rounded-md bg-white focus:outline-none focus:border-ink"
                      >
                        <option value="working_woman">Working Woman</option>
                        <option value="college_student">College Student</option>
                        <option value="teen">Teen (Under 18 — Guardian Consent)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-ink mb-1">Care Language</label>
                      <select
                        value={authForm.preferredLanguage}
                        onChange={(e) => setAuthForm({ ...authForm, preferredLanguage: e.target.value })}
                        className="w-full px-3 py-2 text-sm border border-surface-line rounded-md bg-white focus:outline-none focus:border-ink"
                      >
                        <option value="en">English</option>
                        <option value="hinglish">Hinglish</option>
                        <option value="hi">Hindi</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-ink mb-1">Mobile Number (optional)</label>
                    <input
                      type="tel"
                      placeholder="+91 98290 XXXXX"
                      value={authForm.phone}
                      onChange={(e) => setAuthForm({ ...authForm, phone: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-surface-line rounded-md focus:outline-none focus:border-ink"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Email</label>
                <input
                  required
                  type="email"
                  value={authForm.email}
                  onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-surface-line rounded-md focus:outline-none focus:border-ink"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Password</label>
                <input
                  required
                  type="password"
                  minLength={mode === 'signup' ? 8 : 1}
                  value={authForm.password}
                  onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-surface-line rounded-md focus:outline-none focus:border-ink"
                />
              </div>

              {error && <div className="p-3 text-xs rounded-md bg-brand-soft border border-brand-border text-brand">{error}</div>}

              <button
                disabled={busy}
                type="submit"
                className="w-full py-2.5 text-sm font-semibold rounded-md bg-brand text-white hover:bg-brand-dark disabled:opacity-60"
              >
                {busy ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Continue to Onboarding'}
              </button>
            </form>

            <div className="mt-5 pt-4 border-t border-surface-line flex items-center gap-2 text-xs text-ink-muted">
              <Lock className="w-3.5 h-3.5 text-clinical shrink-0" />
              <span>Private JWT sessions. Sensitive medical notes are encrypted before database storage.</span>
            </div>
          </>
        )}

        {step === 'onboarding' && (
          <form onSubmit={handleOnboardingSubmit} className="space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-clinical">Step 1 of 2</p>
              <h1 className="text-2xl font-bold text-ink mt-1">Personalise your cycle profile</h1>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Age Group</label>
                <select
                  value={onboardingForm.ageGroup}
                  onChange={(e) => setOnboardingForm({ ...onboardingForm, ageGroup: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-surface-line rounded-md bg-white"
                >
                  <option value="working_woman">Working Woman</option>
                  <option value="college_student">College Student</option>
                  <option value="teen">Teen (Under 18)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Jaipur Locality</label>
                <input
                  type="text"
                  value={onboardingForm.locality}
                  onChange={(e) => setOnboardingForm({ ...onboardingForm, locality: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-surface-line rounded-md"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Avg Cycle (Days)</label>
                <input
                  type="number"
                  min={18}
                  max={60}
                  value={onboardingForm.averageCycleLength}
                  onChange={(e) => setOnboardingForm({ ...onboardingForm, averageCycleLength: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-surface-line rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Period Length</label>
                <input
                  type="number"
                  min={2}
                  max={12}
                  value={onboardingForm.averagePeriodLength}
                  onChange={(e) => setOnboardingForm({ ...onboardingForm, averagePeriodLength: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-surface-line rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Last Period Date</label>
                <input
                  required
                  type="date"
                  value={onboardingForm.lastPeriodDate}
                  onChange={(e) => setOnboardingForm({ ...onboardingForm, lastPeriodDate: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-surface-line rounded-md"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink mb-2">Wellness Goals</label>
              <div className="grid grid-cols-2 gap-2">
                {GOALS.map((g) => {
                  const active = onboardingForm.wellnessGoals.includes(g.id);
                  return (
                    <button
                      type="button"
                      key={g.id}
                      onClick={() => toggleGoal(g.id)}
                      className={`px-3 py-2 text-xs font-semibold rounded-md border text-left transition-colors ${
                        active
                          ? 'bg-brand-soft border-brand text-brand'
                          : 'bg-white border-surface-line text-ink-muted hover:text-ink'
                      }`}
                    >
                      {g.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink mb-1">Private Notes (Encrypted at Rest)</label>
              <textarea
                rows={2}
                placeholder="Any known allergies, sensitivities, or cycle notes..."
                value={onboardingForm.medicalNotes}
                onChange={(e) => setOnboardingForm({ ...onboardingForm, medicalNotes: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-surface-line rounded-md"
              />
            </div>

            {error && <div className="p-3 text-xs rounded-md bg-brand-soft border border-brand-border text-brand">{error}</div>}

            <button
              disabled={busy}
              type="submit"
              className="w-full py-2.5 text-sm font-semibold rounded-md bg-ink text-white hover:bg-ink/90"
            >
              {busy ? 'Saving...' : 'Save Profile & Continue'}
            </button>
          </form>
        )}

        {step === 'consent' && (
          <form onSubmit={handleConsentSubmit} className="space-y-4">
            <div className="flex items-center gap-2 text-clinical">
              <ShieldCheck className="w-5 h-5" />
              <span className="text-xs font-semibold uppercase tracking-wider">Teen Safety Protocol</span>
            </div>
            <h1 className="text-2xl font-bold text-ink">Parent / Guardian Consent</h1>
            <p className="text-sm text-ink-muted leading-relaxed">
              For users under 18, guardian consent is required before enabling location-based 24/7 SOS dispatch or at-home session bookings.
            </p>

            <div>
              <label className="block text-xs font-semibold text-ink mb-1">Guardian Full Name</label>
              <input
                required
                type="text"
                value={consentForm.guardianName}
                onChange={(e) => setConsentForm({ ...consentForm, guardianName: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-surface-line rounded-md"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Relationship</label>
                <select
                  value={consentForm.guardianRelationship}
                  onChange={(e) => setConsentForm({ ...consentForm, guardianRelationship: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-surface-line rounded-md bg-white"
                >
                  <option>Mother</option>
                  <option>Father</option>
                  <option>Legal Guardian</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Guardian Phone</label>
                <input
                  required
                  type="tel"
                  value={consentForm.guardianPhone}
                  onChange={(e) => setConsentForm({ ...consentForm, guardianPhone: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-surface-line rounded-md"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">Guardian Email</label>
              <input
                required
                type="email"
                value={consentForm.guardianEmail}
                onChange={(e) => setConsentForm({ ...consentForm, guardianEmail: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-surface-line rounded-md"
              />
            </div>

            {error && <div className="p-3 text-xs rounded-md bg-brand-soft border border-brand-border text-brand">{error}</div>}
            {message && <div className="p-3 text-xs rounded-md bg-clinical-soft border border-clinical-border text-clinical">{message}</div>}

            <button
              disabled={busy}
              type="submit"
              className="w-full py-2.5 text-sm font-semibold rounded-md bg-clinical text-white hover:bg-clinical-dark"
            >
              {busy ? 'Verifying...' : 'Confirm Guardian Consent'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
