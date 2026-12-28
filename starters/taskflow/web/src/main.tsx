import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import type { User } from "../../shared/contracts/index.ts";
import { Shell } from "./layout/Shell.tsx";
import { Account } from "./auth/Account.tsx";
import { Dashboard } from "./dashboard/Dashboard.tsx";
import { Board } from "./tasks/list/Board.tsx";
import { Detail } from "./tasks/editor/Editor.tsx";
import { request } from "./http/client.ts";
import "./layout/style.css";
function App() {
  const [user, setUser] = useState<User | null>();
  const [error, setError] = useState(false);
  useEffect(() => {
    function expire() {
      location.replace("/login");
    }
    window.addEventListener("expired", expire);
    request<{ data: User }>("/auth/me")
      .then((response) => setUser(response.data))
      .catch((err) => {
        if (err.status === 401) setUser(null);
        else setError(true);
      });
    return () => window.removeEventListener("expired", expire);
  }, []);
  return (
    <Shell user={user ?? null}>
      {error ? (
        <div role="alert">
          TaskFlow is unavailable.{" "}
          <button onClick={() => location.reload()}>Retry</button>
        </div>
      ) : user === undefined ? (
        <p role="status">Loading…</p>
      ) : user ? (
        <Routes>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/projects/:id" element={<Board />} />
          <Route path="/projects/:id/tasks/:taskId" element={<Detail />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      ) : (
        <Routes>
          <Route path="/login" element={<Account key="login" />} />
          <Route
            path="/register"
            element={<Account key="register" register />}
          />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      )}
    </Shell>
  );
}
createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
);
