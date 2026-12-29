import { useEffect, useState } from 'react';
import { Check, MapPin, Clock, Star } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { FALLBACK_GUIDES, FALLBACK_GYMS } from '../lib/mockData';
import { useAuth } from '../context/AuthContext';

export default function MicroGymPage() {
  const { city } = useAuth();
  const [tab, setTab] = useState('at_home');
  const [guides, setGuides] = useState(FALLBACK_GUIDES);
  const [gyms, setGyms] = useState(FALLBACK_GYMS);
  const [bookings, setBookings] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date(Date.now() + 86400000).toISOString().slice(0, 10));
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    apiFetch(`/api/bookings/guides?city=${encodeURIComponent(city)}`)
      .then((res) => res?.guides?.length && setGuides(res.guides))
      .catch(() => {});
    apiFetch(`/api/bookings/gyms?city=${encodeURIComponent(city)}&date=${selectedDate}`)
      .then((res) => res?.gyms?.length && setGyms(res.gyms))
      .catch(() => {});
    apiFetch('/api/bookings')
      .then((res) => res?.bookings && setBookings(res.bookings))
      .catch(() => {});
  }, [city, selectedDate]);

  const bookAtHome = async (guide) => {
    setFeedback('');
    try {
      const res = await apiFetch('/api/bookings', {
        method: 'POST',
        body: JSON.stringify({
          bookingType: 'at_home',
          guideId: guide.id,
          scheduledDate: selectedDate,
          timeWindow: '11:30 AM – 12:30 PM',
          kitIncluded: true,
          focusArea: guide.specialty,
        }),
      });
      setBookings((prev) => [{ ...res.booking, guide_name: guide.full_name }, ...prev]);
      setFeedback(`At-home 1-hour session booked with ${guide.full_name} (portable cramp-relief kit included).`);
    } catch (err) {
      setFeedback(
        err.code === 'PARENT_CONSENT_REQUIRED'
          ? err.message
          : `Preview confirmation: 1-hour session reserved with ${guide.full_name} on ${selectedDate} (sign in to persist).`
      );
    }
  };

  const bookGymSlot = async (gym, slot) => {
    setFeedback('');
    try {
      const res = await apiFetch('/api/bookings', {
        method: 'POST',
        body: JSON.stringify({
          bookingType: 'partner_gym',
          gymId: gym.id,
          slotId: slot.id?.length === 36 ? slot.id : undefined,
          scheduledDate: selectedDate,
          timeWindow: slot.label,
          focusArea: 'Women-Only Period-Friendly Session',
        }),
      });
      setBookings((prev) => [{ ...res.booking, gym_name: gym.name, gym_locality: gym.locality }, ...prev]);
      setFeedback(`Reserved ${slot.label} at ${gym.name} (${gym.locality}).`);
    } catch (err) {
      setFeedback(
        err.code === 'PARENT_CONSENT_REQUIRED'
          ? err.message
          : `Preview confirmation: Slot ${slot.label} selected at ${gym.name} (sign in to persist).`
      );
    }
  };

  const cancelBooking = async (id) => {
    try {
      await apiFetch(`/api/bookings/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'cancelled' }),
      });
    } catch {}
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status: 'cancelled' } : b)));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-clinical">Period-Day Micro Gym</p>
          <h1 className="text-3xl font-bold tracking-tight text-ink mt-1">
            Gentle Movement, On Your Terms
          </h1>
          <p className="text-sm text-ink-muted mt-1">
            Book a certified female guide at home with a portable kit, or claim quiet women-only 11:00 AM – 3:00 PM slots in {city}.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-ink-muted">Date:</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3 py-1.5 text-sm border border-surface-line rounded-md bg-white"
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="inline-flex border border-surface-line rounded-md p-1 bg-white">
        <button
          onClick={() => setTab('at_home')}
          className={`px-4 py-2 text-sm font-semibold rounded transition-colors ${
            tab === 'at_home' ? 'bg-ink text-white' : 'text-ink-muted hover:text-ink'
          }`}
        >
          At-Home Guide (1 Hour)
        </button>
        <button
          onClick={() => setTab('gyms')}
          className={`px-4 py-2 text-sm font-semibold rounded transition-colors ${
            tab === 'gyms' ? 'bg-ink text-white' : 'text-ink-muted hover:text-ink'
          }`}
        >
          Partner Gyms (11 AM – 3 PM)
        </button>
        <button
          onClick={() => setTab('manage')}
          className={`px-4 py-2 text-sm font-semibold rounded transition-colors ${
            tab === 'manage' ? 'bg-ink text-white' : 'text-ink-muted hover:text-ink'
          }`}
        >
          My Bookings ({bookings.length})
        </button>
      </div>

      {feedback && (
        <div className="p-3.5 rounded-md bg-clinical-soft border border-clinical-border text-sm text-clinical font-medium">
          {feedback}
        </div>
      )}

      {tab === 'at_home' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {guides.map((g) => (
            <div key={g.id} className="bg-white border border-surface-line rounded-xl p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-brand bg-brand-soft border border-brand-border rounded px-2 py-0.5">
                    Certified Female Guide
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink">
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                    {g.rating}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-ink">{g.full_name}</h2>
                <p className="text-sm text-ink-muted mt-1">{g.specialty}</p>
                <div className="mt-4 space-y-1.5 text-xs text-ink-muted">
                  <div>{g.experience_years} yrs experience · {(g.languages || []).join(', ')}</div>
                  <div>Areas: {(g.service_areas || []).join(', ')}</div>
                  <div className="flex items-center gap-1 text-clinical font-medium pt-1">
                    <Check className="w-3.5 h-3.5" />
                    <span>Includes portable warm compress &amp; yoga kit</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-surface-line flex items-center justify-between">
                <div>
                  <div className="text-lg font-bold text-ink">₹{g.hourly_rate_inr}</div>
                  <div className="text-[11px] text-ink-muted">60-min home session</div>
                </div>
                <button
                  onClick={() => bookAtHome(g)}
                  className="px-4 py-2 text-sm font-semibold rounded-md bg-brand text-white hover:bg-brand-dark"
                >
                  Book Session
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'gyms' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {gyms.map((gym) => (
            <div key={gym.id} className="bg-white border border-surface-line rounded-xl p-6 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-clinical bg-clinical-soft border border-clinical-border rounded px-2 py-0.5 mb-2">
                    <Clock className="w-3 h-3" />
                    <span>Women-Only: {gym.women_only_hours || '11:00 AM – 3:00 PM'}</span>
                  </div>
                  <h2 className="text-lg font-bold text-ink">{gym.name}</h2>
                  <p className="text-xs text-ink-muted flex items-center gap-1 mt-1">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    <span>{gym.address}</span>
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-lg font-bold text-ink">₹{gym.price_per_slot_inr}</div>
                  <div className="text-[11px] text-ink-muted">per hour</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-dotted border-surface-line">
                {(gym.slots || []).map((slot) => (
                  <button
                    key={slot.id}
                    onClick={() => bookGymSlot(gym, slot)}
                    className="px-3 py-2 text-xs font-semibold rounded-md border border-surface-line hover:border-clinical hover:bg-clinical-soft text-ink text-left transition-colors"
                  >
                    <div>{slot.label}</div>
                    <div className="text-[10px] text-ink-muted font-normal mt-0.5">
                      {(slot.capacity || 8) - (slot.booked_count || 0)} spots open
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'manage' && (
        <div className="bg-white border border-surface-line rounded-xl overflow-hidden">
          {bookings.length === 0 ? (
            <div className="p-8 text-center text-sm text-ink-muted">
              No sessions booked yet. Choose an at-home guide or a midday women-only studio slot to get started.
            </div>
          ) : (
            <div className="divide-y divide-surface-line">
              {bookings.map((b) => (
                <div key={b.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className={`inline-block text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded border mb-1.5 ${
                      b.status === 'cancelled'
                        ? 'bg-surface-paper border-surface-line text-ink-muted'
                        : 'bg-clinical-soft border-clinical-border text-clinical'
                    }`}>
                      {b.status}
                    </span>
                    <h3 className="text-sm font-bold text-ink">
                      {b.guide_name || b.gym_name || b.focus_area}
                    </h3>
                    <p className="text-xs text-ink-muted mt-0.5">
                      {b.scheduled_date} · {b.time_window} · ₹{b.amount_inr}
                    </p>
                  </div>
                  {b.status === 'upcoming' && (
                    <button
                      onClick={() => cancelBooking(b.id)}
                      className="px-3 py-1.5 text-xs font-semibold rounded border border-surface-line text-brand hover:bg-brand-soft"
                    >
                      Cancel Booking
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
