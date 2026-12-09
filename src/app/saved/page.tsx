"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { buildLetterModel, cloneFields, recipientOf } from "@/lib/letter";
import { useDocumentStore } from "@/lib/store";
import { getTemplateById } from "@/lib/templates";
import { PostStamp, StateStamp, todayParts } from "@/components/stamp";

export default function SavedPage() {
  const router = useRouter();
  const documents = useDocumentStore((state) => state.documents);
  const removeDocument = useDocumentStore((state) => state.removeDocument);
  const addDocument = useDocumentStore((state) => state.addDocument);

  const sorted = useMemo(
    () => [...documents].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [documents],
  );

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
          Setiap surat yang disimpan tetap dalam amplopnya, lengkap dengan cap Tersimpan atau Diekspor.
          Data hanya ada di peramban ini.
        </p>
      </div>

      {sorted.length === 0 ? (
        <div className="empty">
          <p className="empty__title">Arsip masih kosong.</p>
          <p className="empty__text">
            Surat yang Anda simpan akan muncul di sini, lengkap dengan nomor dan tanggalnya.
          </p>
          <Link href="/" className="btn btn--primary">
            Isi blangko pertama
          </Link>
        </div>
      ) : (
        <>
          <div className="archive__head">
            <span>{sorted.length} surat tersimpan</span>
            <span className="archive__sort">Terbaru di atas</span>
          </div>
          <ul className="archive__list">
            {sorted.map((document) => {
              const template = getTemplateById(document.templateId);
              const model = buildLetterModel(template, document.fields);
              const created = new Date(document.createdAt);
              return (
                <li className="entry" key={document.id}>
                  <div className="entry__main">
                    <h2 className="entry__title">{template?.title ?? document.templateName}</h2>
                    <p className="entry__sub">Nomor {model.letterNumber}</p>
                    <p className="entry__meta">
                      Disimpan {created.toLocaleString("id-ID", { dateStyle: "long", timeStyle: "short" })}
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
                      onClick={() => removeDocument(document.id)}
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
    </div>
  );
}
