import { useCallback, useMemo, useState } from "react";
import { Card } from "../component/Card";
import styles from "./FinishTask.module.css";
import { ACTIVE_TASK_KEY, type ActiveTask } from "../utils/localStorage";
import { differenceInMinutes } from "date-fns";
import { reasonOptions } from "../constants/reasonOption";
import { Button } from "../component/Button";
import { useNavigate } from "react-router";
import { HOME } from "../RoutePath";

export const FinishTask = () => {
  // Navigate
  const navigate = useNavigate();

  // 次のタス開始ボタン クリックイベントハンドラ
  const handleOnClickNextTask = useCallback(() => {
    // ホームに戻る前にlocalStorageをリセット
    localStorage.removeItem(ACTIVE_TASK_KEY);

    // ホームに戻る
    navigate(HOME);
  }, [navigate]);

  // STARTからの遷移前に保存したlocalStorageから情報取得
  const [activeTask] = useState<ActiveTask | null>(() => {
    try {
      const saved = localStorage.getItem(ACTIVE_TASK_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const { task, scheduledTime, records } = activeTask ?? {};

  /** 実際時間を計算 */
  const actualTime = useMemo(() => {
    if (!activeTask) return 0;

    const startAt = new Date(activeTask.startedAt);
    const finishedAt = new Date(activeTask.finishedAt);
    return differenceInMinutes(finishedAt, startAt);
  }, [activeTask]);

  /** 脱線理由を集計 */
  const totallingRecords = useMemo(() => {
    if (!records || records.length === 0) return { total: 0, detail: [] };

    const total = records.length;

    // reasonOptionsの並び順通りに集計
    const detail = reasonOptions
      .map((reason) => {
        const count = records.filter(({ reasons }) =>
          reasons.includes(reason.value),
        ).length;

        // その他にはotherTextも追加
        if (reason.value === "other") {
          // その他にチェックを入れている、もしくはコメントを入力しているものをその他に集計
          const otherRecords = records.filter(
            ({ reasons, othertext }) =>
              reasons.includes("other") || !!othertext?.trim(),
          );

          const otherText = otherRecords
            .map(({ othertext }) => (othertext ?? "").trim())
            .filter((text) => text.length > 0);
          return { label: reason.label, count: otherRecords.length, otherText };
        }

        return { label: reason.label, count };
      })
      .filter(({ count }) => count > 0);

    return { total, detail };
  }, [records]);

  return (
    <Card>
      <h1>おつかれさまでした</h1>
      <div className={styles.row}>
        <span className={styles.label}>タスク名</span>
        <span className={styles.taskName}>{task}</span>
      </div>
      <div className={styles.row}>
        <span className={styles.label}>所要時間</span>
        <div>
          <span className={styles.label}>予定 </span>
          <span className={styles.time}>{scheduledTime}分</span>
          <span className={styles.label}>／実際 </span>
          <span className={styles.time}>{actualTime}分</span>
        </div>
      </div>
      <div className={styles.row}>
        <span className={`${styles.label} ${styles.recordsLabel}`}>
          脱線記録
        </span>
        {records?.length === 0 ? (
          <span>脱線はありませんでした</span>
        ) : (
          <div className={styles.records}>
            {totallingRecords.detail.map(
              ({ label, count, otherText }, index) => (
                <div
                  key={`totalRecords-${index}`}
                  className={styles.recordItem}
                >
                  <div className={styles.tableRow}>
                    <span>{label}</span>
                    <span>{count}回</span>
                  </div>
                  <div>
                    {otherText &&
                      otherText.length > 0 &&
                      otherText.map((text, i) => (
                        <span
                          key={`otherText-${i}`}
                          className={styles.otherText}
                        >
                          {text}
                        </span>
                      ))}
                  </div>
                </div>
              ),
            )}
            <div className={`${styles.tableRow} ${styles.total}`}>
              <span>合計</span>
              <span>{totallingRecords.total}回</span>
            </div>
          </div>
        )}
      </div>
      <Button className={styles.nextTaskButton} onClick={handleOnClickNextTask}>
        次のタスクを開始
      </Button>
      <span className="supplement-text">
        ログインしていない場合、この記録は消えます。
      </span>
    </Card>
  );
};
