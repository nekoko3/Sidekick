import { Card } from "../component/Card";
import { TbWindowMinimize } from "react-icons/tb";
import styles from "./StartTask.module.css";
import { IconButton } from "../component/IconButton";
import { useCallback, useEffect, useMemo, useState } from "react";
import { reasonOptions } from "../constants/reasonOption";
import { Checkbox } from "../component/Checkbox";
import { Button } from "../component/Button";
import { useLocation } from "react-router";
import { PipTaskContent } from "../component/PipTaskContent";
import { createPortal } from "react-dom";
import { copyStylesToPip } from "../utils/copyStylesToPip";
import { addMinutes, differenceInSeconds } from "date-fns";

export const StartTask = () => {
  const location = useLocation();
  const { task, scheduledTime, showTime } = location.state ?? {};

  // 現在時刻
  const [now, setNow] = useState(() => new Date());

  // 1秒ごとに画面更新
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => {
      clearInterval(timer);
    };
  }, []);

  // 終了予定時間
  // 画面遷移直後に計算しておく
  const [finishTime, setFinishTime] = useState(() =>
    addMinutes(now, scheduledTime),
  );

  // 残り時間
  const remainingTime = useMemo(() => {
    const diffSec = Math.max(0, differenceInSeconds(finishTime, now));
    const minutes = String(Math.trunc(diffSec / 60)).padStart(2, "0");
    const seconds = String(diffSec % 60).padStart(2, "0");
    return `${minutes} : ${seconds}`;
  }, [finishTime, now]);

  // PiPウィンドウ
  const [pipWindow, setPipWindow] = useState<Window | null>(null);

  // 延長ボタン クリックイベントハンドラ
  const handleOnClickExtensionButton = useCallback(() => {
    setFinishTime(addMinutes(finishTime, 5));
  }, [finishTime]);

  // 脱線理由ポップオーバー表示
  const [showReasonPopover, setShowReasonPopover] = useState(false);

  /** 小窓を開くリンク クリックイベントハンドラ */
  const handleOnClickLink = useCallback(async () => {
    const pip = window.documentPictureInPicture;
    if (!pip) return;

    try {
      const openedPipWindow = await pip.requestWindow({
        width: 240,
        height: 88,
      });
      copyStylesToPip(openedPipWindow.document);
      setPipWindow(openedPipWindow);

      // PiPウィンドウを閉じる時、自分が開いた最新の小窓であれば閉じる(nullにする)
      openedPipWindow.addEventListener(
        "pagehide",
        () => {
          setPipWindow((current) =>
            current === openedPipWindow ? null : current,
          );
        },
        { once: true },
      );
    } catch (error) {
      console.error("PiPウィンドウを開けませんでした", error);
    }
  }, []);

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
          <span className={styles.taskName}>{task}</span>
          <button className={styles.link} onClick={handleOnClickLink}>
            <TbWindowMinimize />
            小窓を開く
          </button>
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
            onClick={handleOnClickExtensionButton}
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

      {/* PiPウィンドウ表示 */}
      {pipWindow &&
        createPortal(
          <PipTaskContent
            task={task}
            remainingTimer={showTime ? remainingTime : undefined}
            onClickExtensionButton={handleOnClickExtensionButton}
          />,
          pipWindow.document.body,
        )}
    </>
  );
};
