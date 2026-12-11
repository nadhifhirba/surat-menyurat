import type { ReactNode } from "react";
import { PostStamp, Postmark, StateStamp, todayParts, type LetterState } from "./stamp";

type EnvelopeProps = {
  kode: string;
  to: string;
  city?: string;
  date?: Date;
  state: LetterState;
  children: ReactNode;
};

export default function Envelope({ kode, to, city, date, state, children }: EnvelopeProps) {
  const today = todayParts(date);
  const place = city ?? "";
  const filled = to !== "…";
  return (
    <div className="env">
      <div className="env__flap" aria-hidden="true" />
      <div className="env__face">
        <div className="env__address">
          <p className="env__label">Kepada</p>
          {filled ? (
            <p className="env__to">{to}</p>
          ) : (
            <p className="env__to">
              <span className="blank blank--long" role="img" aria-label="penerima belum diisi" />
            </p>
          )}
          {place ? <p className="env__city">{place}</p> : null}
        </div>
        <div className="env__marks">
          <PostStamp kode={kode} date={today.short} />
          <Postmark date={today.long} city={place || "Amplop"} />
        </div>
        <StateStamp state={state} />
      </div>
      <div className="env__slot" aria-hidden="true" />
      <div className="env__letter">{children}</div>
    </div>
  );
}
