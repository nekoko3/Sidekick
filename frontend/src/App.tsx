import { BrowserRouter, Routes, Route } from "react-router";
import { Header } from "./component/Header";
import { FINISH, HOME, LOGIN, START } from "./RoutePath";
import "./App.css";
import { Home } from "./pages/Home";
import { StartTask } from "./pages/StartTask";
import { FinishTask } from "./pages/FinishTask";

function App() {
  return (
    <BrowserRouter>
      <Header />
      <main>
        <Routes>
          <Route path={HOME} element={<Home />} />
          <Route path={START} element={<StartTask />} />
          <Route path={FINISH} element={<FinishTask />} />
          <Route path={LOGIN} element={<h1>ログイン画面</h1>} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

export default App;
