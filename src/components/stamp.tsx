export type LetterState = "draft" | "tersimpan" | "diekspor";

export const stateLabel: Record<LetterState, string> = {
  draft: "Draft",
  tersimpan: "Tersimpan",
  diekspor: "Diekspor",
};

export function todayParts(date = new Date()) {
  return {
    short: `${date.getDate()}.${String(date.getMonth() + 1).padStart(2, "0")}`,
    long: date.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }),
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
  return (
    <span className="postmark" aria-hidden="true">
      <span>{city}</span>
      <span className="postmark__rule" />
      <span>{date}</span>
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
