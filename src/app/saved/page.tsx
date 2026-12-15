"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { buildLetterModel, cloneFields, recipientOf } from "@/lib/letter";
import { useDocumentStore, useStoreReady, type SavedDocument } from "@/lib/store";
import { getTemplateById } from "@/lib/templates";
import { handoverSteps } from "@/lib/handover";
import { PostStamp, StateStamp, todayParts } from "@/components/stamp";
import { wibDateTime } from "@/lib/time";

export default function SavedPage() {
  const router = useRouter();
  const ready = useStoreReady();
  const documents = useDocumentStore((state) => state.documents);
  const removeDocument = useDocumentStore((state) => state.removeDocument);
  const addDocument = useDocumentStore((state) => state.addDocument);

  const sorted = useMemo(
    () => [...documents].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [documents],
  );

  const [removed, setRemoved] = useState<SavedDocument | null>(null);
  const undoTimer = useRef<number | null>(null);

  useEffect(() => () => {
    if (undoTimer.current) window.clearTimeout(undoTimer.current);
  }, []);

  const handleRemove = (document: SavedDocument) => {
    removeDocument(document.id);
    setRemoved(document);
    if (undoTimer.current) window.clearTimeout(undoTimer.current);
    undoTimer.current = window.setTimeout(() => setRemoved(null), 8000);
  };

  const handleUndo = () => {
    if (!removed) return;
    addDocument(removed);
    setRemoved(null);
  };

  const duplicateDocument = (id: string) => {
    const current = documents.find((document) => document.id === id);
    if (!current) return;
    const copyId = addDocument({
      templateId: current.templateId,
      templateName: `${current.templateName} (Salinan)`,
      fields: cloneFields(current),
    });
    router.push(`/view/${copyId}`);
  };

  return (
    <div>
      <div className="page-head">
        <h1>Arsip surat</h1>
        <p className="page-lede">
          Surat yang kamu simpan ada di sini, masing-masing dalam amplopnya, bertanda Tersimpan atau
          Sudah diekspor. Semuanya hanya ada di browser ini.
        </p>
      </div>

      {!ready ? null : sorted.length === 0 ? (
        <div className="empty">
          <p className="empty__title">Arsip masih kosong.</p>
          <p className="empty__text">
            Begitu kamu menyimpan surat, ia muncul di sini lengkap dengan nomor dan tanggalnya.
          </p>
          <Link href="/" className="btn btn--primary">
            Isi blangko pertama
          </Link>
        </div>
      ) : (
        <>
          <div className="archive__head">
            <span className="fig">{sorted.length} surat tersimpan, yang terbaru di atas</span>
          </div>
          <ul className="archive__list">
            {sorted.map((document) => {
              const template = getTemplateById(document.templateId);
              const model = buildLetterModel(template, document.fields);
              const created = new Date(document.createdAt);
              const steps = handoverSteps(template, document.fields, model);
              const checks = document.checks ?? [];
              const open = steps.filter((step) => !checks.includes(step.key));
              const due = open.find((step) => step.due)?.due;
              return (
                <li className="entry" key={document.id}>
                  <div className="entry__main">
                    <h2 className="entry__title">{document.templateName}</h2>
                    <p className="entry__sub fig">Nomor {model.letterNumber}</p>
                    <p className="entry__meta fig">
                      Disimpan {wibDateTime(created)}
                    </p>
                    <p className="entry__ready" data-late={due?.late ? "yes" : "no"}>
                      {open.length === 0
                        ? "Siap diserahkan"
                        : `Sebelum diserahkan: ${steps.length - open.length} dari ${steps.length} beres`}
                      {due ? `, ${due.late ? due.note : `batas ${due.note}`}` : ""}
                    </p>
                    {recipientOf(template, document.fields) !== "…" ? (
                      <p className="entry__to">
                        Kepada <span>{recipientOf(template, document.fields)}</span>
                      </p>
                    ) : null}
                  </div>
                  <div className="entry__marks" aria-hidden="true">
                    <PostStamp kode={template?.kode ?? "SM"} date={todayParts(created).short} />
                  </div>
                  <StateStamp state={document.exportedAt ? "diekspor" : "tersimpan"} />
                  <div className="entry__actions">
                    <Link href={`/view/${document.id}`} className="btn btn--quiet btn--sm">
                      Lihat
                    </Link>
                    <Link href={`/builder/${document.id}`} className="btn btn--quiet btn--sm">
                      Edit
                    </Link>
                    <button
                      type="button"
                      className="btn btn--quiet btn--sm"
                      onClick={() => duplicateDocument(document.id)}
                    >
                      Duplikat
                    </button>
                    <button
                      type="button"
                      className="btn btn--quiet btn--sm btn--danger"
                      onClick={() => handleRemove(document)}
                    >
                      Hapus
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}

      {removed ? (
        <div className="undo" role="status">
          <span>{removed.templateName} dihapus.</span>
          <button type="button" className="btn btn--sm undo__btn" onClick={handleUndo}>
            Urungkan
          </button>
        </div>
      ) : null}
    </div>
  );
}
