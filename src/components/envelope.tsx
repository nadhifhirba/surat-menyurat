import type { ReactNode } from "react";
import { PostStamp, Postmark, StateStamp, todayParts, type LetterState } from "./stamp";

type EnvelopeProps = {
  kode: string;
  to: string;
  toField?: string | null;
  city?: string;
  date?: Date;
  state: LetterState;
  children: ReactNode;
};

export default function Envelope({ kode, to, toField, city, date, state, children }: EnvelopeProps) {
  const today = todayParts(date);
  const place = city ?? "";
  const filled = to !== "…";
  return (
    <div className="env">
      <div className="env__flap" aria-hidden="true" />
      <div className="env__face">
        <div className="env__address">
          {toField === null ? null : (
            <>
              <p className="env__label">Kepada</p>
              {filled ? (
                <p className="env__to">{to}</p>
              ) : (
                <>
                  <p className="env__to">
                    <span className="blank blank--long" role="img" aria-label={`${toField ?? "penerima"} belum diisi`} />
                  </p>
                  {toField ? <p className="env__src">Terisi dari {toField}</p> : null}
                </>
              )}
            </>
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
