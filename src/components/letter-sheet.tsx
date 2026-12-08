import type { TemplateDefinition } from "@/lib/templates";
import type { LetterModel } from "@/lib/letter";
import { cleanText } from "@/lib/letter";

type LetterSheetProps = {
  template: TemplateDefinition | null;
  model: LetterModel;
  fields: Record<string, string>;
  titleAs?: "h1" | "h2";
};

function Filled({ value }: { value: string }) {
  if (value !== "…") return <>{value}</>;
  return <span className="sheet__fill">{value}</span>;
}

export default function LetterSheet({
  template,
  model,
  fields,
  titleAs = "h2",
}: LetterSheetProps) {
  const Title = titleAs;
  const address =
    cleanText(fields.alamat) ||
    cleanText(fields.alamat_pemberi_kuasa) ||
    cleanText(fields.alamat_pemilik) ||
    "…";
  const attachment = cleanText(fields.lampiran) || "…";
  const stampNumber = model.letterNumber.split("/")[0] || "001";

  return (
    <article className="sheet">
      <header className="sheet__head">
        <p className="sheet__no">
          <span className="sheet__no-label">Nomor</span>
          {model.letterNumber}
        </p>
        <span className="sheet__stamp" aria-hidden="true">
          <span className="sheet__stamp-num">{stampNumber}</span>
          <span className="sheet__stamp-unit">pos</span>
        </span>
      </header>

      <Title className="sheet__title">{template?.title ?? "Surat"}</Title>
      {template ? <p className="sheet__sub">{template.description}</p> : null}

      <hr className="sheet__rule" />

      <dl className="sheet__meta">
        <div>
          <dt>Lampiran</dt>
          <dd>
            <Filled value={attachment} />
          </dd>
        </div>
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
          <p key={index}>{paragraph}</p>
        ))}
      </div>

      {model.details.length > 0 ? (
        <dl className="sheet__details">
          {model.details.map((item, index) => (
            <div key={`${item.label}-${index}`}>
              <dt>{item.label}</dt>
              <dd>
                <Filled value={item.value} />
              </dd>
            </div>
          ))}
        </dl>
      ) : null}

      {model.bullets.length > 0 ? (
        <ul className="sheet__list">
          {model.bullets.map((bullet, index) => (
            <li key={index}>{bullet}</li>
          ))}
        </ul>
      ) : null}

      <div className="sheet__body">
        <p>{model.closing}</p>
      </div>

      <div className="sheet__sign">
        <div className="sheet__sign-block">
          <p>{model.dateLine}</p>
          <div className="sheet__space" />
          <p className="sheet__name">{model.signatureName}</p>
          <p className="sheet__role">{model.signatureRole}</p>
        </div>
      </div>
    </article>
  );
}
