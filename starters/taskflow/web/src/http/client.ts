import { useEffect, useState } from "react";
import type { FormEvent } from "react";
export async function request<T>(
  path: string,
  method = "GET",
  data?: unknown,
  signal?: AbortSignal,
): Promise<T> {
  const result = await fetch("/api/v1" + path, {
    method,
    signal,
    headers: { "Content-Type": "application/json", "X-TaskFlow-Request": "1" },
    body: data === undefined ? undefined : JSON.stringify(data),
  });
  if (result.status === 204) return undefined as T;
  if (
    result.status === 401 &&
    !path.startsWith("/auth/login") &&
    !path.startsWith("/auth/me")
  )
    window.dispatchEvent(new Event("expired"));
  const body = await result.json();
  if (!result.ok) {
    const details = Object.entries(body.error?.fields ?? {}).map(
      ([key, message]) => key + ": " + message,
    );
    throw Object.assign(
      new Error(
        details.join(". ") || body.error?.message || "Please try again",
      ),
      { status: result.status },
    );
  }
  return body;
}
export function useRead<T>(path: string) {
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState<{
    path: string;
    data?: T;
    error?: string;
  }>({ path: "" });
  useEffect(() => {
    const controller = new AbortController();
    request<T>(path, "GET", undefined, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setResult({ path, data });
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setResult({ path, error: error.message });
      });
    return () => controller.abort();
  }, [path, revision]);
  return {
    data: result.path === path ? result.data : undefined,
    error: result.path === path ? result.error : undefined,
    reload: () => setRevision((x) => x + 1),
  };
}
export function useAction() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  async function run(fn: () => Promise<void>, message = "") {
    if (pending) return;
    setPending(true);
    setError("");
    setNotice("");
    try {
      await fn();
      setNotice(message);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to save");
    } finally {
      setPending(false);
    }
  }
  return { pending, error, notice, run };
}
export function fields(e: FormEvent<HTMLFormElement>) {
  e.preventDefault();
  return Object.fromEntries(new FormData(e.currentTarget)) as Record<
    string,
    string
  >;
}
