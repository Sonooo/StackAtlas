# TaskFlow API · M1

Use the browser's current origin and prefix `/api/v1`. Responses are JSON with `data` or an error envelope. Unauthenticated endpoints are the probes, configuration, registration and login. A successful login sets an HttpOnly cookie. Send cookies on subsequent requests. For writes include the exact Origin, `X-TaskFlow-Request: 1` and application/json for bodies. The browser sets Origin. Never persist tokens in the client.

| Resource | Methods and success | Rules |
|---|---|---|
| `/health/live` and `/health/ready` | GET 200 | Ready checks database and schema. Unavailable returns 503. |
| `/config` | GET 200 | Public registration flag |
| `/auth/register` | POST 201 | Email, displayName, password of 15–128 characters. No implicit login. |
| `/auth/login`, `/auth/me`, `/auth/logout` | POST 200, GET 200, POST 204 | Login uses email and password. Rotation invalidates the previous token. |
| `/dashboard` | GET 200 | Accessible project summaries, total, open, completed and overdue counts |
| `/projects` | GET 200, POST 201 | Create with name and optional description. Session user owns it. |
| `/projects/{projectId}` | GET 200, PATCH 200, DELETE 204 | Only owner edits or deletes the project. Deletion cascades. |
| `/projects/{projectId}/members` | GET 200, POST 201 | Owner adds an existing account by email. Append `/{userId}` for DELETE 204. |
| `/projects/{projectId}/tasks` | GET 200, POST 201 | Owner and members. Title required. Default status todo and medium priority. |
| `/projects/{projectId}/tasks/{taskId}` | GET 200, PATCH 200, DELETE 204 | Same project only. Change mutable fields. Null clears dueDate. |

**Example.** A member submits `{"title":"Review brief","priority":"high","dueDate":"2027-01-15"}` to their project's tasks endpoint. Expect HTTP 201 with Location and the new task under `data`. A PATCH with `{"status":"done","dueDate":null}` returns the updated task. The task leaves the open bucket.

Lists accept `page` and `pageSize` (default 1 and 20, maximum size 100). Responses include `meta.page`, `meta.pageSize` and `meta.total`. Task filters combine `q`, `status`, `priority`, `bucket`, `dueFrom` and `dueTo`. Date bounds are inclusive. Overdue means open and due before today UTC. Empty pages retain the total. Use ISO calendar dates.

Errors provide `error.code`, `error.message`, `error.fields` and `error.requestId`. Check field errors for 422, sign in again on 401 and respect Retry-After on 429. A known member attempting owner operations receives 403. Unrelated users and mismatched IDs receive 404. Duplicate membership returns 409. See the [shared validation rules](../starters/taskflow/shared/contracts/index.ts), [identity tests](../starters/taskflow/tests/integration/auth.test.ts) and [project scenarios](../starters/taskflow/tests/integration/api.test.ts).
