import { useCallback, useEffect, useMemo, useState } from "react";
import styles from "./Review.module.css";
import { addDays, format } from "date-fns";
import { ja } from "date-fns/locale";
import { BsFlagFill } from "react-icons/bs";
import { BiChevronLeft, BiChevronRight } from "react-icons/bi";
import { getActualTime, reasonTotalling } from "../utils/reasonTotalling";
import { minToHourMinString } from "../utils/datetime";
import { getDailyReviewTask, type ReviewTask, type Status } from "../api/tasks";
import { Button } from "../component/Button";
import { useNavigate } from "react-router";
import { HOME, LOGIN } from "../RoutePath";

export const Review = () => {
  const navigate = useNavigate();

  const [date, setDate] = useState(new Date());
  const [data, setData] = useState<Array<ReviewTask>>([]);
  const [dataStatus, setDataStatus] = useState<Status | undefined>(undefined);

  /** 日付変更 クリックイベントハンドラ */
  const handleOnChangeDate = useCallback(
    (type: "left" | "right") => {
      const diffDate = type === "left" ? -1 : 1;
      setDate(addDays(date, diffDate));
    },
    [date],
  );

  /** ログイン画面への遷移 */
  const handleOnNavigateLogin = useCallback(() => {
    navigate(LOGIN, { replace: true });
  }, [navigate]);

  /** ホーム画面への遷移 */
  const handleOnNavigateHome = useCallback(() => {
    navigate(HOME, { replace: true });
  }, [navigate]);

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

  useEffect(() => {
    let ignore = false;

    // 1日分のタスクを取得
    getDailyReviewTask(format(date, "yyyy-MM-dd")).then((response) => {
      if (ignore) return;

      setDataStatus(response.status);
      if (response.status === "success" && response.tasks) {
        setData(response.tasks);
      }
    });

    return () => {
      // 日付が変わったら次のuseEffectを実行する前にフラグをtrueにして画面更新しないようにする
      // 日付の連打は止めず、画面更新だけ止める方針とする
      ignore = true;
      setDataStatus(undefined);
      setData([]);
    };
  }, [date]);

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
      {dataStatus === "unauthorized" ? (
        <div className={styles.errorTextWrapper}>
          <span className="error-text">
            振り返りを見るにはログインしてください
          </span>
          <Button
            className={styles.errorTextButton}
            onClick={handleOnNavigateLogin}
          >
            ログイン
          </Button>
        </div>
      ) : dataStatus === "error" ? (
        <div className={styles.errorTextWrapper}>
          <span className="error-text">記録を取得できませんでした</span>
          <Button
            className={styles.errorTextButton}
            onClick={handleOnNavigateHome}
          >
            タスク開始画面へ
          </Button>
        </div>
      ) : dataStatus === undefined ? (
        <></>
      ) : data.length === 0 ? (
        <span className="supplement-text ">この日の記録はありません</span>
      ) : (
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
      )}
    </div>
  );
};
