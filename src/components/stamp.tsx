import { WIB, wibParts } from "@/lib/time";

export type LetterState = "draft" | "tersimpan" | "diekspor";

export const stateLabel: Record<LetterState, string> = {
  draft: "Draf",
  tersimpan: "Tersimpan",
  diekspor: "Sudah diekspor",
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

export function todayParts(date = new Date()) {
  const { day, month } = wibParts(date);
  return {
    short: `${day} ${MONTHS[month - 1]}`,
    long: date.toLocaleDateString("id-ID", {
      timeZone: WIB,
      day: "numeric",
      month: "short",
      year: "numeric",
    }),
  };
}

export function PostStamp({ kode, date }: { kode: string; date: string }) {
  return (
    <span className="pstamp" aria-hidden="true">
      <span className="pstamp__kode">{kode}</span>
      <span className="pstamp__date">{date}</span>
    </span>
  );
}

export function Postmark({ date, city = "Surabaya" }: { date: string; city?: string }) {
  const cut = date.lastIndexOf(" ");
  const year = /^\d{4}$/.test(date.slice(cut + 1)) ? date.slice(cut + 1) : "";
  const dayMonth = year ? date.slice(0, cut) : date;
  return (
    <span className="postmark" aria-hidden="true">
      <span className="postmark__line">{city}</span>
      <span className="postmark__rule" />
      <span className="postmark__line">{dayMonth}</span>
      {year ? <span className="postmark__line">{year}</span> : null}
    </span>
  );
}

export function StateStamp({ state }: { state: LetterState }) {
  return (
    <span className="state" data-state={state} key={state}>
      {stateLabel[state]}
    </span>
  );
}
