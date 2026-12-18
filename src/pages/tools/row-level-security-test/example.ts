export const roles = ["store", "east", "company", "unassigned"] as const;
export const paths = ["agent", "dashboard", "export"] as const;
export type Role = typeof roles[number];
export type Surface = typeof paths[number];
export type Mode = "mixed" | "scoped";

// Each synthetic buyer belongs to one store and has one or two completed orders.
const stores = [
  { id: "S101", buyers: 10, repeats: 2 },
  { id: "S102", buyers: 12, repeats: 3 },
  { id: "S103", buyers: 18, repeats: 3 },
  { id: "S104", buyers: 20, repeats: 6 },
  { id: "S105", buyers: 15, repeats: 4 },
  { id: "S106", buyers: 25, repeats: 7 },
];

export const orders = stores.flatMap(({ id, buyers, repeats }) =>
  Array.from({ length: buyers }, (_, i) => {
    const customer = id + "-" + String(i + 1).padStart(2, "0");
    const first = { store: id, customer, order: customer + "-A" };
    return i < repeats ? [first, { ...first, order: customer + "-B" }] : [first];
  }).flat()
);

const allowed: Record<Role, string[]> = {
  store: ["S101"],
  east: ["S101", "S102", "S103"],
  company: stores.map(store => store.id),
  unassigned: [],
};

function summarize(scope: Role) {
  const rows = orders.filter(order => allowed[scope].includes(order.store));
  const counts = new Map<string, number>();
  for (const row of rows) counts.set(row.customer, (counts.get(row.customer) ?? 0) + 1);
  const repeats = [...counts.values()].filter(n => n > 1).length;
  return {
    scope, stores: allowed[scope], buyers: counts.size, repeats,
    rate: counts.size ? Math.round(repeats / counts.size * 100) + "%" : null,
    orderIds: rows.map(row => row.order),
  };
}

export type Result = ReturnType<typeof summarize>;

// Deliberate test cases for the illustration only. No live identity or production policy.
const examples = {
  store: { agent: "east", export: "company" },
  east: { dashboard: "company" },
  company: {},
  unassigned: { agent: "company" },
} satisfies Record<Role, Partial<Record<Surface, Role>>>;

export function assess(role: Role, path: Surface, mode: Mode) {
  const expected = summarize(role);
  const faults: Partial<Record<Surface, Role>> = examples[role];
  const observed = summarize(mode === "mixed" ? faults[path] ?? role : role);
  // Compare authorized records even if two groups have identical rates.
  const expectedIds = new Set(expected.orderIds);
  const match = expectedIds.size === observed.orderIds.length &&
    observed.orderIds.every(id => expectedIds.has(id));
  return { role, path, expected, observed, match };
}

export function cases(mode: Mode) {
  return roles.flatMap(role => paths.map(path => assess(role, path, mode)));
}
