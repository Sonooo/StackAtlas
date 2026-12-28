import { Link } from "react-router-dom";
import { useState } from "react";
import type { ReactNode } from "react";
import type { User } from "../../../shared/contracts/index.ts";
import { request, useAction } from "../http/client.ts";
export function Feedback({
  state,
}: {
  state: { error?: string; notice?: string };
}) {
  return (
    <>
      {state.error && <p role="alert">{state.error}</p>}
      {state.notice && <p role="status">{state.notice}</p>}
    </>
  );
}
export function Waiting({
  query,
}: {
  query: { error?: string; reload: () => void };
}) {
  return query.error ? (
    <div role="alert">
      {query.error} <button onClick={query.reload}>Try again</button>
    </div>
  ) : (
    <p role="status">Loading…</p>
  );
}
export function Pages({
  meta,
  onPage,
}: {
  meta: { total: number; page: number; pageSize: number };
  onPage: (page: number) => void;
}) {
  const { page, pageSize, total } = meta;
  return total > pageSize || page > 1 ? (
    <nav aria-label="Pagination" className="flex items-center gap-3">
      <button disabled={page <= 1} onClick={() => onPage(page - 1)}>
        Previous
      </button>
      Page {page}
      <button
        disabled={page * pageSize >= total}
        onClick={() => onPage(page + 1)}
      >
        Next
      </button>
    </nav>
  ) : null;
}
function preference() {
  try {
    return localStorage.getItem("taskflow-mode") || "system";
  } catch {
    return "system";
  }
}
export function Shell({
  user,
  children,
}: {
  user: User | null;
  children: ReactNode;
}) {
  const action = useAction();
  const [theme, setTheme] = useState(preference);
  return (
    <div data-theme={theme} className="frame">
      <a className="skip" href="#content">
        Skip to content
      </a>
      <header>
        <div className="wrap flex items-center gap-4 flex-wrap">
          <Link className="brand" to="/dashboard">
            <span aria-hidden="true">✓</span>TaskFlow
          </Link>
          <div className="ml-auto flex items-center flex-wrap gap-3">
            {user && <span>{user.displayName}</span>}
            <select
              value={theme}
              aria-label="Theme"
              onChange={(e) => {
                setTheme(e.target.value);
                try {
                  localStorage.setItem("taskflow-mode", e.target.value);
                } catch {
                  return;
                }
              }}
            >
              <option value="system">System</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
            {user && (
              <button
                disabled={action.pending}
                onClick={() =>
                  action.run(async () => {
                    await request("/auth/logout", "POST");
                    location.replace("/login");
                  })
                }
              >
                Log out
              </button>
            )}
          </div>
        </div>
      </header>
      <main id="content" className="wrap">
        <Feedback state={action} />
        {children}
      </main>
    </div>
  );
}
