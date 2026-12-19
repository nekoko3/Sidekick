import { useNavigate } from "react-router";
import { Button } from "../component/Button";
import { Card } from "../component/Card";
import styles from "./Login.module.css";
import { useCallback, useMemo, useState } from "react";
import { HOME } from "../RoutePath";
import { AiFillEye, AiFillEyeInvisible } from "react-icons/ai";
import { VerticalInput } from "../component/VerticalInput";
import { GoogleLoginButton } from "../component/GoogleLoginButton";
import {
  validateEmailFormat,
  validatePasswordFormat,
  validateStringBrank,
  validateStringLength,
} from "../utils/validation";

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

type ValiationError = {
  email?: string;
  password?: string;
  passwordConfirm?: string;
};

/** メールアドレス文字列長定義 */
const EMAIL_MIN_LENGTH = 1;
const EMAIL_MAX_LENGTH = 255;

/** パスワード文字列長定義 */
const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_MAX_LENGTH = 256;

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

  /** ログイン・新規登録 切り替えハンドラ */
  const handleOnChangeType = useCallback((type: LoginRegisterType) => {
    setType(type);
    // パスワード、パスワード（再）表示状態をリセットする
    setShowPassword(false);
    setShowPasswordConfirm(false);
    // パスワード、パスワード（再）の入力値をリセットする（メールアドレスは引き継ぐ）
    setPassword("");
    setPasswordConfirm("");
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

  /** メールアドレス/パスワード/パスワード（再）入力変更 イベントハンドラ */
  const handleOnChangeValue = useCallback(
    (key: "email" | "password" | "passwordConfrim", value: string) => {
      if (key === "email") setEmail(value);
      else if (key === "password") setPassword(value);
      else if (key === "passwordConfrim") setPasswordConfirm(value);
    },
    [],
  );

  /** バリデーションチェック */
  const validate = useCallback(() => {
    let result = true;
    setError({});

    // メールアドレスチェック
    if (!validateStringBrank(email)) {
      // 空欄チェック
      setError((state) => ({
        ...state,
        ...{ email: "メールアドレスを入力してください" },
      }));
      result = false;
    } else if (
      !validateStringLength(email, EMAIL_MIN_LENGTH, EMAIL_MAX_LENGTH)
    ) {
      // 文字列長チェック
      setError((state) => ({
        ...state,
        ...{
          email: `メールアドレスは${EMAIL_MIN_LENGTH}文字以上${EMAIL_MAX_LENGTH}以内で入力してください`,
        },
      }));
      result = false;
    } else if (!validateEmailFormat(email)) {
      // メールアドレス形式チェック
      setError((state) => ({
        ...state,
        ...{
          email: "メールアドレスの形式で入力してください",
        },
      }));
      result = false;
    }

    // パスワードチェック
    if (!validateStringBrank(password)) {
      // 空欄チェック
      setError((state) => ({
        ...state,
        ...{ password: "パスワードを入力してください" },
      }));
      result = false;
    } else if (isRegister) {
      // 以下チェックは新規登録時のみ
      if (
        !validateStringLength(
          password,
          PASSWORD_MIN_LENGTH,
          PASSWORD_MAX_LENGTH,
          { notTrim: true },
        )
      ) {
        // 文字列長チェック（空白を入れて文字数を超えないこと）
        setError((state) => ({
          ...state,
          ...{
            password: `パスワードは${PASSWORD_MIN_LENGTH}文字以上${PASSWORD_MAX_LENGTH}以内で入力してください`,
          },
        }));
        result = false;
      } else if (!validatePasswordFormat(password)) {
        // パスワード形式チェック
        setError((state) => ({
          ...state,
          ...{
            password:
              "パスワードは半角数字と半角記号をそれぞれ1文字以上含めてください",
          },
        }));
        result = false;
      }
    }

    // パスワード（再）チェック
    if (isRegister) {
      if (!validateStringBrank(passwordConfrim)) {
        // 空欄チェック
        setError((state) => ({
          ...state,
          ...{ passwordConfirm: "パスワード（再）を入力してください" },
        }));
        result = false;
      } else if (
        !validateStringLength(
          passwordConfrim,
          PASSWORD_MIN_LENGTH,
          PASSWORD_MAX_LENGTH,
          { notTrim: true },
        )
      ) {
        // 文字列長チェック（空白を入れて文字数を超えないこと）
        setError((state) => ({
          ...state,
          ...{
            passwordConfirm: `パスワード（再）は${PASSWORD_MIN_LENGTH}文字以上${PASSWORD_MAX_LENGTH}以内で入力してください`,
          },
        }));
        result = false;
      } else if (password !== passwordConfrim) {
        // 一致チェック
        setError((state) => ({
          ...state,
          ...{
            passwordConfirm: `パスワードと一致していません`,
          },
        }));
        result = false;
      }
    }
    return result;
  }, [email, password, passwordConfrim, isRegister]);

  /** ログイン/登録ボタン クリックイベントハンドラ */
  const handleOnClickButton = useCallback(() => {
    if (!validate()) return;

    // TODO: 認証処理
  }, [validate]);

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
