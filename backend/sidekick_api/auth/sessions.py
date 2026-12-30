import base64
import hashlib
from http.cookies import CookieError
import secrets
import time
from auth.cognito import fetch_user_id
from auth.cookies import SESSION_ID_NAME, get_cookie
from botocore.exceptions import ClientError
from util.dynamodb import get_table

LOGIN_ATTEMPT_TTL_SECONDS = 600


# ログインに必要なstateとcodeVerifierを生成、DB保存
def create_login_attempt() -> tuple[str, str, str]:
    session_id = secrets.token_urlsafe(32)
    state = secrets.token_urlsafe(32)
    code_verifier = secrets.token_urlsafe(32)

    # code_verifierからCognitoに送信する値を作成
    digest = hashlib.sha256(code_verifier.encode("ascii")).digest()
    code_challenge = base64.urlsafe_b64encode(digest).rstrip(b"=").decode("ascii")

    table = get_table("AUTH_SESSIONS_TABLE_NAME")
    table.put_item(
        Item={
            "sessionId": session_id,
            "kind": "login_attempt",
            "state": state,
            "codeVerifier": code_verifier,
            "expiresAt": int(time.time()) + LOGIN_ATTEMPT_TTL_SECONDS,
        },
        ConditionExpression="attribute_not_exists(sessionId)",
    )

    return session_id, state, code_challenge


# CognitoからのレスポンスのstateとDBのstateを比較、codeVerifierを返す
def consume_login_attempt(session_id: str, state: str) -> str | None:
    table = get_table("AUTH_SESSIONS_TABLE_NAME")

    try:
        result = table.delete_item(
            Key={"sessionId": session_id},
            ConditionExpression="#kind = :kind AND #state = :state AND expiresAt > :now",
            ExpressionAttributeNames={"#kind": "kind", "#state": "state"},
            ExpressionAttributeValues={
                ":kind": "login_attempt",
                ":state": state,
                ":now": int(time.time()),
            },
            ReturnValues="ALL_OLD",
        )
    except ClientError as error:
        if error.response["Error"]["Code"] == "ConditionalCheckFailedException":
            return None
        raise

    return result["Attributes"]["codeVerifier"]


# ログイン成功後のセッション作成、DB保存
def create_authenticated_session(access_token: str, expires_in: int) -> str:
    session_id = secrets.token_urlsafe(32)
    table = get_table("AUTH_SESSIONS_TABLE_NAME")
    table.put_item(
        Item={
            "sessionId": session_id,
            "kind": "authenticated_session",
            "access_token": access_token,
            "expiresAt": int(time.time()) + expires_in,
        },
        ConditionExpression="attribute_not_exists(sessionId)",
    )

    return session_id


# セッションIDからアクセストークンを取得
def get_session_access_token(session_id: str) -> str | None:
    table = get_table("AUTH_SESSIONS_TABLE_NAME")
    item = table.get_item(Key={"sessionId": session_id}, ConsistentRead=True).get(
        "Item"
    )

    # 認証済みセッションIDかをチェック
    if not item or item.get("kind") != "authenticated_session":
        return None

    # 期限切れになっていないかチェック
    if item.get("expiresAt", 0) <= int(time.time()):
        return None

    return item.get("access_token")


# CookieからユーザーIDとアクセストークンを取得
def get_authenticated_user(event):
    # CookieからsessionID取得
    try:
        cookie = get_cookie(event).get(SESSION_ID_NAME)
    except CookieError:
        return None

    if cookie is None or not cookie.value:
        return None
    session_id = cookie.value

    # sessionIDからアクセストークンを取得
    access_token = get_session_access_token(session_id)
    if not access_token:
        return None

    # アクセストークンからCognitoに問い合わせてユーザーIDを取得
    user_id = fetch_user_id(access_token)

    # ユーザーIDとアクセストークンを返却
    return user_id, access_token


# CookieからユーザーIDを取得
def get_authenticated_user_id(event) -> str | None:
    # Cookieからユーザー情報を取得
    user = get_authenticated_user(event)
    if user is None:
        return None

    # ユーザーID(0)だけを返却
    return user[0]


# セッションIDを削除する
def delete_authenticated_session(event):
    # CookieからsessionID取得
    try:
        cookie = get_cookie(event).get(SESSION_ID_NAME)
    except CookieError:
        return None

    if cookie is None or not cookie.value:
        return None
    session_id = cookie.value

    # sessionIDを削除
    table = get_table("AUTH_SESSIONS_TABLE_NAME")
    try:
        table.delete_item(
            Key={"sessionId": session_id},
            ConditionExpression="#kind = :kind",
            ExpressionAttributeNames={"#kind": "kind"},
            ExpressionAttributeValues={":kind": "authenticated_session"},
        )
    except ClientError as error:
        # 別タブですでにログアウト済みの場合
        if error.response["Error"]["Code"] == "ConditionalCheckFailedException":
            return None
        # 上記以外はそのままraise
        raise
