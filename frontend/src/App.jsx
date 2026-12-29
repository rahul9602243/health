import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Header from './components/Header';
import Footer from './components/Footer';
import LandingPage from './pages/LandingPage';
import AuthOnboardingPage from './pages/AuthOnboardingPage';
import DashboardPage from './pages/DashboardPage';
import MicroGymPage from './pages/MicroGymPage';
import SosPage from './pages/SosPage';
import AssistantPage from './pages/AssistantPage';
import PcodGuardPage from './pages/PcodGuardPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col bg-surface-paper text-ink">
          <Header />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/auth" element={<AuthOnboardingPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/gym" element={<MicroGymPage />} />
              <Route path="/sos" element={<SosPage />} />
              <Route path="/assistant" element={<AssistantPage />} />
              <Route path="/pcod" element={<PcodGuardPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
