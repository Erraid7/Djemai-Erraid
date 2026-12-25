/**
 * The playground's rules: PharmaFlow in miniature. Workers flag products the
 * pharmacy is missing; only an admin marks them as ordered.
 *
 * Each visitor's list lives in their own cookie, so there is nothing shared to
 * abuse and nothing to clean up. The cookie can be edited by its owner, which
 * is why `readList` checks it like any other input.
 */
export type Role = "worker" | "admin";
export type Product = { id: number; name: string; ordered: boolean };
export type Outcome =
  | { status: 200 | 201; statusText: string; list: Product[] }
  | { status: 403 | 404 | 409 | 422; statusText: string; error: string };

export const PLAYGROUND_URL = "/api/playground/products";
export const NAME_LIMIT = 40;
export const LIST_LIMIT = 8;

export const STARTING_LIST: Product[] = [
  { id: 1, name: "Paracetamol 500mg", ordered: false },
  { id: 2, name: "Vitamin C 1000mg", ordered: true },
  { id: 3, name: "Ibuprofen 400mg", ordered: false },
];

const refuse = (
  status: 403 | 404 | 409 | 422,
  statusText: string,
  error: string,
): Outcome => ({ status, statusText, error });

export function readList(cookie: string | undefined): Product[] {
  try {
    const list: unknown = JSON.parse(cookie ?? "");
    const valid =
      Array.isArray(list) &&
      list.length <= LIST_LIMIT &&
      list.every(
        (p) =>
          Number.isInteger(p?.id) &&
          typeof p.name === "string" &&
          p.name.length <= NAME_LIMIT &&
          typeof p.ordered === "boolean",
      );
    if (valid) return list.map(({ id, name, ordered }) => ({ id, name, ordered }));
  } catch {}
  return STARTING_LIST;
}

export function flagProduct(list: Product[], input: unknown): Outcome {
  const name = typeof input === "string" ? input.trim().replace(/\s+/g, " ") : "";
  if (!name) return refuse(422, "Unprocessable Content", "A product needs a name.");
  if (name.length > NAME_LIMIT) {
    return refuse(422, "Unprocessable Content", `Keep the name under ${NAME_LIMIT} characters.`);
  }
  if (list.some((p) => p.name.toLowerCase() === name.toLowerCase())) {
    return refuse(409, "Conflict", `${name} is already on the list.`);
  }
  if (list.length >= LIST_LIMIT) {
    return refuse(422, "Unprocessable Content", "The list is full. Reset it to start again.");
  }
  const id = Math.max(0, ...list.map((p) => p.id)) + 1;
  return { status: 201, statusText: "Created", list: [...list, { id, name, ordered: false }] };
}

export function orderProduct(list: Product[], id: unknown, role: unknown): Outcome {
  if (role !== "admin") {
    return refuse(403, "Forbidden", "Only an admin can mark a product as ordered.");
  }
  if (!list.some((p) => p.id === id)) {
    return refuse(404, "Not Found", "That product isn't on the list.");
  }
  return {
    status: 200,
    statusText: "OK",
    list: list.map((p) => (p.id === id ? { ...p, ordered: true } : p)),
  };
}
