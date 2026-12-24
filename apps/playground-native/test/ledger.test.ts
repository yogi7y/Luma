import { it, expect } from "vitest";
import { record, initial, balance, payment, save } from "../ledger";
it("reconciles transfers and settled requests to the cent", () => {
  const s = initial(),
    p = { ...payment("Transfer", 0), amount: "25.07" };
  expect(typeof record(s, { ...p, to: 0 })).toBe("string");
  expect(typeof record(s, { ...p, amount: "99999998" })).toBe("string");
  const moved = record(s, p);
  if (typeof moved === "string") throw Error(moved);
  expect(balance(moved)).toBe(balance(s));
  expect(balance(moved, 0)).toBe(balance(s, 0) - 2507);
  expect(balance(moved, 1)).toBe(balance(s, 1) + 2507);
  const req = record(moved, { ...p, action: "Request", who: "Fixture" });
  if (typeof req === "string") throw Error(req);
  expect(balance(req)).toBe(balance(s));
  const posted = save(req, req.pending[0]);
  expect(balance(posted)).toBe(balance(s) + 2507);
  expect(balance(save(posted, req.pending[0]))).toBe(balance(posted));
});
