import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { apiFetch, getToken, setToken } from '../lib/api';

const AuthContext = createContext(null);

const DEMO_USER = {
  id: 'demo-ananya-jaipur',
  fullName: 'Ananya Sharma (Demo)',
  email: 'demo@narivita.in',
  phone: '+91-9829012345',
  role: 'user',
  ageGroup: 'working_woman',
  city: 'Jaipur',
  locality: 'Malviya Nagar',
  preferredLanguage: 'hinglish',
  averageCycleLength: 29,
  averagePeriodLength: 5,
  lastPeriodDate: new Date(Date.now() - 86400000).toISOString().slice(0, 10),
  wellnessGoals: ['cramp_relief', 'cycle_tracking', 'nutrition'],
  onboardingCompleted: true,
  isMinor: false,
  parentConsentVerified: true,
  isDemo: true,
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const savedDemo = localStorage.getItem('nv_demo_user');
      return savedDemo ? JSON.parse(savedDemo) : null;
    } catch {
      return null;
    }
  });
  const [city, setCity] = useState('Jaipur');
  const [loading, setLoading] = useState(true);

  const loadMe = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const data = await apiFetch('/api/auth/me');
      setUser(data.user);
      if (data.user?.city) setCity(data.user.city);
    } catch {
      setToken(null);
      if (!localStorage.getItem('nv_demo_user')) {
        setUser(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMe();
  }, [loadMe]);

  const login = async (email, password) => {
    localStorage.removeItem('nv_demo_user');
    const data = await apiFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setToken(data.token);
    setUser(data.user);
    if (data.user?.city) setCity(data.user.city);
    return data.user;
  };

  const loginDemo = () => {
    setToken(null);
    localStorage.setItem('nv_demo_user', JSON.stringify(DEMO_USER));
    setUser(DEMO_USER);
    setCity('Jaipur');
    return DEMO_USER;
  };

  const signup = async (payload) => {
    localStorage.removeItem('nv_demo_user');
    const data = await apiFetch('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    setToken(null);
    localStorage.removeItem('nv_demo_user');
    setUser(null);
  };

  const updateUser = (nextUser) => {
    if (nextUser?.isDemo) {
      localStorage.setItem('nv_demo_user', JSON.stringify(nextUser));
    }
    setUser(nextUser);
  };

  return (
    <AuthContext.Provider value={{ user, city, setCity, loading, login, loginDemo, signup, logout, updateUser, refreshMe: loadMe }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
