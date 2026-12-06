import type { InputHTMLAttributes } from "react";
import styles from "./Input.module.css";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
};

export const Input = ({ label, className, ...inputProps }: Props) => {
  return (
    <label className={styles.wrapper}>
      <span className={styles.label}>{label}</span>
      <input {...inputProps} className={`${styles.input} ${className ?? ""}`} />
    </label>
  );
};
