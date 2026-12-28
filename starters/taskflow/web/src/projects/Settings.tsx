import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type {
  Project,
  Page,
  User,
  Task,
} from "../../../shared/contracts/index.ts";
import { Feedback, Pages, Waiting } from "../layout/Shell.tsx";
import { fields, useAction, useRead, request } from "../http/client.ts";
export function Settings({
  project,
  reload,
}: {
  project: Project;
  reload: () => void;
}) {
  const path = "/projects/" + project.id;
  const [page, setPage] = useState(1);
  const members = useRead<Page<User>>(path + "/members?page=" + page);
  const action = useAction();
  const navigate = useNavigate();
  return (
    <details className="panel">
      <summary>Project settings &amp; members</summary>
      <form
        onSubmit={(e) => {
          const input = fields(e);
          void action.run(async () => {
            await request(path, "PATCH", input);
            reload();
          }, "Project saved");
        }}
      >
        <label>
          Project name
          <input
            name="name"
            defaultValue={project.name}
            required
            maxLength={100}
          />
        </label>
        <label>
          Description
          <textarea
            name="description"
            defaultValue={project.description}
            maxLength={2000}
          />
        </label>
        <button disabled={action.pending}>Save project</button>
      </form>
      <h2>Members</h2>
      {!members.data ? (
        <Waiting query={members} />
      ) : (
        <>
          {members.data.data.map((m) => (
            <div className="flex gap-3 items-center flex-wrap my-2" key={m.id}>
              {m.email}
              <button
                disabled={action.pending}
                onClick={() => {
                  if (confirm("Remove " + m.email + "?"))
                    void action.run(async () => {
                      await request(path + "/members/" + m.id, "DELETE");
                      members.reload();
                    }, "Member removed");
                }}
              >
                Remove
              </button>
            </div>
          ))}
          <Pages meta={members.data.meta} onPage={setPage} />
        </>
      )}
      <form
        onSubmit={(e) => {
          const data = fields(e);
          const form = e.currentTarget;
          void action.run(async () => {
            await request(path + "/members", "POST", data);
            form.reset();
            members.reload();
          }, "Member added");
        }}
      >
        <label>
          Member email
          <input name="email" type="email" required />
        </label>
        <button disabled={action.pending}>Add member</button>
      </form>
      <Feedback state={action} />
      <button
        className="danger"
        disabled={action.pending}
        onClick={() =>
          action.run(async () => {
            const { meta } = await request<Page<Task>>(
              path + "/tasks?pageSize=1",
            );
            if (
              confirm(
                'Delete "' +
                  project.name +
                  '" and ' +
                  meta.total +
                  " tasks? This cannot be undone.",
              )
            ) {
              await request(path, "DELETE");
              navigate("/dashboard", { replace: true });
            }
          })
        }
      >
        Delete project
      </button>
    </details>
  );
}
