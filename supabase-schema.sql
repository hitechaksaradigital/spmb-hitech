-- SPMB Hitech School - Supabase Database Setup
-- Run this in Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- PROFILES TABLE (extends auth.users)
-- ============================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT,
  full_name TEXT,
  no_hp TEXT,
  role TEXT DEFAULT 'siswa' CHECK (role IN ('siswa', 'admin', 'keuangan', 'kepala_sekolah')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- JURUSAN TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS public.jurusan (
  id TEXT PRIMARY KEY,
  nama TEXT NOT NULL,
  kuota INTEGER DEFAULT 0,
  terisi INTEGER DEFAULT 0,
  icon TEXT,
  deskripsi TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- GELOMBANG TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS public.gelombang (
  id SERIAL PRIMARY KEY,
  nama TEXT NOT NULL,
  mulai DATE NOT NULL,
  selesai DATE NOT NULL,
  status TEXT DEFAULT 'nonaktif' CHECK (status IN ('aktif', 'nonaktif', 'selesai')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- TIMELINE TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS public.timeline (
  id TEXT PRIMARY KEY,
  tanggal TEXT NOT NULL,
  judul TEXT NOT NULL,
  deskripsi TEXT,
  status TEXT DEFAULT 'mendatang' CHECK (status IN ('selesai', 'aktif', 'mendatang')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- FAQ TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS public.faq (
  id SERIAL PRIMARY KEY,
  pertanyaan TEXT NOT NULL,
  jawaban TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- CALON SISWA TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS public.calon_siswa (
  id TEXT PRIMARY KEY DEFAULT ('STD-' || LPAD(NEXTVAL('calon_siswa_seq')::TEXT, 4, '0')),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  nama TEXT NOT NULL,
  nisn TEXT UNIQUE,
  email TEXT,
  no_hp TEXT,
  tempat_lahir TEXT,
  tanggal_lahir DATE,
  jenis_kelamin TEXT,
  alamat TEXT,
  alamat_ortu TEXT,
  nama_ayah TEXT,
  nama_ibu TEXT,
  no_hp_ortu TEXT,
  pekerjaan_ayah TEXT,
  pekerjaan_ibu TEXT,
  sekolah_asal TEXT,
  nilai_mtk DECIMAL(5,2),
  nilai_ipa DECIMAL(5,2),
  nilai_bindo DECIMAL(5,2),
  nilai_bing DECIMAL(5,2),
  nilai_rata DECIMAL(5,2),
  jurusan1 TEXT,
  jurusan2 TEXT,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'menunggu_verifikasi', 'terverifikasi', 'lulus', 'tidak_lulus', 'diterima')),
  status_bayar TEXT DEFAULT 'belum_bayar' CHECK (status_bayar IN ('belum_bayar', 'menunggu', 'lunas')),
  status_berkas TEXT DEFAULT 'belum_upload' CHECK (status_berkas IN ('belum_upload', 'diperiksa', 'diterima', 'revisi')),
  nilai_tes DECIMAL(5,2),
  nilai_wawancara DECIMAL(5,2),
  total_skor DECIMAL(5,2),
  gelombang INTEGER DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create sequence for calon_siswa ID
CREATE SEQUENCE IF NOT EXISTS calon_siswa_seq START 1;

-- ============================================
-- DOKUMEN TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS public.dokumen (
  id SERIAL PRIMARY KEY,
  calon_siswa_id TEXT REFERENCES calon_siswa(id) ON DELETE CASCADE,
  nama TEXT NOT NULL,
  status TEXT DEFAULT 'belum_upload' CHECK (status IN ('belum_upload', 'diperiksa', 'diterima', 'revisi')),
  alasan_revisi TEXT,
  url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- TRANSAKSI TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS public.transaksi (
  id TEXT PRIMARY KEY,
  siswa_id TEXT REFERENCES calon_siswa(id) ON DELETE SET NULL,
  nama_siswa TEXT,
  jumlah INTEGER DEFAULT 150000,
  metode TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'sukses', 'gagal')),
  tanggal DATE DEFAULT CURRENT_DATE,
  kode_va TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- AUDIT LOG TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS public.audit_log (
  id SERIAL PRIMARY KEY,
  admin TEXT NOT NULL,
  aksi TEXT NOT NULL,
  target TEXT,
  waktu TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  device TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- STORAGE BUCKET FOR DOCUMENTS
-- ============================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('dokumen', 'dokumen', true)
ON CONFLICT (id) DO NOTHING;

-- ============================================
-- ENABLE ROW LEVEL SECURITY
-- ============================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jurusan ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gelombang ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.timeline ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faq ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calon_siswa ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dokumen ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transaksi ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;

-- ============================================
-- RLS POLICIES
-- ============================================

-- Profiles: everyone can view, users can update own
CREATE POLICY "profiles_select_all" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Jurusan: readable by all, admin/kepsek can update
CREATE POLICY "jurusan_select_all" ON public.jurusan FOR SELECT USING (true);
CREATE POLICY "jurusan_update_admin" ON public.jurusan FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin', 'kepala_sekolah'))
);

-- Gelombang: readable by all, kepsek can update
CREATE POLICY "gelombang_select_all" ON public.gelombang FOR SELECT USING (true);
CREATE POLICY "gelombang_update_kepsek" ON public.gelombang FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'kepala_sekolah')
);

-- Timeline: readable by all
CREATE POLICY "timeline_select_all" ON public.timeline FOR SELECT USING (true);

-- FAQ: readable by all
CREATE POLICY "faq_select_all" ON public.faq FOR SELECT USING (true);

-- Calon Siswa: users see own, admins see all
CREATE POLICY "calon_siswa_select_own" ON public.calon_siswa FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "calon_siswa_select_admin" ON public.calon_siswa FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin', 'keuangan', 'kepala_sekolah'))
);
CREATE POLICY "calon_siswa_insert_own" ON public.calon_siswa FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "calon_siswa_update_own" ON public.calon_siswa FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "calon_siswa_update_admin" ON public.calon_siswa FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin', 'keuangan', 'kepala_sekolah'))
);

-- Dokumen: users manage own, admins manage all
CREATE POLICY "dokumen_select_own" ON public.dokumen FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.calon_siswa WHERE id = calon_siswa_id AND user_id = auth.uid())
);
CREATE POLICY "dokumen_insert_own" ON public.dokumen FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.calon_siswa WHERE id = calon_siswa_id AND user_id = auth.uid())
);
CREATE POLICY "dokumen_update_own" ON public.dokumen FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.calon_siswa WHERE id = calon_siswa_id AND user_id = auth.uid())
);
CREATE POLICY "dokumen_admin_all" ON public.dokumen FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin', 'kepala_sekolah'))
);

