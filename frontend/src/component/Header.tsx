import { Link } from "react-router";
import styles from "./Header.module.css";
import { HOME, LOGIN } from "../RoutePath";

export const Header = () => {
  return (
    <header className={styles.header}>
      <Link className={styles.logo} to={HOME}>
        Sidekick
      </Link>
      <Link to={LOGIN}>ログイン</Link>
    </header>
  );
};
