/** 分（数字）→ H時間MM分表記変換 */
export const minToHourMinString = (min: number) => {
  return min >= 60 ? `${Math.trunc(min / 60)}時間${min % 60}分` : `${min}分`;
};
