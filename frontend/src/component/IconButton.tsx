import { Button } from "./Button";
import styles from "./IconButton.module.css";
import { BsFlagFill } from "react-icons/bs";
import { BiStop } from "react-icons/bi";
import { CgSandClock } from "react-icons/cg";

/** アイコン定義 */
const iconButtonConfig = {
  flag: {
    Icon: BsFlagFill,
    color: "var(--color-flag)",
    label: "脱線を記録",
  },
  stop: {
    Icon: BiStop,
    color: "var(--color-accent)",
    label: "タスクを停止",
  },
  extension: {
    Icon: CgSandClock,
    color: "var(--color-accent)",
    label: "延長",
  },
};

/** アイコンボタン種類 */
type IconButtonType = keyof typeof iconButtonConfig;

type Props = {
  type: IconButtonType;
};

export const IconButton = ({ type }: Props) => {
  const { Icon, color, label } = iconButtonConfig[type];

  return (
    <Button
      className={styles.button}
      style={{ backgroundColor: color }}
      aria-label={label}
    >
      <Icon aria-hidden="true" />
    </Button>
  );
};