-- Transaksi: users see own, keuangan see all
CREATE POLICY "transaksi_select_own" ON public.transaksi FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.calon_siswa WHERE id = siswa_id AND user_id = auth.uid())
);
CREATE POLICY "transaksi_select_keuangan" ON public.transaksi FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin', 'keuangan', 'kepala_sekolah'))
);
CREATE POLICY "transaksi_insert_keuangan" ON public.transaksi FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin', 'keuangan'))
);

-- Audit Log: kepsek only
CREATE POLICY "audit_log_select_kepsek" ON public.audit_log FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'kepala_sekolah')
);

-- ============================================
-- TRIGGER: Auto create profile on signup
-- ============================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data->>'full_name', 'siswa');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- SEED DATA: Initial data for testing
-- ============================================

-- Jurusan
INSERT INTO public.jurusan (id, nama, kuota, terisi, icon, deskripsi) VALUES
('rpl', 'Rekayasa Perangkat Lunak', 72, 58, '💻', 'Mempelajari pengembangan software, web, dan mobile app'),
('tkj', 'Teknik Komputer & Jaringan', 72, 45, '🌐', 'Mempelajari infrastruktur jaringan dan administrasi server'),
('mm', 'Multimedia & DKV', 36, 34, '🎨', 'Mempelajari desain grafis, animasi, dan produksi video'),
('ak', 'Akuntansi & Keuangan', 36, 20, '📊', 'Mempelajari pembukuan, laporan keuangan, dan perpajakan'),
('pm', 'Pemasaran Digital', 36, 12, '📱', 'Mempelajari strategi marketing online dan e-commerce')
ON CONFLICT (id) DO UPDATE SET
  kuota = EXCLUDED.kuota,
  terisi = EXCLUDED.terisi;

