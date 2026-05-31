export interface Jurusan {
  id: string;
  nama: string;
  kuota: number;
  terisi: number;
  icon: string;
  deskripsi: string;
}

export interface TimelineItem {
  id: string;
  tanggal: string;
  judul: string;
  deskripsi: string;
  status: 'selesai' | 'aktif' | 'mendatang';
  created_at?: string;
}

export interface FAQItem {
  id?: string;
  pertanyaan: string;
  jawaban: string;
}

export interface CalonSiswa {
  id: string;
  nama: string;
  nisn: string;
  email: string;
  noHp: string;
  tempatLahir: string;
  tanggalLahir: string;
  jenisKelamin: string;
  alamat: string;
  alamatOrtu?: string;
  namaAyah: string;
  namaIbu: string;
  noHpOrtu: string;
  pekerjaanAyah: string;
  pekerjaanIbu: string;
  sekolahAsal: string;
  nilaiMtk?: number;
  nilaiIpa?: number;
  nilaiBindo?: number;
  nilaiBing?: number;
  nilaiRata: number | null;
  jurusan1: string;
  jurusan2: string;
  status: 'draft' | 'menunggu_verifikasi' | 'terverifikasi' | 'lulus' | 'tidak_lulus' | 'diterima';
  statusBayar: 'belum_bayar' | 'menunggu' | 'lunas';
  statusBerkas: 'belum_upload' | 'diperiksa' | 'diterima' | 'revisi';
  nilaiTes: number | null;
  nilaiWawancara: number | null;
  totalSkor: number | null;
  gelombang: number;
  createdAt?: string;
  created_at?: string;
  dokumen?: Dokumen[];
}

export interface Dokumen {
  nama: string;
  status: 'belum_upload' | 'diperiksa' | 'diterima' | 'revisi';
  alasanRevisi?: string;
  url?: string;
}

export interface AuditLog {
  id: string;
  admin: string;
  aksi: string;
  target: string;
  waktu: string;
  device: string;
}

export interface Gelombang {
  id: number;
  nama: string;
  mulai: string;
  selesai: string;
  status: 'aktif' | 'nonaktif' | 'selesai';
  created_at?: string;
}

export type UserRole = 'siswa' | 'admin' | 'keuangan' | 'kepala_sekolah';

export interface Transaksi {
  id: string;
  siswaId: string;
  namaSiswa: string;
  jumlah: number;
  metode: string;
  status: 'pending' | 'sukses' | 'gagal';
  tanggal: string;
  kodeVA: string;
  created_at?: string;
}
