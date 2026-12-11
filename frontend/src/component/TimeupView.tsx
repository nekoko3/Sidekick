import { useCallback, useState } from "react";
import { IconButton } from "./IconButton";
import { ReasonPopover } from "./ReasonPopover";
import styles from "./TimeupView.module.css";

type Props = {
  task: string;
  excessTime: string;
  onClickExtension: () => void;
};

export const TimeupView = ({ task, excessTime, onClickExtension }: Props) => {
  // 脱線理由ポップオーバー表示
  const [showReasonPopover, setShowReasonPopover] = useState(false);

  /** 脱線記録ボタン クリックイベントハンドラ */
  const handleOnClickFlagButton = useCallback(() => {
    setShowReasonPopover(!showReasonPopover);
  }, [showReasonPopover]);

  /** 脱線理由ポップオーバー キャンセルボタン クリックイベントハンドラ */
  const handleOnClickPopoverCancelButton = useCallback(() => {
    setShowReasonPopover(false);
  }, []);

  return (
    <>
      <h1 className={styles.title}>時間になりました</h1>
      <div className={styles.row}>
        <span className={styles.label}>タスク名</span>
        <span className={styles.taskName}>{task}</span>
      </div>
      <div className={styles.row}>
        <span className={styles.label}>超過時間</span>
        <span className={styles.time}>+{excessTime}</span>
        <IconButton
          type="extension"
          buttonStyle="outline"
          className={styles.buttonExtension}
          onClick={onClickExtension}
        >
          +5分延長
        </IconButton>
      </div>
      <div className={styles.row}>
        <span className={styles.label}>脱線記録</span>
        <div className={styles.flagArea}>
          <IconButton
            type="flag"
            buttonStyle="outline"
            className={styles.buttonFlag}
            onClick={handleOnClickFlagButton}
          >
            脱線記録
          </IconButton>
          {showReasonPopover && (
            <ReasonPopover onClickCancel={handleOnClickPopoverCancelButton} />
          )}
        </div>

        <span className={styles.supplement}>
          タスクの脱線に気づいたら押してください。
        </span>
        <p className={styles.recordNumber}>記録: 2回</p>
      </div>
      <div className={styles.stopArea}>
        <IconButton type="stop" className={styles.buttonStop}>
          タスクを終了
        </IconButton>
      </div>
    </>
  );
};
