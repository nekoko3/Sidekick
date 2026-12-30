import { useCallback, useMemo, useState } from "react";
import { Card } from "../component/Card";
import { Checkbox } from "../component/Checkbox";
import { Input } from "../component/Input";
import styles from "./Home.module.css";
import { Button } from "../component/Button";
import { REVIEW, START } from "../RoutePath";
import { useNavigate } from "react-router";
import { addMinutes } from "date-fns";
import { ACTIVE_TASK_KEY } from "../utils/localStorage";
import { checkSupportPiP, openTaskPiP } from "../utils/pip";
import {
  validateNumber,
  validateNumberMinMax,
  validateStringBrank,
  validateStringLength,
} from "../utils/validation";
import { Modal } from "../component/Modal";
import { deleteAccount } from "../api/auth";

type ValiationError = {
  task?: string;
  scheduledTime?: string;
};

/** タスク名 文字列長さ */
const TASK_MIN_LENGTH = 1;
const TASK_MAX_LENGTH = 50;

/** 予定時間 上限下限 */
const SCHEDULED_TIME_MIN = 1;
const SCHEDULED_TIME_MAX = 720;

type Props = {
  isLogin: boolean | null;
  setIsLogin: (login: boolean | null) => void;
};
export const Home = ({ isLogin, setIsLogin }: Props) => {
  // タスク名
  const [task, setTask] = useState("");
  // 予定時間
  const [scheduledTimeInput, setScheduledTimeInput] = useState("");
  const scheduledTime = useMemo(
    () => Number(scheduledTimeInput),
    [scheduledTimeInput],
  );
  // 小窓に残り時間を表示させるかどうか
  const [showTime, setShowTime] = useState(false);
  // 入力値エラー
  const [error, setError] = useState<ValiationError>({});

  // Navigate
  const navigate = useNavigate();

  /** バリデーションチェック */
  const validate = useCallback(() => {
    let result = true;
    setError({});

    // タスク名チェック
    if (!validateStringBrank(task)) {
      // 空欄チェック
      setError((state) => ({
        ...state,
        ...{ task: "タスク宣言を入力してください" },
      }));
      result = false;
    } else if (!validateStringLength(task, TASK_MIN_LENGTH, TASK_MAX_LENGTH)) {
      // 文字列長チェック
      setError((state) => ({
        ...state,
        ...{
          task: `タスク宣言は${TASK_MIN_LENGTH}文字以上${TASK_MAX_LENGTH}文字以内で入力してください`,
        },
      }));
      result = false;
    }

    // 予定時間チェック
    if (!validateNumber(scheduledTime)) {
      // 数値チェック
      setError((state) => ({
        ...state,
        ...{ scheduledTime: "予定時間は整数で入力してください" },
      }));
      result = false;
    } else if (
      !validateNumberMinMax(
        scheduledTime,
        SCHEDULED_TIME_MIN,
        SCHEDULED_TIME_MAX,
      )
    ) {
      // 範囲内チェック
      setError((state) => ({
        ...state,
        ...{
          scheduledTime: `予定時間は${SCHEDULED_TIME_MIN}分以上${SCHEDULED_TIME_MAX}分以内（${SCHEDULED_TIME_MAX / 60}時間以内）で入力してください`,
        },
      }));
      result = false;
    }

    return result;
  }, [task, scheduledTime]);

  /** スタートボタン クリックイベントハンドラ */
  const handleOnClickStartButton = useCallback(async () => {
    // バリデーションチェック
    if (!validate()) return;

    // localStorageにタスク情報を保持(ページリロード対策)
    const startedAt = new Date();
    const finishTime = addMinutes(startedAt, scheduledTime);
    const activeTask = {
      taskId: crypto.randomUUID(),
      task,
      scheduledTime,
      showTime,
      startedAt: startedAt.toISOString(),
      finishTime: finishTime.toISOString(),
      records: [],
    };
    localStorage.setItem(ACTIVE_TASK_KEY, JSON.stringify(activeTask));

    // PiPを開く
    try {
      await openTaskPiP();
    } catch (error) {
      console.error("PiPウィンドウを開けませんでした", error);
    }

    // タスク開始画面に遷移
    navigate(START);
  }, [navigate, scheduledTime, showTime, task, validate]);

  /** 一日の振り返りボタン クリックイベントハンドラ */
  const handleOnClickReviewButton = useCallback(() => {
    navigate(REVIEW);
  }, [navigate]);

  /** ブラウザの小窓サポート状況 */
  const supportPiP = useMemo(() => checkSupportPiP(), []);

  /** アカウント削除確認モーダル表示 */
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  /** アカウント削除失敗エラー */
  const [showDeleteAccountError, setShowDeleteAccountError] = useState(false);
  const handleOnClickDeleteAccount = useCallback(() => {
    setShowDeleteModal(true);
  }, []);
  const handleOnClickCloseDeleteModal = useCallback(() => {
    setShowDeleteModal(false);
    setShowDeleteAccountError(false);
  }, []);

  /** 削除処理中 */
  const [isDeleting, setIsDeleting] = useState(false);
  /** アカウント削除ボタン クリックイベントハンドラ */
  const handleOnClickDeleteAccountButton = useCallback(async () => {
    // エラーをリセット
    setShowDeleteAccountError(false);

    setIsDeleting(true);
    const response = await deleteAccount();
    setIsDeleting(false);

    if (response) {
      // 削除成功したらログイン状態を更新
      handleOnClickCloseDeleteModal();
      setIsLogin(false);
    } else {
      // 削除失敗したらエラー表示
      setShowDeleteAccountError(true);
    }
  }, [handleOnClickCloseDeleteModal, setIsLogin]);

  return (
    <Card>
      <h1>今から何する？</h1>
      <Input
        label="タスク宣言"
        placeholder="例: Sidekickを試す"
        className={`${error.task ? styles.error : ""}`}
        value={task}
        minLength={TASK_MIN_LENGTH}
        maxLength={TASK_MAX_LENGTH}
        errorMessage={error.task}
        onChange={(e) => setTask(e.target.value)}
      />
      <Input
        label="予定時間"
        type="number"
        min={SCHEDULED_TIME_MIN}
        max={SCHEDULED_TIME_MAX}
        className={`${styles.scheduled_time_input} ${error.task ? "error" : ""}`}
        suffix={
          <div className={styles.suffix}>
            <span>分</span>
            <span className="supplement-text">※開始後に延長可能</span>
          </div>
        }
        value={scheduledTimeInput}
        errorMessage={error.scheduledTime}
        onChange={(e) => setScheduledTimeInput(e.target.value)}
      />
      <div className={styles.checkbox_wrapper}>
        {supportPiP ? (
          <Checkbox
            id="show-time"
            label="小窓に残り時間を表示"
            checked={showTime}
            onChange={(e) => setShowTime(e.currentTarget.checked)}
          />
        ) : (
          <span className="error-text">
            このブラウザーでは小窓を開けません。タスクはこのまま開始できます。
          </span>
        )}
      </div>
      <Button className={styles.button} onClick={handleOnClickStartButton}>
        スタート
      </Button>
      {!isLogin && (
        <span className="supplement-text">
          ログインすると記録が保存されます。
          <br />
          ゲストの記録は1タスク分のみ保存されます。
        </span>
      )}
      <Button
        buttonStyle="outline"
        className={styles.reviewButton}
        onClick={handleOnClickReviewButton}
      >
        一日の振り返り
      </Button>

      {isLogin && (
        <button
          className={`error-text ${styles.deleteAccount}`}
          onClick={handleOnClickDeleteAccount}
        >
          アカウント削除
        </button>
      )}
      <Modal
        isOpen={showDeleteModal}
        title="アカウントを削除しますか？"
        children={
          <>
            <p>これまでのタスク記録もすべて削除されます。</p>
            {showDeleteAccountError && (
              <span className={`error-text ${styles.deleteAccountError}`}>
                アカウントの削除を確認できませんでした。
                <br />
                ページを再読み込みして、もう一度お試しください。
              </span>
            )}
          </>
        }
        onClose={handleOnClickCloseDeleteModal}
        activeButton={{
          title: isDeleting ? "削除中..." : "削除する",
          onClick: handleOnClickDeleteAccountButton,
          color: "danger",
          disabled: isDeleting,
        }}
      />
    </Card>
  );
};
