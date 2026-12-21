import json
from http.cookies import CookieError

from requests.exceptions import RequestException

from auth.sessions import (
    LOGIN_ATTEMPT_TTL_SECONDS,
    create_login_attempt,
    consume_login_attempt,
    create_authenticated_session,
    get_session_access_token,
)
from auth.cognito import build_google_login_url, exchange_code_for_access_token
from auth.cookies import get_cookie, LOGIN_COOKIE_NAME, SESSION_COOKIE_NAME
from auth.schemas import AuthCallbackQuery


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
        "headers": {**headers, "Location": "/"},
        "cookies": [
            f"{SESSION_COOKIE_NAME}={session_id}; Max-Age={expires_in}; Path=/; HttpOnly; Secure; SameSite=Lax",
            f"{LOGIN_COOKIE_NAME}=; Max-Age=0; Path=/auth/callback; HttpOnly; Secure; SameSite=Lax",
        ],
        "body": "",
    }


# GET /auth/session
def handle_auth_session(event):
    session_cookie = ""
    try:
        session_cookie = get_cookie(event).get(SESSION_COOKIE_NAME)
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
