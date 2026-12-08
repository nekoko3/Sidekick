import { IconButton } from "./IconButton";
import styles from "./PipTaskContent.module.css";

type Props = {
  task: string;
  scheduledTime: number;
};

export const PipTaskContent = ({ task }: Props) => {
  return (
    <div className={styles.container}>
      <div className={styles.wrapper}>
        <span className={styles.task} title={task}>
          {task}
        </span>
        <span className={styles.remainingTime}>12:32</span>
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
