export type SqlClient = {
  query(
    text: string,
    values?: unknown[],
  ): Promise<{ rows: Record<string, unknown>[] }>;
};

export type AuditEvent = {
  actorId: string | null;
  projectId: string | null;
  action: string;
  targetId?: string | null;
  meta?: Record<string, unknown>;
};

export async function recordAudit(client: SqlClient, event: AuditEvent) {
  if (!event.action || event.action.length > 80) {
    throw new Error("Audit action must be 1–80 characters");
  }
  await client.query(
    "INSERT INTO audit_logs (actor_id, project_id, action, target_id, meta) VALUES ($1, $2, $3, $4, $5::jsonb)",
    [
      event.actorId,
      event.projectId,
      event.action,
      event.targetId ?? null,
      JSON.stringify(event.meta ?? {}),
    ],
  );
}

export async function listProjectAudit(
  client: SqlClient,
  projectId: string,
  limit = 50,
) {
  const capped = Math.min(Math.max(1, limit), 100);
  const { rows } = await client.query(
    'SELECT id, actor_id AS "actorId", action, target_id AS "targetId", meta, created_at AS "createdAt" FROM audit_logs WHERE project_id = $1 ORDER BY created_at DESC LIMIT $2',
    [projectId, capped],
  );
  return rows;
}
