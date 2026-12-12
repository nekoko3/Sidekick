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
import type { InputReasons } from "../constants/reasonOption";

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
    // 5分延長
    const extendedFinishTime = addMinutes(finishTime, 5);

    setFinishTime(extendedFinishTime);
  }, [finishTime]);

  /** 小窓を開くリンク クリックイベントハンドラ */
  const handleOnClickLink = useCallback(async () => {
    const pip = window.documentPictureInPicture;
    if (!pip) return;

    try {
      const openedPipWindow = await pip.requestWindow({
        width: 240,
        height: 88,
        preferInitialWindowPlacement: true, // ユーザー操作に関わらず、必ず指定サイズで開き直す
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

  // 記録済み脱線一覧
  const [records, setRecords] = useState<Array<InputReasons>>(
    activeTask?.records ?? [],
  );

  /** 記録するボタン クリックイベントハンドラ */
  const handleOnClickRecord = useCallback(
    (form: InputReasons) => {
      setRecords([...records, form]);
    },
    [records],
  );

  // 終了予定時間・脱線記録が変わったらlocalStorageに保存する
  useEffect(() => {
    if (!activeTask) return;

    localStorage.setItem(
      ACTIVE_TASK_KEY,
      JSON.stringify({
        ...activeTask,
        finishTime: finishTime.toISOString(),
        records,
      }),
    );
  }, [activeTask, finishTime, records]);

  // localStorateから値を取得できなければHOMEに戻す
  if (!activeTask) return <Navigate to={HOME} replace />;

  return (
    <>
      <Card>
        {mode === "countdown" ? (
          <CountdownView
            task={task ?? ""}
            remainingTime={remainingTime}
            recordsCount={records.length}
            onClickLink={handleOnClickLink}
            onClickExtension={handleOnClickExtensionButton}
            onRecord={handleOnClickRecord}
          />
        ) : (
          <TimeupView
            task={task ?? ""}
            excessTime={remainingTime}
            recordsCount={records.length}
            onClickExtension={handleOnClickExtensionButton}
            onRecord={handleOnClickRecord}
          />
        )}
      </Card>

      {/* PiPウィンドウ表示 */}
      {pipWindow &&
        createPortal(
          <PipTaskContent
            pipWindow={pipWindow}
            task={task ?? ""}
            mode={mode}
            remainingTimer={showTime ? remainingTime : undefined}
            onClickExtensionButton={handleOnClickExtensionButton}
            onRecord={handleOnClickRecord}
          />,
          pipWindow.document.body,
        )}
    </>
  );
};
