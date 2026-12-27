import {
  validateEmailFormat,
  validatePasswordFormat,
  validateStringBrank,
  validateStringLength,
} from "./validation";

/** メールアドレス文字列長定義 */
export const EMAIL_MIN_LENGTH = 1;
export const EMAIL_MAX_LENGTH = 255;

/** パスワード文字列長定義 */
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 255;

export type ValiationError = {
  email?: string;
  password?: string;
  passwordConfirm?: string;
  code?: string;
  register?: string;
};

/** メールアドレス・パスワード・パスワード（再）のバリデーションチェック */
export const loginValidate = (
  isRegister: boolean,
  email: string,
  password: string,
  passwordConfirm: string,
) => {
  let error: ValiationError = {};

  // メールアドレスチェック
  if (!validateStringBrank(email)) {
    // 空欄チェック
    error = {
      ...error,
      ...{ email: "メールアドレスを入力してください" },
    };
  } else if (!validateStringLength(email, EMAIL_MIN_LENGTH, EMAIL_MAX_LENGTH)) {
    // 文字列長チェック
    error = {
      ...error,
      ...{
        email: `メールアドレスは${EMAIL_MIN_LENGTH}文字以上${EMAIL_MAX_LENGTH}以内で入力してください`,
      },
    };
  } else if (!validateEmailFormat(email)) {
    // メールアドレス形式チェック
    error = {
      ...error,
      ...{
        email: "メールアドレスの形式で入力してください",
      },
    };
  }

  // パスワードチェック
  if (!validateStringBrank(password)) {
    // 空欄チェック
    error = {
      ...error,
      ...{ password: "パスワードを入力してください" },
    };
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
      error = {
        ...error,
        ...{
          password: `パスワードは${PASSWORD_MIN_LENGTH}文字以上${PASSWORD_MAX_LENGTH}以内で入力してください`,
        },
      };
    } else if (!validatePasswordFormat(password)) {
      // パスワード形式チェック
      error = {
        ...error,
        ...{
          password:
            "パスワードは半角数字と半角記号をそれぞれ1文字以上含めてください",
        },
      };
    }
  }

  // パスワード（再）チェック
  if (isRegister) {
    if (!validateStringBrank(passwordConfirm)) {
      // 空欄チェック
      error = {
        ...error,
        ...{ passwordConfirm: "パスワード（再）を入力してください" },
      };
    } else if (
      !validateStringLength(
        passwordConfirm,
        PASSWORD_MIN_LENGTH,
        PASSWORD_MAX_LENGTH,
        { notTrim: true },
      )
    ) {
      // 文字列長チェック（空白を入れて文字数を超えないこと）

      error = {
        ...error,
        ...{
          passwordConfirm: `パスワード（再）は${PASSWORD_MIN_LENGTH}文字以上${PASSWORD_MAX_LENGTH}以内で入力してください`,
        },
      };
    } else if (password !== passwordConfirm) {
      // 一致チェック
      error = {
        ...error,
        ...{
          passwordConfirm: `パスワードと一致していません`,
        },
      };
    }
  }

  return error;
};
