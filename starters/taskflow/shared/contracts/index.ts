import { z } from "zod";
const text = (max: number) => z.string().trim().min(1).max(max);
const email = z.string().trim().toLowerCase().max(254).pipe(z.email());
const password = z.string().min(15).max(128);
export const credentials = z.strictObject({ email, password });
export const registration = credentials.extend({ displayName: text(80) });
export const membership = z.strictObject({ email });
export const project = z.strictObject({
  name: text(100),
  description: z.string().trim().max(2000).optional(),
});
export const statuses = ["todo", "in_progress", "done"] as const;
export const priorities = ["low", "medium", "high"] as const;
const date = z.iso.date().refine((s) => !s.startsWith("0000"), "Invalid date");
export const task = z.strictObject({
  title: text(160),
  description: z.string().trim().max(5000).optional(),
  status: z.enum(statuses).optional(),
  priority: z.enum(priorities).optional(),
  dueDate: date.nullable().optional(),
});
export const projectPatch = project
  .partial()
  .refine((data) => Object.keys(data).length > 0, "Set at least one field");
export const taskPatch = task
  .partial()
  .refine((data) => Object.keys(data).length > 0, "Set at least one field");
const number = (max: number) =>
  z
    .string()
    .regex(/^[1-9]\d*$/)
    .transform(Number)
    .pipe(z.int().positive().max(max));
export const paging = z.strictObject({
  page: number(2147483647).default(1),
  pageSize: number(100).default(20),
});
export const filters = paging
  .extend({
    q: text(100).optional(),
    status: z.enum(statuses).optional(),
    priority: z.enum(priorities).optional(),
    dueFrom: date.optional(),
    dueTo: date.optional(),
    bucket: z.enum(["open", "completed", "overdue"]).optional(),
  })
  .refine((d) => !d.dueFrom || !d.dueTo || d.dueFrom <= d.dueTo, {
    message: "End date must be on or after start date",
    path: ["dueTo"],
  });
export type User = { id: string; email: string; displayName: string };
export type Project = {
  id: string;
  name: string;
  description: string;
  ownerId: string;
  role: "owner" | "member";
};
export type Summary = Pick<Project, "id" | "name" | "role"> & {
  total: number;
  open: number;
  completed: number;
  overdue: number;
};
export type Task = Required<z.infer<typeof task>> & {
  id: string;
  projectId: string;
  createdBy: string;
};
export type Page<T> = {
  data: T[];
  meta: { page: number; pageSize: number; total: number };
};
