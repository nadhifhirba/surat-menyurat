import type { LetterModel } from "./letter";
import { cleanText, formatDate } from "./letter";
import { needsMeterai, type TemplateDefinition } from "./templates";
import { isIsoDate } from "./time";
import { isoToday } from "./validate";

export type HandoverStep = {
  key: string;
  text: string;
  due?: { date: string; note: string; late: boolean };
};

const dayMs = 86_400_000;

function daysBetween(from: string, to: string) {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / dayMs);
}

function shiftIso(iso: string, days: number) {
  return new Date(Date.parse(`${iso}T00:00:00Z`) + days * dayMs).toISOString().slice(0, 10);
}

function dueNote(target: string, today: string) {
  const left = daysBetween(today, target);
  if (left > 1) return { note: `${left} hari lagi`, late: false };
  if (left === 1) return { note: "besok", late: false };
  if (left === 0) return { note: "hari ini", late: false };
  return { note: `terlambat ${-left} hari`, late: true };
}

export function handoverSteps(
  template: TemplateDefinition | null,
  fields: Record<string, string>,
  model: LetterModel,
  today = isoToday(),
): HandoverStep[] {
  if (!template) return [];
  const steps: HandoverStep[] = [];
  const signer = model.signatureName;

  if (template.id === "surat-pengunduran-diri" && isIsoDate(fields.tanggal_efektif ?? "")) {
    const deadline = shiftIso(fields.tanggal_efektif, -30);
    steps.push({
      key: "serah-30",
      text: `Serahkan ke atasan atau HR paling lambat ${formatDate(deadline)}, 30 hari sebelum tanggal efektif.`,
      due: { date: deadline, ...dueNote(deadline, today) },
    });
  }
  if (template.id === "surat-izin" && isIsoDate(fields.tanggal_mulai ?? "")) {
    const start = fields.tanggal_mulai;
    steps.push({
      key: "serah-izin",
      text: `Serahkan ke ${cleanText(fields.instansi) || "instansi"} sebelum izin mulai ${formatDate(start)}.`,
      due: { date: start, ...dueNote(start, today) },
    });
  }

  if (needsMeterai(template.id)) {
    steps.push({
      key: "meterai",
      text: `Tempel meterai 10.000 di kotak tanda tangan ${signer}, lalu tanda tangan menimpa sebagian meterai.`,
    });
  } else if (template.id === "surat-keterangan-kerja") {
    steps.push({ key: "cap", text: `Minta ${signer} menandatangani dan membubuhkan cap perusahaan.` });
  } else {
    steps.push({ key: "ttd", text: `Tanda tangan ${signer} di atas nama.` });
  }

  if (model.cosign) {
    steps.push({ key: "ttd-2", text: `Tanda tangan ${model.cosign.name} sebagai ${model.cosign.role}.` });
  }

  if (template.id === "surat-kuasa") {
    steps.push({ key: "ktp", text: "Lampirkan fotokopi KTP pemberi dan penerima kuasa." });
  }
  if (template.id === "surat-perjanjian-sewa") {
    steps.push({ key: "rangkap", text: "Cetak rangkap dua bermeterai, satu untuk pemilik dan satu untuk penyewa." });
    steps.push({ key: "ktp", text: "Lampirkan fotokopi KTP kedua pihak." });
  }
  if (template.id === "surat-lamaran-kerja") {
    steps.push({ key: "berkas", text: "Lampirkan CV, fotokopi ijazah terakhir, dan pasfoto terbaru." });
  }
  const lampiran = cleanText(fields.lampiran);
  if (lampiran) steps.push({ key: "lampiran", text: `Sertakan lampiran: ${lampiran}.` });

  steps.push({ key: "salin", text: "Simpan satu salinan atau foto surat yang sudah ditandatangani." });
  return steps;
}
