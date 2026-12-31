import os
import requests
import boto3
from urllib.parse import urlencode


# GoogleログインのためのURL組み立て
def build_google_login_url(state: str, code_challenge: str) -> str:
    query = urlencode(
        {
            "client_id": os.environ["COGNITO_CLIENT_ID"],
            "redirect_uri": os.environ["COGNITO_CALLBACK_URL"],
            "response_type": "code",
            "scope": "openid email profile aws.cognito.signin.user.admin",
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
    client = boto3.client("cognito-idp")
    result = client.get_user(AccessToken=access_token)

    # Gmail / メールアドレスどちらのアカウントでもsubをユーザーIDとする
    for attribute in result["UserAttributes"]:
        if attribute["Name"] == "sub":
            return attribute["Value"]

    raise ValueError("Cognitoのユーザー情報にsubがありません")


# メールアドレス・パスワードで新規登録
def sign_up(email, password):
    client = boto3.client("cognito-idp")
    result = client.sign_up(
        ClientId=os.environ["COGNITO_CLIENT_ID"], Username=email, Password=password
    )
    return result["UserConfirmed"]


# 確認コード送信
def confirm_sign_up(email: str, code: str) -> None:
    client = boto3.client("cognito-idp")
    client.confirm_sign_up(
        ClientId=os.environ["COGNITO_CLIENT_ID"], Username=email, ConfirmationCode=code
    )


# メールアドレス・パスワードでのログイン
def login(email, password):
    client = boto3.client("cognito-idp")
    result = client.initiate_auth(
        ClientId=os.environ["COGNITO_CLIENT_ID"],
        AuthFlow="USER_PASSWORD_AUTH",
        AuthParameters={"USERNAME": email, "PASSWORD": password},
    )
    return result


# ログイン中アカウントを削除
def delete_user(access_token: str):
    client = boto3.client("cognito-idp")
    client.delete_user(AccessToken=access_token)
