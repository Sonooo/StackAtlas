// CG01 v1. Keep the M2 catalog experimental pending independent review.
const text = { type: "string", pattern: "\\S" };
const slug = { type: "string", pattern: "^[a-z][a-z0-9]*(-[a-z0-9]+)*$" };
const list = (items: object, minItems = 0) => ({
  type: "array",
  items,
  minItems,
  uniqueItems: true,
});
const record = (properties: Record<string, object>) => ({
  type: "object",
  properties,
  required: Object.keys(properties),
  additionalProperties: false,
});
const edges = list(record({ id: slug, range: text }));
export const sections = [
  "Installation",
  "Configuration",
  "Integration",
  "Usage",
  "Verification",
  "Security",
  "Troubleshooting",
  "Compatibility",
];
export const recipeSchema = {
  $id: "urn:stackatlas:component:1",
  ...record({
    schemaVersion: { const: 1 },
    id: slug,
    title: text,
    summary: text,
    type: { const: "component" },
    category: { enum: ["devops", "frontend", "backend", "database"] },
    technologies: list(
      {
        enum: [
          "node",
          "npm",
          "typescript",
          "react",
          "express",
          "postgresql",
          "tailwind",
          "vite",
        ],
      },
      1,
    ),
    tags: list(slug, 1),
    aliases: list(text),
    useCases: list(text, 1),
    prerequisites: list(text, 1),
    version: text,
    supports: {
      type: "object",
      propertyNames: slug,
      additionalProperties: text,
    },
    testedProfile: { const: "taskflow-m2" },
    requires: edges,
    optional: edges,
    conflicts: edges,
    related: list(slug),
    alternatives: list(slug),
    usedBy: list(slug),
    files: list(text, 1),
    excerpts: list(record({ path: text, region: { const: "whole-file" } })),
    assets: list(record({ path: text, alt: text })),
    steps: { const: sections },
    tests: list(
      {
        enum: [
          "strict-build",
          "stack-smoke",
          "database",
          "auth",
          "api",
          "web",
          "delivery",
        ],
      },
      1,
    ),
    expected: list(text, 1),
    owner: { const: "platform" },
    license: { const: "MIT" },
    provenance: text,
    revision: { type: "null" },
    status: { const: "experimental" },
    verifiedAt: { type: "null" },
    evidence: { type: "null" },
    replacedBy: { type: "null" },
  }),
};
