import { Link, useNavigate, useParams, useLocation } from "react-router-dom";
import {
  statuses,
  priorities,
  type Task,
} from "../../../../shared/contracts/index.ts";
import { Feedback, Waiting } from "../../layout/Shell.tsx";
import { fields, useAction, useRead, request } from "../../http/client.ts";
export function Editor({
  base,
  task,
  reload,
}: {
  base: string;
  task?: Task;
  reload?: () => void;
}) {
  const action = useAction();
  const navigate = useNavigate();
  const { search } = useLocation();
  const path = base + "/tasks" + (task ? "/" + task.id : "");
  return (
    <section className="panel">
      <h2>{task ? "Edit task" : "New task"}</h2>
      <form
        onSubmit={(e) => {
          const input = fields(e);
          const form = e.currentTarget;
          void action.run(async () => {
            await request(path, task ? "PATCH" : "POST", {
              ...input,
              dueDate: input.dueDate || null,
            });
            if (task) navigate(base + search, { replace: true });
            else {
              form.reset();
              reload?.();
            }
          }, "Task created");
        }}
      >
        <label>
          Title
          <input
            required
            name="title"
            maxLength={160}
            defaultValue={task?.title}
          />
        </label>
        <label>
          Description
          <textarea
            name="description"
            maxLength={5000}
            defaultValue={task?.description}
          />
        </label>
        <label>
          Status
          <select name="status" defaultValue={task?.status ?? "todo"}>
            {statuses.map((s) => (
              <option key={s} value={s}>
                {s.replace("_", " ")}
              </option>
            ))}
          </select>
        </label>
        <label>
          Priority
          <select name="priority" defaultValue={task?.priority ?? "medium"}>
            {priorities.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label>
          Due date
          <input
            type="date"
            name="dueDate"
            defaultValue={task?.dueDate ?? ""}
          />
        </label>
        <Feedback state={action} />
        <button disabled={action.pending} className="primary">
          {task ? "Save changes" : "Add task"}
        </button>
      </form>
      {task && (
        <button
          className="danger"
          disabled={action.pending}
          onClick={() => {
            if (confirm("Delete " + task.title + "?"))
              void action.run(async () => {
                await request(path, "DELETE");
                navigate(base + search, { replace: true });
              });
          }}
        >
          Delete task
        </button>
      )}
    </section>
  );
}
export function Detail() {
  const { id, taskId } = useParams();
  const base = "/projects/" + id;
  const { search } = useLocation();
  const item = useRead<{ data: Task }>(base + "/tasks/" + taskId);
  return (
    <div className="max-w-xl mx-auto">
      <Link to={base + search}>← Back to tasks</Link>
      <h1>Task details</h1>
      {item.data ? (
        <Editor key={taskId} task={item.data.data} base={base} />
      ) : (
        <Waiting query={item} />
      )}
    </div>
  );
}
