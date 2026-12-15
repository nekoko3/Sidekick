import { useCallback, useMemo, useState } from "react";
import styles from "./Review.module.css";
import { addDays, format } from "date-fns";
import { ja } from "date-fns/locale";
import { BsFlagFill } from "react-icons/bs";
import { BiChevronLeft, BiChevronRight } from "react-icons/bi";
import type { ActiveTask } from "../utils/localStorage";
import { reasonTotalling } from "../utils/reasonTotalling";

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
        ],
      },
      {
        task: "長めのタスクBBBBBBBBBBBBB",
        scheduledTime: 25,
        showTime: true,
        startedAt: "2026-12-15T15:00:00.000Z",
        finishTime: "2026-12-15T15:25:00.000Z",
        finishedAt: "2026-12-15T15:25:00.000Z",
        records: [
          { reasons: ["phone"], othertext: "ねこがきた" },
          { reasons: ["other"], othertext: "通知が来た" },
        ],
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
  console.log(reasonsTotallingData);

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
                      {count}回 {rate}%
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
          <p>タスク 2件 ／ 合計 2時間15分 ／ 脱線 5回</p>
          <details>
            <summary>タスク別の記録</summary>
            <div>
              <div className={styles.detailItem}>
                <span>タスクA</span>
                <span>1時間50分</span>
                <span className={styles.flag}>
                  <BsFlagFill color="var(--color-flag)" />
                  33回
                </span>
                <span>スマホ2／SNS・動画1</span>
              </div>
              <div className={styles.detailItem}>
                <span>長めのタスクBBBBBBBBBBBBB</span>
                <span>25分</span>
                <span className={styles.flag}>
                  <BsFlagFill color="var(--color-flag)" />
                  2回
                </span>
                <span>スマホ1／その他(通知がきた)1</span>
              </div>
            </div>
          </details>
        </div>
      </div>
    </div>
  );
};