-- Gelombang
INSERT INTO public.gelombang (nama, mulai, selesai, status) VALUES
('Gelombang 1', '2026-01-01', '2026-01-31', 'selesai'),
('Gelombang 2', '2026-03-01', '2026-04-30', 'aktif'),
('Gelombang 3', '2026-06-01', '2026-06-30', 'nonaktif')
ON CONFLICT DO NOTHING;

-- Timeline
INSERT INTO public.timeline (id, tanggal, judul, deskripsi, status) VALUES
('1', '1 - 31 Januari 2026', 'Gelombang 1 - Pendaftaran', 'Pendaftaran online dan pengumpulan berkas', 'selesai'),
('2', '1 - 7 Februari 2026', 'Gelombang 1 - Seleksi', 'Verifikasi berkas dan tes tertulis', 'selesai'),
('3', '10 Februari 2026', 'Gelombang 1 - Pengumuman', 'Pengumuman hasil seleksi gelombang 1', 'selesai'),
('4', '1 Maret - 30 April 2026', 'Gelombang 2 - Pendaftaran', 'Pendaftaran online gelombang kedua', 'aktif'),
('5', '1 - 7 Mei 2026', 'Gelombang 2 - Seleksi', 'Verifikasi berkas dan tes tertulis', 'mendatang'),
('6', '15 Mei 2026', 'Gelombang 2 - Pengumuman', 'Pengumuman hasil seleksi gelombang 2', 'mendatang')
ON CONFLICT (id) DO UPDATE SET status = EXCLUDED.status;

-- FAQ
INSERT INTO public.faq (pertanyaan, jawaban) VALUES
('Apa saja persyaratan pendaftaran?', 'Calon siswa harus lulus SMP/MTsoderajat, memiliki NISN aktif, dan menyiapkan dokumen: Kartu Keluarga, Akta Kelahiran, Rapor semester 1-5, Pas Foto 3x4, dan Sertifikat Prestasi (jika ada).'),
('Berapa biaya pendaftaran?', 'Biaya pendaftaran sebesar Rp 150.000 (non-refundable). Biaya ini mencakup formulir, tes seleksi, dan administrasi.'),
('Bagaimana cara membayar?', 'Pembayaran dapat dilakukan melalui Virtual Account (BCA, BNI, Mandiri, BRI), QRIS (semua e-wallet), atau tunai langsung di korupsi sekolah.'),
('Apakah bisa memilih 2 jurusan?', 'Ya, setiap calon siswa wajib memilih Jurusan Pilihan 1 (utama) dan Jurusan Pilihan 2 (cadangan).'),
('Bagaimana sistem seleksi dilakukan?', 'Seleksi berdasarkan: Nilai Rapor (40%), Tes Tertulis (35%), Wawancara (15%), dan Prestasi Tambahan (10%).'),
('Kapan pengumuman hasil seleksi?', 'Pengumuman dilakukan sesuai jadwal gelombang. Hasil dapat dilihat di dashboard akun masing-masing.'),
('Apakah formulir bisa disimpan sementara?', 'Ya, sistem memiliki fitur Draft Saver yang otomatis menyimpan data setiap 30 detik.'),
('Bagaimana jika dokumen ditolak?', 'Anda akan menerima notifikasi beserta alasan penolakan. Silakan unggah ulang dokumen yang telah diperbaiki.')
ON CONFLICT DO NOTHING;