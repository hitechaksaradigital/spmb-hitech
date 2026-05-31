import { useState } from 'react';
import { Page } from '../App';
import { useJurusan, useTimeline, useFAQ } from '../hooks/useData';
import {
  GraduationCap, Users, Clock, ChevronDown, ChevronUp,
  CheckCircle, Circle, ArrowRight, Calculator, Phone,
  Mail, MapPin, Menu, X, Shield, Zap, FileText, Award
} from 'lucide-react';

interface Props {
  onNavigate: (page: Page) => void;
}

export default function LandingPage({ onNavigate }: Props) {
  const { data: jurusanList } = useJurusan();
  const { data: timelineData } = useTimeline();
  const { data: faqData } = useFAQ();
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [calcJurusan, setCalcJurusan] = useState('rpl');
  const [calcCicilan, setCalcCicilan] = useState(1);

  const biayaMasuk: Record<string, number> = {
    rpl: 8500000, tkj: 8000000, mm: 7500000, ak: 6500000, pm: 6500000,
  };
  const sppBulanan: Record<string, number> = {
    rpl: 850000, tkj: 800000, mm: 750000, ak: 650000, pm: 650000,
  };
  const totalBiaya = biayaMasuk[calcJurusan] + (calcCicilan === 1 ? 0 : biayaMasuk[calcJurusan] * 0.05);
  const cicilanPerBulan = calcCicilan > 1 ? Math.ceil(totalBiaya / calcCicilan) : totalBiaya;

  const totalKuota = jurusanList.reduce((a, b) => a + b.kuota, 0);
  const totalTerisi = jurusanList.reduce((a, b) => a + b.terisi, 0);

  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-600 to-primary-800 rounded-xl flex items-center justify-center">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <div>
                <span className="font-bold text-lg text-gray-900">SPMB</span>
                <span className="text-primary-600 font-bold text-lg ml-1">Hitech School</span>
              </div>
            </div>
            <div className="hidden md:flex items-center gap-6">
              <a href="#jurusan" className="text-gray-600 hover:text-primary-600 transition text-sm font-medium">Jurusan</a>
              <a href="#timeline" className="text-gray-600 hover:text-primary-600 transition text-sm font-medium">Jadwal</a>
              <a href="#biaya" className="text-gray-600 hover:text-primary-600 transition text-sm font-medium">Biaya</a>
              <a href="#faq" className="text-gray-600 hover:text-primary-600 transition text-sm font-medium">FAQ</a>
              <button onClick={() => onNavigate('login')} className="text-primary-600 hover:text-primary-700 font-semibold text-sm">Masuk</button>
              <button onClick={() => onNavigate('register')} className="bg-primary-600 hover:bg-primary-700 text-white px-5 py-2 rounded-lg text-sm font-semibold transition shadow-lg shadow-primary-200">
                Daftar Sekarang
              </button>
            </div>
            <button className="md:hidden" onClick={() => setMobileMenu(!mobileMenu)}>
              {mobileMenu ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
        {mobileMenu && (
          <div className="md:hidden bg-white border-t border-gray-100 px-4 py-4 space-y-3 animate-slideDown">
            <a href="#jurusan" className="block text-gray-600 py-2">Jurusan</a>
            <a href="#timeline" className="block text-gray-600 py-2">Jadwal</a>
            <a href="#biaya" className="block text-gray-600 py-2">Biaya</a>
            <a href="#faq" className="block text-gray-600 py-2">FAQ</a>
            <button onClick={() => onNavigate('login')} className="block w-full text-left text-primary-600 py-2 font-semibold">Masuk</button>
            <button onClick={() => onNavigate('register')} className="block w-full bg-primary-600 text-white py-2.5 rounded-lg font-semibold text-center">Daftar Sekarang</button>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="pt-24 pb-16 sm:pt-32 sm:pb-24 bg-gradient-to-br from-primary-50 via-white to-violet-50 relative overflow-hidden">
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary-200 rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-violet-200 rounded-full blur-3xl"></div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="animate-fadeIn">
              <div className="inline-flex items-center gap-2 bg-primary-100 text-primary-700 px-4 py-1.5 rounded-full text-sm font-medium mb-6">
                <Zap className="w-4 h-4" />
                Gelombang 2 Sedang Dibuka!
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-gray-900 leading-tight mb-6">
                Raih Masa Depan di <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-violet-600">Hitech School</span>
              </h1>
              <p className="text-lg text-gray-600 mb-8 leading-relaxed max-w-xl">
                Daftar online dengan mudah dan cepat. Sistem penerimaan murid baru yang terintegrasi, transparan, dan efisien untuk masa depan pendidikan teknologi terbaik.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <button onClick={() => onNavigate('register')} className="bg-primary-600 hover:bg-primary-700 text-white px-8 py-3.5 rounded-xl font-semibold transition shadow-xl shadow-primary-200 flex items-center justify-center gap-2 text-lg">
                  Mulai Pendaftaran <ArrowRight className="w-5 h-5" />
                </button>
                <a href="#jurusan" className="border-2 border-gray-200 hover:border-primary-300 text-gray-700 px-8 py-3.5 rounded-xl font-semibold transition flex items-center justify-center gap-2">
                  Lihat Jurusan
                </a>
              </div>
            </div>
            <div className="hidden lg:block">
              <div className="bg-white rounded-2xl shadow-2xl p-6 border border-gray-100">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-3 h-3 bg-red-400 rounded-full"></div>
                  <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
                  <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                  <span className="text-xs text-gray-400 ml-2">spmb.hitechschool.sch.id</span>
                </div>
                <div className="space-y-4">
                  <div className="bg-gradient-to-r from-primary-500 to-primary-600 rounded-xl p-4 text-white">
                    <p className="text-sm opacity-80">Total Pendaftar Saat Ini</p>
                    <p className="text-3xl font-bold">{totalTerisi} <span className="text-lg opacity-80">/ {totalKuota}</span></p>
                    <div className="w-full bg-white/20 rounded-full h-2 mt-2">
                      <div className="bg-white rounded-full h-2 transition-all" style={{ width: `${totalKuota > 0 ? (totalTerisi / totalKuota) * 100 : 0}%` }}></div>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { icon: <Users className="w-5 h-5 text-primary-500" />, label: 'Pendaftar', value: totalTerisi },
                      { icon: <FileText className="w-5 h-5 text-emerald-500" />, label: 'Terverifikasi', value: Math.floor(totalTerisi * 0.7) },
                      { icon: <Award className="w-5 h-5 text-amber-500" />, label: 'Diterima', value: Math.floor(totalTerisi * 0.5) },
                    ].map((stat, i) => (
                      <div key={i} className="bg-gray-50 rounded-xl p-3 text-center">
                        <div className="flex justify-center mb-1">{stat.icon}</div>
                        <p className="text-xl font-bold text-gray-900">{stat.value}</p>
                        <p className="text-xs text-gray-500">{stat.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stat Cards Mobile */}
      <section className="lg:hidden py-8 bg-white">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-3 gap-3">
          {[
            { label: 'Total Kuota', value: totalKuota, color: 'text-primary-600' },
            { label: 'Terisi', value: totalTerisi, color: 'text-emerald-600' },
            { label: 'Sisa', value: Math.max(0, totalKuota - totalTerisi), color: 'text-amber-600' },
          ].map((s, i) => (
            <div key={i} className="bg-gray-50 rounded-xl p-4 text-center">
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-gray-500 mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Kuota Jurusan */}
      <section id="jurusan" className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">Program Keahlian</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">Kuota pendaftaran real-time per jurusan. Segera daftar sebelum kuota penuh!</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {jurusanList.map(j => {
              const persen = j.kuota > 0 ? Math.round((j.terisi / j.kuota) * 100) : 0;
              const isFull = persen >= 100;
              return (
                <div key={j.id} className={`bg-white border-2 ${isFull ? 'border-rose-200 bg-rose-50/50' : 'border-gray-100 hover:border-primary-200'} rounded-2xl p-6 transition-all hover:shadow-lg`}>
                  <div className="flex items-start justify-between mb-4">
                    <span className="text-4xl">{j.icon}</span>
                    {isFull ? (
                      <span className="bg-rose-100 text-rose-700 text-xs font-bold px-3 py-1 rounded-full">PENUH</span>
                    ) : persen >= 80 ? (
                      <span className="bg-amber-100 text-amber-700 text-xs font-bold px-3 py-1 rounded-full">HAMPIR PENUH</span>
                    ) : (
                      <span className="bg-emerald-100 text-emerald-700 text-xs font-bold px-3 py-1 rounded-full">TERSEDIA</span>
                    )}
                  </div>
                  <h3 className="font-bold text-lg text-gray-900 mb-1">{j.nama}</h3>
                  <p className="text-sm text-gray-500 mb-4">{j.deskripsi}</p>
                  <div className="flex items-end justify-between mb-2">
                    <span className="text-sm text-gray-600">Kuota terisi</span>
                    <span className="font-bold text-gray-900">{j.terisi}/{j.kuota}</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-3">
                    <div
                      className={`h-3 rounded-full transition-all duration-700 ${isFull ? 'bg-rose-500' : persen >= 80 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                      style={{ width: `${Math.min(persen, 100)}%` }}
                    />
                  </div>
                  <p className="text-right text-sm text-gray-500 mt-1">{persen}%</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section id="timeline" className="py-16 sm:py-20 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">Jadwal Pendaftaran</h2>
            <p className="text-gray-600">Peta jalur pendaftaran dari awal hingga pengumuman</p>
          </div>
          <div className="relative">
            <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gray-200 hidden sm:block"></div>
            <div className="space-y-6">
              {timelineData.map((t, i) => (
                <div key={t.id} className="relative flex gap-4 sm:gap-6 animate-fadeIn" style={{ animationDelay: `${i * 100}ms` }}>
                  <div className="flex-shrink-0 relative z-10">
                    {t.status === 'selesai' ? (
                      <div className="w-12 h-12 bg-emerald-500 rounded-full flex items-center justify-center shadow-lg shadow-emerald-200">
                        <CheckCircle className="w-6 h-6 text-white" />
                      </div>
                    ) : t.status === 'aktif' ? (
                      <div className="w-12 h-12 bg-primary-500 rounded-full flex items-center justify-center shadow-lg shadow-primary-200 animate-pulse-glow">
                        <Clock className="w-6 h-6 text-white" />
                      </div>
                    ) : (
                      <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                        <Circle className="w-6 h-6 text-gray-400" />
                      </div>
                    )}
                  </div>
                  <div className={`flex-1 pb-6 ${t.status === 'aktif' ? 'bg-primary-50 border-2 border-primary-200 rounded-xl p-4 -mt-1' : ''}`}>
                    <p className={`text-sm font-semibold ${t.status === 'aktif' ? 'text-primary-600' : t.status === 'selesai' ? 'text-emerald-600' : 'text-gray-400'}`}>
                      {t.tanggal}
                    </p>
                    <h3 className={`font-bold text-lg ${t.status === 'mendatang' ? 'text-gray-400' : 'text-gray-900'}`}>{t.judul}</h3>
                    <p className={`text-sm ${t.status === 'mendatang' ? 'text-gray-400' : 'text-gray-600'}`}>{t.deskripsi}</p>
                    {t.status === 'aktif' && (
                      <button onClick={() => onNavigate('register')} className="mt-3 bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-primary-700 transition inline-flex items-center gap-1">
                        Daftar Sekarang <ArrowRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Kalkulator Biaya */}
      <section id="biaya" className="py-16 sm:py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">Simulasi Biaya Masuk</h2>
            <p className="text-gray-600">Hitung estimasi biaya pendaftaran sesuai jurusan pilihanmu</p>
          </div>
          <div className="bg-gradient-to-br from-primary-50 to-violet-50 rounded-2xl p-6 sm:p-8 border border-primary-100">
            <div className="flex items-center gap-2 mb-6">
              <Calculator className="w-6 h-6 text-primary-600" />
              <h3 className="font-bold text-xl text-gray-900">Kalkulator Biaya</h3>
            </div>
            <div className="grid sm:grid-cols-2 gap-6 mb-8">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Pilih Jurusan</label>
                <select
                  value={calcJurusan}
                  onChange={e => setCalcJurusan(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 bg-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
                >
                  {jurusanList.map(j => (
                    <option key={j.id} value={j.id}>{j.nama}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Skema Pembayaran</label>
                <select
                  value={calcCicilan}
                  onChange={e => setCalcCicilan(Number(e.target.value))}
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 bg-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
                >
                  <option value={1}>Bayar Lunas</option>
                  <option value={3}>Cicilan 3 Bulan (+5%)</option>
                  <option value={6}>Cicilan 6 Bulan (+5%)</option>
                </select>
              </div>
            </div>
            <div className="bg-white rounded-xl p-6 space-y-3">
              <div className="flex justify-between text-gray-600">
                <span>Uang Pangkal / Masuk</span>
                <span className="font-semibold text-gray-900">Rp {(biayaMasuk[calcJurusan] || 0).toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>SPP per Bulan</span>
                <span className="font-semibold text-gray-900">Rp {(sppBulanan[calcJurusan] || 0).toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Biaya Pendaftaran</span>
                <span className="font-semibold text-gray-900">Rp 150.000</span>
              </div>
              {calcCicilan > 1 && (
                <div className="flex justify-between text-gray-600">
                  <span>Biaya Admin Cicilan (5%)</span>
                  <span className="font-semibold text-amber-600">Rp {((biayaMasuk[calcJurusan] || 0) * 0.05).toLocaleString('id-ID')}</span>
                </div>
              )}
              <div className="border-t pt-3 mt-3">
                <div className="flex justify-between">
                  <span className="font-bold text-gray-900">Total Uang Masuk</span>
                  <span className="font-bold text-xl text-primary-600">Rp {(totalBiaya + 150000).toLocaleString('id-ID')}</span>
                </div>
                {calcCicilan > 1 && (
                  <div className="flex justify-between mt-2">
                    <span className="text-sm text-gray-500">Cicilan per bulan ({calcCicilan}x)</span>
                    <span className="font-semibold text-primary-600">Rp {cicilanPerBulan.toLocaleString('id-ID')}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-16 sm:py-20 bg-gray-50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">Tanya Jawab (FAQ)</h2>
            <p className="text-gray-600">Temukan jawaban untuk pertanyaan yang sering diajukan</p>
          </div>
          <div className="space-y-3">
            {faqData.map((faq, i) => (
              <div key={i} className="bg-white rounded-xl border border-gray-200 overflow-hidden transition-all hover:shadow-md">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between px-6 py-4 text-left"
                >
                  <span className="font-semibold text-gray-900 pr-4">{faq.pertanyaan}</span>
                  {openFaq === i ? <ChevronUp className="w-5 h-5 text-primary-500 flex-shrink-0" /> : <ChevronDown className="w-5 h-5 text-gray-400 flex-shrink-0" />}
                </button>
                {openFaq === i && (
                  <div className="px-6 pb-4 text-gray-600 leading-relaxed animate-slideDown border-t border-gray-100 pt-3">
                    {faq.jawaban}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">Keunggulan Sistem SPMB</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">Sistem terintegrasi yang membuat proses pendaftaran menjadi mudah dan transparan</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: <Zap className="w-7 h-7" />, color: 'bg-amber-50 text-amber-600', title: 'Cepat & Otomatis', desc: 'Pembayaran dan verifikasi berkas dilakukan secara otomatis dan real-time' },
              { icon: <Shield className="w-7 h-7" />, color: 'bg-emerald-50 text-emerald-600', title: 'Aman & Terpercaya', desc: 'Dilengkapi keamanan RBAC, audit log, dan QR Code anti pemalsuan' },
              { icon: <FileText className="w-7 h-7" />, color: 'bg-primary-50 text-primary-600', title: 'Draft Saver', desc: 'Formulir otomatis tersimpan setiap 30 detik, tidak perlu takut data hilang' },
              { icon: <Phone className="w-7 h-7" />, color: 'bg-violet-50 text-violet-600', title: 'Notifikasi WA', desc: 'Semua pemberitahuan penting dikirim langsung via WhatsApp & Email' },
            ].map((f, i) => (
              <div key={i} className="text-center p-6 rounded-2xl border border-gray-100 hover:shadow-lg transition group">
                <div className={`w-14 h-14 ${f.color} rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform`}>
                  {f.icon}
                </div>
                <h3 className="font-bold text-gray-900 mb-2">{f.title}</h3>
                <p className="text-sm text-gray-600">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 sm:py-20 bg-gradient-to-r from-primary-600 to-primary-800 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute -top-20 -right-20 w-96 h-96 bg-white rounded-full"></div>
          <div className="absolute -bottom-20 -left-20 w-96 h-96 bg-white rounded-full"></div>
        </div>
        <div className="max-w-4xl mx-auto px-4 text-center relative">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Siap Bergabung dengan Hitech School?</h2>
          <p className="text-primary-100 text-lg mb-8 max-w-2xl mx-auto">Jangan lewatkan kesempatan ini. Kuota terbatas, daftar sekarang dan mulai perjalanan masa depanmu!</p>
          <button
            onClick={() => onNavigate('register')}
            className="bg-white text-primary-700 px-8 py-4 rounded-xl font-bold text-lg hover:shadow-2xl transition inline-flex items-center gap-2"
          >
            Daftar Sekarang <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                  <GraduationCap className="w-5 h-5 text-white" />
                </div>
                <span className="font-bold text-white">Hitech School</span>
              </div>
              <p className="text-sm leading-relaxed">SMK Teknologi terdepan yang mencetak lulusan siap kerja dan siap lanjut kuliah di era industri 4.0.</p>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-3">Tautan</h4>
              <div className="space-y-2 text-sm">
                <a href="#jurusan" className="block hover:text-white transition">Program Keahlian</a>
                <a href="#timeline" className="block hover:text-white transition">Jadwal Pendaftaran</a>
                <a href="#biaya" className="block hover:text-white transition">Simulasi Biaya</a>
                <a href="#faq" className="block hover:text-white transition">FAQ</a>
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-3">Kontak</h4>
              <div className="space-y-2 text-sm">
                <p className="flex items-center gap-2"><Phone className="w-4 h-4" /> (021) 1234-5678</p>
                <p className="flex items-center gap-2"><Mail className="w-4 h-4" /> info@hitechschool.sch.id</p>
                <p className="flex items-center gap-2"><MapPin className="w-4 h-4" /> Jl. Pendidikan No. 1, Jakarta</p>
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-3">Akses Cepat</h4>
              <div className="space-y-2 text-sm">
                <button onClick={() => onNavigate('login')} className="block hover:text-white transition">Login Siswa</button>
                <button onClick={() => onNavigate('login')} className="block hover:text-white transition">Login Admin</button>
                <button onClick={() => onNavigate('login')} className="block hover:text-white transition">Login Kepala Sekolah</button>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm">
            <p>© 2026 SPMB Hitech School. All rights reserved. Powered by Sistem Informasi Terpadu.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}