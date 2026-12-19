import type { InputHTMLAttributes } from "react";
import styles from "./Input.module.css";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  suffix?: React.ReactNode;
  errorMessage?: string;
};

export const Input = ({
  label,
  suffix,
  className,
  errorMessage,
  ...inputProps
}: Props) => {
  return (
    <label className={styles.wrapper}>
      <span className={styles.label}>{label}</span>
      <div className={styles.control}>
        <input
          {...inputProps}
          className={`${styles.input} ${errorMessage ? styles.error : ""} ${className ?? ""}`}
        />
        {suffix}
      </div>
      {errorMessage && (
        <span className={`error-text ${styles.errorMessage}`}>
          {errorMessage}
        </span>
      )}
    </label>
  );
};
