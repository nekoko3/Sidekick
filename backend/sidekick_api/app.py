from auth.routes import handle_auth_login, handle_auth_callback, handle_auth_session
from auth.sessions import get_authenticated_user_id
from tasks.routes import handle_get_daily_tasks, handle_save_task

ROUTE_AUTH_LOGIN = "GET /auth/login"
ROUTE_AUTH_CALLBACK = "GET /auth/callback"
ROUTE_AUTH_SESSION = "GET /auth/session"

ROUTE_TASKS = "POST /tasks"
ROUTE_GET_DAILY_TASKS = "GET /tasks"


def lambda_handler(event, context):
    if event.get("routeKey") == ROUTE_AUTH_LOGIN:
        return handle_auth_login()
    elif event.get("routeKey") == ROUTE_AUTH_CALLBACK:
        return handle_auth_callback(event)
    elif event.get("routeKey") == ROUTE_AUTH_SESSION:
        return handle_auth_session(event)
    elif event.get("routeKey") == ROUTE_TASKS:
        user_id = get_authenticated_user_id(event)
        if user_id is None:
            return {"statusCode": 401, "body": ""}
        return handle_save_task(user_id, event.get("body"))
    elif event.get("routeKey") == ROUTE_GET_DAILY_TASKS:
        user_id = get_authenticated_user_id(event)
        if user_id is None:
            return {"statusCode": 401, "body": ""}
        return handle_get_daily_tasks(user_id, event.get("queryStringParameters"))
