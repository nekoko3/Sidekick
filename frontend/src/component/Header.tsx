import { Link } from "react-router";
import styles from "./Header.module.css";
import { HOME, LOGIN } from "../RoutePath";
import { useEffect, useState } from "react";

export const Header = () => {
  /** ログイン状態 */
  const [isLogin, setIsLogin] = useState<boolean | null>(null);

  useEffect(() => {
    const loadAuthSession = async () => {
      try {
        const response = await fetch("/auth/session");
        const data = await response.json();
        setIsLogin(data["authenticated"]);
      } catch {
        setIsLogin(false);
      }
    };

    loadAuthSession();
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
