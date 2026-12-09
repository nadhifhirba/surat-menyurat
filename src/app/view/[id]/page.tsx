"use client";

import Link from "next/link";
import { use, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { jsPDF } from "jspdf";
import { buildLetterModel, cleanText, formatDateLine, recipientOf } from "@/lib/letter";
import { useDocumentStore } from "@/lib/store";
import { getTemplateById } from "@/lib/templates";
import LetterSheet from "@/components/letter-sheet";
import Envelope from "@/components/envelope";

function wrapText(doc: jsPDF, text: string, x: number, y: number, maxWidth: number, lineHeight: number) {
  const lines = doc.splitTextToSize(text, maxWidth) as string[];
  lines.forEach((line) => {
    doc.text(line, x, y);
    y += lineHeight;
  });
  return y;
}

export default function ViewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const documents = useDocumentStore((state) => state.documents);
  const addDocument = useDocumentStore((state) => state.addDocument);
  const markExported = useDocumentStore((state) => state.markExported);
  const document = documents.find((item) => item.id === id) ?? null;
  const template = getTemplateById(document?.templateId ?? "");
  const [copyState, setCopyState] = useState<"idle" | "ok" | "fail">("idle");

  const model = useMemo(
    () => buildLetterModel(template, document?.fields ?? {}),
    [template, document],
  );

  const duplicateDocument = () => {
    if (!document) return;
    const nextId = addDocument({
      templateId: document.templateId,
      templateName: `${document.templateName} (Salinan)`,
      fields: { ...document.fields },
    });
    router.push(`/view/${nextId}`);
  };

  const handleCopy = async () => {
    if (!document) return;
    const plainText = [
      "AMPLOP",
      document.templateName.toUpperCase(),
      `Nomor: ${model.letterNumber}`,
      `Perihal: ${model.subject}`,
      `Tempat/Tanggal: ${model.dateLine}`,
      "",
      ...model.paragraphs,
      "",
      ...model.details.map((item) => `${item.label}: ${item.value}`),
      ...(model.bullets.length ? ["", ...model.bullets] : []),
      "",
      model.closing,
      "",
      `${model.signatureName}`,
      `${model.signatureRole}`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(plainText);
      setCopyState("ok");
    } catch {
      setCopyState("fail");
    }
    window.setTimeout(() => setCopyState("idle"), 2400);
  };

  const handlePdf = () => {
    if (!document) return;
    const pdf = new jsPDF({ unit: "mm", format: "a4" });
    const marginX = 20;
    let y = 20;

    pdf.setFont("times", "bold");
    pdf.setFontSize(14);
    pdf.text("KOP SURAT / SURAT RESMI", 105, y, { align: "center" });
    y += 8;
    pdf.setFontSize(18);
    pdf.text(template?.title.toUpperCase() ?? document.templateName.toUpperCase(), 105, y, {
      align: "center",
    });
    y += 6;
    pdf.setFont("times", "normal");
    pdf.setFontSize(11);
    pdf.text(template?.description ?? document.templateName, 105, y, { align: "center", maxWidth: 170 });
    y += 10;

    pdf.setLineWidth(0.3);
    pdf.line(marginX, y, 210 - marginX, y);
    y += 10;

    pdf.setFontSize(11);
    pdf.setFont("times", "normal");
    const meta = [
      `Nomor: ${model.letterNumber}`,
      `Perihal: ${model.subject}`,
      `Tempat/Tanggal: ${model.dateLine}`,
      `Lampiran: ${cleanText(document.fields.lampiran) || "-"}`,
    ];
    meta.forEach((line) => {
      y = wrapText(pdf, line, marginX, y, 170, 6) + 1;
    });

    y += 3;
    model.paragraphs.forEach((paragraph) => {
      y = wrapText(pdf, paragraph, marginX, y, 170, 6) + 2;
    });

    if (model.details.length > 0) {
      pdf.setFont("times", "bold");
      pdf.text("Data Pokok", marginX, y);
      y += 5;
      pdf.setFont("times", "normal");
      model.details.forEach((item) => {
        y = wrapText(pdf, `${item.label}: ${item.value}`, marginX, y, 170, 6) + 1;
      });
      y += 2;
    }

    if (model.bullets.length > 0) {
      pdf.setFont("times", "bold");
      pdf.text("Rincian", marginX, y);
      y += 5;
      pdf.setFont("times", "normal");
      model.bullets.forEach((bullet) => {
        y = wrapText(pdf, `• ${bullet}`, marginX, y, 170, 6) + 1;
      });
      y += 2;
    }

    y = wrapText(pdf, model.closing, marginX, y, 170, 6) + 8;
    pdf.text(formatDateLine(document.fields.tempat, document.fields.tanggal), 140, y, { align: "center" });
    y += 18;
    pdf.setFont("times", "bold");
    pdf.text(model.signatureName, 140, y, { align: "center" });
    pdf.setFont("times", "normal");
    y += 6;
    pdf.text(model.signatureRole, 140, y, { align: "center" });

    pdf.save(`${document.templateName}.pdf`);
    markExported(document.id);
  };

  if (!document) {
    return (
      <div>
        <h1>Surat tidak ditemukan.</h1>
        <div className="empty">
          <p className="empty__text">
            Surat ini sudah dihapus atau dibuka di peramban lain. Arsip menyimpan surat di peramban
            tempat ia dibuat.
          </p>
          <Link href="/saved" className="btn btn--quiet btn--sm">
            Buka arsip
          </Link>
        </div>
      </div>
    );
  }

  const copyLabel =
    copyState === "ok" ? "Tersalin" : copyState === "fail" ? "Gagal menyalin" : "Salin teks";

  return (
    <div className="view-page">
      <div className="bar">
        <Link href="/saved" className="btn btn--quiet btn--sm">
          Arsip
        </Link>
        <Link href={`/builder/${document.id}`} className="btn btn--quiet btn--sm">
          Edit
        </Link>
        <button type="button" className="btn btn--quiet btn--sm" onClick={duplicateDocument}>
          Duplikat
        </button>
        <button type="button" className="btn btn--quiet btn--sm" onClick={handleCopy}>
          {copyLabel}
        </button>
        <button type="button" className="btn btn--quiet btn--sm" onClick={() => window.print()}>
          Cetak
        </button>
        <span className="bar__spacer" aria-hidden="true" />
        <button type="button" className="btn btn--primary" onClick={handlePdf}>
          Ekspor PDF
        </button>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {copyState === "ok"
          ? "Teks surat tersalin."
          : copyState === "fail"
            ? "Teks surat gagal disalin."
            : ""}
      </p>

      <Envelope
        kode={template?.kode ?? "SM"}
        to={recipientOf(template, document.fields)}
        city={document.fields.tempat?.trim()}
        date={new Date(document.exportedAt ?? document.createdAt)}
        state={document.exportedAt ? "diekspor" : "tersimpan"}
      >
        <LetterSheet titleAs="h1" template={template} model={model} fields={document.fields} />
      </Envelope>

      <dl className="record">
        <div>
          <dt>Disimpan</dt>
          <dd>
            {new Date(document.createdAt).toLocaleString("id-ID", {
              dateStyle: "long",
              timeStyle: "short",
            })}
          </dd>
        </div>
        <div>
          <dt>Blangko</dt>
          <dd>{template?.title ?? document.templateName}</dd>
        </div>
        {document.exportedAt ? (
          <div>
            <dt>Diekspor</dt>
            <dd>
              {new Date(document.exportedAt).toLocaleString("id-ID", {
                dateStyle: "long",
                timeStyle: "short",
              })}
            </dd>
          </div>
        ) : null}
        <div>
          <dt>ID dokumen</dt>
          <dd className="record__id">{document.id}</dd>
        </div>
      </dl>

      <div className="export-dock">
        <button type="button" className="btn btn--primary" onClick={handlePdf}>
          Ekspor PDF
        </button>
      </div>
    </div>
  );
}
