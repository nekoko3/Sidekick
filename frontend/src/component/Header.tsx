import { Link, useLocation } from "react-router";
import styles from "./Header.module.css";
import { HOME, LOGIN } from "../RoutePath";
import { useCallback, useEffect, useState } from "react";
import { loadAuthSession, logout } from "../api/auth";

export const Header = () => {
  // 画面URLパス
  const { pathname } = useLocation();

  /** ログイン状態 */
  const [isLogin, setIsLogin] = useState<boolean | null>(null);

  // 画面のURLパスが変わるたびにログイン状態を取得する
  useEffect(() => {
    loadAuthSession().then((login) => setIsLogin(login));
  }, [pathname]);

  /** ログアウトボタン クリックイベントハンドラ */
  const handleOnClickLogout = useCallback(async () => {
    // ログアウト処理を行い、成功・失敗にかかわらずログアウト状態に設定
    await logout();
    setIsLogin(false);
  }, []);

  return (
    <header className={styles.header}>
      <Link className={styles.logo} to={HOME}>
        Sidekick
      </Link>
      {isLogin === null ? null : isLogin === true ? (
        <button
          className={`${styles.linkButton} ${styles.logoutButton}`}
          onClick={handleOnClickLogout}
        >
          ログアウト
        </button>
      ) : (
        <Link className={styles.linkButton} to={LOGIN}>
          ログイン
        </Link>
      )}
    </header>
  );
};
