from auth.routes import handle_auth_login, handle_auth_callback, handle_auth_session

ROUTE_AUTH_LOGIN = "GET /auth/login"
ROUTE_AUTH_CALLBACK = "GET /auth/callback"
ROUTE_AUTH_SESSION = "GET /auth/session"


def lambda_handler(event, context):
    if event.get("routeKey") == ROUTE_AUTH_LOGIN:
        return handle_auth_login()
    elif event.get("routeKey") == ROUTE_AUTH_CALLBACK:
        return handle_auth_callback(event)
    elif event.get("routeKey") == ROUTE_AUTH_SESSION:
        return handle_auth_session(event)
