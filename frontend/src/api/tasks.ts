import type { ActiveTask } from "../utils/localStorage";

export type Status = "success" | "unauthorized" | "error";

/** 日時レビュー用タスク定義 */
export type ReviewTask = Pick<
  ActiveTask,
  "taskId" | "task" | "startedAt" | "finishedAt" | "records"
>;

/** 1件のタスクをDB保存するAPI */
export const saveTasks = async (task: ActiveTask) => {
  try {
    const response = await fetch("/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(task),
    });
    return response.ok;
  } catch {
    return false;
  }
};

/** 1日分のタスク情報取得API */
export const getDailyReviewTask = async (
  date: string,
): Promise<{ status: Status; tasks?: Array<ReviewTask> }> => {
  try {
    const response = await fetch(`/tasks?date=${date}`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });

    if (response.status === 401) {
      return { status: "unauthorized" };
    }
    if (!response.ok) {
      return { status: "error" };
    }

    const tasks = await response.json();
    if (!Array.isArray(tasks)) {
      return { status: "error" };
    }

    return { status: "success", tasks };
  } catch {
    console.error("1日分のタスク取得に失敗しました");
    return { status: "error" };
  }
};
