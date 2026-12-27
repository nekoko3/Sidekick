import type { ValiationError } from "./loginValidation";
import {
  validateOnlyNumber,
  validateStringBrank,
  validateStringLength,
} from "./validation";

/** 確認コード文字列長定義 */
export const CONFIRM_CODE_LENGTH = 6;

/** 確認コードのバリデーションチェック */
export const confirmCodeValidation = (code: string) => {
  let error: ValiationError = {};
  if (!validateStringBrank(code)) {
    // 空欄チェック
    error = {
      ...error,
      ...{ code: "確認コードを入力してください" },
    };
  } else if (
    !validateStringLength(code, CONFIRM_CODE_LENGTH, CONFIRM_CODE_LENGTH)
  ) {
    // 文字列長チェック
    error = {
      ...error,
      ...{
        code: `確認コードは${CONFIRM_CODE_LENGTH}文字で入力してください`,
      },
    };
  } else if (!validateOnlyNumber(code)) {
    // 数字のみチェック
    error = {
      ...error,
      ...{
        code: "確認コードは数字で入力してください",
      },
    };
  }

  return error;
};
