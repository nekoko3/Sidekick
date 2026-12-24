import os
import boto3


# テーブル名を指定して、DynamoDBテーブルを取得
def get_table(table_name_env_var: str):
    return boto3.resource("dynamodb").Table(os.environ[table_name_env_var])
