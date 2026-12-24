import os
import requests
from urllib.parse import urlencode


# GoogleログインのためのURL組み立て
def build_google_login_url(state: str, code_challenge: str) -> str:
    query = urlencode(
        {
            "client_id": os.environ["COGNITO_CLIENT_ID"],
            "redirect_uri": os.environ["COGNITO_CALLBACK_URL"],
            "response_type": "code",
            "scope": "openid email profile",
            "identity_provider": "Google",
            "state": state,
            "code_challenge": code_challenge,
            "code_challenge_method": "S256",
        }
    )

    base_url = os.environ["COGNITO_LOGIN_BASE_URL"]
    return f"{base_url}/oauth2/authorize?{query}"


# CognitoにcodeとcodeVerifierを送り、アクセストークンと有効期限（秒）を取得
def exchange_code_for_access_token(code: str, code_verifier: str) -> tuple[str, int]:
    base_url = os.environ["COGNITO_LOGIN_BASE_URL"]
    response = requests.post(
        f"{base_url}/oauth2/token",
        data={
            "grant_type": "authorization_code",
            "client_id": os.environ["COGNITO_CLIENT_ID"],
            "redirect_uri": os.environ["COGNITO_CALLBACK_URL"],
            "code": code,
            "code_verifier": code_verifier,
        },
        timeout=5,
    )
    response.raise_for_status()

    result = response.json()
    return result["access_token"], result["expires_in"]


# アクセストークンからユーザーIDを取得
def fetch_user_id(access_token: str) -> str:
    base_url = os.environ["COGNITO_LOGIN_BASE_URL"]
    response = requests.get(
        f"{base_url}/oauth2/userInfo",
        headers={"Authorization": f"Bearer {access_token}"},
        timeout=5,
    )
    response.raise_for_status()
    return response.json()["sub"]
