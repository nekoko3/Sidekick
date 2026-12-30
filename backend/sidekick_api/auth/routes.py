import json
from http.cookies import CookieError
from botocore.exceptions import ClientError


from requests.exceptions import RequestException

from auth.sessions import (
    LOGIN_ATTEMPT_TTL_SECONDS,
    create_login_attempt,
    consume_login_attempt,
    create_authenticated_session,
    delete_authenticated_session,
    get_session_access_token,
)
from auth.cognito import (
    build_google_login_url,
    confirm_sign_up,
    delete_user,
    exchange_code_for_access_token,
    login,
    sign_up,
)
from auth.cookies import get_cookie, LOGIN_COOKIE_NAME, SESSION_ID_NAME
from auth.schemas import AuthCallbackQuery
from auth.validation import (
    check_validate_auth_confirm,
    check_validate_auth_email_pass_login,
    check_validate_auth_register,
)
from util.dynamodb import delete_all_user_tasks


# GET /auth/login
def handle_auth_login():
    session_id, state, code_callenge = create_login_attempt()
    login_url = build_google_login_url(state, code_callenge)
    login_cookie = (
        f"{LOGIN_COOKIE_NAME}={session_id}; "
        f"Max-Age={LOGIN_ATTEMPT_TTL_SECONDS}; "
        "Path=/auth/callback; HttpOnly; Secure; SameSite=Lax"
    )
    return {
        "statusCode": 302,
        "headers": {"Location": login_url, "Cache-Control": "no-store"},
        "cookies": [login_cookie],
        "body": "",
    }


# GET /auth/callback
def handle_auth_callback(event):
    headers = {"Cache-Control": "no-store", "Referrer-Policy": "no-referrer"}
    invalid = {"statusCode": 400, "headers": headers, "body": "Invalid login callback"}

    # クエリからcodeとstateを取得
    params: AuthCallbackQuery = event.get("queryStringParameters") or {}
    code = params.get("code")
    state = params.get("state")

    cookies = ""
    try:
        cookies = get_cookie(event)
    except CookieError:
        return invalid

    # cookie、code、stateの値チェック
    login_cookie = cookies.get(LOGIN_COOKIE_NAME)
    if params.get("error") or not code or not state or not login_cookie:
        return invalid

    # stateの一致チェック、code_verifierの取得
    code_verifier = consume_login_attempt(login_cookie.value, state)
    if code_verifier is None:
        return invalid

    # codeとcode_verifierからアクセストークンを取得
    try:
        access_token, expires_in = exchange_code_for_access_token(code, code_verifier)
    except RequestException:
        return {"statusCode": 502, "headers": headers, "body": "Token exchange failed"}

    session_id = create_authenticated_session(access_token, expires_in)
    return {
        "statusCode": 302,
        "headers": {**headers, "Location": "/login/complete"},
        "cookies": [
            f"{SESSION_ID_NAME}={session_id}; Max-Age={expires_in}; Path=/; HttpOnly; Secure; SameSite=Lax",
            f"{LOGIN_COOKIE_NAME}=; Max-Age=0; Path=/auth/callback; HttpOnly; Secure; SameSite=Lax",
        ],
        "body": "",
    }


# GET /auth/session
def handle_auth_session(event):
    session_cookie = ""
    try:
        session_cookie = get_cookie(event).get(SESSION_ID_NAME)
    except CookieError:
        session_cookie = None

    authenticated = False
    if session_cookie and session_cookie.value:
        authenticated = get_session_access_token(session_cookie.value) is not None

    return {
        "statusCode": 200,
        "headers": {
            "Content-Type": "application/json",
            "Cache-Control": "no-store",
        },
        "body": json.dumps({"authenticated": authenticated}),
    }


# POST /auth/register
def handle_auth_register(event):
    # バリデーションチェック
    try:
        data = check_validate_auth_register(event.get("body"))
    except ValueError as error:
        return build_response(400, str(error))

    try:
        # Cognitoに登録
        confirmed = sign_up(data["email"], data["password"])
    except ClientError as error:
        # すでに登録済みの場合
        if error.response["Error"]["Code"] == "UsernameExistsException":
            return build_response(409, "Registration conflict")

        return build_response(502, "Registration failed")

    return build_response(200, json.dumps({"confirmed": confirmed}))


# POST /auth/confirm
def handle_auth_confirm(event):
    # バリデーションチェック
    try:
        data = check_validate_auth_confirm(event.get("body"))
    except ValueError as error:
        return build_response(400, str(error))

    try:
        # Cognitoに登録
        confirm_sign_up(data["email"], data["code"])
    except ClientError as error:
        if error.response["Error"]["Code"] == "CodeMismatchException":
            # コード誤りの場合
            return build_response(400, "Invalid confirmation code")
        elif error.response["Error"]["Code"] == "ExpiredCodeException":
            # コードの有効期限切れの場合
            return build_response(400, "Expired code")

        return build_response(502, "Registration failed")

    return build_response(200, "")


# POST /auth/login
def handle_auth_email_pass_login(event):
    # バリデーションチェック
    try:
        data = check_validate_auth_email_pass_login(event.get("body"))
    except ValueError as error:
        return build_response(400, str(error))

    try:
        # Cognitoでログイン
        result = login(data["email"], data["password"])

        # 追加認証が必要
        if "AuthenticationResult" not in result:
            return build_response(403, "Additional authentication required")

        expires_in = result["AuthenticationResult"]["ExpiresIn"]
        session_id = create_authenticated_session(
            result["AuthenticationResult"]["AccessToken"], expires_in
        )
        return {
            "statusCode": 200,
            "headers": {
                "Cache-Control": "no-store",
                "Referrer-Policy": "no-referrer",
            },
            "cookies": [
                f"{SESSION_ID_NAME}={session_id}; Max-Age={expires_in}; Path=/; HttpOnly; Secure; SameSite=Lax",
            ],
            "body": "",
        }
    except ClientError as error:
        error_code = error.response["Error"]["Code"]
        if error_code in ("NotAuthorizedException", "UserNotFoundException"):
            # パスワード誤り、もしくはユーザーが見つからない場合
            return build_response(401, "Invalid email or password")
        elif error_code == "UserNotConfirmedException":
            # 確認コード未入力の場合
            return build_response(403, "Email confirmation required")

        return build_response(502, "Login failed")


# POST /auth/logout
def handle_auth_logout(event):
    delete_authenticated_session(event)

    return {
        "statusCode": 204,
        "cookies": [
            f"{SESSION_ID_NAME}=; Max-Age=0; Path=/; HttpOnly; Secure; SameSite=Lax"
        ],
        "body": "",
    }


# DLETE /auth/account
def handle_auth_delete_account(user_id: str, access_token: str, event):
    # ユーザーIDを指定して全日分のタスクを削除
    delete_all_user_tasks(user_id)

    # Cognitoアカウントを削除
    delete_user(access_token)

    # ログイン情報を削除
    delete_authenticated_session(event)

    return {
        "statusCode": 204,
        "cookies": [
            f"{SESSION_ID_NAME}=; Max-Age=0; Path=/; HttpOnly; Secure; SameSite=Lax"
        ],
        "body": "",
    }


# レスポンス生成
def build_response(statusCode: int, body: str):
    return {"statusCode": statusCode, "body": body}
