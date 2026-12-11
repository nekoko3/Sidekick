import { reasonOptions } from "../constants/reasonOption";
import { Button } from "./Button";
import { Checkbox } from "./Checkbox";
import styles from "./ReasonPopover.module.css";

type Props = {
  onClickCancel: () => void;
};

export const ReasonPopover = ({ onClickCancel }: Props) => {
  return (
    <div className={styles.reasonPopover}>
      <p>何で脱線した？</p>
      <div className={styles.reasonOptions}>
        {reasonOptions.map(({ value, label }) => (
          <Checkbox key={value} id={value} label={label} value={value} />
        ))}
        <input type="text" className={styles.reasonInput} />
      </div>

      <div className={styles.buttonWrapper}>
        <button className={styles.cancelButton} onClick={onClickCancel}>
          キャンセル
        </button>
        <Button className={styles.recordButton}>記録する</Button>
      </div>
    </div>
  );
};
