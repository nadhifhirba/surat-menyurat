"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { PostStamp, Postmark, todayParts } from "@/components/stamp";
import { templates } from "@/lib/templates";

export default function HomePage() {
  const [query, setQuery] = useState("");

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

  const today = todayParts();
  const [active, setActive] = useState(templates[0].id);
  const shown = templates.find((template) => template.id === active) ?? templates[0];
  const filtering = query.trim().length > 0;

  return (
    <div>
      <section className="hero">
        <div className="hero__text">
          <h1 className="rise">Surat resmi, tinggal diisi.</h1>
          <p className="hero__lede rise">
            Pilih satu dari delapan blangko. Setiap ketikan langsung tampil di surat, lalu ekspor PDF
            atau simpan.
          </p>
          <div className="hero__act rise">
            <Link className="btn btn--primary" href="/builder/surat-kuasa">
              Isi Surat Kuasa
            </Link>
            <Link className="btn btn--quiet" href="/builder/surat-izin">
              Isi Surat Izin
            </Link>
          </div>
          <p className="hero__note rise">Tanpa akun. Data tinggal di peramban ini.</p>
        </div>

        <figure className="front rise" aria-hidden="true">
          <div className="front__address">
            <p className="front__label">Blangko</p>
            <p className="front__title">{shown.title}</p>
            <p className="front__line">
              {shown.kode}, {shown.fields.length} bidang
            </p>
            <p className="front__line">Surabaya</p>
          </div>
          <div className="front__marks">
            <PostStamp kode={shown.kode} date={today.short} />
            <Postmark date={today.long} />
          </div>
        </figure>
      </section>

      <section className="register" id="blangko">
        <div className="register__head">
          <h2>Delapan blangko</h2>
          <div className="register__tools">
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
                placeholder="kuasa, izin, sewa"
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
            <p className="register__count" role="status" aria-live="polite">
              {filtering ? `${filtered.length} dari ${templates.length} blangko` : ""}
            </p>
          </div>
        </div>

        {filtered.length > 0 ? (
          <ul className="register__list">
            {filtered.map((template) => (
              <li className="register__item" key={template.id}>
                <Link
                  href={`/builder/${template.id}`}
                  className="row"
                  data-tone={template.tone}
                  onMouseEnter={() => setActive(template.id)}
                  onFocus={() => setActive(template.id)}
                >
                  <span className="row__stamp" aria-hidden="true">
                    {template.kode}
                  </span>
                  <span className="row__main">
                    <span className="row__title">{template.title}</span>
                    <span className="row__desc">{template.description}</span>
                  </span>
                  <span className="row__rail">
                    <span className="row__fields">{template.fields.length} bidang</span>
                    <span className="row__go">
                      Isi
                      <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
                        <path d="M3 10h13M11 5l5 5-5 5" />
                      </svg>
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="empty">
            <p className="empty__title">Tidak ada blangko yang cocok.</p>
            <p className="empty__text">Coba kata lain seperti kuasa, izin, atau sewa.</p>
            <button type="button" className="btn btn--quiet btn--sm" onClick={() => setQuery("")}>
              Hapus kata kunci
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
