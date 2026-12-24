import { Link } from "react-router";
import styles from "./Header.module.css";
import { HOME, LOGIN } from "../RoutePath";
import { useEffect, useState } from "react";
import { loadAuthSession } from "../api/authSession";

export const Header = () => {
  /** ログイン状態 */
  const [isLogin, setIsLogin] = useState<boolean | null>(null);

  useEffect(() => {
    loadAuthSession().then((login) => setIsLogin(login));
  }, []);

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
