import { useState } from 'react';
import { Page } from '../App';
import { useJurusan, useGelombang } from '../hooks/useData';
import { useAllCalonSiswa } from '../hooks/useCalonSiswa';
import {
  LogOut, BarChart3, Settings, FileDown, Shield, User,
  Home, TrendingUp, Users, CheckCircle, CreditCard,
  Lock, Unlock, Calendar, Download, Eye, Clock
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, AreaChart, Area, FunnelChart, Funnel, LabelList
} from 'recharts';

type Tab = 'analitik' | 'kuota' | 'ekspor' | 'audit';

interface Props {
  userName: string;
  onLogout: () => void;
  onNavigate: (page: Page) => void;
}

export default function KepsekDashboard({ userName, onLogout }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>('analitik');
  const [exportFormat, setExportFormat] = useState('xlsx');

  const { data: jurusanList, updateKuota } = useJurusan();
  const { data: gelombangData, updateStatus } = useGelombang();
  const { data: allSiswa } = useAllCalonSiswa();

  const totalPendaftar = allSiswa.length;
  const totalLunas = allSiswa.filter(s => s.statusBayar === 'lunas').length;
  const totalDiterima = allSiswa.filter(s => s.status === 'diterima' || s.status === 'lulus').length;
  const konversiRate = totalPendaftar > 0 ? Math.round((totalLunas / totalPendaftar) * 100) : 0;

  const chartDailyData = [
    { hari: 'Sen', pendaftar: 12 }, { hari: 'Sel', pendaftar: 19 },
    { hari: 'Rab', pendaftar: 15 }, { hari: 'Kam', pendaftar: 22 },
    { hari: 'Jum', pendaftar: 18 }, { hari: 'Sab', pendaftar: 8 },
    { hari: 'Min', pendaftar: 5 },
  ];

  const chartWeeklyData = [
    { minggu: 'Minggu 1', pendaftar: 45 }, { minggu: 'Minggu 2', pendaftar: 62 },
    { minggu: 'Minggu 3', pendaftar: 38 }, { minggu: 'Minggu 4', pendaftar: 24 },
  ];

  const chartJurusanData = jurusanList.map((j, i) => ({
    nama: j.nama.split(' ')[0],
    value: j.terisi,
    fill: ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#f43f5e'][i % 5],
  }));

  const chartKonversiData = [
    { tahap: 'Buat Akun', jumlah: totalPendaftar },
    { tahap: 'Isi Formulir', jumlah: Math.floor(totalPendaftar * 0.78) },
    { tahap: 'Upload Berkas', jumlah: Math.floor(totalPendaftar * 0.68) },
    { tahap: 'Bayar', jumlah: Math.floor(totalPendaftar * 0.58) },
    { tahap: 'Selesai', jumlah: totalLunas },
  ];

  const toggleGelombang = async (id: number, currentStatus: string) => {
    const newStatus = currentStatus === 'aktif' ? 'nonaktif' : 'aktif';
    await updateStatus(id, newStatus);
  };

  const handleUpdateKuota = async (jurusanId: string, delta: number) => {
    const jurusan = jurusanList.find(j => j.id === jurusanId);
    if (jurusan) {
      await updateKuota(jurusanId, jurusan.kuota + delta);
    }
  };

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#f43f5e'];

  const auditLogData = [
    { id: '1', admin: 'Admin Verifikasi', aksi: 'Menyetujui berkas', target: 'Ahmad Rizky Pratama (STD-0001)', waktu: '2026-03-15 09:30:00', device: 'Chrome / Windows 11' },
    { id: '2', admin: 'Admin Keuangan', aksi: 'Override pembayaran manual', target: 'Siti Nurhaliza (STD-0002)', waktu: '2026-03-15 10:15:00', device: 'Firefox / macOS' },
    { id: '3', admin: 'Kepala Sekolah', aksi: 'Mengubah kuota jurusan RPL', target: 'Jurusan RPL: 60 → 72', waktu: '2026-03-14 14:00:00', device: 'Safari / iPad' },
    { id: '4', admin: 'Admin Verifikasi', aksi: 'Menolak berkas (Foto blur)', target: 'Budi Santoso (STD-0003)', waktu: '2026-03-14 11:45:00', device: 'Chrome / Android' },
    { id: '5', admin: 'Kepala Sekolah', aksi: 'Membuka Gelombang 2', target: 'Gelombang 2 Pendaftaran', waktu: '2026-03-01 08:00:00', device: 'Chrome / Windows 11' },
  ];

  const navItems: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'analitik', label: 'Analitik', icon: <BarChart3 className="w-5 h-5" /> },
    { id: 'kuota', label: 'Kuota & Gelombang', icon: <Settings className="w-5 h-5" /> },
    { id: 'ekspor', label: 'Ekspor Data', icon: <FileDown className="w-5 h-5" /> },
    { id: 'audit', label: 'Audit Log', icon: <Shield className="w-5 h-5" /> },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-white border-r border-gray-200 fixed h-full">
        <div className="p-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-violet-600 to-violet-800 rounded-xl flex items-center justify-center">
              <Home className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="font-bold text-sm text-gray-900">SPMB Executive</p>
              <p className="text-xs text-gray-500">Kepala Sekolah</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 py-4 px-3 space-y-1">
          {navItems.map(item => (
            <button key={item.id} onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${activeTab === item.id ? 'bg-violet-50 text-violet-700' : 'text-gray-600 hover:bg-gray-50'}`}
            >
              {item.icon} {item.label}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 bg-violet-100 rounded-full flex items-center justify-center">
              <User className="w-5 h-5 text-violet-600" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">{userName}</p>
              <p className="text-xs text-gray-500">Kepala Sekolah</p>
            </div>
          </div>
          <button onClick={onLogout} className="w-full flex items-center gap-2 text-sm text-gray-500 hover:text-rose-600 transition py-2">
            <LogOut className="w-4 h-4" /> Keluar
          </button>
        </div>
      </aside>

      {/* Mobile Nav */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 px-2 py-1">
        <div className="flex justify-around">
          {navItems.map(item => (
            <button key={item.id} onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center py-2 px-2 text-xs ${activeTab === item.id ? 'text-violet-600' : 'text-gray-400'}`}
            >
              {item.icon}
              <span className="mt-0.5 truncate max-w-[60px]">{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 bg-white border-b border-gray-200 z-40 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center">
            <Home className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-gray-900 text-sm">Executive Panel</span>
        </div>
        <button onClick={onLogout} className="text-gray-400 hover:text-rose-500"><LogOut className="w-5 h-5" /></button>
      </div>

      {/* Main */}
      <main className="flex-1 lg:ml-64 pt-16 lg:pt-0 pb-20 lg:pb-0">
        <div className="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8">

          {/* ANALITIK */}
          {activeTab === 'analitik' && (
            <div className="space-y-6 animate-fadeIn">
              <h1 className="text-2xl font-bold text-gray-900">Dashboard Analitik Eksekutif</h1>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Total Pendaftar', value: totalPendaftar, icon: <Users className="w-5 h-5 text-primary-500" />, color: 'bg-primary-50 text-primary-700', trend: '+12%' },
                  { label: 'Pembayaran Lunas', value: totalLunas, icon: <CreditCard className="w-5 h-5 text-emerald-500" />, color: 'bg-emerald-50 text-emerald-700', trend: '+8%' },
                  { label: 'Diterima/Lulus', value: totalDiterima, icon: <CheckCircle className="w-5 h-5 text-violet-500" />, color: 'bg-violet-50 text-violet-700', trend: '' },
                  { label: 'Konversi Rate', value: `${konversiRate}%`, icon: <TrendingUp className="w-5 h-5 text-amber-500" />, color: 'bg-amber-50 text-amber-700', trend: '+3%' },
                ].map((c, i) => (
                  <div key={i} className={`rounded-xl p-4 ${c.color} border border-current/10`}>
                    <div className="flex items-center justify-between mb-2">{c.icon}
                      {c.trend && <span className="text-xs font-medium text-emerald-600 bg-emerald-100 px-1.5 py-0.5 rounded">{c.trend}</span>}
                    </div>
                    <p className="font-bold text-2xl">{c.value}</p>
                    <p className="text-xs opacity-70 mt-1">{c.label}</p>
                  </div>
                ))}
              </div>

              <div className="grid lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl border border-gray-200 p-6">
                  <h3 className="font-bold text-gray-900 mb-4">📈 Tren Pendaftar Harian</h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={chartDailyData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="hari" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Bar dataKey="pendaftar" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="bg-white rounded-xl border border-gray-200 p-6">
                  <h3 className="font-bold text-gray-900 mb-4">📊 Tren Pendaftar Mingguan</h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <AreaChart data={chartWeeklyData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="minggu" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Area type="monotone" dataKey="pendaftar" stroke="#8b5cf6" fill="#ede9fe" strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="grid lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl border border-gray-200 p-6">
                  <h3 className="font-bold text-gray-900 mb-4">🎯 Sebaran Jurusan Terfavorit</h3>
                  <ResponsiveContainer width="100%" height={280}>
                    <PieChart>
                      <Pie data={chartJurusanData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={3} dataKey="value" label={({ name, percent }: { name?: string; percent?: number }) => `${name || ''} ${((percent || 0) * 100).toFixed(0)}%`}>
                        {chartJurusanData.map((_entry, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Legend />
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="bg-white rounded-xl border border-gray-200 p-6">
                  <h3 className="font-bold text-gray-900 mb-4">🔄 Funnel Konversi Pendaftaran</h3>
                  <ResponsiveContainer width="100%" height={280}>
                    <FunnelChart>
                      <Tooltip />
                      <Funnel dataKey="jumlah" data={chartKonversiData} isAnimationActive>
                        {chartKonversiData.map((_entry, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                        <LabelList position="right" fill="#374151" stroke="none" dataKey="tahap" fontSize={12} />
                        <LabelList position="center" fill="#fff" stroke="none" dataKey="jumlah" fontSize={14} fontWeight="bold" />
                      </Funnel>
                    </FunnelChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {/* KUOTA & GELOMBANG */}
          {activeTab === 'kuota' && (
            <div className="space-y-6 animate-fadeIn">
              <h1 className="text-2xl font-bold text-gray-900">Manajemen Kuota & Gelombang</h1>

              <div className="bg-white rounded-xl border border-gray-200 p-6">
                <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2"><Calendar className="w-5 h-5 text-violet-500" /> Gelombang Pendaftaran</h3>
                <div className="space-y-4">
                  {gelombangData.map(g => (
                    <div key={g.id} className={`border-2 rounded-xl p-4 flex items-center justify-between ${g.status === 'aktif' ? 'border-emerald-300 bg-emerald-50' : g.status === 'selesai' ? 'border-gray-200 bg-gray-50' : 'border-gray-200'}`}>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-bold text-gray-900">{g.nama}</h4>
                          {g.status === 'aktif' && <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full animate-pulse">AKTIF</span>}
                          {g.status === 'selesai' && <span className="text-xs font-bold text-gray-500 bg-gray-200 px-2 py-0.5 rounded-full">SELESAI</span>}
                          {g.status === 'nonaktif' && <span className="text-xs font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">NONAKTIF</span>}
                        </div>
                        <p className="text-sm text-gray-600">{g.mulai} s/d {g.selesai}</p>
                      </div>
                      {g.status !== 'selesai' && (
                        <button onClick={() => toggleGelombang(g.id, g.status)}
                          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition ${g.status === 'aktif' ? 'bg-rose-100 text-rose-700 hover:bg-rose-200' : 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'}`}
                        >
                          {g.status === 'aktif' ? <><Lock className="w-4 h-4" /> Tutup</> : <><Unlock className="w-4 h-4" /> Buka</>}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-xl border border-gray-200 p-6">
                <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2"><Settings className="w-5 h-5 text-violet-500" /> Pengaturan Kuota per Jurusan</h3>
                <div className="space-y-4">
                  {jurusanList.map(j => {
                    const persen = j.kuota > 0 ? Math.round((j.terisi / j.kuota) * 100) : 0;
                    const isFull = persen >= 100;
                    return (
                      <div key={j.id} className="border border-gray-200 rounded-xl p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">{j.icon}</span>
                            <div>
                              <h4 className="font-semibold text-gray-900">{j.nama}</h4>
                              <p className="text-sm text-gray-500">Terisi: {j.terisi} / {j.kuota}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button onClick={() => handleUpdateKuota(j.id, -1)} className="w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center justify-center text-gray-600 font-bold transition">-</button>
                            <span className="w-12 text-center font-bold text-gray-900">{j.kuota}</span>
                            <button onClick={() => handleUpdateKuota(j.id, 1)} className="w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center justify-center text-gray-600 font-bold transition">+</button>
                          </div>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-3">
                          <div className={`h-3 rounded-full transition-all ${isFull ? 'bg-rose-500' : persen >= 80 ? 'bg-amber-500' : 'bg-emerald-500'}`} style={{ width: `${Math.min(persen, 100)}%` }} />
                        </div>
                        <div className="flex justify-between mt-1">
                          <span className="text-xs text-gray-500">{persen}% terisi</span>
                          {isFull && <span className="text-xs text-rose-600 font-semibold">🔒 Terkunci otomatis</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* EKSPOR DATA */}
          {activeTab === 'ekspor' && (
            <div className="space-y-6 animate-fadeIn">
              <h1 className="text-2xl font-bold text-gray-900">Ekspor Data & Integrasi Dapodik</h1>

              <div className="bg-gradient-to-r from-violet-500 to-primary-600 rounded-xl p-6 text-white">
                <h3 className="font-bold text-lg mb-2">📤 Ekspor Data Siswa Baru</h3>
                <p className="text-white/80 text-sm mb-4">Data yang diekspor sudah disesuaikan dengan format kolom Dapodik Kemendikbud untuk kemudahan import.</p>
                <div className="grid sm:grid-cols-3 gap-4 mb-4">
                  <div className="bg-white/10 rounded-xl p-3 text-center backdrop-blur">
                    <p className="text-2xl font-bold">{totalDiterima}</p>
                    <p className="text-sm text-white/80">Siswa Diterima</p>
                  </div>
                  <div className="bg-white/10 rounded-xl p-3 text-center backdrop-blur">
                    <p className="text-2xl font-bold">{jurusanList.length}</p>
                    <p className="text-sm text-white/80">Jurusan</p>
                  </div>
                  <div className="bg-white/10 rounded-xl p-3 text-center backdrop-blur">
                    <p className="text-2xl font-bold">{gelombangData.length}</p>
                    <p className="text-sm text-white/80">Gelombang</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-gray-200 p-6">
                <h3 className="font-bold text-gray-900 mb-4">Pilih Opsi Ekspor</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Format File</label>
                    <div className="flex gap-3">
                      {[
                        { val: 'xlsx', label: 'Excel (.xlsx)', desc: 'Format Dapodik' },
                        { val: 'csv', label: 'CSV (.csv)', desc: 'Universal' },
                        { val: 'pdf', label: 'PDF (.pdf)', desc: 'Laporan' },
                      ].map(f => (
                        <button key={f.val} onClick={() => setExportFormat(f.val)}
                          className={`flex-1 p-3 rounded-xl border-2 text-center transition ${exportFormat === f.val ? 'border-violet-500 bg-violet-50' : 'border-gray-200 hover:border-gray-300'}`}
                        >
                          <p className="font-semibold text-sm">{f.label}</p>
                          <p className="text-xs text-gray-500">{f.desc}</p>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Filter Data</label>
                    <div className="grid sm:grid-cols-2 gap-3">
                      <select className="border border-gray-300 rounded-xl px-4 py-2.5 bg-white text-sm focus:ring-2 focus:ring-violet-500 outline-none">
                        <option>Semua Gelombang</option>
                        {gelombangData.map(g => <option key={g.id}>{g.nama}</option>)}
                      </select>
                      <select className="border border-gray-300 rounded-xl px-4 py-2.5 bg-white text-sm focus:ring-2 focus:ring-violet-500 outline-none">
                        <option>Semua Jurusan</option>
                        {jurusanList.map(j => <option key={j.id}>{j.nama}</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="bg-violet-50 rounded-xl p-4 border border-violet-200">
                    <h4 className="font-semibold text-violet-800 text-sm mb-2">Kolom Data yang Diekspor (Format Dapodik):</h4>
                    <div className="flex flex-wrap gap-2">
                      {['NISN', 'Nama Lengkap', 'Tempat Lahir', 'Tanggal Lahir', 'Jenis Kelamin', 'Alamat', 'Nama Ayah', 'Nama Ibu', 'Sekolah Asal', 'Program Keahlian', 'No. HP', 'Email'].map(col => (
                        <span key={col} className="text-xs bg-violet-100 text-violet-700 px-2 py-1 rounded-lg">{col}</span>
                      ))}
                    </div>
                  </div>

                  <button className="w-full bg-violet-600 hover:bg-violet-700 text-white py-3 rounded-xl font-semibold transition flex items-center justify-center gap-2">
                    <Download className="w-5 h-5" /> Unduh Data ({exportFormat.toUpperCase()})
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* AUDIT LOG */}
          {activeTab === 'audit' && (
            <div className="space-y-6 animate-fadeIn">
              <h1 className="text-2xl font-bold text-gray-900">Audit Log & Keamanan</h1>

              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
                <p className="font-semibold mb-1">🔐 Role-Based Access Control (RBAC) Aktif</p>
                <p>Setiap aktivitas admin dicatat secara otomatis. Admin Keuangan hanya dapat mengakses modul pembayaran.</p>
              </div>

              <div className="bg-white rounded-xl border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4 flex-wrap gap-4">
                  <h3 className="font-bold text-gray-900 flex items-center gap-2"><Shield className="w-5 h-5 text-violet-500" /> Riwayat Aktivitas Sistem</h3>
                  <div className="flex gap-2">
                    <select className="text-sm border border-gray-300 rounded-lg px-3 py-1.5 bg-white">
                      <option>Semua Admin</option>
                      <option>Admin Verifikasi</option>
                      <option>Admin Keuangan</option>
                      <option>Kepala Sekolah</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-3">
                  {auditLogData.map(log => (
                    <div key={log.id} className="border border-gray-100 rounded-xl p-4 hover:bg-gray-50 transition">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                              log.admin.includes('Kepala') ? 'bg-violet-100 text-violet-700' :
                              log.admin.includes('Keuangan') ? 'bg-amber-100 text-amber-700' :
                              'bg-primary-100 text-primary-700'
                            }`}>{log.admin}</span>
                            <span className="text-xs text-gray-400">•</span>
                            <span className="text-xs text-gray-500 flex items-center gap-1"><Clock className="w-3 h-3" /> {log.waktu}</span>
                          </div>
                          <p className="text-sm font-medium text-gray-900">{log.aksi}</p>
                          <p className="text-sm text-gray-600 flex items-center gap-1 mt-0.5"><Eye className="w-3 h-3" /> {log.target}</p>
                        </div>
                        <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded-lg whitespace-nowrap">{log.device}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-xl border border-gray-200 p-6">
                <h3 className="font-bold text-gray-900 mb-4">Hak Akses per Role (RBAC)</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-gray-500 border-b">
                        <th className="pb-3 font-medium">Modul</th>
                        <th className="pb-3 font-medium text-center">Admin</th>
                        <th className="pb-3 font-medium text-center">Keuangan</th>
                        <th className="pb-3 font-medium text-center">Kepsek</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { modul: 'Verifikasi Berkas', admin: true, keuangan: false, kepsek: true },
                        { modul: 'Manajemen Pembayaran', admin: true, keuangan: true, kepsek: true },
                        { modul: 'Input Nilai Tes', admin: true, keuangan: false, kepsek: false },
                        { modul: 'Seleksi & Ranking', admin: true, keuangan: false, kepsek: true },
                        { modul: 'Broadcast WhatsApp', admin: true, keuangan: false, kepsek: true },
                        { modul: 'Kelola Kuota/Gelombang', admin: false, keuangan: false, kepsek: true },
                        { modul: 'Ekspor Data Dapodik', admin: false, keuangan: false, kepsek: true },
                        { modul: 'Audit Log', admin: false, keuangan: false, kepsek: true },
                        { modul: 'Dashboard Analitik', admin: true, keuangan: true, kepsek: true },
                      ].map((row, i) => (
                        <tr key={i} className="border-b border-gray-50">
                          <td className="py-3 font-medium text-gray-900">{row.modul}</td>
                          <td className="py-3 text-center">{row.admin ? <CheckCircle className="w-5 h-5 text-emerald-500 mx-auto" /> : <span className="text-gray-300">✕</span>}</td>
                          <td className="py-3 text-center">{row.keuangan ? <CheckCircle className="w-5 h-5 text-emerald-500 mx-auto" /> : <span className="text-gray-300">✕</span>}</td>
                          <td className="py-3 text-center">{row.kepsek ? <CheckCircle className="w-5 h-5 text-emerald-500 mx-auto" /> : <span className="text-gray-300">✕</span>}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}