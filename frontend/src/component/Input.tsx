import type { InputHTMLAttributes } from "react";
import styles from "./Input.module.css";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  suffix?: React.ReactNode;
};

export const Input = ({ label, suffix, className, ...inputProps }: Props) => {
  return (
    <label className={styles.wrapper}>
      <span className={styles.label}>{label}</span>
      <div className={styles.control}>
        <input
          {...inputProps}
          className={`${styles.input} ${className ?? ""}`}
        />
        {suffix}
      </div>
    </label>
  );
};
