from typing import TypedDict


# auth/callbackのリクエストパラメータ定義
# total=False -> optional
class AuthCallbackQuery(TypedDict, total=False):
    code: str
    state: str
    error: str
