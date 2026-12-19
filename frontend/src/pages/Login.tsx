import { useNavigate } from "react-router";
import { Button } from "../component/Button";
import { Card } from "../component/Card";
import styles from "./Login.module.css";
import { useCallback, useMemo, useState } from "react";
import { HOME } from "../RoutePath";
import { AiFillEye, AiFillEyeInvisible } from "react-icons/ai";
import { VerticalInput } from "../component/VerticalInput";
import { GoogleLoginButton } from "../component/GoogleLoginButton";

type LoginRegisterType = "login" | "register";

const buttonLabel = {
  login: {
    button: "ログイン",
    noLoginLink: "ログインせずに使う",
  },
  register: {
    button: "登録",
    noLoginLink: "登録せずに使う",
  },
};

export const Login = () => {
  const navigate = useNavigate();

  const handleOnClickNotLogin = useCallback(() => {
    navigate(HOME);
  }, [navigate]);

  /** ログインか新規登録か */
  const [type, setType] = useState<LoginRegisterType>("login");
  /** パスワードを表示しているかどうか */
  const [showPassword, setShowPassword] = useState(false);
  /** パスワード（再）を表示しているかどうか */
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);

  const handleOnChangeType = useCallback((type: LoginRegisterType) => {
    setType(type);
    // パスワード、パスワード（再）表示状態をリセットする
    setShowPassword(false);
    setShowPasswordConfirm(false);
  }, []);
  const isRegister = useMemo(() => type === "register", [type]);

  /** パスワードを表示しているかどうか */
  const handleOnChangeShowPassword = useCallback(() => {
    setShowPassword(!showPassword);
  }, [showPassword]);

  /** パスワード（再）を表示しているかどうか */
  const handleOnChangeShowPasswordConfirm = useCallback(() => {
    setShowPasswordConfirm(!showPasswordConfirm);
  }, [showPasswordConfirm]);

  return (
    <Card>
      <div className={styles.header}>
        <button type="button" onClick={() => handleOnChangeType("login")}>
          <h2 className={!isRegister ? styles.selected : styles.notSelected}>
            ログイン
          </h2>
        </button>
        <div className={styles.border} />
        <button type="button" onClick={() => handleOnChangeType("register")}>
          <h2 className={isRegister ? styles.selected : styles.notSelected}>
            新規登録
          </h2>
        </button>
      </div>

      <div className={styles.googleLogin}>
        <GoogleLoginButton type={type} />
      </div>
      <div className={styles.emailLogin}>
        <p className={styles.divider}>または</p>

        <div className={styles.input}>
          <VerticalInput label="メールアドレス" type="email" />
          <VerticalInput
            label={
              <span>
                パスワード
                {isRegister && (
                  <span className={styles.registerPasswordSupplement}>
                    8文字以上
                  </span>
                )}
              </span>
            }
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
          {isRegister && (
            <VerticalInput
              label={
                <span>
                  パスワード（再）
                  <span className={styles.registerPasswordSupplement}>
                    8文字以上
                  </span>
                </span>
              }
              type={showPasswordConfirm ? "text" : "password"}
              inputIcon={
                showPasswordConfirm ? (
                  <AiFillEyeInvisible size={24} color="#6B7280" />
                ) : (
                  <AiFillEye size={24} color="#6B7280" />
                )
              }
              onClickInputIcon={handleOnChangeShowPasswordConfirm}
            />
          )}
        </div>

        <div className={styles.buttonWrapper}>
          <Button className={styles.loginButton}>
            {buttonLabel[type].button}
          </Button>
          <div className={styles.noLogin}>
            <button
              className={styles.noLoginLink}
              type="button"
              onClick={handleOnClickNotLogin}
            >
              {buttonLabel[type].noLoginLink}
            </button>
            <span className="supplement-text">
              ゲストの記録は1タスク分のみ保存されます。
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
};
