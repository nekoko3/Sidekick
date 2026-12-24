import { useCallback, useMemo, useState } from "react";
import styles from "./Review.module.css";
import { addDays, format } from "date-fns";
import { ja } from "date-fns/locale";
import { BsFlagFill } from "react-icons/bs";
import { BiChevronLeft, BiChevronRight } from "react-icons/bi";
import type { ActiveTask } from "../utils/localStorage";
import { getActualTime, reasonTotalling } from "../utils/reasonTotalling";
import { minToHourMinString } from "../utils/datetime";

export const Review = () => {
  const [date, setDate] = useState(new Date());

  /** 日付変更 クリックイベントハンドラ */
  const handleOnChangeDate = useCallback(
    (type: "left" | "right") => {
      const diffDate = type === "left" ? -1 : 1;
      setDate(addDays(date, diffDate));
    },
    [date],
  );

  /** TODO: モックデータ */
  const data: Array<ActiveTask> = useMemo(
    () => [
      {
        taskId: "task-a",
        task: "タスクA",
        scheduledTime: 120,
        showTime: false,
        startedAt: "2026-12-15T12:00:00.000Z",
        finishTime: "2026-12-15T14:00:00.000Z",
        finishedAt: "2026-12-15T13:50:00.000Z",
        records: [
          { reasons: ["phone"] },
          { reasons: ["phone"], othertext: "鳥が鳴いてた" },
          { reasons: ["sns-video"] },
          { reasons: ["phone"] },
        ],
      },
      {
        taskId: "task-b",
        task: "長めのタスクBBBBBBBBBBBBB",
        scheduledTime: 25,
        showTime: true,
        startedAt: "2026-12-15T15:00:00.000Z",
        finishTime: "2026-12-15T15:25:00.000Z",
        finishedAt: "2026-12-15T15:25:00.000Z",
        records: [
          { reasons: ["phone"], othertext: "ねこがきた" },
          { reasons: ["other"], othertext: "通知が来た" },
          { reasons: ["other"] },
        ],
      },
      {
        taskId: "task-c",
        task: "タスクC",
        scheduledTime: 25,
        showTime: true,
        startedAt: "2026-12-15T15:00:00.000Z",
        finishTime: "2026-12-15T15:25:00.000Z",
        finishedAt: "2026-12-15T15:25:00.000Z",
        records: [{ reasons: ["other"] }],
      },
    ],
    [],
  );

  /** 脱線理由ごとの集計 */
  const reasonsTotallingData = useMemo(() => {
    const records = data.flatMap((task) => task.records);
    const totalling = reasonTotalling(records);

    // detailを脱線回数の多い順に並び替え
    return {
      ...totalling,
      detail: totalling.detail.sort((a, b) => b.count - a.count),
    };
  }, [data]);

  /** タスクごとの集計 */
  const tasksTotallingData = useMemo(() => {
    const taskCount = data.length;
    const sumActualTime = minToHourMinString(
      data.reduce((acc, task) => acc + getActualTime(task), 0),
    );
    const sumFlagCount = data.flatMap((task) => task.records).length;
    const summary = `タスク ${taskCount}件 ／ 合計 ${sumActualTime} ／ 脱線 ${sumFlagCount}回`;

    const detail = data.map((task) => {
      const actualTime = minToHourMinString(getActualTime(task));
      const reasons = reasonTotalling(task.records)
        .detail.map((reason) => {
          if (
            reason.value === "other" &&
            reason.otherText &&
            reason.otherText.length > 0
          ) {
            return `${reason.label}（${reason.otherText.map((text) => text).join("・")}）${reason.count}`;
          } else {
            return `${reason.label}${reason.count}`;
          }
        })
        .join("／");
      return {
        task: task.task,
        actualTime,
        reasons,
        reasonCount: task.records.length,
      };
    });
    return { summary, detail };
  }, [data]);
  console.log(tasksTotallingData);

  return (
    <div className={styles.wrapper}>
      <div className={styles.header}>
        <button
          type="button"
          aria-label="前日"
          onClick={() => handleOnChangeDate("left")}
        >
          <BiChevronLeft size={32} />
        </button>

        <h1 className={styles.date}>
          {format(date, "yyyy年MM月dd日（E）", {
            locale: ja,
          })}
        </h1>
        <button
          type="button"
          aria-label="翌日"
          onClick={() => handleOnChangeDate("right")}
        >
          <BiChevronRight size={32} />
        </button>
      </div>
      <div className={styles.content}>
        {reasonsTotallingData.detail &&
          reasonsTotallingData.detail.length > 0 && (
            <div className={styles.summary}>
              <p>今日いちばん多かった脱線は</p>
              <span className={styles.most}>
                <span className={styles.mostFlag}>
                  {reasonsTotallingData.detail[0].label}
                </span>
                （{reasonsTotallingData.total}回中
                {reasonsTotallingData.detail[0].count}回）
              </span>
            </div>
          )}

        <div className={styles.graphWrapper}>
          {reasonsTotallingData.detail.map(
            ({ count, label, value, otherText }, index) => {
              const rate = (count / reasonsTotallingData.total) * 100;
              return (
                <div key={`graph-${value}`}>
                  <div className={styles.graphItem}>
                    <span>{label}</span>
                    <div
                      className={`${styles.bar} ${index === 0 ? styles.firstBar : ""}`}
                      style={{
                        width: `${rate}%`,
                      }}
                    />
                    <span className={styles.graphSummary}>
                      {count}回 {Math.round(rate)}%
                    </span>
                  </div>
                  {label === "その他" &&
                    otherText &&
                    otherText.length > 0 &&
                    otherText.map((text, i) => (
                      <span
                        key={`graph-otherText-${i}`}
                        className={styles.otherText}
                      >
                        {text}
                      </span>
                    ))}
                </div>
              );
            },
          )}
        </div>

        <div className={styles.details}>
          <p>{tasksTotallingData.summary}</p>
          <details>
            <summary>タスク別の記録</summary>
            <div>
              {tasksTotallingData.detail.map((detail, index) => {
                return (
                  <div className={styles.detailItem} key={`task-${index}`}>
                    <span>{detail.task}</span>
                    <span>{detail.actualTime}</span>
                    <span className={styles.flag}>
                      <BsFlagFill color="var(--color-flag)" />
                      {detail.reasonCount}回
                    </span>
                    <span>{detail.reasons}</span>
                  </div>
                );
              })}
            </div>
          </details>
        </div>
      </div>
    </div>
  );
};
