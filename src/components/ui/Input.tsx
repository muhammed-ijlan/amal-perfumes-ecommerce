import type { ChangeEvent } from "react";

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

/** Underline-style field with a floating uppercase label (focus colouring via `focus-within`). */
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

  const fieldClasses = [
    "w-full resize-y rounded-none border-0 border-b bg-transparent px-0 py-2.5 font-sans text-base outline-none transition-colors duration-[160ms] ease-luxe focus:border-b-gold-500",
    inverse
      ? "border-b-line-on-dark text-text-on-dark placeholder:text-text-faint"
      : "border-b-line-strong text-text-body placeholder:text-text-faint",
  ].join(" ");

  return (
    <label className={["group block w-full", className].filter(Boolean).join(" ")}>
      {label ? (
        <span
          className={[
            "mb-0.5 block font-sans text-2xs font-medium tracking-caps uppercase transition-colors duration-[160ms] ease-luxe group-focus-within:text-text-accent",
            inverse ? "text-text-on-dark-muted" : "text-text-muted",
          ].join(" ")}
        >
          {label}
          {required ? " *" : ""}
        </span>
      ) : null}
      {multiline ? (
        <textarea
          className={fieldClasses}
          rows={4}
          name={name}
          value={value}
          placeholder={placeholder}
          required={required}
          onChange={handleChange}
        />
      ) : (
        <input
          className={fieldClasses}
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
