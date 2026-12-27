import { differenceInMinutes } from "date-fns";
import { reasonOptions, type InputReasons } from "../constants/reasonOption";
import type { ActiveTask } from "./localStorage";
import type { ReviewTask } from "../api/tasks";

/** 脱線理由集計処理 */
export const reasonTotalling = (records: InputReasons[]) => {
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
        return {
          value: reason.value,
          label: reason.label,
          count: otherRecords.length,
          otherText,
        };
      }

      return { value: reason.value, label: reason.label, count };
    })
    .filter(({ count }) => count > 0);

  return { total, detail };
};

/** 実際かかった時間の計算 */
export const getActualTime = (activeTask: ActiveTask | ReviewTask | null) => {
  if (!activeTask) return 0;

  const startAt = new Date(activeTask.startedAt);
  const finishedAt = new Date(activeTask.finishedAt);
  return differenceInMinutes(finishedAt, startAt);
};
