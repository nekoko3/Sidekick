import type { ButtonHTMLAttributes } from "react";
import styles from "./Button.module.css";

type Props = {
  buttonStyle?: ButtonStyle;
} & ButtonHTMLAttributes<HTMLButtonElement>;

/** ボタンスタイル種類 */
export type ButtonStyle = "fill" | "outline";

export const Button = ({
  children,
  buttonStyle = "fill",
  className,
  ...buttonProps
}: Props) => {
  return (
    <button
      style={
        buttonStyle === "fill"
          ? {
              backgroundColor: "var(--color-accent)",
              color: "#fff",
              border: "1px solid transparent",
            }
          : {
              backgroundColor: "transparent",
              color: "var(--color-accent)",
              border: `1px solid var(--color-accent)`,
            }
      }
      {...buttonProps}
      className={`${styles.button} ${className ?? ""}`}
    >
      {children}
    </button>
  );
};
