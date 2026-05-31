import { Jurusan, TimelineItem, FAQItem, CalonSiswa, AuditLog, Gelombang, Transaksi } from './types';

export const jurusanList: Jurusan[] = [
  { id: 'rpl', nama: 'Rekayasa Perangkat Lunak', kuota: 72, terisi: 58, icon: '💻', deskripsi: 'Mempelajari pengembangan software, web, dan mobile app' },
  { id: 'tkj', nama: 'Teknik Komputer & Jaringan', kuota: 72, terisi: 45, icon: '🌐', deskripsi: 'Mempelajari infrastruktur jaringan dan administrasi server' },
  { id: 'mm', nama: 'Multimedia & DKV', kuota: 36, terisi: 34, icon: '🎨', deskripsi: 'Mempelajari desain grafis, animasi, dan produksi video' },
  { id: 'ak', nama: 'Akuntansi & Keuangan', kuota: 36, terisi: 20, icon: '📊', deskripsi: 'Mempelajari pembukuan, laporan keuangan, dan perpajakan' },
  { id: 'pm', nama: 'Pemasaran Digital', kuota: 36, terisi: 12, icon: '📱', deskripsi: 'Mempelajari strategi marketing online dan e-commerce' },
];

export const timelineData: TimelineItem[] = [
  { id: '1', tanggal: '1 - 31 Januari 2026', judul: 'Gelombang 1 - Pendaftaran', deskripsi: 'Pendaftaran online dan pengumpulan berkas', status: 'selesai' },
  { id: '2', tanggal: '1 - 7 Februari 2026', judul: 'Gelombang 1 - Seleksi', deskripsi: 'Verifikasi berkas dan tes tertulis', status: 'selesai' },
  { id: '3', tanggal: '10 Februari 2026', judul: 'Gelombang 1 - Pengumuman', deskripsi: 'Pengumuman hasil seleksi gelombang 1', status: 'selesai' },
  { id: '4', tanggal: '1 Maret - 30 April 2026', judul: 'Gelombang 2 - Pendaftaran', deskripsi: 'Pendaftaran online gelombang kedua', status: 'aktif' },
  { id: '5', tanggal: '1 - 7 Mei 2026', judul: 'Gelombang 2 - Seleksi', deskripsi: 'Verifikasi berkas dan tes tertulis', status: 'mendatang' },
  { id: '6', tanggal: '15 Mei 2026', judul: 'Gelombang 2 - Pengumuman', deskripsi: 'Pengumuman hasil seleksi gelombang 2', status: 'mendatang' },
];

export const faqData: FAQItem[] = [
  { pertanyaan: 'Apa saja persyaratan pendaftaran?', jawaban: 'Calon siswa harus lulus SMP/MTs sederajat, memiliki NISN aktif, dan menyiapkan dokumen: Kartu Keluarga, Akta Kelahiran, Rapor semester 1-5, Pas Foto 3x4, dan Sertifikat Prestasi (jika ada).' },
  { pertanyaan: 'Berapa biaya pendaftaran?', jawaban: 'Biaya pendaftaran sebesar Rp 150.000 (non-refundable). Biaya ini mencakup formulir, tes seleksi, dan administrasi. Gunakan kalkulator simulasi biaya di halaman utama untuk estimasi biaya keseluruhan.' },
  { pertanyaan: 'Bagaimana cara membayar?', jawaban: 'Pembayaran dapat dilakukan melalui Virtual Account (BCA, BNI, Mandiri, BRI), QRIS (semua e-wallet), atau tunai langsung di koperasi sekolah. Konfirmasi pembayaran otomatis dalam 3 detik untuk metode online.' },
  { pertanyaan: 'Apakah bisa memilih 2 jurusan?', jawaban: 'Ya, setiap calon siswa wajib memilih Jurusan Pilihan 1 (utama) dan Jurusan Pilihan 2 (cadangan). Jika kuota jurusan pilihan 1 penuh, siswa akan dipertimbangkan untuk jurusan pilihan 2.' },
  { pertanyaan: 'Bagaimana sistem seleksi dilakukan?', jawaban: 'Seleksi berdasarkan: Nilai Rapor (bobot 40%), Tes Tertulis (bobot 35%), Wawancara (bobot 15%), dan Prestasi Tambahan (bobot 10%). Peringkat disusun otomatis oleh sistem.' },
  { pertanyaan: 'Kapan pengumuman hasil seleksi?', jawaban: 'Pengumuman dilakukan sesuai jadwal gelombang. Hasil dapat dilihat di dashboard akun masing-masing dan notifikasi akan dikirim via WhatsApp & Email.' },
  { pertanyaan: 'Apakah formulir bisa disimpan sementara?', jawaban: 'Ya, sistem memiliki fitur Draft Saver yang otomatis menyimpan data setiap 30 detik. Anda bisa melanjutkan pengisian formulir kapan saja tanpa kehilangan data.' },
  { pertanyaan: 'Bagaimana jika dokumen ditolak?', jawaban: 'Anda akan menerima notifikasi WhatsApp beserta alasan penolakan. Silakan unggah ulang dokumen yang telah diperbaiki melalui menu Upload Center di dashboard.' },
];

