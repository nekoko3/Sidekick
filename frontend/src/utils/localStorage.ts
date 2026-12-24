import type { InputReasons } from "../constants/reasonOption";

/** タスク情報保存キー */
export const ACTIVE_TASK_KEY = "sidekick:activeTask";

/** タスク情報型定義 */
export type ActiveTask = {
  taskId: string;
  task: string;
  scheduledTime: number;
  showTime: boolean;
  startedAt: string;
  finishTime: string; // 終了時間（予定）
  finishedAt: string; // 終了時間（実績）
  records: InputReasons[];
};
