import { Card } from "../component/Card";
import { useCallback, useEffect, useMemo, useState } from "react";
import { PipTaskContent } from "../component/PipTaskContent";
import { createPortal } from "react-dom";
import { copyStylesToPip } from "../utils/copyStylesToPip";
import { addMinutes, differenceInSeconds } from "date-fns";
import { CountdownView } from "../component/CountdownView";
import { TimeupView } from "../component/TimeupView";
import { ACTIVE_TASK_KEY, type ActiveTask } from "../utils/localStorate";
import { HOME } from "../RoutePath";
import { Navigate } from "react-router";
import type { TASK_MODE } from "../constants/taskMode";

export const StartTask = () => {
  // HOMEからの遷移前に保存したlocalStorageから情報取得
  const [activeTask] = useState<ActiveTask | null>(() => {
    try {
      const saved = localStorage.getItem(ACTIVE_TASK_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const { task, showTime } = activeTask ?? {};

  // 終了予定時間
  const [finishTime, setFinishTime] = useState(() =>
    activeTask ? new Date(activeTask.finishTime) : new Date(),
  );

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

  // 残り時間
  const { mode, remainingTime } = useMemo(() => {
    const diffSec = differenceInSeconds(finishTime, now);
    const mode: TASK_MODE = diffSec <= 0 ? "timeup" : "countdown";

    const totalSec = Math.abs(diffSec);
    const minutes = String(Math.trunc(totalSec / 60)).padStart(2, "0");
    const seconds = String(totalSec % 60).padStart(2, "0");
    return { mode, remainingTime: `${minutes} : ${seconds}` };
  }, [finishTime, now]);

  // PiPウィンドウ
  const [pipWindow, setPipWindow] = useState<Window | null>(null);

  // 延長ボタン クリックイベントハンドラ
  const handleOnClickExtensionButton = useCallback(() => {
    if (!activeTask) return;

    // 5分延長
    const extendedFinishTime = addMinutes(finishTime, 5);

    // localStorageにも保持
    localStorage.setItem(
      ACTIVE_TASK_KEY,
      JSON.stringify({
        ...activeTask,
        finishTime: extendedFinishTime.toISOString(),
      }),
    );
    setFinishTime(extendedFinishTime);
  }, [activeTask, finishTime]);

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

  // localStorateから値を取得できなければHOMEに戻す
  if (!activeTask) return <Navigate to={HOME} replace />;

  return (
    <>
      <Card>
        {mode === "countdown" ? (
          <CountdownView
            task={task ?? ""}
            remainingTime={remainingTime}
            onClickLink={handleOnClickLink}
            onClickExtension={handleOnClickExtensionButton}
          />
        ) : (
          <TimeupView
            task={task ?? ""}
            excessTime={remainingTime}
            onClickExtension={handleOnClickExtensionButton}
          />
        )}
      </Card>

      {/* PiPウィンドウ表示 */}
      {pipWindow &&
        createPortal(
          <PipTaskContent
            task={task ?? ""}
            mode={mode}
            remainingTimer={showTime ? remainingTime : undefined}
            onClickExtensionButton={handleOnClickExtensionButton}
          />,
          pipWindow.document.body,
        )}
    </>
  );
};
