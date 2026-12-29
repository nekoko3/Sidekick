import { useEffect, useRef } from "react";
import { saveTaskAfterSuccessLogin } from "../utils/localStorage";
import { useNavigate } from "react-router";
import { HOME } from "../RoutePath";

export const LoginComplete = () => {
  const navigate = useNavigate();
  const isLoaded = useRef(false);

  useEffect(() => {
    if (isLoaded.current === false) {
      isLoaded.current = true;
      saveTaskAfterSuccessLogin(() => navigate(HOME, { replace: true }));
    }
  }, [navigate]);
  return <div>ログイン処理中...</div>;
};
