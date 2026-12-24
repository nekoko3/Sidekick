import json

from zoneinfo import ZoneInfo
from tasks.validation import (
    check_validate_daily_tasks,
    check_validate_save_task,
)
from util.dynamodb import get_daily_tasks, get_table


# POST /tasks
def handle_save_task(user_id: str, body: str | None):
    # bodyチェック
    if body is None:
        return build_response(400, "Request body is required")

    # JSONチェック
    try:
        data = json.loads(body)
    except json.JSONDecodeError:
        return build_response(400, "Invalid JSON")

    # JSONリスト形式をブロック
    if not isinstance(data, dict):
        return build_response(400, "Expected a JSON object")

    # バリデーションチェック
    try:
        validated_task = check_validate_save_task(data)
    except ValueError as error:
        return build_response(400, str(error))

    # 日本時間に変換してから日付を取得
    started_at_jst = validated_task["startedAt"].astimezone(ZoneInfo("Asia/Tokyo"))
    started_date = started_at_jst.date()

    # DynamoDBのタスクキーを生成
    # {日付}#{タスクID}形式
    task_key = f"{started_date.isoformat()}#{validated_task['taskId']}"

    # DBに情報を保存
    item = {
        "userId": user_id,
        "taskKey": task_key,
        "taskId": validated_task["taskId"],
        "task": validated_task["task"],
        "startedAt": validated_task["startedAt"].isoformat(),
        "finishedAt": validated_task["finishedAt"].isoformat(),
        "records": validated_task["records"],
    }
    table = get_table("TASKS_TABLE_NAME")
    table.put_item(Item=item)

    return {
        "statusCode": 200,
        "headers": {
            "Content-Type": "application/json",
            "Cache-Control": "no-store",
        },
        "body": "",
    }


# GET /tasks
def handle_get_daily_tasks(user_id: str, query: dict[str, str] | None):
    # バリデーションチェック
    try:
        date = check_validate_daily_tasks(query)
    except ValueError as error:
        return build_response(400, str(error))

    # 日付を指定してその日のタスクを取得
    items = get_daily_tasks(user_id=user_id, date=date)

    return {
        "statusCode": 200,
        "headers": {
            "Content-Type": "application/json",
            "Cache-Control": "no-store",
        },
        "body": json.dumps(items),
    }


# レスポンス生成
def build_response(statusCode: int, body: str):
    return {"statusCode": statusCode, "body": body}
