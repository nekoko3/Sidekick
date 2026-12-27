from uuid import UUID
from datetime import date, datetime

REASON_VALUES = ("phone", "sns-video", "tired", "thoughts", "other")


# タスク保存時のバリデーションチェク
def check_validate_save_task(data):
    # task
    task = data.get("task")
    if not isinstance(task, str) or not task.strip():
        raise ValueError("Task name is required")

    # taskId
    task_id = data.get("taskId")
    if not isinstance(task, str):
        raise ValueError("taskId must be a UUID")

    # UUIDに変換できるかどうか
    try:
        UUID(task_id)
    except ValueError:
        raise ValueError("taskId must be a UUID")

    # startedAt
    started_at_text = data.get("startedAt")
    if not isinstance(started_at_text, str):
        raise ValueError("startedAt must be a datetime")

    # datetimeに変換できるか
    try:
        started_at = datetime.fromisoformat(started_at_text)
    except ValueError:
        raise ValueError("startedAt must be a datetime")

    # タイムゾーン(Z)がついているか
    if started_at.tzinfo is None:
        raise ValueError("startedAt must include a timezone")

    # finishedAt
    finished_at_text = data.get("finishedAt")
    if not isinstance(finished_at_text, str):
        raise ValueError("finishedAt must be a datetime")

    try:
        finished_at = datetime.fromisoformat(finished_at_text)
    except ValueError:
        raise ValueError("finishedAt must be a datetime")

    if finished_at.tzinfo is None:
        raise ValueError("finishedAt must include a timezone")

    # 開始時間より後に終了しているか
    if finished_at < started_at:
        raise ValueError("finishedAt must not be before startedAt")

    # records
    records = data.get("records")
    if not isinstance(records, list):
        raise ValueError("records must be an array")

    for record in records:
        if not isinstance(record, dict):
            raise ValueError("Each record must be an object")

        # 脱線理由を1件ずつチェック
        reasons = record.get("reasons")
        if not isinstance(reasons, list):
            raise ValueError("reasons must be an array")

        for reason in reasons:
            if reason not in REASON_VALUES:
                raise ValueError("Unknown reason")

        # 自由入力チェック
        othertext = record.get("othertext", "")
        if not isinstance(othertext, str):
            raise ValueError("othertext must be a string")

    return {
        "taskId": task_id,
        "task": task,
        "startedAt": started_at,
        "finishedAt": finished_at,
        "records": records,
    }


# 日次レビュー用リクエストパラメータチェック
def check_validate_daily_tasks(query: dict[str, str] | None):
    # queryチェック
    if query is None:
        raise ValueError("Query parameters are required")

    # dateチェック
    date_text = query.get("date")
    if not date_text:
        raise ValueError("The date query parameter is required")

    if not isinstance(date_text, str):
        raise ValueError("date must be a string")

    try:
        return date.fromisoformat(date_text)
    except ValueError:
        raise ValueError("date must be a valid calendar date")
