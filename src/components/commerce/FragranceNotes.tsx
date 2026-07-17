import type { FragranceNotes as Notes } from "@/types/catalog";

export interface FragranceNotesProps {
  notes: Notes;
  inverse?: boolean;
  className?: string;
}

/** Fragrance pyramid — Top / Heart / Base note columns divided by hairlines. */
export function FragranceNotes({ notes, inverse = false, className }: FragranceNotesProps) {
  if (!notes || (!notes.top && !notes.heart && !notes.base)) return null;

  const tiers = [
    { label: "Top Notes", items: notes.top ?? [] },
    { label: "Heart Notes", items: notes.heart ?? [] },
    { label: "Base Notes", items: notes.base ?? [] },
  ];

  return (
    <div className={["grid grid-cols-3 max-mobile:grid-cols-1", className].filter(Boolean).join(" ")}>
      {tiers.map((tier) => (
        <div
          key={tier.label}
          className={[
            "flex min-w-0 flex-col gap-2.5 px-6 max-mobile:px-0 max-mobile:py-4",
            "[&+&]:border-l [&+&]:max-mobile:border-l-0 [&+&]:max-mobile:border-t",
            inverse ? "[&+&]:border-line-on-dark" : "[&+&]:border-line",
          ].join(" ")}
        >
          <span className="font-sans text-2xs font-medium tracking-caps uppercase text-text-accent">
            {tier.label}
          </span>
          <span className={["font-display text-lg leading-normal", inverse ? "text-text-on-dark" : "text-text-body"].join(" ")}>
            {tier.items.length ? (
              tier.items.join(" · ")
            ) : (
              <span className={inverse ? "text-text-on-dark-muted" : "text-text-muted"}>—</span>
            )}
          </span>
        </div>
      ))}
    </div>
  );
}
