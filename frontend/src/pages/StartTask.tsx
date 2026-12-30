import { Card } from "../component/Card";
import { useCallback, useEffect, useMemo, useState } from "react";
import { PipTaskContent } from "../component/PipTaskContent";
import { createPortal } from "react-dom";
import { addMinutes, differenceInSeconds } from "date-fns";
import { CountdownView } from "../component/CountdownView";
import { TimeupView } from "../component/TimeupView";
import { ACTIVE_TASK_KEY, type ActiveTask } from "../utils/localStorage";
import { FINISH, HOME } from "../RoutePath";
import { Navigate, useNavigate } from "react-router";
import type { TASK_MODE } from "../constants/taskMode";
import type { InputReasons } from "../constants/reasonOption";
import { openTaskPiP } from "../utils/pip";
import { loadAuthSession } from "../api/auth";
import { saveTasks } from "../api/tasks";
import type { SAVE_STATUS_TYPE } from "./FinishTask";

export const StartTask = () => {
  // Navigate
  const navigate = useNavigate();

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
  const [pipWindow, setPipWindow] = useState<Window | null>(
    window.documentPictureInPicture?.window ?? null,
  );

  useEffect(() => {
    if (!pipWindow) return;

    const handleClose = () => {
      setPipWindow((crr) => (crr === pipWindow ? null : crr));
    };

    // PiPが閉じられたらstateのPiPウィンドウもnullにして描画を止める
    pipWindow.addEventListener("pagehide", handleClose);

    return () => {
      pipWindow.removeEventListener("pagehide", handleClose);
    };
  }, [pipWindow]);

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
      const openedPipWindow = await openTaskPiP();
      setPipWindow(openedPipWindow);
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

  /** タスク終了ボタン クリックイベントハンドラ */
  const handleOnClickFinished = useCallback(async () => {
    if (!activeTask) return;

    // localStorageにタスク完了時間を保持
    let newActiveTask = {
      ...activeTask,
      finishedAt: new Date().toISOString(),
      finishTime: finishTime.toISOString(),
      records,
    };

    // ログインしていればDBにも保存
    let saveStatus: SAVE_STATUS_TYPE = "local-only";
    const isLogin = await loadAuthSession();
    if (isLogin === true) {
      const result = await saveTasks(newActiveTask);
      if (!result) {
        console.error("タスクの保存に失敗しました");
      }
      saveStatus = result === true ? "saved" : "failed";
    } else if (isLogin === false) {
      // 未ログインの時であれば未保存フラグを立てる
      newActiveTask = {
        ...newActiveTask,
        pendingTransfer: true,
      };
    } else {
      // ログイン状況取得APIに失敗した場合はステータスだけ変更
      saveStatus = "failed";
    }

    // localStorageに保存
    localStorage.setItem(ACTIVE_TASK_KEY, JSON.stringify(newActiveTask));

    // PiPを閉じる
    pipWindow?.close();

    // タスク中には戻れないよう、replaceでタスク完了画面に遷移
    navigate(FINISH, { replace: true, state: saveStatus });
  }, [activeTask, finishTime, pipWindow, records, navigate]);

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
            onClickRecord={handleOnClickRecord}
            onClickFinished={handleOnClickFinished}
          />
        ) : (
          <TimeupView
            task={task ?? ""}
            excessTime={remainingTime}
            recordsCount={records.length}
            onClickExtension={handleOnClickExtensionButton}
            onClickRecord={handleOnClickRecord}
            onClickFinished={handleOnClickFinished}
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
            onClickRecord={handleOnClickRecord}
            onClickFinished={handleOnClickFinished}
          />,
          pipWindow.document.body,
        )}
    </>
  );
};
