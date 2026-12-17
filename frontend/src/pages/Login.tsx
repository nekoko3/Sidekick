import { useNavigate } from "react-router";
import { Button } from "../component/Button";
import { Card } from "../component/Card";
import styles from "./Login.module.css";
import { useCallback, useState } from "react";
import { HOME } from "../RoutePath";
import { AiFillEye, AiFillEyeInvisible } from "react-icons/ai";
import { VerticalInput } from "../component/VerticalInput";
import { GoogleLoginButton } from "../component/GoogleLoginButton";

type LoginRegisterType = "login" | "register";

export const Login = () => {
  const navigate = useNavigate();

  const handleOnClickNotLogin = useCallback(() => {
    navigate(HOME);
  }, [navigate]);

  /** ログインか新規登録か */
  const [type, setType] = useState<LoginRegisterType>("login");
  const handleOnChangeType = useCallback((type: LoginRegisterType) => {
    setType(type);
  }, []);

  /** パスワードを表示しているかどうか */
  const [showPassword, setShowPassword] = useState(false);
  const handleOnChangeShowPassword = useCallback(() => {
    setShowPassword(!showPassword);
  }, [showPassword]);

  return (
    <Card>
      <div className={styles.header}>
        <button type="button" onClick={() => handleOnChangeType("login")}>
          <h2
            className={type === "login" ? styles.selected : styles.notSelected}
          >
            ログイン
          </h2>
        </button>
        <div className={styles.border} />
        <button type="button" onClick={() => handleOnChangeType("register")}>
          <h2
            className={
              type === "register" ? styles.selected : styles.notSelected
            }
          >
            新規登録
          </h2>
        </button>
      </div>

      <div className={styles.googleLogin}>
        <GoogleLoginButton />
      </div>
      <div className={styles.emailLogin}>
        <p className={styles.divider}>または</p>

        <div className={styles.input}>
          <VerticalInput label="メールアドレス" type="email" />
          <VerticalInput
            label="パスワード"
            type={showPassword ? "text" : "password"}
            inputIcon={
              showPassword ? (
                <AiFillEyeInvisible size={24} color="#6B7280" />
              ) : (
                <AiFillEye size={24} color="#6B7280" />
              )
            }
            onClickInputIcon={handleOnChangeShowPassword}
          />
        </div>

        <div className={styles.buttonWrapper}>
          <Button className={styles.loginButton}>ログイン</Button>
          <div className={styles.noLogin}>
            <button
              className={styles.noLoginLink}
              type="button"
              onClick={handleOnClickNotLogin}
            >
              ログインせずに使う
            </button>
            <span className="supplement-text">
              ゲストの記録は30分で消えます。
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
};
