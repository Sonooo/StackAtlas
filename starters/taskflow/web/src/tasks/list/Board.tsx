import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  statuses,
  priorities,
  type Project,
  type Task,
  type Page,
} from "../../../../shared/contracts/index.ts";
import { Settings } from "../../projects/Settings.tsx";
import { Editor } from "../editor/Editor.tsx";
import { Pages, Waiting } from "../../layout/Shell.tsx";
import { fields, useRead } from "../../http/client.ts";
export function Board() {
  const { id } = useParams();
  const path = "/projects/" + id;
  const [params, set] = useSearchParams();
  const project = useRead<{ data: Project }>(path);
  const tasks = useRead<Page<Task>>(path + "/tasks?" + params);
  const p = project.data?.data;
  const prev = <Link to="/dashboard">← My projects</Link>;
  if (!p)
    return (
      <>
        {prev}
        <Waiting query={project} />
      </>
    );
  const current = (name: string) => params.get(name) ?? "";
  return (
    <div key={id}>
      {prev}
      <h1>{p.name}</h1>
      <p>{p.description}</p>
      <div className="columns">
        <section aria-label="Project tasks">
          <form
            key={params.toString()}
            className="panel filters"
            onSubmit={(event) => {
              const query = new URLSearchParams(
                Object.entries(fields(event)).filter(([, v]) => Boolean(v)),
              );
              set(query);
            }}
          >
            <label className="col-span-full">
              Search tasks
              <input
                name="q"
                type="search"
                placeholder="Search title or description"
                maxLength={100}
                defaultValue={current("q")}
              />
            </label>
            {Object.entries({
              bucket: ["open", "completed", "overdue"],
              status: statuses,
              priority: priorities,
            }).map(([name, values]) => (
              <label key={name}>
                Filter {name}
                <select name={name} defaultValue={current(name)}>
                  <option value="">All</option>
                  {values.map((v) => (
                    <option key={v} value={v}>
                      {v.replace("_", " ")}
                    </option>
                  ))}
                </select>
              </label>
            ))}
            <label>
              From
              <input
                name="dueFrom"
                type="date"
                defaultValue={current("dueFrom")}
              />
            </label>
            <label>
              Through
              <input name="dueTo" type="date" defaultValue={current("dueTo")} />
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <button type="submit">Apply</button>
              <button type="button" onClick={() => set({})}>
                Reset
              </button>
            </div>
          </form>
          {!tasks.data ? (
            <Waiting query={tasks} />
          ) : (
            <>
              <h2>Tasks · {tasks.data.meta.total}</h2>
              {!tasks.data.data.length && (
                <p>No matching tasks. Add one or reset your filters.</p>
              )}
              {tasks.data.data.map((t) => (
                <Link
                  key={t.id}
                  className="panel task"
                  to={path + "/tasks/" + t.id + "?" + params}
                >
                  <strong>{t.title}</strong>
                  <div className="flex flex-wrap gap-3 mt-2">
                    <span>{t.status.replace("_", " ")}</span>
                    <span>{t.priority} priority</span>
                    {t.dueDate && <time>{t.dueDate}</time>}
                  </div>
                </Link>
              ))}
              <Pages
                meta={tasks.data.meta}
                onPage={(page) =>
                  set({ ...Object.fromEntries(params), page: String(page) })
                }
              />
            </>
          )}
        </section>
        <aside>
          <Editor base={path} reload={tasks.reload} />
          {p.role === "owner" && (
            <Settings project={p} reload={project.reload} />
          )}
        </aside>
      </div>
    </div>
  );
}
