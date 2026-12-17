"use client";

import Link from "next/link";
import { use, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { jsPDF } from "jspdf";
import { buildLetterModel, cleanText, formatDateLine, recipientField, recipientOf } from "@/lib/letter";
import { useDocumentStore, useStoreReady } from "@/lib/store";
import { getTemplateById, needsMeterai } from "@/lib/templates";
import { handoverSteps } from "@/lib/handover";
import { wibDateTime } from "@/lib/time";
import LetterSheet from "@/components/letter-sheet";
import Envelope from "@/components/envelope";
import HandoverSlip from "@/components/handover-slip";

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
  const ready = useStoreReady();
  const documents = useDocumentStore((state) => state.documents);
  const addDocument = useDocumentStore((state) => state.addDocument);
  const markExported = useDocumentStore((state) => state.markExported);
  const toggleCheck = useDocumentStore((state) => state.toggleCheck);
  const document = documents.find((item) => item.id === id) ?? null;
  const template = getTemplateById(document?.templateId ?? "");
  const [copyState, setCopyState] = useState<"idle" | "ok" | "fail">("idle");

  const model = useMemo(
    () => buildLetterModel(template, document?.fields ?? {}),
    [template, document],
  );
  const steps = useMemo(
    () => (document ? handoverSteps(template, document.fields, model) : []),
    [template, document, model],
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
      (template?.title ?? document.templateName).toUpperCase(),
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
      ...(model.cosign ? ["Menyetujui,", model.cosign.name, model.cosign.role, ""] : []),
      model.dateLine,
      model.signatureName,
      model.signatureRole,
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
    pdf.setFontSize(18);
    pdf.text((template?.title ?? document.templateName).toUpperCase(), 105, y, {
      align: "center",
    });
    y += 8;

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
    if (y > 240) {
      pdf.addPage();
      y = 30;
    }
    const top = y;
    pdf.text(formatDateLine(document.fields.tempat, document.fields.tanggal), 150, y, { align: "center" });
    if (template && needsMeterai(template.id)) {
      pdf.setLineDashPattern([1.5, 1], 0);
      pdf.rect(138, y + 3, 24, 14);
      pdf.setLineDashPattern([], 0);
      pdf.setFontSize(8);
      pdf.text("Meterai 10.000", 150, y + 11, { align: "center" });
      pdf.setFontSize(11);
    }
    y += 24;
    pdf.setFont("times", "bold");
    pdf.text(model.signatureName, 150, y, { align: "center" });
    pdf.setFont("times", "normal");
    pdf.text(model.signatureRole, 150, y + 6, { align: "center" });
    if (model.cosign) {
      pdf.text("Menyetujui,", 60, top, { align: "center" });
      pdf.setFont("times", "bold");
      pdf.text(model.cosign.name, 60, y, { align: "center" });
      pdf.setFont("times", "normal");
      pdf.text(model.cosign.role, 60, y + 6, { align: "center" });
    }

    pdf.save(`${document.templateName}.pdf`);
    markExported(document.id);
  };

  if (!ready) return <div className="view-page" aria-busy="true" />;

  if (!document) {
    return (
      <div>
        <h1>Surat tidak ditemukan.</h1>
        <div className="empty">
          <p className="empty__text">
            Surat ini sudah dihapus, atau kamu membukanya di browser lain. Arsip hanya ada di browser
            tempat surat itu dibuat.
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
        <button type="button" className="btn btn--primary" onClick={handlePdf}>
          Ekspor PDF
        </button>
        <Link href={`/builder/${document.id}`} className="btn btn--quiet">
          Edit surat
        </Link>
        <div className="bar__more">
          <button type="button" className="textbtn" onClick={duplicateDocument}>
            Duplikat
          </button>
          <button type="button" className="textbtn" onClick={handleCopy}>
            {copyLabel}
          </button>
          <button type="button" className="textbtn" onClick={() => window.print()}>
            Cetak
          </button>
        </div>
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
        toField={recipientField(template)}
        city={document.fields.tempat?.trim()}
        date={new Date(document.exportedAt ?? document.createdAt)}
        state={document.exportedAt ? "diekspor" : "tersimpan"}
      >
        <LetterSheet titleAs="h1" template={template} model={model} fields={document.fields} hideEmpty />
      </Envelope>

      <HandoverSlip
        steps={steps}
        checked={document.checks ?? []}
        onToggle={(key) => toggleCheck(document.id, key)}
      />

      <dl className="record">
        <div>
          <dt>Disimpan</dt>
          <dd>
            {wibDateTime(document.createdAt)}
          </dd>
        </div>
        <div>
          <dt>Blangko</dt>
          <dd>{template?.title ?? document.templateName}</dd>
        </div>
        {document.exportedAt ? (
          <div>
            <dt>Terakhir diekspor</dt>
            <dd>
              {wibDateTime(document.exportedAt)}
            </dd>
          </div>
        ) : null}
      </dl>
    </div>
  );
}
