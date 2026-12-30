import assert from "node:assert/strict";
import { test } from "node:test";
import { activeAnnouncements, announcementStatus, isAdminEmail, parseWib, wibInput } from "../src/domain/announcements";

const base = {
  id: "a", text: "Halo", urgent: false, published: true, revision: 1,
  startsAt: "2026-12-31T17:00:00.000Z", endsAt: new Date("2027-01-01T17:00:00Z"),
};
const during = new Date("2027-01-01T03:00:00Z");

test("pengumuman tampil hanya dalam rentang waktunya", () => {
  const status = (now: string, published = true) => announcementStatus({ ...base, published }, new Date(now));
  assert.equal(status("2026-12-31T16:59:59Z"), "terjadwal");
  assert.equal(status("2026-12-31T17:00:00Z"), "tayang");
  assert.equal(status("2027-01-01T17:00:00Z"), "selesai");
  assert.equal(status("2027-01-01T03:00:00Z", false), "dijeda");
  assert.equal(status("2027-01-02T03:00:00Z", false), "selesai");
});

test("yang sudah ditutup tampil lagi setelah isinya berubah", () => {
  const keys = (revision: number, closed?: string) =>
    activeAnnouncements([{ ...base, revision }], during, closed).map((item) => item.key);
  assert.deepEqual(keys(1), ["a-1"]);
  assert.deepEqual(keys(1, "x-1.a-1"), []);
  assert.deepEqual(keys(2, "x-1.a-1"), ["a-2"]);
  assert.deepEqual(activeAnnouncements([{ ...base, published: false }], during), []);
});

test("waktu input dibaca sebagai WIB dan yang tidak sah ditolak", () => {
  assert.equal(parseWib("2027-01-01T00:00")?.toISOString(), "2026-12-31T17:00:00.000Z");
  assert.equal(wibInput(new Date("2026-12-31T17:00:00Z")), "2027-01-01T00:00");
  for (const value of ["", "2027-02-30T08:00", "2027-01-01T25:00", "2027-01-01", "2027-01-01T08:00Z"])
    assert.equal(parseWib(value), null, value);
});

test("hanya satu email yang menjadi admin", () => {
  assert.equal(isAdminEmail("Admin@contoh.id", " admin@contoh.id "), true);
  assert.equal(isAdminEmail("lain@contoh.id", "admin@contoh.id"), false);
  for (const empty of [undefined, "", "  "]) assert.equal(isAdminEmail("", empty), false);
  assert.equal(isAdminEmail("b@contoh.id", "a@contoh.id,b@contoh.id"), false);
});
