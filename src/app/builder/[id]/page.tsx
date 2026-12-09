"use client";

import Link from "next/link";
import { use, useEffect, useMemo, useState } from "react";
import { buildLetterModel, generateLetterNumber, recipientOf } from "@/lib/letter";
import { useDocumentStore } from "@/lib/store";
import { getTemplateById, isTemplateId } from "@/lib/templates";
import LetterSheet from "@/components/letter-sheet";
import Envelope from "@/components/envelope";
import type { LetterState } from "@/components/stamp";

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

const letterDate = (value?: string) => {
  const parsed = value ? new Date(`${value}T00:00:00`) : null;
  return parsed && !Number.isNaN(parsed.getTime()) ? parsed : new Date();
};

export default function BuilderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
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

  const persisted = documents.find((document) => document.id === (savedId || id)) ?? null;
  const unchanged =
    persisted !== null &&
    Object.keys({ ...persisted.fields, ...fields }).every(
      (key) => (persisted.fields[key] ?? "") === (fields[key] ?? ""),
    );
  const letterState: LetterState = unchanged
    ? persisted?.exportedAt
      ? "diekspor"
      : "tersimpan"
    : "draft";

  const handleSave = () => {
    if (!template) return;
    if (persisted) {
      updateDocument(persisted.id, {
        templateId: template.id,
        templateName: template.title,
        fields,
      });
      setSavedId(persisted.id);
      return;
    }
    const nextId = addDocument({
      templateId: template.id,
      templateName: template.title,
      fields,
    });
    setSavedId(nextId);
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

  const optionalCount = template.fields.filter((field) => !field.required).length;

  return (
    <div>
      <div className="page-head">
        <h1>Isi blangko {template.title}</h1>
        <p className="page-lede">
          Surat di <span className="only-wide">sebelah kanan</span>
          <span className="only-narrow">tab Pratinjau</span> mengikuti setiap ketikan. Bidang yang
          belum diisi tampil sebagai titik-titik.
        </p>
        <div className="page-tools">
          <Link href="/" className="btn btn--quiet btn--sm">
            Ganti blangko
          </Link>
          <span className="page-meta">
            {savedDocument ? "Mengedit surat tersimpan" : "Surat baru"}, {template.fields.length} bidang
          </span>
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
            {optionalCount > 0 ? (
              <p className="blangko__count">{optionalCount} bidang boleh kosong</p>
            ) : null}
          </div>

          <div className="blangko__fields">
            {template.fields.map((field) => (
              <div
                className={field.type === "textarea" || field.key === "nomor" ? "field field--wide" : "field"}
                key={field.key}
              >
                <label className="field__label" htmlFor={`f-${field.key}`}>
                  {field.label}
                  {field.required ? null : <span className="field__opt">opsional</span>}
                </label>
                {field.type === "textarea" ? (
                  <textarea
                    id={`f-${field.key}`}
                    className="field__input field__area"
                    placeholder={field.placeholder}
                    aria-required={field.required || undefined}
                    value={fields[field.key] ?? ""}
                    onChange={(event) => handleChange(field.key, event.target.value)}
                  />
                ) : (
                  <input
                    id={`f-${field.key}`}
                    className="field__input"
                    type={field.type}
                    placeholder={
                      field.key === "nomor" ? generateLetterNumber(template, fields) : field.placeholder
                    }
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
              {persisted ? "Perbarui surat" : "Simpan surat"}
            </button>
            {persisted ? (
              <Link className="btn btn--quiet" href={`/view/${persisted.id}`}>
                Lihat surat
              </Link>
            ) : null}
          </div>
        </div>

        <aside className={activeTab === "preview" ? "preview" : "preview tab-hidden"}>
          <Envelope kode={template.kode} to={recipientOf(template, fields)} city={fields.tempat?.trim()} date={letterDate(fields.tanggal)} state={letterState}>
            <LetterSheet template={template} model={model} fields={fields} />
          </Envelope>
        </aside>
      </div>
    </div>
  );
}
