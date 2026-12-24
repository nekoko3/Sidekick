import type { ActiveTask } from "../utils/localStorage";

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
