import type { FragranceNotes as Notes } from "@/types/catalog";
import styles from "./FragranceNotes.module.css";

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
    <div className={[styles.notes, inverse ? styles.inverse : null, className].filter(Boolean).join(" ")}>
      {tiers.map((tier) => (
        <div key={tier.label} className={styles.tier}>
          <span className={styles.label}>{tier.label}</span>
          <span className={styles.items}>
            {tier.items.length ? tier.items.join(" · ") : <span className={styles.empty}>—</span>}
          </span>
        </div>
      ))}
    </div>
  );
}
