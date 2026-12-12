import type { TASK_MODE } from "../constants/taskMode";
import { IconButton } from "./IconButton";
import styles from "./PipTaskContent.module.css";

type Props = {
  mode: TASK_MODE;
  task: string;
  remainingTimer?: string;
  onClickExtensionButton: () => void;
};

export const PipTaskContent = ({
  task,
  mode,
  remainingTimer,
  onClickExtensionButton,
}: Props) => {
  const isTimeup = mode === "timeup";
  return (
    <div>
      <div className={`${styles.wrapper} ${isTimeup ? styles.timeup : ""}`}>
        <span className={styles.task} title={task}>
          {task}
        </span>
        {remainingTimer && (
          <span className={styles.remainingTime}>
            {isTimeup ? "+" : ""}
            {remainingTimer}
          </span>
        )}
      </div>
      <div className={styles.buttonWrapper}>
        <IconButton type="flag" buttonStyle={isTimeup ? "outline" : "fill"} />
        <IconButton type="stop" buttonStyle={isTimeup ? "fill" : "outline"} />
        <IconButton
          type="extension"
          buttonStyle="outline"
          onClick={onClickExtensionButton}
        >
          +5分
        </IconButton>
      </div>
    </div>
  );
};
