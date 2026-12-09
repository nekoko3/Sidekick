import { BrowserRouter, Routes, Route } from "react-router";
import { Header } from "./component/Header";
import { HOME, LOGIN, START } from "./RoutePath";
import "./App.css";
import { Home } from "./pages/Home";
import { StartTask } from "./pages/StartTask";

function App() {
  return (
    <BrowserRouter>
      <Header />
      <main>
        <Routes>
          <Route path={HOME} element={<Home />} />
          <Route path={START} element={<StartTask />} />
          <Route path={LOGIN} element={<h1>ログイン画面</h1>} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

export default App;
