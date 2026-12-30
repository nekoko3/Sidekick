import { saveTasks } from "../api/tasks";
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
  records: InputReasons[]; // 脱線記録
  pendingTransfer?: boolean; // 未ログインでの一時データかどうか
};

/** ログイン成功後に、未保存タスクをDB保存する */
export const saveTaskAfterSuccessLogin = async (callback: () => void) => {
  // ログイン成功したので、localStorageに未保存データがあれば保存する
  try {
    const saved = localStorage.getItem(ACTIVE_TASK_KEY);
    const activeTask: ActiveTask = saved ? JSON.parse(saved) : null;
    if (activeTask && activeTask.pendingTransfer === true) {
      // タスクを保存
      const result = await saveTasks(activeTask);
      if (!result) {
        console.error("タスクの保存に失敗しました");
      }
      // エラー有無に関わらず、保存したのでlocalStorageのデータは破棄
      localStorage.removeItem(ACTIVE_TASK_KEY);
    }
  } catch {
    console.error("タスク情報取得に失敗しました");
  } finally {
    callback();
  }
};
