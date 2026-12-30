/** ログイン状態を取得 */
export const loadAuthSession = async () => {
  try {
    const response = await fetch("/auth/session");
    const data = await response.json();
    return data["authenticated"];
  } catch {
    return undefined;
  }
};

/** 新規登録API */
export const authSignUp = async (email: string, password: string) => {
  try {
    const response = await fetch("/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) return null;

    const data = await response.json();
    return data["confirmed"];
  } catch {
    return null;
  }
};

/** 確認コード送信API */
export const authConfirm = async (email: string, code: string) => {
  let error = "確認に失敗しました。もう一度お試しください";
  try {
    const response = await fetch("/auth/confirm", {
      method: "POST",
      body: JSON.stringify({ email, code }),
    });

    if (response.status === 400) {
      const errorText = await response.text();
      if (errorText === "Invalid confirmation code") {
        // 確認コード誤り
        error = "確認コードが誤っています";
      } else if (errorText === "Expired code") {
        // コード有効期限切れ
        error = "確認コードの有効期限が切れました";
      }
    }

    if (!response.ok) return { result: "error", error };

    return { result: "success" };
  } catch {
    return { result: "error", error };
  }
};

/** メールアドレス・パスワードログインAPI */
export const emailPasswordLogin = async (email: string, password: string) => {
  let error = "認証に失敗しました。もう一度お試しください";
  try {
    const response = await fetch("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });

    if (response.status === 403) {
      const errorText = await response.text();
      if (errorText === "Additional authentication required") {
        // 追加認証が必要な場合
        error = "追加認証が必要です";
        return { result: "error", error };
      } else if (errorText === "Email confirmation required") {
        // 確認コード未入力の場合
        error = "確認コードが入力されていません";
        return { result: "error", error, need_confirm: true };
      }
    } else if (response.status === 401) {
      // メールアドレスもしくはパスワード誤り
      error = "メールアドレスもしくはパスワードが誤っています";
      return { result: "error", error };
    }

    if (!response.ok) return { result: "error", error };

    return { result: "success" };
  } catch {
    return { result: "error", error };
  }
};

/** ログアウトAPI */
export const logout = async () => {
  try {
    await fetch("/auth/logout", {
      method: "POST",
    });
    return true;
  } catch {
    // 成功・失敗にかかわらず成功として振る舞う
    return true;
  }
};

/** アカウント削除API */
export const deleteAccount = async () => {
  try {
    const response = await fetch("/auth/account", {
      method: "DELETE",
    });

    // 204の時だけ削除成功とみなす
    return response.status === 204;
  } catch {
    return false;
  }
};
