/** 数字正規表現 */
const DIGIT_PATTERN = /[0-9]/;
/** 記号正規表現 */
const SYMBOL_PATTERN = /[!-/:-@[-`{-~]/;

/** 文字列 空文字チェック */
export const validateStringBrank = (value: string) => {
  return value.trim().length > 0;
};

/** 文字列 文字列長チェック */
export const validateStringLength = (
  value: string,
  minLength?: number,
  maxLength?: number,
  option?: { notTrim?: boolean },
) => {
  const check = option?.notTrim === true ? value : value.trim();
  if (minLength && check.length < minLength) {
    return false;
  }
  if (maxLength && check.length > maxLength) {
    return false;
  }
  return true;
};

/** 数字 数字チェック */
export const validateNumber = (value: number) => {
  return Number.isInteger(value);
};

/** 数字 数字だけで構成されているか */
export const validateOnlyNumber = (value: string) => {
  return /^[0-9]+$/.test(value);
};

/** 数字の上限下限チェック */
export const validateNumberMinMax = (
  value: number,
  min?: number,
  max?: number,
) => {
  if (min && value < min) return false;
  if (max && value > max) return false;
  return true;
};

/**
 * メールアドレス形式チェック
 *
 * 原則としてブラウザのメールアドレスチェック＋@以降に.があることをチェック
 */
export const validateEmailFormat = (value: string) => {
  const input = document.createElement("input");
  input.type = "email";
  input.value = value.trim();
  const [, domain] = input.value.split("@");
  return !input.validity.typeMismatch && domain?.includes(".") === true;
};

/** パスワード形式チェック */
export const validatePasswordFormat = (value: string): boolean => {
  const hasDigit = DIGIT_PATTERN.test(value);
  // Cognito が特殊文字としている半角記号
  // (参考) https://docs.aws.amazon.com/ja_jp/cognito/latest/developerguide/managing-users-passwords.html
  const hasSymbol = SYMBOL_PATTERN.test(value);

  return hasDigit && hasSymbol;
};
