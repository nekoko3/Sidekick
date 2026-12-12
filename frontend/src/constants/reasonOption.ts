/** 脱線理由（その他以外） */
export const reasonOptions = [
  { value: "phone", label: "スマホ" },
  { value: "sns-video", label: "SNS・動画" },
  { value: "tired", label: "疲れ" },
  { value: "thoughts", label: "考えごと" },
  { value: "other", label: "その他" },
] as const;

export type ReasonValue = (typeof reasonOptions)[number]["value"];

/** 入力形式 */
export type InputReasons = {
  reasons: Array<ReasonValue>;
  othertext?: string;
};
