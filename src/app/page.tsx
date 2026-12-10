"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { useEffect, useMemo, useState } from "react";
import { PostStamp, Postmark, todayParts } from "@/components/stamp";
import { templates } from "@/lib/templates";

const NBSP = "\u00a0";

export default function HomePage() {
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState(templates[0].id);
  const [today, setToday] = useState<ReturnType<typeof todayParts> | null>(null);

  useEffect(() => setToday(todayParts()), []);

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
  const activeId = filtered.some((template) => template.id === openId) ? openId : filtered[0]?.id;

  return (
    <div className="home">
      <header className="home__head">
        <h1 className="rise">Surat resmi, tinggal diisi.</h1>
        <p className="home__note rise">
          Pilih satu dari {templates.length}
          {NBSP}blangko. Tanpa akun, data tinggal di peramban{NBSP}ini.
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
        <p className="finder__count fig" role="status" aria-live="polite">
          {filtering ? `${filtered.length} dari${NBSP}${templates.length}${NBSP}blangko` : ""}
        </p>
      </div>

      {filtered.length > 0 ? (
        <ul className="drawer">
          {filtered.map((template, index) => {
            const open = template.id === activeId;
            return (
              <li
                className="folder"
                data-open={open}
                data-tone={template.tone}
                key={template.id}
                style={{ "--shade": index % 8 } as CSSProperties}
              >
                <span className="folder__tab fig" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h2 className="folder__name">
                  <button
                    type="button"
                    className="folder__toggle"
                    aria-expanded={open}
                    aria-controls={`panel-${template.id}`}
                    onClick={() => setOpenId(template.id)}
                  >
                    <span className="folder__title">{template.title}</span>
                    <span className="folder__count fig">
                      {template.fields.length}
                      {NBSP}bidang
                    </span>
                    <span className="folder__chev" aria-hidden="true" />
                  </button>
                </h2>
                {open ? (
                  <div className="folder__panel" id={`panel-${template.id}`}>
                    <div className="folder__lead">
                      <p className="folder__code fig" aria-hidden="true">
                        {template.kode}
                      </p>
                      <p className="folder__desc">{template.description}</p>
                      <p className="folder__fields">
                        {template.fields
                          .slice(0, 4)
                          .map((field) => field.label)
                          .join(", ")}
                        , dan{NBSP}lainnya.
                      </p>
                      <Link className="btn btn--primary btn--lg" href={`/builder/${template.id}`}>
                        Isi {template.title}
                      </Link>
                    </div>
                    <div className="folder__env" aria-hidden="true">
                      <p className="front__label">Blangko</p>
                      <p className="front__title">{template.title}</p>
                      <p className="front__line">Surabaya</p>
                      {today ? (
                        <div className="front__marks">
                          <PostStamp kode={template.kode} date={today.short} />
                          <Postmark date={today.long} />
                        </div>
                      ) : null}
                    </div>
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
          <button type="button" className="btn btn--quiet btn--sm" onClick={() => setQuery("")}>
            Hapus kata kunci
          </button>
        </div>
      )}
    </div>
  );
}
