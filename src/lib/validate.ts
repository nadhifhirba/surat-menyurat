import type { TemplateField } from "./templates";
import { isIsoDate, wibParts } from "./time";

export const MAX_TEXT = 120;
export const MAX_AREA = 600;

export function isoToday(now = new Date()) {
  const { year, month, day } = wibParts(now);
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function isNikField(field: TemplateField) {
  return /nik/.test(field.key) || /^NIK/.test(field.label);
}

export function validateField(
  field: TemplateField,
  fields: Record<string, string>,
): string | null {
  const raw = (fields[field.key] ?? "").trim();
  if (!raw) return field.required ? "Wajib diisi." : null;

  if (field.type === "date") {
    if (/^\d{4}-\d{2}-\d{2}$/.test(raw) && !isIsoDate(raw)) {
      return "Tanggal itu tidak ada di kalender. Periksa hari dan bulannya.";
    }
    if (!isIsoDate(raw)) return "Tanggal belum lengkap. Tulis hh/bb/tttt, contoh 17/08/2026.";
    const year = Number(raw.slice(0, 4));
    if (year < 1900 || year > 2100) {
      return "Tanggal tidak valid. Pakai tahun 1900 sampai 2100.";
    }
    if (field.key === "tanggal_lahir" && raw > isoToday()) {
      return "Tanggal lahir tidak boleh setelah hari ini.";
    }
    if (field.key === "tanggal_selesai") {
      const start = (fields.tanggal_mulai ?? "").trim();
      if (start && isIsoDate(start) && raw < start) return "Tanggal selesai tidak boleh sebelum tanggal mulai.";
    }
    return null;
  }

  const limit = field.type === "textarea" ? MAX_AREA : MAX_TEXT;
  if (raw.length > limit) return `Terlalu panjang. Maksimal ${limit} karakter.`;

  if (isNikField(field)) {
    if (/\D/.test(raw)) return "NIK hanya berisi angka, tanpa spasi atau tanda baca.";
    if (raw.length !== 16) return `NIK harus 16 angka, kamu isi ${raw.length}.`;
  }
  if (/email/.test(field.key) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw)) {
    return "Alamat email belum benar. Contoh: nama@contoh.id.";
  }
  if (/kontak|telepon|hp/.test(field.key) && !/^[+\d][\d\s-]{7,17}$/.test(raw)) {
    return "Nomor telepon belum benar. Contoh: 0812 3456 7890.";
  }
  return null;
}