const generateSiswa = (): CalonSiswa[] => {
  const names = [
    'Ahmad Rizky Pratama', 'Siti Nurhaliza', 'Budi Santoso', 'Dewi Anggraeni',
    'Farhan Maulana', 'Gita Puspita', 'Hendra Wijaya', 'Indah Permatasari',
    'Joko Widodo Jr', 'Kartika Sari', 'Lukman Hakim', 'Maya Sari',
    'Naufal Hidayat', 'Olivia Putri', 'Putra Ramadhan', 'Qonita Azzahra',
    'Reza Firmansyah', 'Sarah Amelia', 'Taufik Hidayat', 'Umi Kalsum',
    'Vina Panduwinata', 'Wahyu Setiawan', 'Xena Putri', 'Yoga Pratama',
    'Zahra Aulia', 'Andi Permana', 'Bella Safitri', 'Cahyo Nugroho',
    'Dina Mariana', 'Eka Saputra'
  ];
  const statuses: CalonSiswa['status'][] = ['draft', 'menunggu_verifikasi', 'terverifikasi', 'lulus', 'tidak_lulus', 'diterima'];
  const bayarStatuses: CalonSiswa['statusBayar'][] = ['belum_bayar', 'menunggu', 'lunas'];
  const berkasStatuses: CalonSiswa['statusBerkas'][] = ['belum_upload', 'diperiksa', 'diterima', 'revisi'];
  const jurusanIds = ['rpl', 'tkj', 'mm', 'ak', 'pm'];
  const sekolahList = ['SMPN 1 Jakarta', 'SMPN 5 Bandung', 'MTs Negeri 2 Surabaya', 'SMP Islam Al-Azhar', 'SMPN 3 Yogyakarta', 'SMP Labschool'];
  
  return names.map((nama, i) => ({
    id: `STD-${String(i + 1).padStart(4, '0')}`,
    nama,
    nisn: `00${String(10000000 + i)}`,
    email: `${nama.toLowerCase().replace(/ /g, '.')}@email.com`,
    noHp: `08${String(1200000000 + i * 111111)}`,
    tempatLahir: ['Jakarta', 'Bandung', 'Surabaya', 'Yogyakarta', 'Semarang'][i % 5],
    tanggalLahir: `200${8 + (i % 3)}-${String((i % 12) + 1).padStart(2, '0')}-${String((i % 28) + 1).padStart(2, '0')}`,
    jenisKelamin: i % 2 === 0 ? 'Laki-laki' : 'Perempuan',
    alamat: `Jl. Contoh No. ${i + 1}, Kota ${['Jakarta', 'Bandung', 'Surabaya'][i % 3]}`,
    namaAyah: `Bp. ${nama.split(' ')[0]}`,
    namaIbu: `Ibu ${nama.split(' ')[0]}`,
    noHpOrtu: `08${String(1300000000 + i * 222222)}`,
    pekerjaanAyah: ['PNS', 'Wiraswasta', 'Karyawan Swasta', 'Guru', 'TNI/Polri'][i % 5],
    pekerjaanIbu: ['Ibu Rumah Tangga', 'PNS', 'Wiraswasta', 'Guru', 'Dokter'][i % 5],
    sekolahAsal: sekolahList[i % sekolahList.length],
    nilaiRata: Math.round((75 + Math.random() * 20) * 10) / 10,
    jurusan1: jurusanIds[i % 5],
    jurusan2: jurusanIds[(i + 1) % 5],
    status: statuses[i % 6],
    statusBayar: bayarStatuses[i % 3],
    statusBerkas: berkasStatuses[i % 4],
    nilaiTes: i % 3 === 0 ? Math.round(60 + Math.random() * 35) : null,
    nilaiWawancara: i % 4 === 0 ? Math.round(70 + Math.random() * 25) : null,
    totalSkor: i % 3 === 0 ? Math.round((75 + Math.random() * 20) * 10) / 10 : null,
    gelombang: i < 15 ? 1 : 2,
    createdAt: `2026-${String(i < 15 ? 1 : 3).padStart(2, '0')}-${String((i % 28) + 1).padStart(2, '0')}`,
    dokumen: [
      { nama: 'Kartu Keluarga', status: berkasStatuses[i % 4], url: '#' },
      { nama: 'Akta Kelahiran', status: berkasStatuses[(i + 1) % 4], url: '#' },
      { nama: 'Rapor', status: berkasStatuses[(i + 2) % 4], url: '#' },
      { nama: 'Pas Foto 3x4', status: berkasStatuses[(i + 3) % 4], url: '#' },
      { nama: 'Sertifikat Prestasi', status: i % 3 === 0 ? 'diterima' as const : 'belum_upload' as const },
    ],
  }));
};

export const siswaData: CalonSiswa[] = generateSiswa();

