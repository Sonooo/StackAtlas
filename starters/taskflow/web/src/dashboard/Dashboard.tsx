import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Feedback, Pages, Waiting } from "../layout/Shell.tsx";
import { fields, useAction, request, useRead } from "../http/client.ts";
import type {
  Page,
  Project,
  Summary,
} from "../../../shared/contracts/index.ts";
export function Dashboard() {
  const [params, set] = useSearchParams();
  const projects = useRead<Page<Summary>>("/dashboard?" + params);
  const action = useAction();
  const navigate = useNavigate();
  return (
    <>
      <p className="kicker">Workspace / Dashboard</p>
      <h1>My projects</h1>
      <div className="columns">
        <section aria-label="Projects">
          {!projects.data ? (
            <Waiting query={projects} />
          ) : (
            <>
              {!projects.data.data.length && (
                <p className="panel">
                  No projects here yet. Create one to start adding tasks.
                </p>
              )}
              {projects.data.data.map((p) => (
                <article className="panel" key={p.id}>
                  <div className="flex items-center justify-between gap-3">
                    <h2>
                      <Link to={"/projects/" + p.id}>{p.name}</Link>
                    </h2>
                    <small>{p.role}</small>
                  </div>
                  <div className="counters">
                    {(["total", "open", "completed", "overdue"] as const).map(
                      (k) => (
                        <Link
                          to={
                            "/projects/" +
                            p.id +
                            (k === "total" ? "" : "?bucket=" + k)
                          }
                          key={k}
                        >
                          <strong>{p[k]}</strong>
                          {k}
                        </Link>
                      ),
                    )}
                  </div>
                </article>
              ))}
              <Pages
                meta={projects.data.meta}
                onPage={(page) => set({ page: String(page) })}
              />
            </>
          )}
        </section>
        <section className="panel">
          <h2>New project</h2>
          <form
            onSubmit={(e) => {
              const input = fields(e);
              void action.run(async () => {
                const { data } = await request<{ data: Project }>(
                  "/projects",
                  "POST",
                  input,
                );
                navigate("/projects/" + data.id);
              });
            }}
          >
            <label>
              Project name
              <input name="name" required maxLength={100} />
            </label>
            <label>
              Description
              <textarea name="description" maxLength={2000} />
            </label>
            <Feedback state={action} />
            <button className="primary" disabled={action.pending}>
              Create project
            </button>
          </form>
        </section>
      </div>
    </>
  );
}
