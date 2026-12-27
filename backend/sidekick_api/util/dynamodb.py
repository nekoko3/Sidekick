from datetime import date
import os
import boto3
from boto3.dynamodb.conditions import Key


# テーブル名を指定して、DynamoDBテーブルを取得
def get_table(table_name_env_var: str):
    return boto3.resource("dynamodb").Table(os.environ[table_name_env_var])


# ユーザーIDと日付を指定して1日分のタスクを取得
def get_daily_tasks(user_id: str, date: date):
    table = get_table("TASKS_TABLE_NAME")
    response = table.query(
        KeyConditionExpression=(
            Key("userId").eq(user_id)
            & Key("taskKey").begins_with(f"{date.isoformat()}#")
        ),
        ConsistentRead=True,
    )
    return response["Items"]