export const auditLogData: AuditLog[] = [
  { id: '1', admin: 'Admin Verifikasi', aksi: 'Menyetujui berkas', target: 'Ahmad Rizky Pratama (STD-0001)', waktu: '2026-03-15 09:30:00', device: 'Chrome / Windows 11' },
  { id: '2', admin: 'Admin Keuangan', aksi: 'Override pembayaran manual', target: 'Siti Nurhaliza (STD-0002)', waktu: '2026-03-15 10:15:00', device: 'Firefox / macOS' },
  { id: '3', admin: 'Kepala Sekolah', aksi: 'Mengubah kuota jurusan RPL', target: 'Jurusan RPL: 60 → 72', waktu: '2026-03-14 14:00:00', device: 'Safari / iPad' },
  { id: '4', admin: 'Admin Verifikasi', aksi: 'Menolak berkas (Foto blur)', target: 'Budi Santoso (STD-0003)', waktu: '2026-03-14 11:45:00', device: 'Chrome / Android' },
  { id: '5', admin: 'Kepala Sekolah', aksi: 'Membuka Gelombang 2', target: 'Gelombang 2 Pendaftaran', waktu: '2026-03-01 08:00:00', device: 'Chrome / Windows 11' },
  { id: '6', admin: 'Admin Verifikasi', aksi: 'Menyetujui berkas', target: 'Dewi Anggraeni (STD-0004)', waktu: '2026-03-15 13:20:00', device: 'Edge / Windows 11' },
  { id: '7', admin: 'Admin Keuangan', aksi: 'Ekspor data keuangan', target: 'Laporan Maret 2026', waktu: '2026-03-15 16:00:00', device: 'Chrome / Windows 11' },
  { id: '8', admin: 'Kepala Sekolah', aksi: 'Mengubah status kelulusan', target: 'Farhan Maulana (STD-0005): Lulus', waktu: '2026-03-10 09:00:00', device: 'Chrome / macOS' },
];

export const gelombangData: Gelombang[] = [
  { id: 1, nama: 'Gelombang 1', mulai: '2026-01-01', selesai: '2026-01-31', status: 'selesai' },
  { id: 2, nama: 'Gelombang 2', mulai: '2026-03-01', selesai: '2026-04-30', status: 'aktif' },
  { id: 3, nama: 'Gelombang 3', mulai: '2026-06-01', selesai: '2026-06-30', status: 'nonaktif' },
];

export const transaksiData: Transaksi[] = [
  { id: 'TRX-001', siswaId: 'STD-0001', namaSiswa: 'Ahmad Rizky Pratama', jumlah: 150000, metode: 'Virtual Account BCA', status: 'sukses', tanggal: '2026-01-05', kodeVA: '8801234567890001' },
  { id: 'TRX-002', siswaId: 'STD-0002', namaSiswa: 'Siti Nurhaliza', jumlah: 150000, metode: 'QRIS', status: 'sukses', tanggal: '2026-01-06', kodeVA: '-' },
  { id: 'TRX-003', siswaId: 'STD-0003', namaSiswa: 'Budi Santoso', jumlah: 150000, metode: 'Virtual Account BNI', status: 'pending', tanggal: '2026-03-10', kodeVA: '8801234567890003' },
  { id: 'TRX-004', siswaId: 'STD-0004', namaSiswa: 'Dewi Anggraeni', jumlah: 150000, metode: 'Tunai Koperasi', status: 'sukses', tanggal: '2026-03-12', kodeVA: '-' },
  { id: 'TRX-005', siswaId: 'STD-0005', namaSiswa: 'Farhan Maulana', jumlah: 150000, metode: 'Virtual Account Mandiri', status: 'gagal', tanggal: '2026-03-13', kodeVA: '8801234567890005' },
];

export const chartDailyData = [
  { hari: 'Sen', pendaftar: 12 }, { hari: 'Sel', pendaftar: 19 },
  { hari: 'Rab', pendaftar: 15 }, { hari: 'Kam', pendaftar: 22 },
  { hari: 'Jum', pendaftar: 18 }, { hari: 'Sab', pendaftar: 8 },
  { hari: 'Min', pendaftar: 5 },
];

export const chartWeeklyData = [
  { minggu: 'Minggu 1', pendaftar: 45 }, { minggu: 'Minggu 2', pendaftar: 62 },
  { minggu: 'Minggu 3', pendaftar: 38 }, { minggu: 'Minggu 4', pendaftar: 24 },
];

export const chartJurusanData = [
  { nama: 'RPL', value: 58, fill: '#3b82f6' },
  { nama: 'TKJ', value: 45, fill: '#10b981' },
  { nama: 'MM', value: 34, fill: '#f59e0b' },
  { nama: 'AK', value: 20, fill: '#8b5cf6' },
  { nama: 'PM', value: 12, fill: '#f43f5e' },
];

export const chartKonversiData = [
  { tahap: 'Buat Akun', jumlah: 250 },
  { tahap: 'Isi Formulir', jumlah: 195 },
  { tahap: 'Upload Berkas', jumlah: 170 },
  { tahap: 'Bayar', jumlah: 145 },
  { tahap: 'Selesai', jumlah: 130 },
];
