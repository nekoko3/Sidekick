import { Routes, Route, useLocation } from "react-router";
import { Header } from "./component/Header";
import {
  FINISH,
  HOME,
  LOGIN,
  LOGIN_COMPLETE,
  REVIEW,
  START,
} from "./RoutePath";
import "./App.css";
import { Home } from "./pages/Home";
import { StartTask } from "./pages/StartTask";
import { FinishTask } from "./pages/FinishTask";
import { Review } from "./pages/Review";
import { Login } from "./pages/Login";
import { LoginComplete } from "./pages/LoginComplete";
import { useEffect, useState } from "react";
import { loadAuthSession } from "./api/auth";

function App() {
  // 画面URLパス
  const { pathname } = useLocation();

  /** ログイン状態 */
  const [isLogin, setIsLogin] = useState<boolean | null>(null);

  // 画面のURLパスが変わるたびにログイン状態を取得する
  useEffect(() => {
    loadAuthSession().then((login) => setIsLogin(login));
  }, [pathname]);

  return (
    <>
      <Header isLogin={isLogin} setIsLogin={setIsLogin} />
      <main>
        <Routes>
          <Route
            path={HOME}
            element={<Home isLogin={isLogin} setIsLogin={setIsLogin} />}
          />
          <Route path={START} element={<StartTask />} />
          <Route path={FINISH} element={<FinishTask />} />
          <Route path={REVIEW} element={<Review />} />
          <Route path={LOGIN} element={<Login />} />
          <Route path={LOGIN_COMPLETE} element={<LoginComplete />} />
        </Routes>
      </main>
    </>
  );
}

export default App;
