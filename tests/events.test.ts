import assert from "node:assert/strict";
import { test } from "node:test";
import { currentEvent, eventOccurrence, eventStatus, fitsInYear, type EventRow } from "../src/domain/events";

const row = (scene: string, greeting: string, startsOn: string, endsOn: string, yearly = false, published = true): EventRow =>
  ({ scene, greeting, startsOn, endsOn, yearly, published });
const newYear = row("tahun-baru", "Selamat Tahun Baru {tahun}", "2026-12-28", "2027-01-03", true);
const greeting = (today: string, ...rows: EventRow[]) => currentEvent(rows, today)?.greeting ?? null;

test("acara tahunan yang melewati pergantian tahun berulang dengan angka yang benar", () => {
  for (const [day, expected] of [
    ["2026-12-27", null], ["2026-12-28", "2027"], ["2027-01-03", "2027"], ["2027-01-04", null],
    ["2027-12-27", null], ["2027-12-28", "2028"], ["2028-01-03", "2028"], ["2030-12-31", "2031"],
  ] as const)
    assert.equal(greeting(day, newYear), expected && `Selamat Tahun Baru ${expected}`, day);
  assert.equal(greeting("2026-12-30", { ...newYear, endsOn: "2026-12-31" }), "Selamat Tahun Baru 2027");
});

test("usia kemerdekaan mengikuti tahun berjalan", () => {
  const independence = row("kemerdekaan", "Dirgahayu Indonesia ke-{ke}", "2027-08-14", "2027-08-18", true);
  assert.equal(greeting("2027-08-17", independence), "Dirgahayu Indonesia ke-82");
  assert.equal(greeting("2028-08-17", independence), "Dirgahayu Indonesia ke-83");
  assert.equal(greeting("2026-08-17", independence), null);
});

test("acara sekali tidak berulang, dan yang dijeda atau bergambar asing tidak tampil", () => {
  const eid = row("idulfitri", "Selamat", "2027-03-10", "2027-03-16");
  assert.equal(greeting("2027-03-16", eid), "Selamat");
  assert.equal(greeting("2028-03-10", eid), null);
  assert.equal(greeting("2027-03-10", { ...eid, published: false }), null);
  assert.equal(greeting("2027-03-10", { ...eid, scene: "asal" }), null);
  assert.equal(eventStatus(eid, "2027-03-09"), "terjadwal");
  assert.equal(eventStatus(eid, "2027-03-17"), "selesai");
  assert.equal(eventStatus({ ...eid, published: false }, "2027-03-10"), "dijeda");
});

test("jika bertemu, acara yang paling baru dimulai yang tampil", () => {
  const long = row("ramadan", "Puasa", "2027-02-08", "2027-03-09");
  const short = row("perayaan", "Ulang tahun", "2027-02-20", "2027-02-21");
  for (const rows of [[long, short], [short, long]]) {
    assert.equal(greeting("2027-02-20", ...rows), "Ulang tahun");
    assert.equal(greeting("2027-02-22", ...rows), "Puasa");
  }
});

test("29 Februari dan panjang acara tahunan", () => {
  const leap = { startsOn: "2028-02-29", endsOn: "2028-02-29", yearly: true };
  assert.deepEqual(eventOccurrence(leap, "2029-01-01"), { from: "2029-02-28", until: "2029-02-28" });
  assert.deepEqual(eventOccurrence(leap, "2032-02-29"), { from: "2032-02-29", until: "2032-02-29" });
  assert.equal(fitsInYear({ startsOn: "2026-12-28", endsOn: "2027-12-27" }), true);
  assert.equal(fitsInYear({ startsOn: "2026-12-28", endsOn: "2027-12-28" }), false);
});
