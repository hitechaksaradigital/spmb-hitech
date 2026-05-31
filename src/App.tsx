import { useState, useEffect } from 'react';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SiswaDashboard from './pages/SiswaDashboard';
import AdminDashboard from './pages/AdminDashboard';
import KepsekDashboard from './pages/KepsekDashboard';
import { UserRole } from './types';
import { useAuth } from './hooks/useAuth';

export type Page = 'landing' | 'login' | 'register' | 'siswa-dashboard' | 'admin-dashboard' | 'kepsek-dashboard';

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('landing');
  const { user, loading, signIn, signUp, signOut } = useAuth();

  useEffect(() => {
    if (user) {
      if (user.role === 'siswa') setCurrentPage('siswa-dashboard');
      else if (user.role === 'admin' || user.role === 'keuangan') setCurrentPage('admin-dashboard');
      else if (user.role === 'kepala_sekolah') setCurrentPage('kepsek-dashboard');
    }
  }, [user]);

  const handleLogin = async (email: string, password: string, role?: UserRole) => {
    const { error } = await signIn(email, password, role);
    if (error) {
      alert(error.message);
    }
  };

  const handleRegister = async (email: string, password: string, nama: string, noHp: string) => {
    const { error } = await signUp(email, password, nama, noHp);
    if (error) {
      alert(error.message);
    }
  };

  const handleLogout = async () => {
    await signOut();
    setCurrentPage('landing');
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  switch (currentPage) {
    case 'landing':
      return <LandingPage onNavigate={setCurrentPage} />;
    case 'login':
    case 'register':
      return (
        <LoginPage 
          mode={currentPage} 
          onNavigate={setCurrentPage} 
          onLogin={handleLogin}
          onRegister={handleRegister}
        />
      );
    case 'siswa-dashboard':
      return user ? <SiswaDashboard userId={user.id} userName={user.full_name || ''} onLogout={handleLogout} /> : <LandingPage onNavigate={setCurrentPage} />;
    case 'admin-dashboard':
      return user ? <AdminDashboard userName={user.full_name || ''} role={user.role!} onLogout={handleLogout} onNavigate={setCurrentPage} /> : <LandingPage onNavigate={setCurrentPage} />;
    case 'kepsek-dashboard':
      return user ? <KepsekDashboard userName={user.full_name || ''} onLogout={handleLogout} onNavigate={setCurrentPage} /> : <LandingPage onNavigate={setCurrentPage} />;
    default:
      return <LandingPage onNavigate={setCurrentPage} />;
  }
}