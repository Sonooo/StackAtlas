import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Feedback, Waiting } from "../layout/Shell.tsx";
import { fields, useAction, useRead, request } from "../http/client.ts";
export function Account({ register = false }: { register?: boolean }) {
  const config = useRead<{ registrationEnabled: boolean }>("/config");
  const navigate = useNavigate();
  const action = useAction();
  const [created] = useState(location.search === "?created");
  if (!config.data) return <Waiting query={config} />;
  const enabled = config.data.registrationEnabled;
  if (register && !enabled)
    return (
      <p>
        Registration is disabled. <Link to="/login">Sign in</Link>
      </p>
    );
  return (
    <section className="panel account">
      <p className="kicker">TaskFlow workspace</p>
      <h1>{register ? "Create an account" : "Welcome back"}</h1>
      <p>
        {register
          ? "Start a project and share it with your team."
          : "Sign in to see your projects and tasks."}
      </p>
      {created && <p role="status">Account created. Sign in to continue.</p>}
      <form
        onSubmit={(e) => {
          const data = fields(e);
          const password =
            e.currentTarget.querySelector<HTMLInputElement>("[type=password]")!;
          void action.run(async () => {
            try {
              await request(
                register ? "/auth/register" : "/auth/login",
                "POST",
                data,
              );
              if (register) navigate("/login?created", { replace: true });
              else location.replace("/dashboard");
            } finally {
              password.value = "";
            }
          });
        }}
      >
        {register && (
          <label>
            Display name
            <input
              name="displayName"
              required
              maxLength={80}
              autoComplete="name"
            />
          </label>
        )}
        <label>
          Email
          <input
            type="email"
            name="email"
            autoComplete="email"
            maxLength={254}
            required
          />
        </label>
        <label>
          Password
          <input
            type="password"
            autoComplete={register ? "new-password" : "current-password"}
            name="password"
            required
            minLength={15}
            maxLength={128}
          />
        </label>
        <small>15–128 characters</small>
        <Feedback state={action} />
        <button className="primary" disabled={action.pending}>
          {register ? "Create account" : "Sign in"}
        </button>
      </form>
      {register ? (
        <Link to="/login">Already registered? Sign in</Link>
      ) : (
        enabled && <Link to="/register">Create an account</Link>
      )}
    </section>
  );
}
