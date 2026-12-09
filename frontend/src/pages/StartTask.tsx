import { Card } from "../component/Card";
import { TbWindowMinimize } from "react-icons/tb";
import styles from "./StartTask.module.css";
import { IconButton } from "../component/IconButton";
import { useCallback, useState } from "react";
import { reasonOptions } from "../constants/reasonOption";
import { Checkbox } from "../component/Checkbox";
import { Button } from "../component/Button";

export const StartTask = () => {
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
      <Card>
        <h1>今、このタスクに取り組んでいます。</h1>
        <div className={styles.row}>
          <span className={styles.label}>タスク名</span>
          <span className={styles.taskName}>task name</span>
          <button className={styles.link}>
            <TbWindowMinimize />
            小窓を開く
          </button>
        </div>
        <div className={styles.row}>
          <span className={styles.label}>予定時間</span>
          <div>
            <span className={styles.label}>残り</span>
            <span className={styles.time}>12:31</span>
          </div>
          <IconButton
            type="extension"
            buttonStyle="outline"
            className={styles.buttonExtension}
          >
            +5分延長
          </IconButton>
          <IconButton
            type="stop"
            buttonStyle="outline"
            className={styles.buttonStop}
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
              <div className={styles.reasonPopover}>
                <p>何で脱線した？</p>
                <div className={styles.reasonOptions}>
                  {reasonOptions.map(({ value, label }) => (
                    <Checkbox
                      key={value}
                      id={value}
                      label={label}
                      value={value}
                    />
                  ))}
                  <input type="text" className={styles.reasonInput} />
                </div>

                <div className={styles.buttonWrapper}>
                  <button
                    className={styles.cancelButton}
                    onClick={handleOnClickPopoverCancelButton}
                  >
                    キャンセル
                  </button>
                  <Button className={styles.recordButton}>記録する</Button>
                </div>
              </div>
            )}
          </div>

          <span className={styles.supplement}>
            タスクの脱線に気づいたら押してください。
          </span>
          <p className={styles.recordNumber}>記録: 2回</p>
        </div>
      </Card>
    </>
  );
};
