import { useCallback, useState } from "react";
import { IconButton } from "./IconButton";
import { ReasonPopover } from "./ReasonPopover";
import styles from "./TimeupView.module.css";
import type { InputReasons } from "../constants/reasonOption";

type Props = {
  task: string;
  excessTime: string;
  recordsCount: number;
  onClickExtension: () => void;
  onClickRecord: (form: InputReasons) => void;
  onClickFinished: () => void;
};

export const TimeupView = ({
  task,
  excessTime,
  recordsCount,
  onClickExtension,
  onClickRecord,
  onClickFinished,
}: Props) => {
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
            <ReasonPopover
              onClickCancel={handleOnClickPopoverCancelButton}
              onRecord={onClickRecord}
            />
          )}
        </div>

        <span className={styles.supplement}>
          タスクの脱線に気づいたら押してください。
        </span>
        {recordsCount > 0 && (
          <p className={styles.recordNumber}>記録: {recordsCount}回</p>
        )}
      </div>
      <div className={styles.stopArea}>
        <IconButton
          type="stop"
          className={styles.buttonStop}
          onClick={onClickFinished}
        >
          タスクを終了
        </IconButton>
      </div>
    </>
  );
};
