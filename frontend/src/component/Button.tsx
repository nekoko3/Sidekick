import type { ButtonHTMLAttributes } from "react";
import styles from "./Button.module.css";

type Props = ButtonHTMLAttributes<HTMLButtonElement>;

export const Button = ({ children, className, ...buttonProps }: Props) => {
  return (
    <button {...buttonProps} className={`${styles.button} ${className ?? ""}`}>
      {children}
    </button>
  );
};
