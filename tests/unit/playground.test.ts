import { describe, expect, it } from "vitest";
import { flagProduct, LIST_LIMIT, NAME_LIMIT, orderProduct, readList, STARTING_LIST } from "@/lib/playground";

describe("the playground", () => {
  it("lets only an admin mark a product as ordered", () => {
    expect(orderProduct(STARTING_LIST, 1, "worker").status).toBe(403);
    expect(orderProduct(STARTING_LIST, 1, undefined).status).toBe(403);
    expect(orderProduct(STARTING_LIST, 99, "admin").status).toBe(404);
    const done = orderProduct(STARTING_LIST, 1, "admin");
    expect(done).toMatchObject({ status: 200, list: [{ id: 1, ordered: true }, {}, {}] });
    expect(STARTING_LIST[0]!.ordered).toBe(false);
  });

  it("accepts a new product and refuses empty, long, duplicate or too many", () => {
    expect(flagProduct(STARTING_LIST, "  Zinc   15mg ")).toMatchObject({
      status: 201,
      list: [{}, {}, {}, { id: 4, name: "Zinc 15mg", ordered: false }],
    });
    for (const bad of ["", "   ", 5, null, "x".repeat(NAME_LIMIT + 1)]) {
      expect(flagProduct(STARTING_LIST, bad).status, String(bad)).toBe(422);
    }
    expect(flagProduct(STARTING_LIST, "ibuprofen 400MG").status).toBe(409);
    const full = Array.from({ length: LIST_LIMIT }, (_, i) => ({ id: i, name: `p${i}`, ordered: false }));
    expect(flagProduct(full, "one more").status).toBe(422);
  });

  it("falls back to the starting list when the cookie was tampered with", () => {
    const mine = [{ id: 7, name: "Zinc", ordered: true }];
    expect(readList(JSON.stringify(mine))).toEqual(mine);
    for (const bad of [undefined, "", "{", "null", "[null]", '[{"id":"1","name":"x","ordered":true}]', JSON.stringify([{ id: 1, name: "x".repeat(99), ordered: true }])]) {
      expect(readList(bad), String(bad)).toBe(STARTING_LIST);
    }
  });
});
