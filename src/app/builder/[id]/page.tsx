"use client";

import Link from "next/link";
import { use, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { buildLetterModel } from "@/lib/letter";
import { useDocumentStore } from "@/lib/store";
import { getTemplateById, isTemplateId } from "@/lib/templates";
import LetterSheet from "@/components/letter-sheet";

const defaultValueForField = (key: string) => {
  const values: Record<string, string> = {
    nomor: "",
    tempat: "",
    tanggal: new Date().toISOString().slice(0, 10),
    tanggal_lahir: "",
    tanggal_masuk: "",
    tanggal_efektif: "",
    tanggal_mulai: "",
    tanggal_selesai: "",
  };
  return values[key] ?? "";
};

export default function BuilderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const documents = useDocumentStore((state) => state.documents);
  const addDocument = useDocumentStore((state) => state.addDocument);
  const updateDocument = useDocumentStore((state) => state.updateDocument);
  const savedDocument = documents.find((document) => document.id === id) ?? null;
  const template =
    getTemplateById(savedDocument?.templateId ?? id) ?? (isTemplateId(id) ? getTemplateById(id) : null);
  const [activeTab, setActiveTab] = useState<"form" | "preview">("form");

  const initialFields = useMemo(() => {
    const base: Record<string, string> = {};
    (template?.fields ?? []).forEach((field) => {
      base[field.key] = savedDocument?.fields[field.key] ?? defaultValueForField(field.key);
    });
    return base;
  }, [savedDocument, template]);

  const [fields, setFields] = useState<Record<string, string>>(initialFields);
  const [savedId, setSavedId] = useState(savedDocument?.id ?? "");

  useEffect(() => {
    setFields(initialFields);
    setSavedId(savedDocument?.id ?? "");
  }, [initialFields, savedDocument]);

  const model = useMemo(() => buildLetterModel(template, fields), [template, fields]);

  const handleChange = (key: string, value: string) =>
    setFields((prev) => ({ ...prev, [key]: value }));

  const handleSave = () => {
    if (!template) return;
    if (savedDocument) {
      updateDocument(savedDocument.id, {
        templateId: template.id,
        templateName: template.title,
        fields,
      });
      setSavedId(savedDocument.id);
      return;
    }

    const nextId = addDocument({
      templateId: template.id,
      templateName: template.title,
      fields,
    });
    setSavedId(nextId);
    router.replace(`/view/${nextId}`);
  };

  if (!template) {
    return (
      <div>
        <h1>Blangko tidak ditemukan.</h1>
        <div className="empty">
          <p className="empty__text">Blangko ini tidak ada di daftar. Pilih surat lain dari beranda.</p>
          <Link href="/" className="btn btn--quiet btn--sm">
            Kembali ke blangko
          </Link>
        </div>
      </div>
    );
  }

  const requiredCount = template.fields.filter((field) => field.required).length;

  return (
    <div>
      <div className="page-head">
        <h1>Isi blangko {template.title}</h1>
        <p className="page-lede">
          Pratinjau di sebelah kanan mengikuti setiap ketikan. Bidang yang belum diisi tampil sebagai
          titik-titik.
        </p>
        <div className="page-tools">
          <Link href="/" className="btn btn--quiet btn--sm">
            Ganti blangko
          </Link>
          <span className="tag">{savedDocument ? "Mode edit" : "Surat baru"}</span>
          <span className="tag">{template.fields.length} bidang</span>
        </div>
      </div>

      <div className="tabs">
        <button
          type="button"
          className="btn btn--sm tabs__btn"
          aria-pressed={activeTab === "form"}
          onClick={() => setActiveTab("form")}
        >
          Formulir
        </button>
        <button
          type="button"
          className="btn btn--sm tabs__btn"
          aria-pressed={activeTab === "preview"}
          onClick={() => setActiveTab("preview")}
        >
          Pratinjau
        </button>
      </div>

      <div className="builder">
        <div className={activeTab === "form" ? "blangko" : "blangko tab-hidden"}>
          <div className="blangko__head">
            <h2 className="blangko__title">Data surat</h2>
            <p className="blangko__count">
              {requiredCount} wajib dari {template.fields.length}
            </p>
          </div>
          <p className="blangko__legend">
            <span className="blangko__legend-mark" aria-hidden="true">
              *
            </span>
            wajib diisi. Bidang lain boleh dikosongkan.
          </p>

          <div className="blangko__fields">
            {template.fields.map((field) => (
              <div className="field" key={field.key}>
                <label className="field__label" htmlFor={`f-${field.key}`}>
                  <span className="field__name">
                    {field.label}
                    {field.required ? (
                      <span className="field__req" aria-hidden="true">
                        *
                      </span>
                    ) : null}
                  </span>
                </label>
                {field.type === "textarea" ? (
                  <textarea
                    id={`f-${field.key}`}
                    className="field__input field__area"
                    placeholder={field.placeholder ?? field.label}
                    aria-required={field.required || undefined}
                    value={fields[field.key] ?? ""}
                    onChange={(event) => handleChange(field.key, event.target.value)}
                  />
                ) : (
                  <input
                    id={`f-${field.key}`}
                    className="field__input"
                    type={field.type}
                    placeholder={field.placeholder ?? field.label}
                    aria-required={field.required || undefined}
                    value={fields[field.key] ?? ""}
                    onChange={(event) => handleChange(field.key, event.target.value)}
                    autoComplete="off"
                  />
                )}
              </div>
            ))}
          </div>

          <div className="blangko__actions">
            <button type="button" className="btn btn--primary" onClick={handleSave}>
              {savedDocument ? "Perbarui surat" : "Simpan surat"}
            </button>
            {savedId ? (
              <Link className="btn btn--quiet" href={`/view/${savedId}`}>
                Lihat surat
              </Link>
            ) : null}
          </div>
        </div>

        <aside className={activeTab === "preview" ? "preview" : "preview tab-hidden"}>
          <LetterSheet template={template} model={model} fields={fields} />
        </aside>
      </div>

      <section className="notes">
        <h2>Sebelum mengirim</h2>
        <div className="notes__grid">
          <div className="notes__item">
            <h3 className="notes__title">Periksa nomor dan tanggal</h3>
            <p className="notes__text">
              Nomor surat mengikuti isian Anda. Jika dikosongkan, nomor dibuat otomatis dari jenis
              surat, bulan Romawi, dan tahun.
            </p>
          </div>
          <div className="notes__item">
            <h3 className="notes__title">Simpan dulu, ekspor kemudian</h3>
            <p className="notes__text">
              Surat yang disimpan muncul di menu Tersimpan, lalu bisa diekspor sebagai PDF, disalin,
              atau dicetak dari halaman surat.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
