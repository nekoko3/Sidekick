import { useNavigate } from "react-router";
import { Button } from "../component/Button";
import { Card } from "../component/Card";
import styles from "./Login.module.css";
import { useCallback, useMemo, useState } from "react";
import { HOME, LOGIN_COMPLETE } from "../RoutePath";
import { AiFillEye, AiFillEyeInvisible } from "react-icons/ai";
import { VerticalInput } from "../component/VerticalInput";
import { GoogleLoginButton } from "../component/GoogleLoginButton";
import { authConfirm, authSignUp, emailPasswordLogin } from "../api/auth";
import {
  EMAIL_MAX_LENGTH,
  EMAIL_MIN_LENGTH,
  loginValidate,
  PASSWORD_MIN_LENGTH,
  type ValiationError,
} from "../utils/loginValidation";
import {
  CONFIRM_CODE_LENGTH,
  confirmCodeValidation,
} from "../utils/confirmCodeValidation";

/** ログイン・新規登録タブ種別 */
type LoginRegisterType = "login" | "register";

/** ログイン・新規登録ごとのボタンラベル定義 */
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
  const isRegister = useMemo(() => type === "register", [type]);

  /** パスワードを表示しているかどうか */
  const [showPassword, setShowPassword] = useState(false);
  /** パスワード（再）を表示しているかどうか */
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);

  /** メールアドレス 入力値 */
  const [email, setEmail] = useState("");
  /** パスワード 入力値 */
  const [password, setPassword] = useState("");
  /** パスワード（再） 入力値 */
  const [passwordConfrim, setPasswordConfirm] = useState("");
  /** エラー情報 */
  const [error, setError] = useState<ValiationError>({});

  /** 確認コード入力待ちかどうか */
  const [isConfirmed, setIsConfirmed] = useState(false);
  /** 確認コード 入力値 */
  const [code, setCode] = useState("");

  /** ログイン・新規登録 切り替えハンドラ */
  const handleOnChangeType = useCallback((type: LoginRegisterType) => {
    setType(type);
    // パスワード、パスワード（再）表示状態をリセットする
    setShowPassword(false);
    setShowPasswordConfirm(false);
    // パスワード、パスワード（再）の入力値をリセットする（メールアドレスは引き継ぐ）
    setPassword("");
    setPasswordConfirm("");
    // 確認コード周りもリセットする
    setIsConfirmed(false);
    setCode("");
    // エラーもリセット
    setError({});
  }, []);

  /** パスワードを表示しているかどうか */
  const handleOnChangeShowPassword = useCallback(() => {
    setShowPassword(!showPassword);
  }, [showPassword]);

  /** パスワード（再）を表示しているかどうか */
  const handleOnChangeShowPasswordConfirm = useCallback(() => {
    setShowPasswordConfirm(!showPasswordConfirm);
  }, [showPasswordConfirm]);

  /** メールアドレス/パスワード/パスワード（再）/確認コード 入力変更 イベントハンドラ */
  const handleOnChangeValue = useCallback(
    (key: "email" | "password" | "passwordConfrim" | "code", value: string) => {
      if (key === "email") setEmail(value);
      else if (key === "password") setPassword(value);
      else if (key === "passwordConfrim") setPasswordConfirm(value);
      else if (key === "code") setCode(value);
    },
    [],
  );

  /** メールアドレス・パスワード・パスワード（再）のバリデーションチェック */
  const validate = useCallback(() => {
    const errors = loginValidate(isRegister, email, password, passwordConfrim);
    setError(errors);
    return Object.keys(errors).length === 0;
  }, [email, password, passwordConfrim, isRegister]);

  /** ログイン/登録ボタン クリックイベントハンドラ */
  const handleOnClickButton = useCallback(async () => {
    if (!validate()) return;

    if (isRegister) {
      const confirmed = await authSignUp(email, password);
      if (confirmed === null) {
        // 失敗
        setError({
          ...error,
          ...{
            register:
              "登録を確認できませんでした。すでに登録済みの場合はログインしてください。",
          },
        });
        return;
      }

      if (confirmed === false) {
        // 確認コード待ち
        setPassword("");
        setPasswordConfirm("");
        setIsConfirmed(true);
        return;
      }

      // 確認済み。ログイン画面に切り替える
      setEmail("");
      handleOnChangeType("login");
      return;
    }

    // ログイン処理
    const response = await emailPasswordLogin(email, password);
    if (response.result === "error" && response.need_confirm === true) {
      // 確認コード未入力
      setPassword("");
      setError({});
      setIsConfirmed(true);
    } else if (response.result === "error" && response.error) {
      setError({ register: response.error });
    } else if (response.result === "success") {
      // ログイン成功したので、complete画面に遷移
      navigate(LOGIN_COMPLETE, { replace: true });
    }
  }, [
    email,
    password,
    error,
    isRegister,
    handleOnChangeType,
    navigate,
    validate,
  ]);

  /** 確認コード バリデーションチェック */
  const validateConfirmCode = useCallback(() => {
    const errors = confirmCodeValidation(code);
    setError(errors);
    return Object.keys(errors).length === 0;
  }, [code]);

  /** 確認コード送信ボタン クリックイベントハンドラ */
  const handleSendConfirmButton = useCallback(async () => {
    if (!validateConfirmCode()) return;

    // 確認コード送信処理
    const response = await authConfirm(email, code);
    if (response.result === "error" && response.error) {
      setError({ ...error, ...{ code: response.error } });
    }

    // 確認成功したらログインタブに戻す
    if (response.result === "success") {
      setEmail("");
      setCode("");
      setIsConfirmed(false);
      handleOnChangeType("login");
    }
  }, [code, email, error, handleOnChangeType, validateConfirmCode]);

  if (isConfirmed) {
    // 確認コード入力レイアウト
    return (
      <Card>
        <h2>メールアドレスの確認</h2>
        <p>{email}に届いた確認コードを入力してください。</p>
        <div className={styles.input}>
          <VerticalInput
            label="確認コード"
            type="text"
            inputMode="numeric"
            minLength={CONFIRM_CODE_LENGTH}
            maxLength={CONFIRM_CODE_LENGTH}
            value={code}
            errorMessage={error.code}
            onChange={(e) => handleOnChangeValue("code", e.target.value)}
          />
          <Button onClick={handleSendConfirmButton}>送信</Button>
        </div>
      </Card>
    );
  }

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
          <VerticalInput
            label="メールアドレス"
            type="email"
            minLength={EMAIL_MIN_LENGTH}
            maxLength={EMAIL_MAX_LENGTH}
            value={email}
            errorMessage={error.email}
            onChange={(e) => handleOnChangeValue("email", e.target.value)}
          />
          <VerticalInput
            label={
              <span>
                パスワード
                {isRegister && (
                  <span className={styles.registerPasswordSupplement}>
                    {PASSWORD_MIN_LENGTH}
                    文字以上・半角数字と半角記号を各1文字以上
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
            value={password}
            errorMessage={error.password}
            onChange={(e) => handleOnChangeValue("password", e.target.value)}
          />
          {isRegister && (
            <VerticalInput
              label={
                <span>
                  パスワード（再）
                  <span className={styles.registerPasswordSupplement}>
                    {PASSWORD_MIN_LENGTH}文字以上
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
              value={passwordConfrim}
              errorMessage={error.passwordConfirm}
              onChange={(e) =>
                handleOnChangeValue("passwordConfrim", e.target.value)
              }
            />
          )}
        </div>

        <div className={styles.buttonWrapper}>
          {error.register && (
            <span className="error-text">{error.register}</span>
          )}
          <Button className={styles.loginButton} onClick={handleOnClickButton}>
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
