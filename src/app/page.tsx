"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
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

  const today = new Date().toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <div>
      <section className="hero">
        <div className="hero__text">
          <h1 className="rise">Delapan blangko surat, satu meja tulis.</h1>
          <p className="hero__lede rise">
            Isi bidangnya, pratinjau langsung, lalu ekspor PDF atau simpan ke arsip.
          </p>
          <div className="hero__act rise">
            <a className="btn btn--primary" href="#blangko">
              Pilih blangko
            </a>
            <p className="hero__note">Tanpa akun. Data tinggal di peramban ini.</p>
          </div>
        </div>

        <figure className="envelope rise" aria-hidden="true">
          <svg
            className="envelope__flap"
            viewBox="0 0 400 300"
            preserveAspectRatio="none"
            focusable="false"
          >
            <path d="M0 0 L200 150 L400 0" vectorEffect="non-scaling-stroke" />
          </svg>
          <span className="envelope__stamp">
            <span className="envelope__stamp-num">04.12</span>
            <span className="envelope__stamp-unit">pos</span>
          </span>
          <span className="postmark">
            <span>Surabaya</span>
            <span className="postmark__rule" />
            <span>{today}</span>
          </span>
          <div className="envelope__address">
            <p className="envelope__to">Kepada</p>
            <p className="envelope__line">Bagian Tata Usaha</p>
            <p className="envelope__line">Jl. Merdeka 1</p>
            <p className="envelope__line">Surabaya 60111</p>
          </div>
        </figure>
      </section>

      <section className="register" id="blangko">
        <div className="register__head">
          <h2>Blangko menurut urusan</h2>
          <div className="register__tools">
            <label className="sr-only" htmlFor="cari">
              Cari blangko
            </label>
            <input
              id="cari"
              className="search"
              type="search"
              placeholder="Cari: kuasa, izin, sewa"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              autoComplete="off"
            />
            <p className="register__count" role="status" aria-live="polite">
              {filtered.length} dari {templates.length} blangko
            </p>
          </div>
        </div>

        {filtered.length > 0 ? (
          <ol className="register__list">
            {filtered.map((template) => (
              <li className="register__item" key={template.id}>
                <Link href={`/builder/${template.id}`} className="row">
                  <span className="row__no">
                    {String(templates.indexOf(template) + 1).padStart(2, "0")}
                  </span>
                  <span className="row__main">
                    <span className="row__title">{template.title}</span>
                    <span className="row__desc">{template.description}</span>
                  </span>
                  <span className="row__fields">{template.fields.length} bidang</span>
                  <span className="row__open">Buka</span>
                </Link>
              </li>
            ))}
          </ol>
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
