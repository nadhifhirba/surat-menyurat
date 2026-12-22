export type FieldType = "text" | "date" | "textarea";

export type TemplateField = {
  key: string;
  label: string;
  type: FieldType;
  required: boolean;
  placeholder?: string;
};

export type TemplateTone = "ikatan" | "permohonan" | "keterangan";

export type TemplateDefinition = {
  id: string;
  title: string;
  description: string;
  icon: string;
  kode: string;
  tone: TemplateTone;
  fields: TemplateField[];
};

export const templates: TemplateDefinition[] = [
  {
    id: "surat-kuasa",
    title: "Surat Kuasa",
    description: "Mewakilkan pengambilan dokumen, transaksi, atau urusan administrasi.",
    icon: "Shield",
    kode: "SK",
    tone: "ikatan",
    fields: [
      { key: "nomor", label: "Nomor Surat", type: "text", required: false },
      { key: "tempat", label: "Tempat", type: "text", required: true, placeholder: "Jakarta" },
      { key: "tanggal", label: "Tanggal", type: "date", required: true },
      { key: "nama_pemberi_kuasa", label: "Nama Pemberi Kuasa", type: "text", required: true },
      { key: "nik_pemberi_kuasa", label: "NIK Pemberi Kuasa", type: "text", required: true },
      { key: "alamat_pemberi_kuasa", label: "Alamat Pemberi Kuasa", type: "textarea", required: true },
      { key: "nama_penerima_kuasa", label: "Nama Penerima Kuasa", type: "text", required: true },
      { key: "nik_penerima_kuasa", label: "NIK Penerima Kuasa", type: "text", required: true },
      { key: "alamat_penerima_kuasa", label: "Alamat Penerima Kuasa", type: "textarea", required: true },
      { key: "keperluan_kuasa", label: "Keperluan Kuasa", type: "textarea", required: true },
    ],
  },
  {
    id: "surat-pernyataan",
    title: "Surat Pernyataan",
    description: "Menyatakan data kamu benar, atau kamu sanggup menjalankan sesuatu.",
    icon: "FileText",
    kode: "SP",
    tone: "keterangan",
    fields: [
      { key: "nomor", label: "Nomor Surat", type: "text", required: false },
      { key: "tempat", label: "Tempat", type: "text", required: true, placeholder: "Bandung" },
      { key: "tanggal", label: "Tanggal", type: "date", required: true },
      { key: "nama", label: "Nama Lengkap", type: "text", required: true },
      { key: "nik", label: "NIK", type: "text", required: true },
      { key: "tempat_lahir", label: "Tempat Lahir", type: "text", required: true },
      { key: "tanggal_lahir", label: "Tanggal Lahir", type: "date", required: true },
      { key: "alamat", label: "Alamat", type: "textarea", required: true },
      { key: "pekerjaan", label: "Pekerjaan", type: "text", required: true },
      { key: "pernyataan", label: "Isi Pernyataan", type: "textarea", required: true },
    ],
  },
  {
    id: "surat-keterangan-kerja",
    title: "Surat Keterangan Kerja",
    description: "Dari perusahaan, menerangkan jabatan dan lama bekerja seseorang.",
    icon: "Briefcase",
    kode: "SKK",
    tone: "keterangan",
    fields: [
      { key: "nomor", label: "Nomor Surat", type: "text", required: false },
      { key: "tempat", label: "Tempat", type: "text", required: true, placeholder: "Surabaya" },
      { key: "tanggal", label: "Tanggal", type: "date", required: true },
      { key: "nama_karyawan", label: "Nama Karyawan", type: "text", required: true },
      { key: "nik", label: "NIK", type: "text", required: true },
      { key: "tempat_lahir", label: "Tempat Lahir", type: "text", required: true },
      { key: "tanggal_lahir", label: "Tanggal Lahir", type: "date", required: true },
      { key: "alamat", label: "Alamat", type: "textarea", required: true },
      { key: "jabatan", label: "Jabatan", type: "text", required: true },
      { key: "departemen", label: "Departemen", type: "text", required: true },
      { key: "tanggal_masuk", label: "Tanggal Masuk", type: "date", required: true },
      { key: "nama_pimpinan", label: "Nama Pimpinan", type: "text", required: true },
      { key: "jabatan_pimpinan", label: "Jabatan Pimpinan", type: "text", required: true },
    ],
  },
  {
    id: "surat-pengunduran-diri",
    title: "Surat Pengunduran Diri",
    description: "Berhenti kerja dengan sopan, lengkap dengan tanggal terakhir dan alasannya.",
    icon: "FilePenLine",
    kode: "SPD",
    tone: "keterangan",
    fields: [
      { key: "nomor", label: "Nomor Surat", type: "text", required: false },
      { key: "tempat", label: "Tempat", type: "text", required: true, placeholder: "Yogyakarta" },
      { key: "tanggal", label: "Tanggal", type: "date", required: true },
      { key: "nama", label: "Nama Lengkap", type: "text", required: true },
      { key: "nik", label: "NIK", type: "text", required: true },
      { key: "jabatan", label: "Jabatan", type: "text", required: true },
      { key: "departemen", label: "Departemen", type: "text", required: true },
      { key: "perusahaan", label: "Nama Perusahaan", type: "text", required: true },
      { key: "tanggal_efektif", label: "Tanggal Efektif", type: "date", required: true },
      { key: "alasan", label: "Alasan Pengunduran Diri", type: "textarea", required: true },
    ],
  },
  {
    id: "surat-permohonan",
    title: "Surat Permohonan",
    description: "Minta izin, bantuan, atau fasilitas ke kantor atau instansi.",
    icon: "NotebookPen",
    kode: "SPM",
    tone: "permohonan",
    fields: [
      { key: "nomor", label: "Nomor Surat", type: "text", required: false },
      { key: "tempat", label: "Tempat", type: "text", required: true, placeholder: "Medan" },
      { key: "tanggal", label: "Tanggal", type: "date", required: true },
      { key: "nama", label: "Nama Pemohon", type: "text", required: true },
      { key: "nik", label: "NIK", type: "text", required: true },
      { key: "alamat", label: "Alamat", type: "textarea", required: true },
      { key: "kontak", label: "Nomor Kontak", type: "text", required: true },
      { key: "keperluan", label: "Keperluan", type: "textarea", required: true },
      { key: "tujuan", label: "Tujuan Surat", type: "text", required: true },
      { key: "lampiran", label: "Lampiran", type: "text", required: false, placeholder: "1 berkas" },
    ],
  },
  {
    id: "surat-perjanjian-sewa",
    title: "Surat Perjanjian Sewa",
    description: "Sewa rumah, ruko, atau kendaraan, dengan aturan yang disepakati kedua pihak.",
    icon: "FileSignature",
    kode: "SPS",
    tone: "ikatan",
    fields: [
      { key: "nomor", label: "Nomor Perjanjian", type: "text", required: true },
      { key: "tempat", label: "Tempat", type: "text", required: true, placeholder: "Semarang" },
      { key: "tanggal", label: "Tanggal", type: "date", required: true },
      { key: "nama_pemilik", label: "Nama Pemilik", type: "text", required: true },
      { key: "nik_pemilik", label: "NIK Pemilik", type: "text", required: true },
      { key: "alamat_pemilik", label: "Alamat Pemilik", type: "textarea", required: true },
      { key: "nama_penyewa", label: "Nama Penyewa", type: "text", required: true },
      { key: "nik_penyewa", label: "NIK Penyewa", type: "text", required: true },
      { key: "alamat_penyewa", label: "Alamat Penyewa", type: "textarea", required: true },
      { key: "objek_sewa", label: "Objek Sewa", type: "text", required: true },
      { key: "alamat_properti", label: "Alamat/Letak Objek", type: "textarea", required: true },
      { key: "harga_sewa", label: "Harga Sewa", type: "text", required: true },
      { key: "jangka_waktu", label: "Jangka Waktu", type: "text", required: true },
      { key: "tanggal_mulai", label: "Tanggal Mulai", type: "date", required: true },
      { key: "tanggal_selesai", label: "Tanggal Selesai", type: "date", required: true },
    ],
  },
  {
    id: "surat-lamaran-kerja",
    title: "Surat Lamaran Kerja",
    description: "Melamar kerja, dengan data diri, posisi yang dituju, dan daftar lampiran.",
    icon: "Mail",
    kode: "SLK",
    tone: "keterangan",
    fields: [
      { key: "nomor", label: "Nomor Surat", type: "text", required: false },
      { key: "tempat", label: "Tempat", type: "text", required: true, placeholder: "Denpasar" },
      { key: "tanggal", label: "Tanggal", type: "date", required: true },
      { key: "nama", label: "Nama Lengkap", type: "text", required: true },
      { key: "tempat_lahir", label: "Tempat Lahir", type: "text", required: true },
      { key: "tanggal_lahir", label: "Tanggal Lahir", type: "date", required: true },
      { key: "alamat", label: "Alamat", type: "textarea", required: true },
      { key: "pendidikan_terakhir", label: "Pendidikan Terakhir", type: "text", required: true },
      { key: "nomor_hp", label: "Nomor HP", type: "text", required: true },
      { key: "email", label: "Email", type: "text", required: true },
      { key: "posisi_dilamar", label: "Posisi Dilamar", type: "text", required: true },
      { key: "pengalaman", label: "Pengalaman Kerja", type: "textarea", required: true },
      { key: "keterampilan", label: "Keterampilan", type: "textarea", required: false },
    ],
  },
  {
    id: "surat-izin",
    title: "Surat Izin",
    description: "Izin tidak masuk kerja, sekolah, atau kegiatan tertentu.",
    icon: "ScrollText",
    kode: "SI",
    tone: "permohonan",
    fields: [
      { key: "nomor", label: "Nomor Surat", type: "text", required: false },
      { key: "tempat", label: "Tempat", type: "text", required: true, placeholder: "Bogor" },
      { key: "tanggal", label: "Tanggal", type: "date", required: true },
      { key: "nama", label: "Nama Pemohon", type: "text", required: true },
      { key: "nik", label: "NIK", type: "text", required: true },
      { key: "alamat", label: "Alamat", type: "textarea", required: true },
      { key: "instansi", label: "Instansi/Perusahaan", type: "text", required: true },
      { key: "jabatan", label: "Jabatan/Kelas", type: "text", required: true },
      { key: "keperluan", label: "Keperluan Izin", type: "textarea", required: true },
      { key: "tanggal_mulai", label: "Mulai Izin", type: "date", required: true },
      { key: "tanggal_selesai", label: "Selesai Izin", type: "date", required: true },
      { key: "alasan", label: "Alasan", type: "textarea", required: true },
    ],
  },
];

export const templateMap = Object.fromEntries(templates.map((template) => [template.id, template]));

export function getTemplateById(id: string) {
  return templateMap[id] ?? null;
}

export function isTemplateId(id: string) {
  return Boolean(templateMap[id]);
}

const keepUpper = new Set(["NIK", "HP"]);

export function plainLabel(label: string) {
  return label
    .split(" ")
    .map((word, index) => {
      if (keepUpper.has(word)) return word;
      const lower = word.toLowerCase();
      return index === 0 ? lower.charAt(0).toUpperCase() + lower.slice(1) : lower;
    })
    .join(" ");
}

export function needsMeterai(id: string) {
  return id === "surat-kuasa" || id === "surat-pernyataan" || id === "surat-perjanjian-sewa";
}

export const meteraiNote =
  "Surat ini biasanya perlu Meterai Rp\u00a010.000 waktu ditandatangani. Amplop cuma membantu menulis, bukan memberi nasihat hukum.";
