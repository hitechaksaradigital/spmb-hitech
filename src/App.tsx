import { useState } from 'react';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SiswaDashboard from './pages/SiswaDashboard';
import AdminDashboard from './pages/AdminDashboard';
import KepsekDashboard from './pages/KepsekDashboard';
import { UserRole } from './types';

export type Page = 'landing' | 'login' | 'register' | 'siswa-dashboard' | 'admin-dashboard' | 'kepsek-dashboard';

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('landing');
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [userName, setUserName] = useState('');

  const handleLogin = (role: UserRole, name: string) => {
    setUserRole(role);
    setUserName(name);
    if (role === 'siswa') setCurrentPage('siswa-dashboard');
    else if (role === 'admin' || role === 'keuangan') setCurrentPage('admin-dashboard');
    else if (role === 'kepala_sekolah') setCurrentPage('kepsek-dashboard');
  };

  const handleLogout = () => {
    setUserRole(null);
    setUserName('');
    setCurrentPage('landing');
  };

  switch (currentPage) {
    case 'landing':
      return <LandingPage onNavigate={setCurrentPage} />;
    case 'login':
    case 'register':
      return <LoginPage mode={currentPage} onNavigate={setCurrentPage} onLogin={handleLogin} />;
    case 'siswa-dashboard':
      return <SiswaDashboard userName={userName} onLogout={handleLogout} />;
    case 'admin-dashboard':
      return <AdminDashboard userName={userName} role={userRole!} onLogout={handleLogout} onNavigate={setCurrentPage} />;
    case 'kepsek-dashboard':
      return <KepsekDashboard userName={userName} onLogout={handleLogout} onNavigate={setCurrentPage} />;
    default:
      return <LandingPage onNavigate={setCurrentPage} />;
  }
}
