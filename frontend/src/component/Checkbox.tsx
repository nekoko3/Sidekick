import type { InputHTMLAttributes } from "react";
import styles from "./Checkbox.module.css";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  id: string;
  label: string;
};

export const Checkbox = ({ id, label, className, ...inputProps }: Props) => {
  return (
    <div className={styles.wrapper}>
      <input
        type="checkbox"
        id={id}
        name={id}
        {...inputProps}
        className={`${styles.checkbox} ${className ?? ""}`}
      />
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
    </div>
  );
};
