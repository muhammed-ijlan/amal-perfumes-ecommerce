import { Icon } from "./Icon";

export interface QuantityStepperProps {
  value?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  inverse?: boolean;
  className?: string;
}

/** Hairline-boxed minus / count / plus stepper. */
export function QuantityStepper({
  value = 1,
  onChange,
  min = 1,
  max = 99,
  inverse = false,
  className,
}: QuantityStepperProps) {
  const step = (delta: number) => onChange?.(Math.min(max, Math.max(min, value + delta)));

  return (
    <div
      className={[
        "inline-flex items-center rounded-sm border",
        inverse ? "border-line-on-dark" : "border-line-strong",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <button
        type="button"
        className={[
          "grid h-11 w-11 place-items-center border-0 bg-transparent cursor-pointer transition-opacity duration-[160ms] ease-luxe disabled:cursor-not-allowed disabled:opacity-30",
          inverse ? "text-text-on-dark" : "text-text-body",
        ].join(" ")}
        disabled={value <= min}
        onClick={() => step(-1)}
        aria-label="Decrease quantity"
      >
        <Icon name="minus" size={14} />
      </button>
      <span
        className={[
          "min-w-9 text-center font-sans text-base [font-variant-numeric:tabular-nums]",
          inverse ? "text-text-on-dark" : "text-text-body",
        ].join(" ")}
      >
        {value}
      </span>
      <button
        type="button"
        className={[
          "grid h-11 w-11 place-items-center border-0 bg-transparent cursor-pointer transition-opacity duration-[160ms] ease-luxe disabled:cursor-not-allowed disabled:opacity-30",
          inverse ? "text-text-on-dark" : "text-text-body",
        ].join(" ")}
        disabled={value >= max}
        onClick={() => step(1)}
        aria-label="Increase quantity"
      >
        <Icon name="plus" size={14} />
      </button>
    </div>
  );
}
