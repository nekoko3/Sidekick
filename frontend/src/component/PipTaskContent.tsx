import { IconButton } from "./IconButton";
import styles from "./PipTaskContent.module.css";

type Props = {
  task: string;
  remainingTimer?: string;
};

export const PipTaskContent = ({ task, remainingTimer }: Props) => {
  return (
    <div className={styles.container}>
      <div className={styles.wrapper}>
        <span className={styles.task} title={task}>
          {task}
        </span>
        {remainingTimer && (
          <span className={styles.remainingTime}>{remainingTimer}</span>
        )}
      </div>
      <div className={styles.buttonWrapper}>
        <IconButton type="flag" />
        <IconButton type="stop" buttonStyle="outline" />
        <IconButton type="extension" buttonStyle="outline">
          +5分
        </IconButton>
      </div>
    </div>
  );
};
