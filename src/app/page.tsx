"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type React from "react";
import { PostStamp, todayParts } from "@/components/stamp";
import { buildLetterModel, generateLetterNumber } from "@/lib/letter";
import {
  meteraiNote,
  needsMeterai,
  plainLabel,
  templates,
  type TemplateDefinition,
} from "@/lib/templates";

const NBSP = "\u00a0";

const optionalCount = (template: TemplateDefinition) => template.fields.filter((field) => !field.required).length;

function MiniLetter({ template, stampDate }: { template: TemplateDefinition; stampDate: string }) {
  const opening = buildLetterModel(template, {}).paragraphs.slice(0, 3).join(" ") || template.description;
  return (
    <div className="mini" aria-hidden="true">
      <div className="mini__stamp">
        <PostStamp kode={template.kode} date={stampDate} />
      </div>
      <p className="mini__no fig">{generateLetterNumber(template, {})}</p>
      <p className="mini__title">{template.title}</p>
      <span className="mini__rule" />
      <p className="mini__text">{opening}</p>
      <span className="mini__sign" />
    </div>
  );
}

export default function HomePage() {
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState(templates[0].id);
  const [stampDate, setStampDate] = useState("");
  const [fieldsOpen, setFieldsOpen] = useState(false);

  useEffect(() => setStampDate(todayParts().short), []);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return templates;
    return templates.filter((template) => {
      const fieldText = template.fields.map((field) => field.label).join(" ").toLowerCase();
      return [template.title, template.description, template.id, fieldText]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
  }, [query]);

  const filtering = query.trim().length > 0;
  const activeId =
    openId === "" ? "" : filtered.some((template) => template.id === openId) ? openId : (filtered[0]?.id ?? "");

  return (
    <div className="home">
      <header className="home__head">
        <h1 className="rise">Surat resmi, tinggal diisi.</h1>
        <p className="home__note rise">
          Pilih satu dari {templates.length}
          {NBSP}blangko. Tanpa akun. Semua surat tersimpan di browser ini{NBSP}saja.
        </p>
      </header>

      <div className="finder">
        <label className="sr-only" htmlFor="cari">
          Cari blangko
        </label>
        <div className="search">
          <svg className="search__icon" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
            <circle cx="8.5" cy="8.5" r="5.5" />
            <path d="M13 13l5 5" />
          </svg>
          <input
            id="cari"
            className="search__input"
            type="search"
            placeholder="Cari: kuasa, izin, sewa"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            autoComplete="off"
          />
          {filtering ? (
            <button type="button" className="search__clear" onClick={() => setQuery("")}>
              Hapus
            </button>
          ) : null}
        </div>
        <p className="finder__count" role="status" aria-live="polite">
          {filtering ? `${filtered.length}${NBSP}blangko cocok` : ""}
        </p>
      </div>

      {filtered.length > 0 ? (
        <ul className="drawer">
          {filtered.map((template) => {
            const open = template.id === activeId;
            return (
              <li className="folder" data-open={open} key={template.id}>
                <div className="folder__row">
                  <h2 className="folder__name">
                    <button
                      type="button"
                      className="folder__toggle"
                      aria-expanded={open}
                      aria-controls={`panel-${template.id}`}
                      onClick={() => {
                        setOpenId(open ? "" : template.id);
                        setFieldsOpen(false);
                      }}
                    >
                      <span className="folder__title">{template.title}</span>
                      <span className="folder__sum">{template.description}</span>
                      <span className="folder__chev" aria-hidden="true" />
                    </button>
                  </h2>
                  <span className="folder__count">
                    {template.fields.length}
                    {NBSP}isian
                  </span>
                  <Link
                      className="btn btn--sm folder__go"
                      data-hidden={open}
                      tabIndex={open ? -1 : undefined}
                      aria-hidden={open || undefined}
                      href={`/builder/${template.id}`}
                      aria-label={`Buat ${template.title}`}
                    >
                      Buat
                    </Link>
                </div>
                {open ? (
                  <div className="folder__panel" id={`panel-${template.id}`}>
                    <div className="folder__lead">
                      <p className="folder__lede">Isian yang diminta</p>
                      <button
                        type="button"
                        className="folder__more"
                        aria-expanded={fieldsOpen}
                        aria-controls={`fields-${template.id}`}
                        onClick={() => setFieldsOpen((value) => !value)}
                      >
                        {fieldsOpen ? "Tutup" : "Lihat"} {template.fields.length}
                        {NBSP}isian
                        <span className="folder__more-chev" aria-hidden="true" />
                      </button>
                      <div className="folder__list" id={`fields-${template.id}`} data-folded={!fieldsOpen}>
                      {optionalCount(template) > 0 ? (
                        <p className="folder__legend">
                          <span className="req" aria-hidden="true">*</span> wajib diisi, {optionalCount(template)}
                          {NBSP}isian boleh kosong
                        </p>
                      ) : (
                        <p className="folder__legend">
                          Semua {template.fields.length}
                          {NBSP}isian wajib diisi
                        </p>
                      )}
                      <ul
                        className="folder__fields"
                        style={{ "--rows": Math.ceil(template.fields.length / 2) } as React.CSSProperties}
                      >
                        {template.fields.map((field) => (
                          <li key={field.key}>
                            {plainLabel(field.label)}
                            {optionalCount(template) === 0 ? null : field.required ? (
                              <span className="req" aria-label="wajib">*</span>
                            ) : (
                              <span className="opt">opsional</span>
                            )}
                          </li>
                        ))}
                      </ul>
                      </div>
                      <Link className="btn btn--primary btn--lg" href={`/builder/${template.id}`}>
                        Buat {template.title}
                      </Link>
                      {needsMeterai(template.id) ? (
                        <p className="folder__note">{meteraiNote}</p>
                      ) : null}
                    </div>
                    <MiniLetter template={template} stampDate={stampDate} />
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="empty">
          <p className="empty__title">Tidak ada blangko yang cocok.</p>
          <p className="empty__text">Coba kata lain seperti kuasa, izin, atau sewa.</p>
        </div>
      )}
    </div>
  );
}
