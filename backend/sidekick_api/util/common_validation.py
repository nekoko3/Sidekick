import json


# リクエストBodyのJSON形式チェック
def check_validate_json(body):
    # bodyチェック
    if body is None:
        raise ValueError("Request body is required")

    # JSONチェック
    try:
        data = json.loads(body)
    except json.JSONDecodeError:
        raise ValueError("Invalid JSON")

    # JSONリスト形式をブロック
    if not isinstance(data, dict):
        raise ValueError("Expected a JSON object")

    return data
