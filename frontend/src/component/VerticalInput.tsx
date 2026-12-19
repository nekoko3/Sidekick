import type { InputHTMLAttributes, ReactNode } from "react";
import styles from "./VerticalInput.module.css";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: React.ReactNode;
  inputIcon?: ReactNode;
  onClickInputIcon?: () => void;
};

export const VerticalInput = ({
  label,
  inputIcon,
  onClickInputIcon,
  className,
  ...inputProps
}: Props) => {
  return (
    <label>
      <span className={styles.label}>{label}</span>
      <div className={styles.control}>
        <div className={styles.field}>
          <input
            {...inputProps}
            className={`${styles.input} ${className ?? ""}`}
          />
          {inputIcon && (
            <button
              className={styles.inputIcon}
              type="button"
              onClick={onClickInputIcon}
            >
              {inputIcon}
            </button>
          )}
        </div>
      </div>
    </label>
  );
};
