import re
import string

from util.common_validation import check_validate_json

MAX_EMAIL_LEN = 255
MIN_PASSWORD_LEN = 8
MAX_PASSWORD_LEN = 255
CODE_LEN = 6


# 新規登録APIのバリデーションチェック
def check_validate_auth_register(body):
    # JSON形式チェック
    data = check_validate_json(body)

    # email
    email = check_validate_email(data)

    # パスワード
    password = check_validate_password(data)

    return {"email": email, "password": password}


# 確認コード送信APIのバリデーションチェック
def check_validate_auth_confirm(body):
    # JSON形式チェック
    data = check_validate_json(body)

    # email
    email = check_validate_email(data)

    # code
    code = data.get("code")
    if not isinstance(code, str) or not code.strip():
        raise ValueError("Code is required")

    if len(code) != CODE_LEN:
        raise ValueError(f"Code must be exactly {CODE_LEN} characters long")

    if not re.fullmatch(r"[0-9]+", code):
        raise ValueError("Code must contain only ASCII digits")

    return {"email": email, "code": code}


# メールアドレス・パスワードでのログインバリデーションチェック
def check_validate_auth_email_pass_login(body):
    # JSON形式チェック
    data = check_validate_json(body)

    # email
    email = check_validate_email(data)

    # パスワード
    password = check_validate_password(data)

    return {"email": email, "password": password}


# emailバリデーションチェック
def check_validate_email(data):
    email = data.get("email")
    if not isinstance(email, str) or not email.strip():
        raise ValueError("Email is required")

    email = email.strip()
    # aaa@example.comの場合、localにaaa、separatorに@、domainにexample.comが入る
    local, separator, domain = email.partition("@")

    # domainに@がはいる = @@example.comのような形式を防ぐ
    if not separator or not local or not domain or "@" in domain:
        raise ValueError("Invalid email address")

    if "." not in domain:
        raise ValueError("Inavalid email address")

    if len(email) > MAX_EMAIL_LEN:
        raise ValueError(f"Email must be at most {MAX_EMAIL_LEN} characters")

    return email


# パスワードバリデーションチェック
def check_validate_password(data):
    password = data.get("password")
    if not isinstance(password, str) or not password.strip():
        raise ValueError("Password is required")

    # 前後のスペース文字禁止
    if password != password.strip():
        raise ValueError("Password must not start or end with whitespace")

    if not MIN_PASSWORD_LEN <= len(password) <= MAX_PASSWORD_LEN:
        raise ValueError(
            f"Password must be between {MIN_PASSWORD_LEN} and {MAX_PASSWORD_LEN} characters"
        )

    # 半角数字を1文字以上含むか
    if not re.search(r"[0-9]", password):
        raise ValueError("Passowrd must contain a digit")

    # 半角記号を1文字以上含むか
    if not re.search(f"[{re.escape(string.punctuation)}]", password):
        raise ValueError("Password must contain a symbol")

    return password
