import { Link } from "react-router";
import styles from "./Header.module.css";
import { HOME, LOGIN } from "../RoutePath";
import { useCallback } from "react";
import { logout } from "../api/auth";

type Props = {
  isLogin: boolean | null;
  setIsLogin: (login: boolean | null) => void;
};
export const Header = ({ isLogin, setIsLogin }: Props) => {
  /** ログアウトボタン クリックイベントハンドラ */
  const handleOnClickLogout = useCallback(async () => {
    // ログアウト処理を行い、成功・失敗にかかわらずログアウト状態に設定
    await logout();
    setIsLogin(false);
  }, [setIsLogin]);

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
