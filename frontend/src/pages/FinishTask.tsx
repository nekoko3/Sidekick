import { useMemo, useState } from "react";
import { Card } from "../component/Card";
import styles from "./FinishTask.module.css";
import { ACTIVE_TASK_KEY, type ActiveTask } from "../utils/localStorate";
import { differenceInMinutes } from "date-fns";

export const FinishTask = () => {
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
    const finishAt = new Date(activeTask.finishTime);
    return differenceInMinutes(finishAt, startAt);
  }, [activeTask]);

  /** 脱線理由を集計 */
  const totallingRecords = useMemo(() => {
    if (!records || records.length === 0) return { total: 0, detail: [] };

    // return records.reduce((acc, { reasons }) => {
    //   (acc[item.reasons] ?? []).push(reasons);
    //   return acc;
    // });
    return {
      total: 3,
      detail: [
        { label: "スマホ", count: 2 },
        { label: "SNS・動画", count: 1 },
        { label: "その他", count: 2, otherText: ["通知がきた", "ねこがきた"] },
      ],
    };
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
    </Card>
  );
};
