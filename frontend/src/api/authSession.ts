/** ログイン状態を取得 */
export const loadAuthSession = async () => {
  try {
    const response = await fetch("/auth/session");
    const data = await response.json();
    return data["authenticated"];
  } catch {
    return false;
  }
};
