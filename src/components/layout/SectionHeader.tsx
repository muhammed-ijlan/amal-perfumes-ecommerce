import Link from "next/link";
import styles from "./SectionHeader.module.css";

export interface SectionHeaderAction {
  label: string;
  href: string;
}

export interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  action?: SectionHeaderAction;
  align?: "left" | "center";
  inverse?: boolean;
  className?: string;
}

/** Gold eyebrow, serif title, optional quiet "View All" link. */
export function SectionHeader({
  eyebrow,
  title,
  action,
  align = "center",
  inverse = false,
  className,
}: SectionHeaderProps) {
  return (
    <div
      className={[
        styles.header,
        align === "center" ? styles.center : styles.left,
        inverse ? styles.inverse : null,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {eyebrow ? (
        <span className={inverse ? "eyebrow eyebrow-dark" : "eyebrow"}>{eyebrow}</span>
      ) : null}
      <div className={styles.titleRow}>
        <h2 className={styles.title}>{title}</h2>
        {action ? (
          <Link href={action.href} className={styles.action}>
            {action.label}
          </Link>
        ) : null}
      </div>
    </div>
  );
}
