"use client";

import Link from "next/link";
import { use, useEffect, useMemo, useRef, useState } from "react";
import { buildLetterModel, generateLetterNumber, recipientOf } from "@/lib/letter";
import { useDocumentStore, useStoreReady } from "@/lib/store";
import { getTemplateById, isTemplateId, meteraiNote, needsMeterai } from "@/lib/templates";
import { isNikField, isoToday, validateField } from "@/lib/validate";
import { displayToIso, isIsoDate, isoToDisplay } from "@/lib/time";
import LetterSheet from "@/components/letter-sheet";
import Envelope from "@/components/envelope";
import type { LetterState } from "@/components/stamp";

const defaultValueForField = (key: string) => {
  const values: Record<string, string> = {
    nomor: "",
    tempat: "",
    tanggal: isoToday(),
    tanggal_lahir: "",
    tanggal_masuk: "",
    tanggal_efektif: "",
    tanggal_mulai: "",
    tanggal_selesai: "",
  };
  return values[key] ?? "";
};

const letterDate = (value?: string) =>
  value && isIsoDate(value) ? new Date(`${value}T12:00:00+07:00`) : new Date();

export default function BuilderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const ready = useStoreReady();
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
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [attempted, setAttempted] = useState(false);
  const summaryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setFields(initialFields);
    setSavedId(savedDocument?.id ?? "");
  }, [initialFields, savedDocument]);

  const handleChange = (key: string, value: string) =>
    setFields((prev) => ({ ...prev, [key]: value }));
  const markTouched = (key: string) => setTouched((prev) => ({ ...prev, [key]: true }));

  const errors = useMemo(() => {
    const found: Record<string, string> = {};
    (template?.fields ?? []).forEach((field) => {
      const message = validateField(field, fields);
      if (message) found[field.key] = message;
    });
    return found;
  }, [template, fields]);
  const errorKeys = Object.keys(errors);

  const previewFields = useMemo(() => {
    const shown = { ...fields };
    (template?.fields ?? []).forEach((field) => {
      if ((isNikField(field) || field.type === "date") && errors[field.key]) shown[field.key] = "";
    });
    return shown;
  }, [template, fields, errors]);
  const model = useMemo(() => buildLetterModel(template, previewFields), [template, previewFields]);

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
    if (errorKeys.length > 0) {
      setAttempted(true);
      window.setTimeout(() => {
        summaryRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        summaryRef.current?.focus({ preventScroll: true });
      }, 0);
      return;
    }
    setAttempted(false);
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

  if (!ready && !isTemplateId(id)) return <div aria-busy="true" />;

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

  const focusField = (key: string) => {
    const node = document.getElementById(`f-${key}`);
    node?.scrollIntoView({ behavior: "smooth", block: "center" });
    node?.focus({ preventScroll: true });
  };
  const hintFor = (key: string, label: string) => {
    if (/^nik/.test(key) || /^NIK/.test(label)) return "16 digit angka, tanpa spasi.";
    return null;
  };

  return (
    <div>
      <div className="page-head">
        <h1>Buat {template.title}</h1>
        <p className="page-lede">
          Surat ikut terisi setiap kali Anda mengetik. Isian yang kosong tampil sebagai garis
          putus-putus.
        </p>
        <div className="page-tools">
          <Link href="/" className="btn btn--quiet btn--sm">
            Ganti blangko
          </Link>
          <span className="page-meta fig">
            {savedDocument ? "Mengedit surat tersimpan" : "Surat baru"}, {template.fields.length} isian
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
            <h2 className="blangko__title">Isian surat</h2>
          </div>

          {attempted && errorKeys.length > 0 ? (
            <div className="summary" role="alert" tabIndex={-1} ref={summaryRef}>
              <p className="summary__title">
                Surat belum bisa disimpan. Perbaiki {errorKeys.length} isian ini:
              </p>
              <ul className="summary__list">
                {template.fields
                  .filter((field) => errors[field.key])
                  .map((field) => (
                    <li key={field.key}>
                      <button type="button" className="summary__link" onClick={() => focusField(field.key)}>
                        {field.label}
                      </button>
                      : {errors[field.key]}
                    </li>
                  ))}
              </ul>
            </div>
          ) : null}

          {needsMeterai(template.id) ? <p className="blangko__note">{meteraiNote}</p> : null}

          <div className="blangko__fields">
            {[...template.fields.filter((f) => f.key !== "nomor"), ...template.fields.filter((f) => f.key === "nomor")].map((field) => {
              const message =
                attempted || touched[field.key] || (fields[field.key] ?? "").length > 0
                  ? errors[field.key]
                  : undefined;
              const hint = hintFor(field.key, field.label);
              const common = {
                id: `f-${field.key}`,
                "aria-required": field.required || undefined,
                "aria-invalid": message ? true : undefined,
                "aria-describedby": [message ? `e-${field.key}` : "", hint ? `h-${field.key}` : ""].filter(Boolean).join(" ") || undefined,
                "data-filled": (fields[field.key] ?? "").length > 0 ? "yes" : "no",
                value: fields[field.key] ?? "",
                onBlur: () => markTouched(field.key),
              };
              return (
                <div
                  className={field.type === "textarea" || field.key === "nomor" ? "field field--wide" : "field"}
                  key={field.key}
                >
                  <label className="field__label" htmlFor={`f-${field.key}`}>
                    {field.label}
                    <span className="field__opt">{field.required ? "wajib" : "opsional"}</span>
                  </label>
                  <div className="field__body">
                    {field.type === "textarea" ? (
                      <textarea
                        {...common}
                        className="field__input field__area"
                        placeholder={field.placeholder}
                        onChange={(event) => handleChange(field.key, event.target.value)}
                      />
                    ) : field.type === "date" ? (
                      <input
                        {...common}
                        value={isoToDisplay(fields[field.key] ?? "")}
                        className="field__input fig"
                        type="text"
                        inputMode="numeric"
                        placeholder="hh/bb/tttt"
                        maxLength={10}
                        onChange={(event) => handleChange(field.key, displayToIso(event.target.value))}
                        autoComplete="off"
                      />
                    ) : (
                      <input
                        {...common}
                        className="field__input"
                        type={field.type}
                        placeholder={
                          field.key === "nomor"
                            ? field.required
                              ? `Contoh ${generateLetterNumber(template, {})}`
                              : `Kosongkan untuk nomor otomatis ${generateLetterNumber(template, fields)}`
                            : field.placeholder
                        }
                        onChange={(event) => handleChange(field.key, event.target.value)}
                        autoComplete="off"
                      />
                    )}
                    {hint ? (
                      <p className="field__hint" id={`h-${field.key}`}>
                        {hint}
                      </p>
                    ) : null}
                    {message ? (
                      <p className="field__error" id={`e-${field.key}`}>
                        {message}
                      </p>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="blangko__actions">
            <button
              type="button"
              className="btn btn--primary"
              onClick={handleSave}
              aria-describedby="save-reason"
            >
              {persisted ? "Perbarui surat" : "Simpan surat"}
            </button>
            {persisted ? (
              <Link className="btn btn--quiet" href={`/view/${persisted.id}`}>
                Lihat surat
              </Link>
            ) : null}
            <p className="blangko__reason" id="save-reason" role="status">
              {errorKeys.length > 0
                ? attempted
                  ? `${errorKeys.length} isian perlu diperbaiki, lihat daftar di atas.`
                  : `${errorKeys.length} isian masih kosong atau salah. Tekan simpan untuk melihat daftarnya.`
                : unchanged
                  ? "Surat sudah tersimpan di peramban ini."
                  : "Semua isian wajib sudah terisi."}
            </p>
          </div>
        </div>

        <aside className={activeTab === "preview" ? "preview" : "preview tab-hidden"} aria-label="Pratinjau surat">
          <Envelope kode={template.kode} to={recipientOf(template, previewFields)} city={previewFields.tempat?.trim()} date={letterDate(previewFields.tanggal)} state={letterState}>
            <LetterSheet template={template} model={model} fields={previewFields} />
          </Envelope>
        </aside>

        <div className="peek">
          <button
            type="button"
            className="btn btn--quiet"
            onClick={() => {
              setActiveTab(activeTab === "form" ? "preview" : "form");
              window.scrollTo({ top: 0 });
            }}
          >
            {activeTab === "form" ? "Lihat surat" : "Kembali ke isian"}
          </button>
        </div>
      </div>
    </div>
  );
}
