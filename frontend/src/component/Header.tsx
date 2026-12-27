import { Link, useLocation } from "react-router";
import styles from "./Header.module.css";
import { HOME, LOGIN } from "../RoutePath";
import { useEffect, useState } from "react";
import { loadAuthSession } from "../api/auth";

export const Header = () => {
  // 画面URLパス
  const { pathname } = useLocation();

  /** ログイン状態 */
  const [isLogin, setIsLogin] = useState<boolean | null>(null);

  // 画面のURLパスが変わるたびにログイン状態を取得する
  useEffect(() => {
    loadAuthSession().then((login) => setIsLogin(login));
  }, [pathname]);

  return (
    <header className={styles.header}>
      <Link className={styles.logo} to={HOME}>
        Sidekick
      </Link>
      {isLogin === null ? null : isLogin === true ? (
        "ログアウト"
      ) : (
        <Link to={LOGIN}>ログイン</Link>
      )}
    </header>
  );
};
