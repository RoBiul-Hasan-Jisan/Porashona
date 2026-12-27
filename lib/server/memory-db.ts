/* In-memory stand-in for the MongoDB driver, covering only what lib/server uses. Used by tests and local demo mode. */
type Doc = Record<string, any>;
const at = (doc: Doc, path: string) => path.split(".").reduce<any>((v, k) => v?.[k], doc);
const equals = (value: any, want: any) => (Array.isArray(value) && !Array.isArray(want) ? value.includes(want) : (value ?? null) === want);
const match = (doc: Doc, filter: Doc) => Object.entries(filter).every(([path, want]) => {
  const value = at(doc, path);
  if (want && typeof want === "object") {
    if ("$in" in want) return want.$in.some((w: any) => equals(value, w));
    if ("$ne" in want) return !equals(value, want.$ne);
    if ("$exists" in want) return (value !== undefined) === want.$exists;
  }
  return equals(value, want);
});
const apply = (doc: Doc, update: Doc) => {
  Object.assign(doc, structuredClone(update.$set ?? {}));
  for (const [k, v] of Object.entries(update.$addToSet ?? {})) if (!doc[k].includes(v)) doc[k].push(v);
  for (const [k, v] of Object.entries(update.$pull ?? {})) doc[k] = doc[k].filter((x: unknown) => x !== v);
};
function collection() {
  let rows: Doc[] = [];
  const found = (f: Doc = {}) => rows.filter((d) => match(d, f));
  return {
    findOne: async (f: Doc) => structuredClone(found(f)[0] ?? null),
    find: (f?: Doc) => {
      let list = structuredClone(found(f));
      const cursor = {
        sort(spec: Doc) { const [k, dir] = Object.entries(spec)[0]; list = list.sort((a, b) => (a[k] < b[k] ? -dir : a[k] > b[k] ? dir : 0)); return cursor; },
        toArray: async () => list,
      };
      return cursor;
    },
    insertOne: async (d: Doc) => void rows.push(structuredClone(d)),
    updateOne: async (f: Doc, u: Doc, o?: { upsert?: boolean }) => {
      const d = found(f)[0];
      if (d) apply(d, u);
      else if (o?.upsert) { const fresh = { ...f, ...u.$setOnInsert }; apply(fresh, u); rows.push(fresh); }
      return { matchedCount: d ? 1 : 0 };
    },
    updateMany: async (f: Doc, u: Doc) => void found(f).forEach((d) => apply(d, u)),
    deleteOne: async (f: Doc) => { const d = found(f)[0]; rows = rows.filter((x) => x !== d); },
    deleteMany: async (f: Doc) => { rows = rows.filter((d) => !match(d, f)); },
    createIndex: async () => "",
  };
}
export function memoryDb() {
  const all = new Map<string, ReturnType<typeof collection>>();
  return { collection: (name: string) => all.get(name) ?? all.set(name, collection()).get(name)! };
}
