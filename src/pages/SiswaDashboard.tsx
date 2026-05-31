import { useState, useEffect } from 'react';
import {
  GraduationCap, LogOut, Home, FileText, Upload, CreditCard, Bell, User,
  ChevronRight, Save, CheckCircle, AlertCircle, Clock, Download, QrCode,
  RefreshCw, Eye, X, Printer, FileCheck
} from 'lucide-react';
import { useJurusan } from '../hooks/useData';
import { useCalonSiswa } from '../hooks/useCalonSiswa';
import { supabase } from '../lib/supabase';

type Tab = 'beranda' | 'formulir' | 'dokumen' | 'pembayaran' | 'pengumuman';

interface Props {
  userId: string;
  userName: string;
  onLogout: () => void;
}

export default function SiswaDashboard({ userId, userName, onLogout }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>('beranda');
  const [formStep, setFormStep] = useState(1);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [_showMobileNav, _setShowMobileNav] = useState(false);
  const [showKartuPeserta, setShowKartuPeserta] = useState(false);
  const { data: jurusanList } = useJurusan();
  const { data: siswa, loading, updateForm, uploadDocument } = useCalonSiswa(userId);

  const [formData, setFormData] = useState({
    namaLengkap: userName || '', nisn: '', tempatLahir: '', tanggalLahir: '', jenisKelamin: '',
    alamat: '', namaAyah: '', namaIbu: '', noHpOrtu: '', pekerjaanAyah: '', pekerjaanIbu: '', alamatOrtu: '',
    sekolahAsal: '', nilaiMtk: '', nilaiIpa: '', nilaiBindo: '', nilaiBing: '',
    jurusan1: '', jurusan2: '',
  });

  const [documents, setDocuments] = useState([
    { id: 'kk', nama: 'Kartu Keluarga', status: 'belum_upload' as string, file: null as string | null },
    { id: 'akta', nama: 'Akta Kelahiran', status: 'belum_upload' as string, file: null as string | null },
    { id: 'rapor', nama: 'Rapor Semester 1-5', status: 'diterima' as string, file: 'rapor_scan.pdf' as string | null },
    { id: 'foto', nama: 'Pas Foto 3x4', status: 'revisi' as string, file: 'foto_old.jpg' as string | null, alasan: 'Foto blur, mohon upload ulang dengan resolusi lebih tinggi' },
    { id: 'sertifikat', nama: 'Sertifikat Prestasi', status: 'diperiksa' as string, file: 'sertifikat_olimpiade.pdf' as string | null },
  ]);

  useEffect(() => {
    if (siswa) {
      setFormData({
        namaLengkap: siswa.nama || userName || '',
        nisn: siswa.nisn || '',
        tempatLahir: (siswa as any).tempat_lahir || '',
        tanggalLahir: (siswa as any).tanggal_lahir || '',
        jenisKelamin: (siswa as any).jenis_kelamin || '',
        alamat: siswa.alamat || '',
        namaAyah: (siswa as any).nama_ayah || '',
        namaIbu: (siswa as any).nama_ibu || '',
        noHpOrtu: (siswa as any).no_hp_ortu || '',
        pekerjaanAyah: (siswa as any).pekerjaan_ayah || '',
        pekerjaanIbu: (siswa as any).pekerjaan_ibu || '',
        alamatOrtu: (siswa as any).alamat_ortu || '',
        sekolahAsal: (siswa as any).sekolah_asal || '',
        nilaiMtk: (siswa as any).nilai_mtk || '',
        nilaiIpa: (siswa as any).nilai_ipa || '',
        nilaiBindo: (siswa as any).nilai_bindo || '',
        nilaiBing: (siswa as any).nilai_bing || '',
        jurusan1: siswa.jurusan1 || '',
        jurusan2: siswa.jurusan2 || '',
      });
    }
  }, [siswa, userName]);

  useEffect(() => {
    const interval = setInterval(() => {
      setLastSaved(new Date());
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const updateFormField = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleFileUpload = async (docId: string) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.jpg,.jpeg,.png,.pdf';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        await uploadDocument(userId, docId, file);
        setDocuments(prev => prev.map(d =>
          d.id === docId ? { ...d, status: 'diperiksa', file: file.name, alasan: undefined } : d
        ));
      }
    };
    input.click();
  };

  const handleSaveDraft = async () => {
    const nilaiRata = formData.nilaiMtk && formData.nilaiIpa && formData.nilaiBindo && formData.nilaiBing
      ? ((Number(formData.nilaiMtk) + Number(formData.nilaiIpa) + Number(formData.nilaiBindo) + Number(formData.nilaiBing)) / 4).toFixed(1)
      : null;

    await updateForm({
      nama: formData.namaLengkap,
      nisn: formData.nisn,
      tempat_lahir: formData.tempatLahir,
      tanggal_lahir: formData.tanggalLahir,
      jenis_kelamin: formData.jenisKelamin,
      alamat: formData.alamat,
      nama_ayah: formData.namaAyah,
      nama_ibu: formData.namaIbu,
      no_hp_ortu: formData.noHpOrtu,
      pekerjaan_ayah: formData.pekerjaanAyah,
      pekerjaan_ibu: formData.pekerjaanIbu,
      alamat_ortu: formData.alamatOrtu,
      sekolah_asal: formData.sekolahAsal,
      nilai_mtk: Number(formData.nilaiMtk),
      nilai_ipa: Number(formData.nilaiIpa),
      nilai_bindo: Number(formData.nilaiBindo),
      nilai_bing: Number(formData.nilaiBing),
      nilai_rata: nilaiRata ? Number(nilaiRata) : null,
      jurusan1: formData.jurusan1,
      jurusan2: formData.jurusan2,
      status: 'draft',
    });
    setLastSaved(new Date());
  };

  const navItems: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'beranda', label: 'Beranda', icon: <Home className="w-5 h-5" /> },
    { id: 'formulir', label: 'Formulir', icon: <FileText className="w-5 h-5" /> },
    { id: 'dokumen', label: 'Dokumen', icon: <Upload className="w-5 h-5" /> },
    { id: 'pembayaran', label: 'Pembayaran', icon: <CreditCard className="w-5 h-5" /> },
    { id: 'pengumuman', label: 'Pengumuman', icon: <Bell className="w-5 h-5" /> },
  ];

  const statusBadge = (status: string) => {
    switch (status) {
      case 'diterima': return <span className="flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-full"><CheckCircle className="w-3 h-3" /> Diterima</span>;
      case 'revisi': return <span className="flex items-center gap-1 text-xs font-semibold text-rose-700 bg-rose-50 px-2 py-1 rounded-full"><AlertCircle className="w-3 h-3" /> Perlu Revisi</span>;
      case 'diperiksa': return <span className="flex items-center gap-1 text-xs font-semibold text-amber-700 bg-amber-50 px-2 py-1 rounded-full"><Clock className="w-3 h-3" /> Diperiksa</span>;
      default: return <span className="flex items-center gap-1 text-xs font-semibold text-gray-500 bg-gray-100 px-2 py-1 rounded-full"><Upload className="w-3 h-3" /> Belum Upload</span>;
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar Desktop */}
      <aside className="hidden lg:flex flex-col w-64 bg-white border-r border-gray-200 fixed h-full">
        <div className="p-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-600 to-primary-800 rounded-xl flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="font-bold text-sm text-gray-900">SPMB Hitech</p>
              <p className="text-xs text-gray-500">Portal Siswa</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 py-4 px-3 space-y-1">
          {navItems.map(item => (
            <button key={item.id} onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${activeTab === item.id ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-50'}`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 bg-primary-100 rounded-full flex items-center justify-center">
              <User className="w-5 h-5 text-primary-600" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">{userName}</p>
              <p className="text-xs text-gray-500">Calon Siswa</p>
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
              className={`flex flex-col items-center py-2 px-3 text-xs ${activeTab === item.id ? 'text-primary-600' : 'text-gray-400'}`}
            >
              {item.icon}
              <span className="mt-0.5">{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 bg-white border-b border-gray-200 z-40 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-gray-900 text-sm">SPMB Hitech</span>
        </div>
        <button onClick={onLogout} className="text-gray-400 hover:text-rose-500"><LogOut className="w-5 h-5" /></button>
      </div>

      {/* Main Content */}
      <main className="flex-1 lg:ml-64 pt-16 lg:pt-0 pb-20 lg:pb-0">
        <div className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8">

          {/* BERANDA */}
          {activeTab === 'beranda' && (
            <div className="space-y-6 animate-fadeIn">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Selamat Datang, {userName.split(' ')[0]}! 👋</h1>
                <p className="text-gray-600 mt-1">Berikut ringkasan status pendaftaran Anda.</p>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Status Formulir', value: siswa?.status || 'Draft', color: 'bg-amber-50 text-amber-700', icon: <FileText className="w-5 h-5 text-amber-500" /> },
                  { label: 'Status Berkas', value: '3/5 Selesai', color: 'bg-primary-50 text-primary-700', icon: <Upload className="w-5 h-5 text-primary-500" /> },
                  { label: 'Status Bayar', value: (siswa as any)?.status_bayar === 'lunas' ? 'Lunas' : (siswa as any)?.status_bayar === 'menunggu' ? 'Menunggu' : 'Belum Bayar', color: 'bg-rose-50 text-rose-700', icon: <CreditCard className="w-5 h-5 text-rose-500" /> },
                  { label: 'No. Pendaftaran', value: siswa?.id || 'STD-0001', color: 'bg-violet-50 text-violet-700', icon: <User className="w-5 h-5 text-violet-500" /> },
                ].map((card, i) => (
                  <div key={i} className={`rounded-xl p-4 ${card.color} border border-current/10`}>
                    <div className="flex items-center justify-between mb-2">{card.icon}<span className="text-xs opacity-70">{card.label}</span></div>
                    <p className="font-bold text-lg">{card.value}</p>
                  </div>
                ))}
              </div>

              <div className="bg-white rounded-xl border border-gray-200 p-6">
                <h3 className="font-bold text-gray-900 mb-4">Langkah Selanjutnya</h3>
                <div className="space-y-3">
                  {[
                    { step: 1, label: 'Lengkapi Formulir Pendaftaran', done: !!siswa?.nisn, action: () => setActiveTab('formulir') },
                    { step: 2, label: 'Upload Dokumen Persyaratan', done: false, action: () => setActiveTab('dokumen') },
                    { step: 3, label: 'Lakukan Pembayaran', done: (siswa as any)?.status_bayar === 'lunas', action: () => setActiveTab('pembayaran') },
                    { step: 4, label: 'Tunggu Verifikasi & Pengumuman', done: false, action: () => setActiveTab('pengumuman') },
                  ].map(s => (
                    <button key={s.step} onClick={s.action} className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition text-left border border-gray-100">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${s.done ? 'bg-emerald-500 text-white' : 'bg-gray-100 text-gray-600'}`}>
                        {s.done ? <CheckCircle className="w-4 h-4" /> : s.step}
                      </div>
                      <span className={`flex-1 text-sm font-medium ${s.done ? 'text-gray-400 line-through' : 'text-gray-900'}`}>{s.label}</span>
                      <ChevronRight className="w-4 h-4 text-gray-400" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-primary-50 border border-primary-200 rounded-xl p-4">
                <h4 className="font-semibold text-primary-800 flex items-center gap-2"><Bell className="w-4 h-4" /> Notifikasi Terbaru</h4>
                <div className="mt-3 space-y-2">
                  <p className="text-sm text-primary-700">📄 Berkas "Pas Foto 3x4" ditolak — <span className="font-medium">Foto blur, mohon upload ulang</span></p>
                  <p className="text-sm text-primary-700">⏰ Batas akhir pendaftaran Gelombang 2: <span className="font-medium">30 April 2026</span></p>
                  <p className="text-sm text-primary-700">💡 Formulir Anda tersimpan otomatis. Terakhir disimpan: <span className="font-medium">{lastSaved ? lastSaved.toLocaleTimeString('id-ID') : 'Belum ada'}</span></p>
                </div>
              </div>
            </div>
          )}

          {/* FORMULIR */}
          {activeTab === 'formulir' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Formulir Pendaftaran</h1>
                  <p className="text-gray-600 mt-1">Langkah {formStep} dari 4</p>
                </div>
                {lastSaved && (
                  <div className="flex items-center gap-1 text-xs text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full">
                    <Save className="w-3 h-3" /> Tersimpan {lastSaved.toLocaleTimeString('id-ID')}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-1">
                {[1, 2, 3, 4].map(s => (
                  <div key={s} className="flex-1 flex items-center gap-1">
                    <div className={`h-2 flex-1 rounded-full ${s <= formStep ? 'bg-primary-500' : 'bg-gray-200'}`}></div>
                  </div>
                ))}
              </div>
              <div className="flex justify-between text-xs text-gray-500 -mt-4 px-1">
                <span className={formStep >= 1 ? 'text-primary-600 font-medium' : ''}>Data Diri</span>
                <span className={formStep >= 2 ? 'text-primary-600 font-medium' : ''}>Orang Tua</span>
                <span className={formStep >= 3 ? 'text-primary-600 font-medium' : ''}>Akademik</span>
                <span className={formStep >= 4 ? 'text-primary-600 font-medium' : ''}>Jurusan</span>
              </div>

              <div className="bg-white rounded-xl border border-gray-200 p-6">
                {/* Step 1: Data Diri */}
                {formStep === 1 && (
                  <div className="space-y-4">
                    <h3 className="font-bold text-lg text-gray-900 mb-4">📝 Data Diri & NISN</h3>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap *</label>
                        <input type="text" value={formData.namaLengkap} onChange={e => updateFormField('namaLengkap', e.target.value)} className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" placeholder="Sesuai akta kelahiran" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">NISN *</label>
                        <input type="text" value={formData.nisn} onChange={e => { if (/^\d{0,10}$/.test(e.target.value)) updateFormField('nisn', e.target.value); }} className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" placeholder="10 digit angka" maxLength={10} />
                        {formData.nisn && formData.nisn.length !== 10 && <p className="text-xs text-rose-500 mt-1">NISN harus 10 digit</p>}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Tempat Lahir *</label>
                        <input type="text" value={formData.tempatLahir} onChange={e => updateFormField('tempatLahir', e.target.value)} className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" placeholder="Kota kelahiran" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal Lahir *</label>
                        <input type="date" value={formData.tanggalLahir} onChange={e => updateFormField('tanggalLahir', e.target.value)} className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Jenis Kelamin *</label>
                        <select value={formData.jenisKelamin} onChange={e => updateFormField('jenisKelamin', e.target.value)} className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white">
                          <option value="">Pilih</option>
                          <option value="L">Laki-laki</option>
                          <option value="P">Perempuan</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Alamat Lengkap *</label>
                      <textarea value={formData.alamat} onChange={e => updateFormField('alamat', e.target.value)} rows={3} className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none resize-none" placeholder="Alamat lengkap sesuai KTP/KK" />
                    </div>
                  </div>
                )}

                {/* Step 2: Orang Tua */}
                {formStep === 2 && (
                  <div className="space-y-4">
                    <h3 className="font-bold text-lg text-gray-900 mb-4">👨‍👩‍👧 Data Orang Tua / Wali</h3>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Nama Ayah *</label>
                        <input type="text" value={formData.namaAyah} onChange={e => updateFormField('namaAyah', e.target.value)} className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Pekerjaan Ayah *</label>
                        <select value={formData.pekerjaanAyah} onChange={e => updateFormField('pekerjaanAyah', e.target.value)} className="w-full border border-gray-300 rounded-xl px-4 py-2.5 bg-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none">
                          <option value="">Pilih</option>
                          <option value="PNS">PNS</option>
                          <option value="Wiraswasta">Wiraswasta</option>
                          <option value="Karyawan Swasta">Karyawan Swasta</option>
                          <option value="TNI/Polri">TNI/Polri</option>
                          <option value="Guru/Dosen">Guru/Dosen</option>
                          <option value="Lainnya">Lainnya</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Nama Ibu *</label>
                        <input type="text" value={formData.namaIbu} onChange={e => updateFormField('namaIbu', e.target.value)} className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Pekerjaan Ibu *</label>
                        <select value={formData.pekerjaanIbu} onChange={e => updateFormField('pekerjaanIbu', e.target.value)} className="w-full border border-gray-300 rounded-xl px-4 py-2.5 bg-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none">
                          <option value="">Pilih</option>
                          <option value="Ibu Rumah Tangga">Ibu Rumah Tangga</option>
                          <option value="PNS">PNS</option>
                          <option value="Wiraswasta">Wiraswasta</option>
                          <option value="Karyawan Swasta">Karyawan Swasta</option>
                          <option value="Guru/Dosen">Guru/Dosen</option>
                          <option value="Lainnya">Lainnya</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">No. HP Orang Tua *</label>
                        <input type="tel" value={formData.noHpOrtu} onChange={e => updateFormField('noHpOrtu', e.target.value)} className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" placeholder="08xxxxxxxxxx" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Alamat Orang Tua</label>
                      <textarea value={formData.alamatOrtu} onChange={e => updateFormField('alamatOrtu', e.target.value)} rows={2} className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none resize-none" placeholder="Isi jika berbeda dari alamat siswa" />
                    </div>
                  </div>
                )}

                {/* Step 3: Akademik */}
                {formStep === 3 && (
                  <div className="space-y-4">
                    <h3 className="font-bold text-lg text-gray-900 mb-4">📚 Data Akademik</h3>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Sekolah Asal *</label>
                      <input type="text" value={formData.sekolahAsal} onChange={e => updateFormField('sekolahAsal', e.target.value)} className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" placeholder="Nama SMP/MTs asal" />
                    </div>
                    <p className="text-sm text-gray-600 font-medium">Nilai Rata-rata Rapor (Semester 1-5):</p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      {[
                        { key: 'nilaiMtk', label: 'Matematika' },
                        { key: 'nilaiIpa', label: 'IPA' },
                        { key: 'nilaiBindo', label: 'B. Indonesia' },
                        { key: 'nilaiBing', label: 'B. Inggris' },
                      ].map(n => (
                        <div key={n.key}>
                          <label className="block text-xs font-medium text-gray-600 mb-1">{n.label}</label>
                          <input type="number" min="0" max="100" value={(formData as any)[n.key]} onChange={e => updateFormField(n.key, e.target.value)} className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none text-center" placeholder="0-100" />
                        </div>
                      ))}
                    </div>
                    {formData.nilaiMtk && formData.nilaiIpa && formData.nilaiBindo && formData.nilaiBing && (
                      <div className="bg-primary-50 rounded-xl p-4">
                        <p className="text-sm text-primary-700">Rata-rata Nilai: <span className="font-bold text-lg">{((Number(formData.nilaiMtk) + Number(formData.nilaiIpa) + Number(formData.nilaiBindo) + Number(formData.nilaiBing)) / 4).toFixed(1)}</span></p>
                      </div>
                    )}
                  </div>
                )}

                {/* Step 4: Jurusan */}
                {formStep === 4 && (
                  <div className="space-y-4">
                    <h3 className="font-bold text-lg text-gray-900 mb-4">🎯 Pemilihan Jurusan</h3>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Pilihan 1 (Utama) *</label>
                      <div className="grid sm:grid-cols-2 gap-3">
                        {jurusanList.map(j => {
                          const full = j.terisi >= j.kuota;
                          return (
                            <button key={j.id} type="button" disabled={full}
                              onClick={() => updateFormField('jurusan1', j.id)}
                              className={`p-4 rounded-xl border-2 text-left transition ${formData.jurusan1 === j.id ? 'border-primary-500 bg-primary-50' : full ? 'border-gray-100 bg-gray-50 opacity-50 cursor-not-allowed' : 'border-gray-200 hover:border-primary-300'}`}
                            >
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-2xl">{j.icon}</span>
                                <span className="font-semibold text-sm text-gray-900">{j.nama}</span>
                              </div>
                              <p className="text-xs text-gray-500">Kuota: {j.terisi}/{j.kuota} {full && '(PENUH)'}</p>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Pilihan 2 (Cadangan) *</label>
                      <div className="grid sm:grid-cols-2 gap-3">
                        {jurusanList.filter(j => j.id !== formData.jurusan1).map(j => {
                          const full = j.terisi >= j.kuota;
                          return (
                            <button key={j.id} type="button" disabled={full}
                              onClick={() => updateFormField('jurusan2', j.id)}
                              className={`p-4 rounded-xl border-2 text-left transition ${formData.jurusan2 === j.id ? 'border-violet-500 bg-violet-50' : full ? 'border-gray-100 bg-gray-50 opacity-50 cursor-not-allowed' : 'border-gray-200 hover:border-violet-300'}`}
                            >
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-2xl">{j.icon}</span>
                                <span className="font-semibold text-sm text-gray-900">{j.nama}</span>
                              </div>
                              <p className="text-xs text-gray-500">Kuota: {j.terisi}/{j.kuota} {full && '(PENUH)'}</p>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-between">
                <button onClick={() => setFormStep(Math.max(1, formStep - 1))} disabled={formStep === 1}
                  className={`px-6 py-2.5 rounded-xl font-medium transition ${formStep === 1 ? 'text-gray-400 cursor-not-allowed' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                >
                  Sebelumnya
                </button>
                <div className="flex gap-3">
                  <button onClick={handleSaveDraft} className="px-4 py-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition flex items-center gap-1 text-sm">
                    <Save className="w-4 h-4" /> Simpan Draft
                  </button>
                  {formStep < 4 ? (
                    <button onClick={() => setFormStep(formStep + 1)} className="px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-medium transition flex items-center gap-1">
                      Selanjutnya <ChevronRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button onClick={() => { handleSaveDraft(); setActiveTab('dokumen'); }} className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-medium transition flex items-center gap-1">
                      <CheckCircle className="w-4 h-4" /> Kirim Formulir
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* DOKUMEN */}
          {activeTab === 'dokumen' && (
            <div className="space-y-6 animate-fadeIn">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Upload Center</h1>
                <p className="text-gray-600 mt-1">Unggah dan kelola dokumen persyaratan pendaftaran</p>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
                <p className="font-semibold mb-1">⚡ Auto-Compress Aktif</p>
                <p>Gambar yang lebih besar dari 2MB akan otomatis dikompres di sisi klien. Format yang didukung: JPG, PNG, PDF (maks. 5MB).</p>
              </div>

              <div className="space-y-4">
                {documents.map(doc => (
                  <div key={doc.id} className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <FileText className="w-5 h-5 text-gray-400" />
                          <h4 className="font-semibold text-gray-900">{doc.nama}</h4>
                          {statusBadge(doc.status)}
                        </div>
                        {doc.file && <p className="text-sm text-gray-500 ml-8">📎 {doc.file}</p>}
                        {(doc as any).alasan && (
                          <div className="ml-8 mt-2 bg-rose-50 border border-rose-200 rounded-lg p-3 text-sm text-rose-700">
                            <p className="font-medium">Alasan penolakan:</p>
                            <p>{(doc as any).alasan}</p>
                          </div>
                        )}
                      </div>
                      <div className="flex-shrink-0 flex gap-2">
                        {doc.file && (
                          <button className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition" title="Lihat">
                            <Eye className="w-4 h-4 text-gray-600" />
                          </button>
                        )}
                        {(doc.status === 'belum_upload' || doc.status === 'revisi') && (
                          <button onClick={() => handleFileUpload(doc.id)} className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-sm font-medium transition flex items-center gap-1">
                            <Upload className="w-4 h-4" /> Upload
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PEMBAYARAN */}
          {activeTab === 'pembayaran' && (
            <div className="space-y-6 animate-fadeIn">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Pembayaran</h1>
                <p className="text-gray-600 mt-1">Kelola pembayaran biaya pendaftaran Anda</p>
              </div>

              <div className="bg-white rounded-xl border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-bold text-gray-900">Invoice Pendaftaran</h3>
                  <span className={`text-xs font-bold px-3 py-1 rounded-full ${(siswa as any)?.status_bayar === 'lunas' ? 'bg-emerald-100 text-emerald-700' : (siswa as any)?.status_bayar === 'menunggu' ? 'bg-amber-100 text-amber-700' : 'bg-amber-100 text-amber-700'}`}>
                    {(siswa as any)?.status_bayar === 'lunas' ? 'LUNAS' : (siswa as any)?.status_bayar === 'menunggu' ? 'MENUNGGU' : 'BELUM BAYAR'}
                  </span>
                </div>
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-sm"><span className="text-gray-600">Biaya Pendaftaran</span><span className="font-semibold">Rp 150.000</span></div>
                  <div className="flex justify-between text-sm"><span className="text-gray-600">Kode Pendaftaran</span><span className="font-mono text-primary-600">{siswa?.id || 'STD-0001'}</span></div>
                  <div className="border-t pt-3 flex justify-between"><span className="font-bold">Total</span><span className="font-bold text-xl text-primary-600">Rp 150.000</span></div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-semibold text-gray-900">Pilih Metode Pembayaran:</h4>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {[
                      { method: 'Virtual Account BCA', code: '8806001234567890', icon: '🏦' },
                      { method: 'Virtual Account BNI', code: '8806001234567891', icon: '🏦' },
                      { method: 'Virtual Account Mandiri', code: '8806001234567892', icon: '🏦' },
                      { method: 'QRIS', code: 'Scan QR', icon: '📱' },
                    ].map((m, i) => (
                      <div key={i} className="border-2 border-gray-200 rounded-xl p-4 hover:border-primary-300 cursor-pointer transition">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xl">{m.icon}</span>
                          <span className="font-medium text-sm text-gray-900">{m.method}</span>
                        </div>
                        {m.code !== 'Scan QR' ? (
                          <p className="font-mono text-sm text-primary-600 bg-primary-50 px-3 py-1.5 rounded-lg">{m.code}</p>
                        ) : (
                          <div className="flex items-center gap-1 text-sm text-primary-600">
                            <QrCode className="w-4 h-4" /> Tampilkan QR Code
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-gray-200 p-6">
                <h3 className="font-bold text-gray-900 mb-4">Riwayat Transaksi</h3>
                <div className="text-center py-8 text-gray-400">
                  <CreditCard className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">Belum ada transaksi</p>
                  <p className="text-xs">Lakukan pembayaran untuk melihat riwayat</p>
                </div>
              </div>

              <div className="flex gap-3">
                <button className="flex-1 px-4 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-medium transition flex items-center justify-center gap-2">
                  <RefreshCw className="w-4 h-4" /> Cek Status Pembayaran
                </button>
                <button className="px-4 py-3 border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50 transition flex items-center gap-2">
                  <Download className="w-4 h-4" /> Unduh Invoice
                </button>
              </div>
            </div>
          )}

          {/* PENGUMUMAN */}
          {activeTab === 'pengumuman' && (
            <div className="space-y-6 animate-fadeIn">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Pengumuman & Cetak Dokumen</h1>
                <p className="text-gray-600 mt-1">Lihat hasil seleksi dan cetak dokumen resmi</p>
              </div>

              <div className="bg-gradient-to-r from-primary-500 to-primary-700 rounded-xl p-6 text-white">
                <h3 className="font-bold text-lg mb-2">Status Kelulusan Seleksi</h3>
                <div className="bg-white/10 rounded-xl p-4 backdrop-blur">
                  <div className="flex items-center gap-3">
                    <Clock className="w-8 h-8 text-white/80" />
                    <div>
                      <p className="font-semibold text-lg">{siswa?.status === 'diterima' ? 'Selamat! Anda Diterima' : siswa?.status === 'tidak_lulus' ? 'Mohon Maaf' : 'Menunggu Pengumuman'}</p>
                      <p className="text-primary-100 text-sm">{siswa?.status === 'diterima' ? 'Anda telah diterima di SMK Hitech School' : siswa?.status === 'tidak_lulus' ? 'Anda belum lulus seleksi tahun ini' : 'Hasil seleksi akan diumumkan pada 15 Mei 2026'}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <button onClick={() => setShowKartuPeserta(true)} className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-lg transition text-left group">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Printer className="w-6 h-6 text-primary-600" />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900">Kartu Peserta Ujian</h4>
                      <p className="text-sm text-gray-500">Cetak kartu peserta dengan QR Code</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-primary-600 text-sm font-medium">
                    <Download className="w-4 h-4" /> Cetak / Unduh
                  </div>
                </button>
                <div className="bg-white rounded-xl border border-gray-200 p-5 opacity-60">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center">
                      <FileCheck className="w-6 h-6 text-gray-400" />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-600">Surat Keterangan Lulus</h4>
                      <p className="text-sm text-gray-400">Tersedia setelah pengumuman</p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-400">🔒 Belum tersedia</p>
                </div>
              </div>

              {/* Kartu Peserta Modal */}
              {showKartuPeserta && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
                  <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 animate-fadeIn">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-bold text-lg text-gray-900">Kartu Peserta Ujian</h3>
                      <button onClick={() => setShowKartuPeserta(false)}><X className="w-5 h-5 text-gray-400 hover:text-gray-600" /></button>
                    </div>
                    <div className="border-2 border-primary-200 rounded-xl p-6 bg-gradient-to-br from-primary-50 to-white">
                      <div className="text-center mb-4">
                        <div className="w-16 h-16 bg-primary-600 rounded-xl flex items-center justify-center mx-auto mb-2">
                          <GraduationCap className="w-10 h-10 text-white" />
                        </div>
                        <h4 className="font-bold text-primary-800">SMK HITECH SCHOOL</h4>
                        <p className="text-xs text-primary-600">KARTU PESERTA UJIAN MASUK</p>
                      </div>
                      <div className="grid grid-cols-2 gap-3 text-sm mb-4">
                        <div><p className="text-gray-500 text-xs">Nomor Peserta</p><p className="font-bold text-gray-900">{siswa?.id || 'STD-0001'}</p></div>
                        <div><p className="text-gray-500 text-xs">Gelombang</p><p className="font-bold text-gray-900">{siswa?.gelombang || '2'}</p></div>
                        <div><p className="text-gray-500 text-xs">Nama</p><p className="font-bold text-gray-900">{userName}</p></div>
                        <div><p className="text-gray-500 text-xs">Jurusan Pilihan 1</p><p className="font-bold text-gray-900">{jurusanList.find(j => j.id === siswa?.jurusan1)?.nama.split(' ')[0] || 'RPL'}</p></div>
                      </div>
                      <div className="flex items-center justify-center bg-white rounded-lg p-3 border border-gray-200">
                        <div className="text-center">
                          <QrCode className="w-16 h-16 text-gray-800 mx-auto" />
                          <p className="text-xs text-gray-500 mt-1">Scan untuk verifikasi</p>
                        </div>
                      </div>
                    </div>
                    <button className="w-full mt-4 bg-primary-600 hover:bg-primary-700 text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition">
                      <Printer className="w-4 h-4" /> Cetak Kartu Peserta
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}