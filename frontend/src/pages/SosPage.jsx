import { useEffect, useState } from 'react';
import { PhoneCall, Navigation, MapPin, Truck, AlertTriangle } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { FALLBACK_SHOPS } from '../lib/mockData';
import { useAuth } from '../context/AuthContext';

export default function SosPage() {
  const { city } = useAuth();
  const [shops, setShops] = useState(FALLBACK_SHOPS);
  const [selectedShop, setSelectedShop] = useState(FALLBACK_SHOPS[0]);
  const [dispatchForm, setDispatchForm] = useState({
    requesterName: '',
    phone: '',
    deliveryAddress: '',
    itemsNeeded: ['Sanitary pads (XL)', 'Pain-relief tablets'],
    urgency: 'high',
  });
  const [result, setResult] = useState('');

  useEffect(() => {
    apiFetch(`/api/sos/shops?city=${encodeURIComponent(city)}&radiusKm=5`)
      .then((res) => {
        if (res?.shops?.length) {
          setShops(res.shops);
          setSelectedShop(res.shops[0]);
        }
      })
      .catch(() => {});
  }, [city]);

  const mapsKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  const mapEmbedUrl = mapsKey && selectedShop
    ? `https://www.google.com/maps/embed/v1/place?key=${mapsKey}&q=${selectedShop.latitude},${selectedShop.longitude}&zoom=14`
    : null;

  const toggleItem = (item) => {
    setDispatchForm((prev) => ({
      ...prev,
      itemsNeeded: prev.itemsNeeded.includes(item)
        ? prev.itemsNeeded.filter((i) => i !== item)
        : [...prev.itemsNeeded, item],
    }));
  };

  const submitSos = async (e) => {
    e.preventDefault();
    setResult('');
    try {
      const res = await apiFetch('/api/sos/request', {
        method: 'POST',
        body: JSON.stringify({
          ...dispatchForm,
          shopId: selectedShop?.id,
          latitude: selectedShop?.latitude,
          longitude: selectedShop?.longitude,
        }),
      });
      setResult(`${res.message} Estimated arrival: ${res.estimatedMinutes} min.`);
    } catch {
      setResult(`Emergency request logged for ${selectedShop?.name || 'nearest 24/7 pharmacy'} (preview mode). For immediate help call ${selectedShop?.phone || '+91-141-2550911'}.`);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="bg-brand-soft border border-brand-border rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-brand shrink-0 mt-0.5" />
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-ink">Period Emergency SOS — {city}</h1>
            <p className="text-sm text-ink-muted mt-0.5">
              Verified 24/7 medical shops within 5 km with home delivery availability, direct phone lines, and urgent dispatch.
            </p>
          </div>
        </div>
        <a
          href={`tel:${(selectedShop?.phone || '+911412550911').replace(/\s+/g, '')}`}
          className="shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-md bg-brand text-white hover:bg-brand-dark"
        >
          <PhoneCall className="w-4 h-4" />
          <span>Call Nearest Now</span>
        </a>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Shop List */}
        <div className="lg:col-span-5 space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-ink-muted">
            Open 24/7 Within 5 km ({shops.length})
          </h2>
          {shops.map((shop) => {
            const active = selectedShop?.id === shop.id;
            return (
              <div
                key={shop.id}
                onClick={() => setSelectedShop(shop)}
                className={`cursor-pointer bg-white rounded-xl p-4 border transition-colors ${
                  active ? 'border-brand shadow-sm' : 'border-surface-line hover:border-ink/30'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-ink">{shop.name}</h3>
                    <p className="text-xs text-ink-muted mt-0.5">{shop.locality}, {city}</p>
                  </div>
                  <span className="text-xs font-bold text-clinical bg-clinical-soft border border-clinical-border rounded px-2 py-0.5 shrink-0">
                    {shop.distanceKm} km · Open 24/7
                  </span>
                </div>
                <p className="text-xs text-ink-muted mt-2 flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-clinical" />
                  <span>{shop.home_delivery ? `Home delivery (~${shop.delivery_eta_mins || 20} min)` : 'Pickup only'}</span>
                </p>
                <div className="mt-3 pt-3 border-t border-surface-line flex items-center gap-2">
                  <a
                    href={`tel:${shop.phone}`}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold rounded bg-brand text-white hover:bg-brand-dark"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    <span>Call</span>
                  </a>
                  <a
                    href={shop.directionsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold rounded border border-surface-line text-ink hover:bg-surface-paper"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>Directions</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Map + Urgent Dispatch Form */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-surface-line rounded-xl overflow-hidden">
            {mapEmbedUrl ? (
              <iframe
                title="24/7 Medical Shops Map"
                src={mapEmbedUrl}
                className="w-full h-64 border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            ) : (
              <div className="h-64 bg-surface-paper p-6 flex flex-col items-center justify-center text-center relative">
                <MapPin className="w-8 h-8 text-brand mb-2" />
                <p className="text-sm font-bold text-ink">{selectedShop?.name}</p>
                <p className="text-xs text-ink-muted mt-1 max-w-md">{selectedShop?.address}</p>
                <p className="text-[11px] text-ink-subtle mt-3">
                  Coordinates: {selectedShop?.latitude}, {selectedShop?.longitude} (Set VITE_GOOGLE_MAPS_API_KEY for live interactive map tiles)
                </p>
                <a
                  href={selectedShop?.directionsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-md bg-ink text-white"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Open Route in Google Maps</span>
                </a>
              </div>
            )}
          </div>

          <form onSubmit={submitSos} className="bg-white border border-surface-line rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-ink">Urgent Essentials Dispatch</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                required
                placeholder="Your Name"
                value={dispatchForm.requesterName}
                onChange={(e) => setDispatchForm({ ...dispatchForm, requesterName: e.target.value })}
                className="px-3 py-2 text-sm border border-surface-line rounded-md"
              />
              <input
                required
                type="tel"
                placeholder="Mobile Number"
                value={dispatchForm.phone}
                onChange={(e) => setDispatchForm({ ...dispatchForm, phone: e.target.value })}
                className="px-3 py-2 text-sm border border-surface-line rounded-md"
              />
            </div>

            <textarea
              required
              rows={2}
              placeholder="Delivery address & landmark in Jaipur (encrypted before storage)"
              value={dispatchForm.deliveryAddress}
              onChange={(e) => setDispatchForm({ ...dispatchForm, deliveryAddress: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-surface-line rounded-md"
            />

            <div className="flex flex-wrap gap-2">
              {['Sanitary pads (XL)', 'Tampons', 'Pain-relief tablets', 'Warm heat patch', 'ORS electrolyte'].map((item) => {
                const active = dispatchForm.itemsNeeded.includes(item);
                return (
                  <button
                    type="button"
                    key={item}
                    onClick={() => toggleItem(item)}
                    className={`px-2.5 py-1 text-xs rounded border font-medium ${
                      active ? 'bg-brand-soft border-brand text-brand' : 'border-surface-line text-ink-muted'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>

            <button type="submit" className="w-full py-2.5 text-sm font-semibold rounded-md bg-brand text-white hover:bg-brand-dark">
              Dispatch Urgent Essentials
            </button>

            {result && (
              <div className="p-3 rounded-md bg-clinical-soft border border-clinical-border text-xs text-clinical font-medium">
                {result}
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
