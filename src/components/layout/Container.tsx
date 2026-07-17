import type { CSSProperties, ReactNode } from "react";

type ContainerElement = "div" | "section" | "header" | "footer" | "nav" | "main";

export interface ContainerProps {
  as?: ContainerElement;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

/** Centered content column: max-width 1320px with the responsive page gutter. */
export function Container({ as: Tag = "div", className, style, children }: ContainerProps) {
  return (
    <Tag
      className={["mx-auto w-full max-w-[1320px] px-[clamp(1rem,4vw,3rem)]", className]
        .filter(Boolean)
        .join(" ")}
      style={style}
    >
      {children}
    </Tag>
  );
}
