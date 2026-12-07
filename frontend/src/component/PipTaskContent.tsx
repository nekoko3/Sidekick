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
        <span className={styles.task}>{task}</span>
        <span>12:32</span>
      </div>
      <IconButton type="flag" />
      <IconButton type="stop" />
      <IconButton type="extension" />
    </div>
  );
};
