import { Icon } from "./Icon";
import styles from "./QuantityStepper.module.css";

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
    <div className={[styles.stepper, inverse ? styles.inverse : null, className].filter(Boolean).join(" ")}>
      <button
        type="button"
        className={styles.btn}
        disabled={value <= min}
        onClick={() => step(-1)}
        aria-label="Decrease quantity"
      >
        <Icon name="minus" size={14} />
      </button>
      <span className={styles.value}>{value}</span>
      <button
        type="button"
        className={styles.btn}
        disabled={value >= max}
        onClick={() => step(1)}
        aria-label="Increase quantity"
      >
        <Icon name="plus" size={14} />
      </button>
    </div>
  );
}
