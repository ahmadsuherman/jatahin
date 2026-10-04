import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createCycleSchema } from "../src/features/cycles/schema";
import { validated } from "../src/lib/validation";

const input = {
  startsOn: "2026-10-04",
  endsOn: "2026-10-25",
  depositAmount: "5000000",
  requestKey: randomUUID(),
};

test("pembuatan cycle wajib menerima persetujuan eksplisit", () => {
  assert.throws(() => validated(createCycleSchema, input), /Centang persetujuan/);
  for (const confirmed of ["", "no", "false", "true", "on", false, true, null]) {
    assert.throws(
      () => validated(createCycleSchema, { ...input, confirmed }),
      /Centang persetujuan/,
    );
  }
  const accepted = validated(createCycleSchema, { ...input, confirmed: "yes" });
  assert.equal(accepted.confirmed, "yes");
  assert.equal(accepted.depositAmount, 5000000);
});

test("persetujuan tidak melewati validasi deposit, tanggal, dan panjang cycle", () => {
  const confirmed = { ...input, confirmed: "yes" };
  for (const invalid of [
    { depositAmount: "0" },
    { depositAmount: "5.000.000" },
    { depositAmount: "2147483648" },
    { startsOn: "2026-02-30" },
    { endsOn: input.startsOn },
    { endsOn: "2027-01-01" },
    { requestKey: "invalid" },
  ]) assert.throws(() => validated(createCycleSchema, { ...confirmed, ...invalid }));
});
