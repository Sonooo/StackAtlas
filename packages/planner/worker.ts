import { assemble, type Profile } from "./index.ts";
async function sha(bytes: Uint8Array) {
  const hash = await crypto.subtle.digest("SHA-256", new Uint8Array(bytes));
  return Array.from(new Uint8Array(hash), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}
self.onmessage = async ({
  data,
}: {
  data: { name: string; profile: Profile; expected: string };
}) => {
  try {
    const { profile, name, expected } = data;
    const response = await fetch("pack.json", { cache: "no-store" });
    if (!response.ok) throw Error("Source pack unavailable");
    const contents = await response.json();
    if (!Array.isArray(contents) || contents.length !== profile.sources.length)
      throw Error("Source count mismatch");
    const hashes = new Map<string, string>();
    await Promise.all(
      profile.sources.map(async (s, i) => {
        if (typeof contents[i] !== "string")
          throw Error("Invalid source " + s.path);
        s.text = contents[i];
        hashes.set(s.path, await sha(new TextEncoder().encode(s.text)));
      }),
    );
    const { bytes } = assemble(
      profile,
      name,
      (_, path) => hashes.get(path)!,
      "candidate",
    );
    const hash = await sha(bytes);
    if (name === "taskflow" && hash !== expected)
      throw Error("Canonical digest mismatch");
    self.postMessage({ bytes, hash });
  } catch (e) {
    self.postMessage({ error: String(e) });
  }
};
