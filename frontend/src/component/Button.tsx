import type { ButtonHTMLAttributes } from "react";
import styles from "./Button.module.css";

type Props = ButtonHTMLAttributes<HTMLButtonElement>;

export const Button = ({ children, className, ...buttonPops }: Props) => {
  return (
    <button {...buttonPops} className={`${styles.button} ${className ?? ""}`}>
      {children}
    </button>
  );
};
