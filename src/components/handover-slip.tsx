"use client";

import type { HandoverStep } from "@/lib/handover";

type HandoverSlipProps = {
  steps: HandoverStep[];
  checked: string[];
  onToggle: (key: string) => void;
};

export default function HandoverSlip({ steps, checked, onToggle }: HandoverSlipProps) {
  const done = steps.filter((step) => checked.includes(step.key)).length;
  const ready = steps.length > 0 && done === steps.length;
  return (
    <section className="slip" aria-labelledby="slip-title" data-ready={ready ? "yes" : "no"}>
      <div className="slip__head">
        <h2 className="slip__title" id="slip-title">
          Sebelum diserahkan
        </h2>
        <p className="slip__count fig" role="status">
          {ready ? "Siap diserahkan" : `${done} dari ${steps.length} beres`}
        </p>
      </div>
      <ol className="slip__list">
        {steps.map((step) => {
          const isDone = checked.includes(step.key);
          return (
            <li key={step.key} className="slip__item" data-done={isDone ? "yes" : "no"}>
              <label className="slip__check">
                <input type="checkbox" checked={isDone} onChange={() => onToggle(step.key)} />
                <span>
                  {step.text}
                  {step.due && !isDone ? (
                    <span className="slip__due fig" data-late={step.due.late ? "yes" : "no"}>
                      {step.due.note}
                    </span>
                  ) : null}
                </span>
              </label>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
