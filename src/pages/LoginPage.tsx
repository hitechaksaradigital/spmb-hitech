import { useState } from 'react';
import { Page } from '../App';
import { UserRole } from '../types';
import { GraduationCap, ArrowLeft, Eye, EyeOff, Mail, Lock, User, Phone, Shield } from 'lucide-react';

interface Props {
  mode: 'login' | 'register';
  onNavigate: (page: Page) => void;
  onLogin: (email: string, password: string, role?: UserRole) => Promise<void>;
  onRegister: (email: string, password: string, nama: string, noHp: string) => Promise<void>;
}

export default function LoginPage({ mode, onNavigate, onLogin, onRegister }: Props) {
  const [isLogin, setIsLogin] = useState(mode === 'login');
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nama, setNama] = useState('');
  const [noHp, setNoHp] = useState('');
  const [loginRole, setLoginRole] = useState<UserRole>('siswa');
  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSent, setForgotSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    if (isLogin) {
      await onLogin(email, password, loginRole);
    } else {
      await onRegister(email, password, nama, noHp);
    }
    
    setLoading(false);
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotSent(true);
    setTimeout(() => { setForgotSent(false); setShowForgot(false); }, 3000);
  };

  if (showForgot) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-violet-50 flex items-center justify-center px-4">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
            <button onClick={() => setShowForgot(false)} className="flex items-center gap-1 text-gray-500 hover:text-gray-700 mb-6 text-sm">
              <ArrowLeft className="w-4 h-4" /> Kembali ke Login
            </button>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Lupa Password</h2>
            <p className="text-gray-600 text-sm mb-6">Masukkan email atau nomor WhatsApp Anda. Kami akan mengirimkan tautan reset password.</p>
            {forgotSent ? (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-emerald-700 text-sm">
                ✅ Tautan reset password telah dikirim ke email/WhatsApp Anda. Silakan cek dalam beberapa menit.
              </div>
            ) : (
              <form onSubmit={handleForgotPassword}>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email atau No. WhatsApp</label>
                  <input type="text" value={forgotEmail} onChange={e => setForgotEmail(e.target.value)} placeholder="email@contoh.com atau 08xxxxxxxxxx" className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" required />
                </div>
                <button type="submit" className="w-full bg-primary-600 hover:bg-primary-700 text-white py-3 rounded-xl font-semibold transition">Kirim Tautan Reset</button>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-violet-50 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        <button onClick={() => onNavigate('landing')} className="flex items-center gap-1 text-gray-500 hover:text-gray-700 mb-6 text-sm">
          <ArrowLeft className="w-4 h-4" /> Kembali ke Beranda
        </button>

        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
          {/* Logo */}
          <div className="flex items-center justify-center gap-2 mb-8">
            <div className="w-12 h-12 bg-gradient-to-br from-primary-600 to-primary-800 rounded-xl flex items-center justify-center">
              <GraduationCap className="w-7 h-7 text-white" />
            </div>
            <div>
              <span className="font-bold text-xl text-gray-900">SPMB</span>
              <span className="text-primary-600 font-bold text-xl ml-1">Hitech</span>
            </div>
          </div>

          {/* Toggle */}
          <div className="flex bg-gray-100 rounded-xl p-1 mb-6">
            <button onClick={() => setIsLogin(true)} className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition ${isLogin ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'}`}>Masuk</button>
            <button onClick={() => setIsLogin(false)} className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition ${!isLogin ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'}`}>Daftar Baru</button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {isLogin && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Masuk Sebagai</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { role: 'siswa' as UserRole, label: 'Siswa', icon: <User className="w-4 h-4" /> },
                    { role: 'admin' as UserRole, label: 'Admin', icon: <Shield className="w-4 h-4" /> },
                    { role: 'keuangan' as UserRole, label: 'Keuangan', icon: <Mail className="w-4 h-4" /> },
                    { role: 'kepala_sekolah' as UserRole, label: 'Kepsek', icon: <GraduationCap className="w-4 h-4" /> },
                  ].map(r => (
                    <button key={r.role} type="button" onClick={() => setLoginRole(r.role)}
                      className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-medium transition border-2 ${loginRole === r.role ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}
                    >
                      {r.icon} {r.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {!isLogin && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap</label>
                  <div className="relative">
                    <User className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
                    <input type="text" value={nama} onChange={e => setNama(e.target.value)} placeholder="Nama lengkap sesuai akta" className="w-full border border-gray-300 rounded-xl pl-11 pr-4 py-3 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" required />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">No. WhatsApp</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
                    <input type="tel" value={noHp} onChange={e => setNoHp(e.target.value)} placeholder="08xxxxxxxxxx" className="w-full border border-gray-300 rounded-xl pl-11 pr-4 py-3 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" required />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="email@contoh.com" className="w-full border border-gray-300 rounded-xl pl-11 pr-4 py-3 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" required />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
                <input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="Minimal 8 karakter" className="w-full border border-gray-300 rounded-xl pl-11 pr-11 py-3 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" required />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-600">
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {isLogin && (
              <div className="flex justify-end">
                <button type="button" onClick={() => setShowForgot(true)} className="text-sm text-primary-600 hover:text-primary-700 font-medium">Lupa Password?</button>
              </div>
            )}

            <button type="submit" disabled={loading} className="w-full bg-primary-600 hover:bg-primary-700 text-white py-3 rounded-xl font-semibold transition shadow-lg shadow-primary-200 disabled:opacity-50">
              {loading ? 'Memproses...' : isLogin ? 'Masuk' : 'Daftar Akun'}
            </button>
          </form>

          {!isLogin && (
            <div className="mt-6">
              <div className="relative mb-4">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200"></div></div>
                <div className="relative flex justify-center text-sm"><span className="px-2 bg-white text-gray-500">atau daftar dengan</span></div>
              </div>
              <button className="w-full border-2 border-gray-200 hover:border-gray-300 py-3 rounded-xl font-medium text-gray-700 transition flex items-center justify-center gap-2">
                <svg className="w-5 h-5" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
                Daftar dengan Google
              </button>
            </div>
          )}

          <p className="text-center text-sm text-gray-500 mt-6">
            {isLogin ? 'Belum punya akun? ' : 'Sudah punya akun? '}
            <button onClick={() => setIsLogin(!isLogin)} className="text-primary-600 font-semibold hover:text-primary-700">
              {isLogin ? 'Daftar Sekarang' : 'Masuk'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}