"use client";

import type { ComponentType } from "react";
import Link from "next/link";
import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { buildLetterModel, cloneFields } from "@/lib/letter";
import { useDocumentStore } from "@/lib/store";
import { getTemplateById } from "@/lib/templates";
import {
  Briefcase,
  FilePenLine,
  FileSignature,
  FileText,
  Mail,
  NotebookPen,
  ScrollText,
  Shield,
} from "@/components/icons";

const markByIcon: Record<string, ComponentType<{ size?: number; strokeWidth?: number }>> = {
  Shield,
  FileText,
  Briefcase,
  FilePenLine,
  NotebookPen,
  FileSignature,
  Mail,
  ScrollText,
};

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
          Surat yang Anda simpan tinggal di peramban ini. Buka untuk membaca, ubah isinya, atau
          gandakan untuk versi baru.
        </p>
      </div>

      {sorted.length === 0 ? (
        <div className="empty">
          <p className="empty__title">Arsip masih kosong.</p>
          <p className="empty__text">
            Surat yang Anda simpan akan muncul di sini, lengkap dengan nomor dan tanggalnya.
          </p>
          <Link href="/" className="btn btn--primary">
            Pilih blangko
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
              const Mark = template ? markByIcon[template.icon] : null;
              return (
                <li
                  className="entry"
                  data-tone={template?.tone ?? "keterangan"}
                  key={document.id}
                >
                  <span className="entry__mark" aria-hidden="true">
                    {Mark ? <Mark size={18} strokeWidth={1.75} /> : null}
                  </span>
                  <div className="entry__main">
                    <p className="entry__meta">
                      <span className="entry__code">{template?.kode ?? "SM"}</span>
                      <span>
                        {new Date(document.createdAt).toLocaleString("id-ID", {
                          dateStyle: "long",
                          timeStyle: "short",
                        })}
                      </span>
                    </p>
                    <h2 className="entry__title">{template?.title ?? document.templateName}</h2>
                    <p className="entry__sub">
                      Nomor {model.letterNumber}, {template?.fields.length ?? 0} bidang
                    </p>
                  </div>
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
