import { useCallback, useState } from "react";
import { Card } from "../component/Card";
import { Checkbox } from "../component/Checkbox";
import { Input } from "../component/Input";
import styles from "./Home.module.css";
import { Button } from "../component/Button";
import { PipTaskContent } from "../component/PipTaskContent";
import { createPortal } from "react-dom";
import { copyStylesToPip } from "../utils/copyStylesToPip";

export const Home = () => {
  // PiPウィンドウ
  const [pipWindow, setPipWindow] = useState<Window | null>(null);
  // タスク名
  const [task, setTask] = useState("");
  // 予定時間
  const [scheduledTime, setScheduledTime] = useState(0);
  // 小窓に残り時間を表示させるかどうか
  const [showTime, setShowTime] = useState(false);

  /** スタートボタン クリックイベントハンドラ */
  const handleOnClickStartButton = useCallback(async () => {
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

  return (
    <>
      <Card>
        <h1>今から何する？</h1>
        <Input
          label="タスク宣言"
          placeholder="例: Sidekickを試す"
          value={task}
          onChange={(e) => setTask(e.target.value)}
        />
        <Input
          label="予定時間"
          type="number"
          min={1}
          className={styles.scheduled_time_input}
          suffix={
            <div className={styles.suffix}>
              <span>分</span>
              <span className="supplement-text">※開始後に延長可能</span>
            </div>
          }
          value={scheduledTime}
          onChange={(e) => setScheduledTime(Number(e.target.value))}
        />
        <div className={styles.checkbox_wrapper}>
          <Checkbox
            id="show-time"
            label="小窓に残り時間を表示"
            checked={showTime}
            onChange={(e) => setShowTime(e.currentTarget.checked)}
          />
        </div>
        <Button className={styles.button} onClick={handleOnClickStartButton}>
          スタート
        </Button>
        <span className="supplement-text">
          ログインすると記録が保存されます。ゲストの記録は30分で消えます。
        </span>
      </Card>

      {/* PiPウィンドウ表示 */}
      {pipWindow &&
        createPortal(
          <PipTaskContent
            task={task || "task name"}
            scheduledTime={scheduledTime}
          />,
          pipWindow.document.body,
        )}
    </>
  );
};
