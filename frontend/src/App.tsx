import { BrowserRouter, Routes, Route } from "react-router";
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

function App() {
  return (
    <BrowserRouter>
      <Header />
      <main>
        <Routes>
          <Route path={HOME} element={<Home />} />
          <Route path={START} element={<StartTask />} />
          <Route path={FINISH} element={<FinishTask />} />
          <Route path={REVIEW} element={<Review />} />
          <Route path={LOGIN} element={<Login />} />
          <Route path={LOGIN_COMPLETE} element={<LoginComplete />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

export default App;
