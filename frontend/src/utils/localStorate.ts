import type { InputReasons } from "../constants/reasonOption";

/** タスク情報保存キー */
export const ACTIVE_TASK_KEY = "sidekick:activeTask";

/** タスク情報型定義 */
export type ActiveTask = {
  task: string;
  scheduledTime: number;
  showTime: boolean;
  startedAt: string;
  finishTime: string;
  records: InputReasons[];
};
