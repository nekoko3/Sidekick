import { useCallback, useMemo, useRef, useState } from "react";
import type { TASK_MODE } from "../constants/taskMode";
import { IconButton } from "./IconButton";
import styles from "./PipTaskContent.module.css";
import { PiPReasonForm } from "./PiPReasonForm";
import type { InputReasons } from "../constants/reasonOption";

type Props = {
  pipWindow: Window;
  mode: TASK_MODE;
  task: string;
  remainingTimer?: string;
  onClickExtensionButton: () => void;
  onClickRecord: (form: InputReasons) => void;
  onClickFinished: () => void;
};

export const PipTaskContent = ({
  pipWindow,
  mode,
  task,
  remainingTimer,
  onClickExtensionButton,
  onClickRecord,
  onClickFinished,
}: Props) => {
  const isTimeup = useMemo(() => mode === "timeup", [mode]);

  // 脱線理由レイアウト表示状態
  const [showReason, setShowReason] = useState(false);

  // フォームを開く前のWindowサイズ
  const normalSize = useRef({ width: 0, height: 0 });

  /** 脱線理由ボタン クリックイベントハンドラ */
  const handleOnClickFlagButton = useCallback(() => {
    // タスク開始レイアウトのウィンドウサイズを保持
    normalSize.current = {
      width: pipWindow.outerWidth,
      height: pipWindow.outerHeight,
    };

    // 脱線理由レイアウト用にウィンドウサイズを拡張してレイアウト表示
    pipWindow.resizeTo(320, 320);
    setShowReason(!showReason);
  }, [pipWindow, showReason]);

  /** 脱線理由 キャンセルボタン イベントハンドラ */
  const handleOnCancelByReasonForm = useCallback(() => {
    // Windowサイズを戻してタスク再開
    const { width, height } = normalSize.current;
    pipWindow.resizeTo(width, height);

    setShowReason(false);
  }, [pipWindow]);

  return showReason ? (
    <PiPReasonForm
      onClickCancel={handleOnCancelByReasonForm}
      onRecord={onClickRecord}
    />
  ) : (
    <div>
      <div className={`${styles.wrapper} ${isTimeup ? styles.timeup : ""}`}>
        <span className={styles.task} title={task}>
          {task}
        </span>
        {remainingTimer && (
          <span className={styles.remainingTime}>
            {isTimeup ? "+" : ""}
            {remainingTimer}
          </span>
        )}
      </div>
      <div className={styles.buttonWrapper}>
        <IconButton
          type="flag"
          buttonStyle={isTimeup ? "outline" : "fill"}
          onClick={handleOnClickFlagButton}
        />
        <IconButton
          type="stop"
          buttonStyle={isTimeup ? "fill" : "outline"}
          onClick={onClickFinished}
        />
        <IconButton
          type="extension"
          buttonStyle="outline"
          onClick={onClickExtensionButton}
        >
          +5分
        </IconButton>
      </div>
    </div>
  );
};
