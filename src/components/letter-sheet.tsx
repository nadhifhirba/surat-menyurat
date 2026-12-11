import { Fragment } from "react";
import type { TemplateDefinition } from "@/lib/templates";
import type { LetterModel } from "@/lib/letter";
import { cleanText } from "@/lib/letter";
import { needsMeterai } from "@/lib/templates";

type LetterSheetProps = {
  template: TemplateDefinition | null;
  model: LetterModel;
  fields: Record<string, string>;
  titleAs?: "h1" | "h2";
  hideEmpty?: boolean;
};

function Filled({ value }: { value: string }) {
  const parts = value.split("…");
  return (
    <>
      {parts.map((part, index) => (
        <Fragment key={index}>
          {index > 0 ? <span className="blank" role="img" aria-label="belum diisi" /> : null}
          {part}
        </Fragment>
      ))}
    </>
  );
}

export default function LetterSheet({
  template,
  model,
  fields,
  titleAs = "h2",
  hideEmpty = false,
}: LetterSheetProps) {
  const Title = titleAs;
  const address =
    cleanText(fields.alamat) ||
    cleanText(fields.alamat_pemberi_kuasa) ||
    cleanText(fields.alamat_pemilik) ||
    "…";
  const attachment = cleanText(fields.lampiran) || "…";
  const hasAttachmentField = template?.fields.some((field) => field.key === "lampiran") ?? false;
  const showAttachment = attachment !== "…" || (!hideEmpty && hasAttachmentField);

  return (
    <article className="sheet">
      <header className="sheet__head">
        <p className="sheet__no">
          <span className="sheet__no-label">Nomor</span>
          {model.letterNumber}
        </p>
      </header>

      <Title className="sheet__title">{template?.title ?? "Surat"}</Title>

      <hr className="sheet__rule" />

      <dl className="sheet__meta">
        {showAttachment ? (
          <div>
            <dt>Lampiran</dt>
            <dd>
              <Filled value={attachment} />
            </dd>
          </div>
        ) : null}
        <div>
          <dt>Perihal</dt>
          <dd>
            <Filled value={model.subject} />
          </dd>
        </div>
        <div>
          <dt>Tempat, tanggal</dt>
          <dd>
            <Filled value={model.dateLine} />
          </dd>
        </div>
        <div className="sheet__meta-wide">
          <dt>Alamat</dt>
          <dd>
            <Filled value={address} />
          </dd>
        </div>
      </dl>

      <div className="sheet__body">
        {model.paragraphs.map((paragraph, index) => (
          <p key={index}>
            <Filled value={paragraph} />
          </p>
        ))}
      </div>

      {model.details.length > 0 ? (
        <dl className="sheet__details">
          {model.details.map((item, index) => (
            <div key={index}>
              <dt>{item.label}</dt>
              <dd>
                <Filled value={item.value} />
              </dd>
            </div>
          ))}
        </dl>
      ) : null}

      {model.bullets.length > 1 ? (
        <ul className="sheet__list">
          {model.bullets.map((bullet, index) => (
            <li key={index}>
              <Filled value={bullet} />
            </li>
          ))}
        </ul>
      ) : null}

      <div className="sheet__body">
        <p>{model.closing}</p>
      </div>

      <div className="sheet__sign" data-pair={model.cosign ? "yes" : undefined}>
        {model.cosign ? (
          <div className="sheet__sign-block">
            <p>Menyetujui,</p>
            <div className="sheet__space" />
            <p className="sheet__name">
              <Filled value={model.cosign.name} />
            </p>
            <p className="sheet__role">{model.cosign.role}</p>
          </div>
        ) : null}
        <div className="sheet__sign-block">
          <p>
            <Filled value={model.dateLine} />
          </p>
          <div className="sheet__space">
            {template && needsMeterai(template.id) ? (
              <span className="meterai" aria-label="Tempat meterai 10.000">
                Meterai
                <br />
                10.000
              </span>
            ) : null}
          </div>
          <p className="sheet__name">
            <Filled value={model.signatureName} />
          </p>
          <p className="sheet__role">
            <Filled value={model.signatureRole} />
          </p>
        </div>
      </div>
    </article>
  );
}
