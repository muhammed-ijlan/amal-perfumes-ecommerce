import Link from "next/link";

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
  const centered = align === "center";

  return (
    <div
      className={[
        "flex flex-col gap-2.5",
        centered ? "items-center text-center" : "items-start text-left",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {eyebrow ? (
        <span className={inverse ? "eyebrow eyebrow-dark" : "eyebrow"}>{eyebrow}</span>
      ) : null}
      <div
        className={["flex w-full items-baseline gap-6", centered ? "justify-center" : "justify-between"].join(
          " ",
        )}
      >
        <h2 className={["text-2xl", inverse ? "text-text-on-dark" : "text-text-display"].join(" ")}>
          {title}
        </h2>
        {action ? (
          <Link
            href={action.href}
            className={[
              "cursor-pointer whitespace-nowrap border-b border-transparent p-0 font-sans text-xs font-medium tracking-caps uppercase transition-colors duration-[160ms] ease-luxe hover:border-gold-500",
              inverse
                ? "text-text-on-dark-muted hover:text-gold-300"
                : "text-text-muted hover:text-accent-strong",
            ].join(" ")}
          >
            {action.label}
          </Link>
        ) : null}
      </div>
    </div>
  );
}
