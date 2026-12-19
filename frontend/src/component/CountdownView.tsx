import { TbWindowMinimize } from "react-icons/tb";
import { IconButton } from "./IconButton";
import styles from "./CountdownView.module.css";
import { useCallback, useMemo, useState } from "react";
import { ReasonPopover } from "./ReasonPopover";
import type { InputReasons } from "../constants/reasonOption";
import { checkSupportPiP } from "../utils/pip";

type Props = {
  task: string;
  remainingTime: string;
  recordsCount: number;
  onClickLink: () => void;
  onClickExtension: () => void;
  onClickRecord: (form: InputReasons) => void;
  onClickFinished: () => void;
};
export const CountdownView = ({
  task,
  remainingTime,
  recordsCount,
  onClickLink,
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

  /** ブラウザの小窓サポート状況 */
  const supportPiP = useMemo(() => checkSupportPiP(), []);

  return (
    <>
      <h1>今、このタスクに取り組んでいます。</h1>
      <div className={styles.row}>
        <span className={styles.label}>タスク名</span>
        <span className={styles.taskName}>{task}</span>
        {supportPiP ? (
          <button className={styles.link} onClick={onClickLink}>
            <TbWindowMinimize />
            小窓を開く
          </button>
        ) : (
          <span className={`error-text ${styles.notSupport}`}>
            このブラウザーでは小窓を開けません。
          </span>
        )}
      </div>
      <div className={styles.row}>
        <span className={styles.label}>予定時間</span>
        <div>
          <span className={styles.label}>残り</span>
          <span className={styles.time}>{remainingTime}</span>
        </div>
        <IconButton
          type="extension"
          buttonStyle="outline"
          className={styles.buttonExtension}
          onClick={onClickExtension}
        >
          +5分延長
        </IconButton>
        <IconButton
          type="stop"
          buttonStyle="outline"
          className={styles.buttonStop}
          onClick={onClickFinished}
        >
          タスクを終了
        </IconButton>
      </div>
      <div className={styles.row}>
        <span className={styles.label}>脱線記録</span>

        <div className={styles.flagArea}>
          <IconButton
            type="flag"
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
    </>
  );
};
