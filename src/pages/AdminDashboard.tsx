import { useState } from 'react';
import { Page } from '../App';
import { UserRole, CalonSiswa } from '../types';
import { useJurusan, useTransaksi } from '../hooks/useData';
import { useAllCalonSiswa } from '../hooks/useCalonSiswa';
import { supabase } from '../lib/supabase';
import {
  LogOut, Users, FileSearch, CreditCard, Trophy, Send,
  CheckCircle, XCircle, ChevronDown, Eye, Search, Filter,
  AlertTriangle, ArrowUpDown, MessageCircle, Home, User, Shield
} from 'lucide-react';

type Tab = 'beranda' | 'verifikasi' | 'pembayaran' | 'seleksi' | 'broadcast';

interface Props {
  userName: string;
  role: UserRole;
  onLogout: () => void;
  onNavigate: (page: Page) => void;
}

export default function AdminDashboard({ userName, role, onLogout }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>('beranda');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('semua');
  const [selectedSiswa, setSelectedSiswa] = useState<CalonSiswa | null>(null);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [broadcastTarget, setBroadcastTarget] = useState('draft');
  const [broadcastMessage, setBroadcastMessage] = useState('');
  const [broadcastSent, setBroadcastSent] = useState(false);

  const { data: jurusanList } = useJurusan();
  const { data: transaksiData } = useTransaksi();
  const { data: allSiswa, approveDocument, rejectDocument, refetch } = useAllCalonSiswa();

  const filteredSiswa = allSiswa.filter(s => {
    const matchSearch = s.nama?.toLowerCase().includes(searchQuery.toLowerCase()) || s.nisn?.includes(searchQuery) || s.id?.toLowerCase().includes(searchQuery.toLowerCase());
    if (statusFilter === 'semua') return matchSearch;
    return matchSearch && s.statusBerkas === statusFilter;
  });

  const stats = {
    total: allSiswa.length,
    draft: allSiswa.filter(s => s.status === 'draft').length,
    verifikasi: allSiswa.filter(s => s.status === 'menunggu_verifikasi').length,
    lunas: allSiswa.filter(s => s.statusBayar === 'lunas').length,
    belumBayar: allSiswa.filter(s => s.statusBayar === 'belum_bayar').length,
  };

  const navItems: { id: Tab; label: string; icon: React.ReactNode; roles: UserRole[] }[] = [
    { id: 'beranda', label: 'Beranda', icon: <Home className="w-5 h-5" />, roles: ['admin', 'keuangan'] },
    { id: 'verifikasi', label: 'Verifikasi Berkas', icon: <FileSearch className="w-5 h-5" />, roles: ['admin'] },
    { id: 'pembayaran', label: 'Pembayaran', icon: <CreditCard className="w-5 h-5" />, roles: ['admin', 'keuangan'] },
    { id: 'seleksi', label: 'Seleksi & Ranking', icon: <Trophy className="w-5 h-5" />, roles: ['admin'] },
    { id: 'broadcast', label: 'Broadcast', icon: <Send className="w-5 h-5" />, roles: ['admin'] },
  ];

  const visibleNav = navItems.filter(n => n.roles.includes(role));

  const statusBerkasLabel = (s: string) => {
    switch (s) {
      case 'diterima': return <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">Diterima</span>;
      case 'revisi': return <span className="text-xs font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full">Revisi</span>;
      case 'diperiksa': return <span className="text-xs font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">Diperiksa</span>;
      default: return <span className="text-xs font-semibold text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">Belum Upload</span>;
    }
  };

  const handleApproveDoc = async () => {
    if (selectedSiswa) {
      await approveDocument(selectedSiswa.id);
      await refetch();
      setSelectedSiswa(null);
    }
  };

  const handleRejectDoc = async () => {
    if (selectedSiswa) {
      await rejectDocument(selectedSiswa.id, rejectReason);
      await refetch();
    }
    setShowRejectModal(false);
    setRejectReason('');
    setSelectedSiswa(null);
  };

  const rankedSiswa = [...allSiswa]
    .filter(s => s.nilaiTes !== null)
    .map(s => ({
      ...s,
      skorRapor: (s.nilaiRata || 0) * 0.4,
      skorTes: ((s.nilaiTes || 0) * 0.35),
      skorWawancara: ((s.nilaiWawancara || 0) * 0.15),
      skorTotal: ((s.nilaiRata || 0) * 0.4) + ((s.nilaiTes || 0) * 0.35) + ((s.nilaiWawancara || 0) * 0.15),
    }))
    .sort((a, b) => b.skorTotal - a.skorTotal);

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-white border-r border-gray-200 fixed h-full">
        <div className="p-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-xl flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="font-bold text-sm text-gray-900">SPMB Admin</p>
              <p className="text-xs text-gray-500">{role === 'keuangan' ? 'Admin Keuangan' : 'Panitia PPDB'}</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 py-4 px-3 space-y-1">
          {visibleNav.map(item => (
            <button key={item.id} onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${activeTab === item.id ? 'bg-emerald-50 text-emerald-700' : 'text-gray-600 hover:bg-gray-50'}`}
            >
              {item.icon} {item.label}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 bg-emerald-100 rounded-full flex items-center justify-center">
              <User className="w-5 h-5 text-emerald-600" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">{userName}</p>
              <p className="text-xs text-gray-500">{role === 'keuangan' ? 'Admin Keuangan' : 'Admin'}</p>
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
          {visibleNav.map(item => (
            <button key={item.id} onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center py-2 px-2 text-xs ${activeTab === item.id ? 'text-emerald-600' : 'text-gray-400'}`}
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
          <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-gray-900 text-sm">Admin Panel</span>
        </div>
        <button onClick={onLogout} className="text-gray-400 hover:text-rose-500"><LogOut className="w-5 h-5" /></button>
      </div>

      {/* Main */}
      <main className="flex-1 lg:ml-64 pt-16 lg:pt-0 pb-20 lg:pb-0">
        <div className="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8">

          {/* BERANDA */}
          {activeTab === 'beranda' && (
            <div className="space-y-6 animate-fadeIn">
              <h1 className="text-2xl font-bold text-gray-900">Dashboard Admin</h1>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Total Pendaftar', value: stats.total, icon: <Users className="w-5 h-5 text-primary-500" />, color: 'bg-primary-50 text-primary-700' },
                  { label: 'Menunggu Verifikasi', value: stats.verifikasi, icon: <FileSearch className="w-5 h-5 text-amber-500" />, color: 'bg-amber-50 text-amber-700' },
                  { label: 'Sudah Bayar', value: stats.lunas, icon: <CheckCircle className="w-5 h-5 text-emerald-500" />, color: 'bg-emerald-50 text-emerald-700' },
                  { label: 'Belum Bayar', value: stats.belumBayar, icon: <AlertTriangle className="w-5 h-5 text-rose-500" />, color: 'bg-rose-50 text-rose-700' },
                ].map((s, i) => (
                  <div key={i} className={`rounded-xl p-4 ${s.color} border border-current/10`}>
                    <div className="flex items-center justify-between mb-2">{s.icon}</div>
                    <p className="font-bold text-2xl">{s.value}</p>
                    <p className="text-xs opacity-70 mt-1">{s.label}</p>
                  </div>
                ))}
              </div>

              <div className="bg-white rounded-xl border border-gray-200 p-6">
                <h3 className="font-bold text-gray-900 mb-4">Pendaftar Terbaru</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-gray-500 border-b">
                        <th className="pb-3 font-medium">ID</th>
                        <th className="pb-3 font-medium">Nama</th>
                        <th className="pb-3 font-medium hidden sm:table-cell">Jurusan</th>
                        <th className="pb-3 font-medium">Status</th>
                        <th className="pb-3 font-medium">Bayar</th>
                      </tr>
                    </thead>
                    <tbody>
                      {allSiswa.slice(0, 10).map(s => (
                        <tr key={s.id} className="border-b border-gray-50 hover:bg-gray-50">
                          <td className="py-3 font-mono text-xs text-gray-500">{s.id}</td>
                          <td className="py-3 font-medium text-gray-900">{s.nama}</td>
                          <td className="py-3 hidden sm:table-cell">{jurusanList.find(j => j.id === s.jurusan1)?.nama || '-'}</td>
                          <td className="py-3">{statusBerkasLabel(s.statusBerkas || 'belum_upload')}</td>
                          <td className="py-3">
                            {s.statusBayar === 'lunas' ? <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">Lunas</span>
                              : s.statusBayar === 'menunggu' ? <span className="text-xs font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">Menunggu</span>
                              : <span className="text-xs font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full">Belum</span>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* VERIFIKASI BERKAS */}
          {activeTab === 'verifikasi' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <h1 className="text-2xl font-bold text-gray-900">Verifikasi Berkas</h1>
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                    <input type="text" placeholder="Cari nama/NISN..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm w-48 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none" />
                  </div>
                  <div className="relative">
                    <Filter className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                    <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="pl-9 pr-8 py-2 border border-gray-300 rounded-lg text-sm bg-white appearance-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none">
                      <option value="semua">Semua</option>
                      <option value="diperiksa">Diperiksa</option>
                      <option value="diterima">Diterima</option>
                      <option value="revisi">Revisi</option>
                      <option value="belum_upload">Belum Upload</option>
                    </select>
                    <ChevronDown className="absolute right-2 top-2.5 w-4 h-4 text-gray-400 pointer-events-none" />
                  </div>
                </div>
              </div>

              {selectedSiswa ? (
                <div className="grid lg:grid-cols-2 gap-6">
                  <div className="bg-white rounded-xl border border-gray-200 p-6 overflow-y-auto max-h-[75vh]">
                    <div className="flex items-center justify-between mb-4">
                      <button onClick={() => setSelectedSiswa(null)} className="text-sm text-gray-500 hover:text-gray-700">← Kembali</button>
                      <span className="text-sm font-mono text-gray-400">{selectedSiswa.id}</span>
                    </div>
                    <h3 className="font-bold text-xl text-gray-900 mb-4">{selectedSiswa.nama}</h3>
                    <div className="space-y-3 text-sm">
                      {[
                        ['NISN', selectedSiswa.nisn], ['Email', selectedSiswa.email], ['No. HP', selectedSiswa.noHp],
                        ['Tempat/Tgl Lahir', `${selectedSiswa.tempatLahir}, ${selectedSiswa.tanggalLahir}`],
                        ['Jenis Kelamin', selectedSiswa.jenisKelamin], ['Alamat', selectedSiswa.alamat],
                        ['Sekolah Asal', selectedSiswa.sekolahAsal], ['Nilai Rata-rata', String(selectedSiswa.nilaiRata)],
                        ['Jurusan 1', jurusanList.find(j => j.id === selectedSiswa.jurusan1)?.nama || '-'],
                        ['Jurusan 2', jurusanList.find(j => j.id === selectedSiswa.jurusan2)?.nama || '-'],
                        ['Nama Ayah', selectedSiswa.namaAyah], ['Nama Ibu', selectedSiswa.namaIbu],
                      ].map(([label, val], i) => (
                        <div key={i} className="flex justify-between py-2 border-b border-gray-50">
                          <span className="text-gray-500">{label}</span>
                          <span className="font-medium text-gray-900 text-right">{val}</span>
                        </div>
                      ))}
                    </div>
                    <div className="mt-6">
                      <h4 className="font-semibold text-gray-900 mb-3">Status Dokumen</h4>
                      {selectedSiswa.dokumen?.map((d, i) => (
                        <div key={i} className="flex items-center justify-between py-2 border-b border-gray-50">
                          <span className="text-sm text-gray-700">{d.nama}</span>
                          {statusBerkasLabel(d.status)}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white rounded-xl border border-gray-200 p-6">
                    <h4 className="font-bold text-gray-900 mb-4">Pratinjau Dokumen</h4>
                    <div className="bg-gray-100 rounded-xl p-8 flex flex-col items-center justify-center min-h-[300px]">
                      <FileSearch className="w-16 h-16 text-gray-300 mb-3" />
                      <p className="text-gray-500 text-sm text-center">Pratinjau dokumen siswa</p>
                      <p className="text-gray-400 text-xs text-center mt-1">Klik dokumen di panel kiri untuk melihat</p>
                      <div className="mt-4 grid grid-cols-2 gap-2 w-full max-w-xs">
                        {selectedSiswa.dokumen?.filter(d => d.url).map((d, i) => (
                          <button key={i} className="text-xs bg-white border border-gray-200 rounded-lg px-3 py-2 hover:bg-primary-50 hover:border-primary-200 transition text-gray-700 truncate">
                            📄 {d.nama}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="mt-6 space-y-3">
                      <button onClick={handleApproveDoc} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl font-semibold transition flex items-center justify-center gap-2">
                        <CheckCircle className="w-5 h-5" /> Setujui Semua Berkas
                      </button>
                      <button onClick={() => setShowRejectModal(true)} className="w-full bg-rose-600 hover:bg-rose-700 text-white py-3 rounded-xl font-semibold transition flex items-center justify-center gap-2">
                        <XCircle className="w-5 h-5" /> Tolak Berkas
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50">
                        <tr className="text-left text-gray-500">
                          <th className="px-4 py-3 font-medium">ID</th>
                          <th className="px-4 py-3 font-medium">Nama</th>
                          <th className="px-4 py-3 font-medium hidden md:table-cell">NISN</th>
                          <th className="px-4 py-3 font-medium hidden sm:table-cell">Jurusan</th>
                          <th className="px-4 py-3 font-medium">Berkas</th>
                          <th className="px-4 py-3 font-medium">Aksi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredSiswa.slice(0, 20).map(s => (
                          <tr key={s.id} className="border-t border-gray-100 hover:bg-gray-50">
                            <td className="px-4 py-3 font-mono text-xs text-gray-500">{s.id}</td>
                            <td className="px-4 py-3">
                              <p className="font-medium text-gray-900">{s.nama}</p>
                              <p className="text-xs text-gray-500">{s.email}</p>
                            </td>
                            <td className="px-4 py-3 font-mono text-xs hidden md:table-cell">{s.nisn}</td>
                            <td className="px-4 py-3 hidden sm:table-cell text-gray-700">{jurusanList.find(j => j.id === s.jurusan1)?.nama || '-'}</td>
                            <td className="px-4 py-3">{statusBerkasLabel(s.statusBerkas || 'belum_upload')}</td>
                            <td className="px-4 py-3">
                              <button onClick={() => setSelectedSiswa(s)} className="text-primary-600 hover:text-primary-700 text-sm font-medium flex items-center gap-1">
                                <Eye className="w-4 h-4" /> Review
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="px-4 py-3 bg-gray-50 text-sm text-gray-500 border-t">
                    Menampilkan {Math.min(filteredSiswa.length, 20)} dari {filteredSiswa.length} data
                  </div>
                </div>
              )}

              {showRejectModal && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
                  <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 animate-fadeIn">
                    <h3 className="font-bold text-lg text-gray-900 mb-4">Tolak Berkas</h3>
                    <div className="space-y-3 mb-4">
                      <p className="text-sm text-gray-600">Pilih alasan penolakan:</p>
                      {['Foto blur/tidak jelas', 'Dokumen tidak lengkap', 'Data tidak sesuai', 'File corrupt/tidak bisa dibuka', 'Format file salah'].map(reason => (
                        <button key={reason} onClick={() => setRejectReason(reason)}
                          className={`w-full text-left px-4 py-2 rounded-lg text-sm border transition ${rejectReason === reason ? 'border-rose-500 bg-rose-50 text-rose-700' : 'border-gray-200 text-gray-700 hover:bg-gray-50'}`}
                        >
                          {reason}
                        </button>
                      ))}
                      <textarea placeholder="Atau tulis alasan lain..." value={rejectReason} onChange={e => setRejectReason(e.target.value)} rows={2} className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-rose-500 outline-none resize-none" />
                    </div>
                    <div className="flex gap-3">
                      <button onClick={() => { setShowRejectModal(false); setRejectReason(''); }} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-gray-600 font-medium hover:bg-gray-50 transition">Batal</button>
                      <button onClick={handleRejectDoc} className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-medium transition">Tolak</button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* PEMBAYARAN */}
          {activeTab === 'pembayaran' && (
            <div className="space-y-6 animate-fadeIn">
              <h1 className="text-2xl font-bold text-gray-900">Manajemen Pembayaran</h1>

              <div className="grid sm:grid-cols-3 gap-4">
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
                  <p className="text-sm text-emerald-600">Total Lunas</p>
                  <p className="text-2xl font-bold text-emerald-700">{stats.lunas}</p>
                  <p className="text-xs text-emerald-500">Rp {(stats.lunas * 150000).toLocaleString('id-ID')}</p>
                </div>
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                  <p className="text-sm text-amber-600">Menunggu Verifikasi</p>
                  <p className="text-2xl font-bold text-amber-700">{transaksiData.filter(t => t.status === 'pending').length}</p>
                </div>
                <div className="bg-rose-50 border border-rose-200 rounded-xl p-4">
                  <p className="text-sm text-rose-600">Belum Bayar</p>
                  <p className="text-2xl font-bold text-rose-700">{stats.belumBayar}</p>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                  <h3 className="font-bold text-gray-900">Transaksi Terbaru</h3>
                  <button className="text-sm text-primary-600 font-medium hover:text-primary-700">Lihat Semua</button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50">
                      <tr className="text-left text-gray-500">
                        <th className="px-4 py-3 font-medium">ID</th>
                        <th className="px-4 py-3 font-medium">Nama</th>
                        <th className="px-4 py-3 font-medium hidden sm:table-cell">Metode</th>
                        <th className="px-4 py-3 font-medium">Jumlah</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                        <th className="px-4 py-3 font-medium">Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {transaksiData.map(t => (
                        <tr key={t.id} className="border-t border-gray-100 hover:bg-gray-50">
                          <td className="px-4 py-3 font-mono text-xs text-gray-500">{t.id}</td>
                          <td className="px-4 py-3 font-medium text-gray-900">{t.namaSiswa}</td>
                          <td className="px-4 py-3 hidden sm:table-cell text-gray-600">{t.metode}</td>
                          <td className="px-4 py-3 font-semibold">Rp {t.jumlah.toLocaleString('id-ID')}</td>
                          <td className="px-4 py-3">
                            {t.status === 'sukses' ? <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">Sukses</span>
                              : t.status === 'pending' ? <span className="text-xs font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">Pending</span>
                              : <span className="text-xs font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full">Gagal</span>}
                          </td>
                          <td className="px-4 py-3">
                            {t.status === 'pending' && (
                              <button className="text-xs bg-emerald-600 text-white px-3 py-1 rounded-lg hover:bg-emerald-700 transition font-medium">
                                Override Lunas
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                <h4 className="font-semibold text-amber-800 flex items-center gap-2 mb-2"><AlertTriangle className="w-4 h-4" /> Override Pembayaran Manual</h4>
                <p className="text-sm text-amber-700 mb-3">Untuk siswa yang membayar tunai langsung ke koperasi sekolah.</p>
                <div className="flex gap-3">
                  <input type="text" placeholder="Masukkan ID Siswa (misal: STD-0003)" className="flex-1 border border-amber-300 rounded-lg px-4 py-2 text-sm bg-white focus:ring-2 focus:ring-amber-500 outline-none" />
                  <button className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-medium transition">Override</button>
                </div>
              </div>
            </div>
          )}

          {/* SELEKSI & RANKING */}
          {activeTab === 'seleksi' && (
            <div className="space-y-6 animate-fadeIn">
              <h1 className="text-2xl font-bold text-gray-900">Seleksi & Pemeringkatan</h1>

              <div className="bg-primary-50 border border-primary-200 rounded-xl p-4 text-sm text-primary-700">
                <p className="font-semibold mb-1">📊 Bobot Penilaian:</p>
                <p>Nilai Rapor (40%) + Tes Tertulis (35%) + Wawancara (15%) + Prestasi (10%)</p>
              </div>

              <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                  <h3 className="font-bold text-gray-900 flex items-center gap-2"><ArrowUpDown className="w-4 h-4" /> Auto-Ranking Siswa</h3>
                  <select className="text-sm border border-gray-300 rounded-lg px-3 py-1.5 bg-white">
                    <option>Semua Jurusan</option>
                    {jurusanList.map(j => <option key={j.id}>{j.nama}</option>)}
                  </select>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50">
                      <tr className="text-left text-gray-500">
                        <th className="px-4 py-3 font-medium w-12">#</th>
                        <th className="px-4 py-3 font-medium">Nama</th>
                        <th className="px-4 py-3 font-medium text-center">Rapor (40%)</th>
                        <th className="px-4 py-3 font-medium text-center hidden sm:table-cell">Tes (35%)</th>
                        <th className="px-4 py-3 font-medium text-center hidden sm:table-cell">Wawancara (15%)</th>
                        <th className="px-4 py-3 font-medium text-center">Total</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rankedSiswa.slice(0, 15).map((s, i) => (
                        <tr key={s.id} className={`border-t border-gray-100 hover:bg-gray-50 ${i < 3 ? 'bg-emerald-50/50' : ''}`}>
                          <td className="px-4 py-3">
                            {i < 3 ? (
                              <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white ${i === 0 ? 'bg-amber-500' : i === 1 ? 'bg-gray-400' : 'bg-amber-700'}`}>
                                {i + 1}
                              </span>
                            ) : (
                              <span className="text-gray-500 font-medium">{i + 1}</span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <p className="font-medium text-gray-900">{s.nama}</p>
                            <p className="text-xs text-gray-500">{jurusanList.find(j => j.id === s.jurusan1)?.nama}</p>
                          </td>
                          <td className="px-4 py-3 text-center font-mono">{s.skorRapor.toFixed(1)}</td>
                          <td className="px-4 py-3 text-center font-mono hidden sm:table-cell">{s.skorTes.toFixed(1)}</td>
                          <td className="px-4 py-3 text-center font-mono hidden sm:table-cell">{s.skorWawancara.toFixed(1)}</td>
                          <td className="px-4 py-3 text-center font-bold text-primary-600">{s.skorTotal.toFixed(1)}</td>
                          <td className="px-4 py-3">
                            {i < 10 ? <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">Lulus</span>
                              : <span className="text-xs font-semibold text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">Cadangan</span>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="flex gap-3">
                <button className="flex-1 px-4 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-medium transition flex items-center justify-center gap-2">
                  <CheckCircle className="w-4 h-4" /> Finalisasi Hasil Seleksi
                </button>
              </div>
            </div>
          )}

          {/* BROADCAST */}
          {activeTab === 'broadcast' && (
            <div className="space-y-6 animate-fadeIn">
              <h1 className="text-2xl font-bold text-gray-900">Broadcast Center</h1>

              <div className="grid sm:grid-cols-3 gap-4">
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-center">
                  <p className="text-2xl font-bold text-amber-700">{stats.draft}</p>
                  <p className="text-sm text-amber-600">Formulir Draft</p>
                </div>
                <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-center">
                  <p className="text-2xl font-bold text-rose-700">{stats.belumBayar}</p>
                  <p className="text-sm text-rose-600">Belum Bayar</p>
                </div>
                <div className="bg-primary-50 border border-primary-200 rounded-xl p-4 text-center">
                  <p className="text-2xl font-bold text-primary-700">{stats.total}</p>
                  <p className="text-sm text-primary-600">Total Pendaftar</p>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-gray-200 p-6">
                <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2"><MessageCircle className="w-5 h-5 text-emerald-500" /> Kirim Pesan WhatsApp Massal</h3>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Target Penerima</label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {[
                        { val: 'draft', label: 'Formulir Draft', count: stats.draft },
                        { val: 'belum_bayar', label: 'Belum Bayar', count: stats.belumBayar },
                        { val: 'terverifikasi', label: 'Terverifikasi', count: allSiswa.filter(s => s.status === 'terverifikasi').length },
                        { val: 'semua', label: 'Semua', count: stats.total },
                      ].map(t => (
                        <button key={t.val} onClick={() => setBroadcastTarget(t.val)}
                          className={`p-3 rounded-xl border-2 text-center transition ${broadcastTarget === t.val ? 'border-emerald-500 bg-emerald-50' : 'border-gray-200 hover:border-gray-300'}`}
                        >
                          <p className="font-bold text-lg">{t.count}</p>
                          <p className="text-xs text-gray-600">{t.label}</p>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Template Pesan</label>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {[
                        { label: 'Pengingat Formulir', msg: 'Halo {nama}, formulir pendaftaran Anda belum selesai. Segera lengkapi sebelum batas waktu ya! 📝' },
                        { label: 'Pengingat Bayar', msg: 'Halo {nama}, pembayaran Anda belum kami terima. Segera lakukan pembayaran agar proses tidak tertunda. 💳' },
                        { label: 'Info Pengumuman', msg: 'Halo {nama}, pengumuman hasil seleksi akan diumumkan pada tanggal 15 Mei 2026. Pantau terus dashboard Anda! 📢' },
                      ].map(t => (
                        <button key={t.label} onClick={() => setBroadcastMessage(t.msg)} className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded-lg transition">{t.label}</button>
                      ))}
                    </div>
                    <textarea value={broadcastMessage} onChange={e => setBroadcastMessage(e.target.value)} rows={4} className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-emerald-500 outline-none resize-none" placeholder="Tulis pesan broadcast..." />
                    <p className="text-xs text-gray-500 mt-1">Gunakan {'{nama}'} untuk personalisasi nama penerima.</p>
                  </div>

                  {broadcastSent && (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-emerald-700 text-sm animate-fadeIn">
                      ✅ Pesan berhasil dikirim!
                    </div>
                  )}

                  <button onClick={() => { setBroadcastSent(true); setTimeout(() => setBroadcastSent(false), 3000); }}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl font-semibold transition flex items-center justify-center gap-2"
                    disabled={!broadcastMessage}
                  >
                    <Send className="w-4 h-4" /> Kirim Broadcast WhatsApp
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}