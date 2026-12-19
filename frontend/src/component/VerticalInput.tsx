import type { InputHTMLAttributes, ReactNode } from "react";
import styles from "./VerticalInput.module.css";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: React.ReactNode;
  inputIcon?: ReactNode;
  errorMessage?: string;
  onClickInputIcon?: () => void;
};

export const VerticalInput = ({
  label,
  inputIcon,
  className,
  errorMessage,
  onClickInputIcon,
  ...inputProps
}: Props) => {
  return (
    <label>
      <span className={styles.label}>{label}</span>
      <div className={styles.control}>
        <div className={`${styles.field} ${errorMessage ? styles.error : ""}`}>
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
      {errorMessage && (
        <span className={`error-text ${styles.errorMessage}`}>
          {errorMessage}
        </span>
      )}
    </label>
  );
};
