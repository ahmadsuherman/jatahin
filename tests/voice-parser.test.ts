import assert from "node:assert/strict";
import { test } from "node:test";
import { parseVoiceExpense } from "../src/features/expenses/voice-parser";

// 16 Oktober 2026 adalah hari Jumat.
const today = "2026-10-16";
const accept = (sentence: string) => {
  const result = parseVoiceExpense(sentence, today);
  assert.equal(result.ok, true, `${sentence}: ${result.ok ? "" : result.message}`);
  return result as Extract<typeof result, { ok: true }>;
};
const reject = (sentence: string) => {
  const result = parseVoiceExpense(sentence, today);
  assert.equal(result.ok, false, sentence);
  return result as Extract<typeof result, { ok: false }>;
};

test("kalimat lengkap apa, kapan, berapa diterima", () => {
  assert.deepEqual(accept("Beli kopi 25 ribu hari ini"), { ok: true, name: "Kopi", amount: 25_000, spentOn: today });
  assert.deepEqual(accept("bayar parkir Rp5.000 kemarin"), { ok: true, name: "Parkir", amount: 5_000, spentOn: "2026-10-15" });
  assert.deepEqual(accept("makan siang di warteg 35rb tadi siang"), { ok: true, name: "Makan siang di warteg", amount: 35_000, spentOn: today });
});

test("nominal dalam angka maupun kata dikenali", () => {
  assert.equal(accept("servis motor 1,5 juta kemarin").amount, 1_500_000);
  assert.equal(accept("sewa alat 2 juta 500 ribu hari ini").amount, 2_500_000);
  assert.equal(accept("bensin dua puluh lima ribu hari ini").amount, 25_000);
  assert.equal(accept("pulsa seratus lima puluh ribu hari ini").amount, 150_000);
  assert.equal(accept("galon seribu lima ratus hari ini").amount, 1_500);
  assert.equal(accept("token listrik 200000 rupiah hari ini").amount, 200_000);
});

test("tanggal relatif dan eksplisit dikenali tanpa melewati hari ini", () => {
  assert.equal(accept("obat 40 ribu 3 hari yang lalu").spentOn, "2026-10-13");
  assert.equal(accept("obat 40 ribu kemarin lusa").spentOn, "2026-10-14");
  assert.equal(accept("laundry 30 ribu hari senin").spentOn, "2026-10-12");
  assert.equal(accept("laundry 30 ribu jumat kemarin").spentOn, "2026-10-09");
  assert.equal(accept("kado 100 ribu tanggal 10").spentOn, "2026-10-10");
  assert.equal(accept("kado 100 ribu tanggal 20").spentOn, "2026-09-20");
  assert.equal(accept("tiket 300 ribu 2 oktober").spentOn, "2026-10-02");
  assert.equal(accept("tiket 300 ribu 2 oktober 2026").amount, 300_000);
});

test("kalimat tanpa salah satu kriteria ditolak", () => {
  assert.deepEqual(reject("beli kopi 25 ribu").missing, ["kapan"]);
  assert.deepEqual(reject("beli kopi hari ini").missing, ["berapa"]);
  assert.deepEqual(reject("25 ribu kemarin").missing, ["apa"]);
  assert.deepEqual(reject("halo apa kabar").missing, ["kapan", "berapa"]);
  assert.deepEqual(reject("").missing, ["apa", "kapan", "berapa"]);
});

test("waktu kabur, jumlah barang, dan nominal ganda tidak ditebak", () => {
  assert.deepEqual(reject("jajan 20 ribu minggu lalu").missing, ["kapan"]);
  assert.deepEqual(reject("beli 2 kopi hari ini").missing, ["berapa"]);
  assert.deepEqual(reject("kopi 25 ribu dan roti 15 ribu hari ini").missing, ["berapa"]);
});
