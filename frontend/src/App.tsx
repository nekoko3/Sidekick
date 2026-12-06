import { BrowserRouter, Routes, Route } from "react-router";
import { Header } from "./component/Header";
import { HOME, LOGIN } from "./RoutePath";
import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Header />
      <main>
        <Routes>
          <Route path={HOME} element={<h1>初期画面</h1>} />
          <Route path={LOGIN} element={<h1>ログイン画面</h1>} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

export default App;
