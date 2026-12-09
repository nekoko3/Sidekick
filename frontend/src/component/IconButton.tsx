import { Button } from "./Button";
import styles from "./IconButton.module.css";
import { BsFlagFill } from "react-icons/bs";
import { BiStop } from "react-icons/bi";
import { CgSandClock } from "react-icons/cg";
import type { ButtonHTMLAttributes } from "react";

/** アイコン定義 */
const iconButtonConfig = {
  flag: {
    Icon: BsFlagFill,
    size: 16,
    color: "var(--color-flag)",
    label: "脱線を記録",
  },
  stop: {
    Icon: BiStop,
    size: 32,
    color: "var(--color-accent)",
    label: "タスクを停止",
  },
  extension: {
    Icon: CgSandClock,
    size: 24,
    color: "var(--color-accent)",
    label: "延長",
  },
};

/** アイコンボタン種類 */
type IconButtonType = keyof typeof iconButtonConfig;

/** ボタンスタイル種類 */
type ButtonStyle = "fill" | "outline";

type Props = {
  type: IconButtonType;
  buttonStyle?: ButtonStyle;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type" | "buttonStyle">;

export const IconButton = ({
  type,
  buttonStyle = "fill",
  className,
  children,
  ...buttonProps
}: Props) => {
  const { Icon, size, color, label } = iconButtonConfig[type];

  return (
    <Button
      className={`${styles.button} ${children ? styles.withText : ""} ${className}`}
      style={
        buttonStyle === "fill"
          ? {
              backgroundColor: color,
              color: "#fff",
              border: "1px solid transparent",
            }
          : {
              backgroundColor: "transparent",
              color: color,
              border: `1px solid ${color}`,
            }
      }
      aria-label={label}
      {...buttonProps}
    >
      <span className={styles.content}>
        <Icon size={size} aria-hidden="true" />
        {children}
      </span>
    </Button>
  );
};
