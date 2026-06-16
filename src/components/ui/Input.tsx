import type { ChangeEvent } from "react";
import styles from "./Input.module.css";

export interface InputProps {
  label?: string;
  value: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  type?: string;
  name?: string;
  inverse?: boolean;
  required?: boolean;
  multiline?: boolean;
  className?: string;
}

/** Underline-style field with a floating uppercase label (focus colouring in CSS). */
export function Input({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  name,
  inverse = false,
  required = false,
  multiline = false,
  className,
}: InputProps) {
  const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    onChange?.(event.target.value);

  return (
    <label className={[styles.wrap, inverse ? styles.inverse : null, className].filter(Boolean).join(" ")}>
      {label ? (
        <span className={styles.label}>
          {label}
          {required ? " *" : ""}
        </span>
      ) : null}
      {multiline ? (
        <textarea
          className={styles.field}
          rows={4}
          name={name}
          value={value}
          placeholder={placeholder}
          required={required}
          onChange={handleChange}
        />
      ) : (
        <input
          className={styles.field}
          type={type}
          name={name}
          value={value}
          placeholder={placeholder}
          required={required}
          onChange={handleChange}
        />
      )}
    </label>
  );
}
