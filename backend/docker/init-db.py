"""DynamoDB Local に Sidekick のテーブルを用意する。"""

import time

import boto3
from botocore.config import Config
from botocore.exceptions import ConnectionClosedError, EndpointConnectionError


client = boto3.client(
    "dynamodb",
    endpoint_url="http://db:8000",
    region_name="ap-northeast-1",
    aws_access_key_id="local",
    aws_secret_access_key="local",
    config=Config(connect_timeout=2, read_timeout=2, retries={"total_max_attempts": 1}),
)


def wait_for_db() -> list[str]:
    # DBリクエストを受け付けられるようになるまで待つ
    deadline = time.monotonic() + 60
    while True:
        try:
            return client.list_tables()["TableNames"]
        except (EndpointConnectionError, ConnectionClosedError):
            if time.monotonic() >= deadline:
                raise
            time.sleep(1)


def ensure_table(name: str, keys: list[dict[str, str]], existing: list[str]) -> None:
    if name not in existing:
        client.create_table(
            TableName=name,
            KeySchema=keys,
            AttributeDefinitions=[
                {"AttributeName": key["AttributeName"], "AttributeType": "S"}
                for key in keys
            ],
            BillingMode="PAY_PER_REQUEST",
        )
        print(f"Created {name}")

    client.get_waiter("table_exists").wait(TableName=name)


def main() -> None:
    existing = wait_for_db()
    ensure_table(
        "SidekickTasksTable",
        [
            {"AttributeName": "userId", "KeyType": "HASH"},
            {"AttributeName": "taskKey", "KeyType": "RANGE"},
        ],
        existing,
    )

    sessions = "SidekickAuthSessionsTable"
    ensure_table(
        sessions, [{"AttributeName": "sessionId", "KeyType": "HASH"}], existing
    )
    ttl = client.describe_time_to_live(TableName=sessions)["TimeToLiveDescription"]
    if ttl["TimeToLiveStatus"] == "DISABLED":
        client.update_time_to_live(
            TableName=sessions,
            TimeToLiveSpecification={"Enabled": True, "AttributeName": "expiresAt"},
        )
        print("Enabled TTL on expiresAt")

    print("Sidekick tables are ready.")


if __name__ == "__main__":
    main()
