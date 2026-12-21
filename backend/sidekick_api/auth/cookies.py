from http.cookies import CookieError, SimpleCookie

LOGIN_COOKIE_NAME = "sidekick_login"
SESSION_COOKIE_NAME = "sidekick_session"


# Cookie取得処理
def get_cookie(event):
    cookies = SimpleCookie()
    try:
        cookies.load("; ".join(event.get("cookies") or []))
    except CookieError:
        raise
    return cookies
