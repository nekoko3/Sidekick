import { Card } from "../component/Card";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router";
import { PipTaskContent } from "../component/PipTaskContent";
import { createPortal } from "react-dom";
import { copyStylesToPip } from "../utils/copyStylesToPip";
import { addMinutes, differenceInSeconds } from "date-fns";
import { CountdownView } from "../component/CountdownView";
import { TimeupView } from "../component/TimeupView";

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
  const { mode, remainingTime } = useMemo(() => {
    const diffSec = differenceInSeconds(finishTime, now);
    const mode = diffSec <= 0 ? "timeup" : "countdown";

    const totalSec = Math.abs(diffSec);
    const minutes = String(Math.trunc(totalSec / 60)).padStart(2, "0");
    const seconds = String(totalSec % 60).padStart(2, "0");
    return { mode, remainingTime: `${minutes} : ${seconds}` };
  }, [finishTime, now]);

  // PiPウィンドウ
  const [pipWindow, setPipWindow] = useState<Window | null>(null);

  // 延長ボタン クリックイベントハンドラ
  const handleOnClickExtensionButton = useCallback(() => {
    setFinishTime(addMinutes(finishTime, 5));
  }, [finishTime]);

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

  return (
    <>
      <Card>
        {mode === "countdown" ? (
          <CountdownView
            task={task}
            remainingTime={remainingTime}
            onClickLink={handleOnClickLink}
            onClickExtension={handleOnClickExtensionButton}
          />
        ) : (
          <TimeupView
            task={task}
            excessTime={remainingTime}
            onClickExtension={handleOnClickExtensionButton}
          />
        )}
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
