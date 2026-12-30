import assert from "node:assert/strict";
import { test } from "node:test";
import { eventFor, eventSchedules } from "../src/content/events";

test("tahun baru melewati pergantian tahun dengan angka yang benar", () => {
  assert.equal(eventFor("2026-12-27"), null);
  for (const day of ["2026-12-28", "2026-12-31", "2027-01-01", "2027-01-03"])
    assert.equal(eventFor(day)?.greeting, "Selamat Tahun Baru 2027", day);
  assert.equal(eventFor("2027-01-04"), null);
});

test("acara lain tampil pada tanggalnya", () => {
  assert.equal(eventFor("2027-08-17")?.greeting, "Dirgahayu Indonesia ke-82");
  assert.equal(eventFor("2026-12-25")?.id, "natal");
  assert.equal(eventFor("2027-02-07")?.id, "imlek");
  assert.equal(eventFor("2027-02-08")?.id, "ramadan");
  assert.equal(eventFor("2027-03-10")?.id, "idulfitri");
  assert.equal(eventFor("2028-03-10"), null);
  assert.equal(eventFor("2027-06-01", "natal")?.id, "natal");
  assert.equal(eventFor("2027-06-01", "asal"), null);
});

test("rentang acara tertulis dengan benar", () => {
  for (const { id, ranges } of eventSchedules)
    for (const [from, until] of ranges) {
      assert.match(from, /^(\d{4}-)?\d{2}-\d{2}$/, id);
      assert.ok(from.length === until.length && from <= until, id);
    }
});
