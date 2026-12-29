import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Header from './components/Header';
import Footer from './components/Footer';
import LandingPage from './pages/LandingPage';
import AuthOnboardingPage from './pages/AuthOnboardingPage';
import DashboardPage from './pages/DashboardPage';
import MicroGymPage from './pages/MicroGymPage';
import SosPage from './pages/SosPage';
import AssistantPage from './pages/AssistantPage';
import PcodGuardPage from './pages/PcodGuardPage';
import DoctorsPage from './pages/DoctorsPage';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <div className="min-h-screen flex flex-col bg-wellness-light text-ink dark:text-slate-100 transition-colors">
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
                <Route path="/doctors" element={<DoctorsPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
